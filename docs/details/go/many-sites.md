# Audit several sites in Go

Loop over a list of sites and collect the exit codes.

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
		cmd := exec.Command("npx", "-y", "@zubair-hussain/sightline", site, "--quiet")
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
