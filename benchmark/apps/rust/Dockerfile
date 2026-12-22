FROM rust:alpine AS build
WORKDIR /src
COPY rust/ .
RUN cargo build --release --locked
FROM scratch
COPY --from=build /src/target/release/bakery /bakery
COPY shared /shared
ENTRYPOINT ["/bakery"]
