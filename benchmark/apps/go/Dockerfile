FROM golang:alpine AS build
WORKDIR /src
COPY go/ .
RUN CGO_ENABLED=0 go build -o /bakery .
FROM scratch
COPY --from=build /bakery /bakery
COPY shared /shared
ENTRYPOINT ["/bakery"]
