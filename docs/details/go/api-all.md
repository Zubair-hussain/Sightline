# Call your own server: every server audit in Go

Audit every server audit with one POST request to a Sightline server you run. No npm package needed by the caller.

## You need

- Go 1.21 or newer, standard library only.

## Code: `main.go`

```go
package main

import (
	"fmt"
	"io"
	"net/http"
	"strings"
)

func main() {
	res, err := http.Post("http://localhost:3000/api/audit", "application/json", strings.NewReader(`{"url":"https://example.com","modules":["seo","hreflang","links","website","cloudflare","security"]}`))
	if err != nil {
		panic(err)
	}
	defer res.Body.Close()
	text, _ := io.ReadAll(res.Body)
	lines := strings.Split(strings.TrimSpace(string(text)), "\n")
	fmt.Println(lines[len(lines)-1])
}
```

Run it with: `go run main.go`

> Start your own server first: `docker run -p 3000:8080 ghcr.io/zubair-hussain/sightline:latest`, or `npm run web` in a clone of the repository. The answer is one JSON object per line; the last line holds the report.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
