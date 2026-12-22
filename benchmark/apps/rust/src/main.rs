//! The bakery test site in Rust: axum for routes, askama for templates.
use askama::Template;
use axum::{
    Router,
    http::{StatusCode, header},
    response::{Html, IntoResponse, Response},
    routing::get,
};
use std::{env, fs, sync::Arc, time::Duration};

#[derive(Template)]
#[template(path = "home.html")]
struct Home<'a> {
    origin: &'a str,
    loaves: &'a [String],
}

#[derive(Template)]
#[template(path = "page.html")]
struct Page {
    title: &'static str,
}

fn page(title: &'static str) -> Html<String> {
    Html(Page { title }.render().expect("page template"))
}

fn moved(to: &'static str) -> Response {
    (StatusCode::MOVED_PERMANENTLY, [(header::LOCATION, to)]).into_response()
}

fn file(name: &'static str, kind: &'static str) -> Response {
    match fs::read(format!("/shared/{name}")) {
        Ok(bytes) => ([(header::CONTENT_TYPE, kind)], bytes).into_response(),
        Err(_) => StatusCode::NOT_FOUND.into_response(),
    }
}

#[tokio::main]
async fn main() {
    let origin = env::var("ORIGIN").expect("ORIGIN");
    let json = fs::read_to_string("/shared/loaves.json").expect("loaves.json");
    let loaves: Vec<String> = serde_json::from_str(&json).expect("a list of loaves");
    let shop = Arc::new((origin, loaves));

    let home = move || {
        let shop = shop.clone();
        async move {
            let html = Home { origin: &shop.0, loaves: &shop.1 }.render().expect("home template");
            ([(header::SET_COOKIE, "session=abc123")], Html(html))
        }
    };
    let app = Router::new()
        .route("/", get(home))
        .route("/starter", get(async || page("Our starter")))
        .route("/cakes", get(async || page("Cakes to order")))
        .route("/basket", get(async || page("Your basket")))
        .route("/fr", get(async || page("Boulangerie")))
        .route("/old-1", get(async || moved("/old-2")))
        .route("/old-2", get(async || moved("/starter")))
        .route("/blocking.js", get(async || {
            tokio::time::sleep(Duration::from_millis(600)).await;
            file("blocking.js", "text/javascript")
        }))
        .route("/app.js", get(async || file("app.js", "text/javascript")))
        .route("/bread.bmp", get(async || file("bread.bmp", "image/bmp")))
        .route("/robots.txt", get(async || file("robots.txt", "text/plain")))
        .fallback(async || (StatusCode::NOT_FOUND, page("Not found")));
    let listener = tokio::net::TcpListener::bind("0.0.0.0:8080").await.expect("port 8080");
    axum::serve(listener, app).await.expect("server");
}
