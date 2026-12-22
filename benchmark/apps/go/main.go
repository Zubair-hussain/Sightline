// The bakery test site in Go: net/http and html/template, no packages.
package main

import (
	_ "embed"
	"encoding/json"
	"html/template"
	"log"
	"net/http"
	"os"
	"time"
)

//go:embed home.html
var homeSource string

//go:embed page.html
var pageSource string

var pages = map[string]string{"/starter": "Our starter", "/cakes": "Cakes to order", "/basket": "Your basket", "/fr": "Boulangerie"}

func main() {
	home := template.Must(template.New("home").Parse(homeSource))
	page := template.Must(template.New("page").Parse(pageSource))
	raw, err := os.ReadFile("/shared/loaves.json")
	if err != nil {
		log.Fatal(err)
	}
	var loaves []string
	if err := json.Unmarshal(raw, &loaves); err != nil {
		log.Fatal(err)
	}
	origin := os.Getenv("ORIGIN")

	mux := http.NewServeMux()
	mux.HandleFunc("GET /{$}", func(w http.ResponseWriter, r *http.Request) {
		http.SetCookie(w, &http.Cookie{Name: "session", Value: "abc123"})
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		home.Execute(w, map[string]any{"Origin": origin, "Loaves": loaves})
	})
	for path, title := range pages {
		mux.HandleFunc("GET "+path, func(w http.ResponseWriter, r *http.Request) { page.Execute(w, title) })
	}
	mux.Handle("GET /old-1", http.RedirectHandler("/old-2", http.StatusMovedPermanently))
	mux.Handle("GET /old-2", http.RedirectHandler("/starter", http.StatusMovedPermanently))
	mux.HandleFunc("GET /blocking.js", func(w http.ResponseWriter, r *http.Request) {
		time.Sleep(600 * time.Millisecond)
		http.ServeFile(w, r, "/shared/blocking.js")
	})
	for _, file := range []string{"app.js", "bread.bmp", "robots.txt"} {
		mux.HandleFunc("GET /"+file, func(w http.ResponseWriter, r *http.Request) { http.ServeFile(w, r, "/shared/"+file) })
	}
	log.Fatal(http.ListenAndServe(":8080", mux))
}
