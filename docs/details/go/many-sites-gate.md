# Gate several sites in Go

Fail if any site in a list scores below 80.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Go 1.21 or newer, standard library only.

## Code: `main.go`

```go
package main

import (
	"os"
	"os/exec"
)

func main() {
	failed := 0
	for _, site := range []string{"https://example.com", "https://example.org"} {
		cmd := exec.Command("npx", "-y", "@zubair-hussain/sightline", site, "--quiet", "--fail-under", "80")
		cmd.Stdout, cmd.Stderr = os.Stdout, os.Stderr
		if cmd.Run() != nil {
			failed = 1
		}
	}
	os.Exit(failed)
}
```

Run it with: `go run main.go`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
