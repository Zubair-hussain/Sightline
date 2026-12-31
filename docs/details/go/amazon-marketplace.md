# Audit a listing on another marketplace in Go

Choose the Amazon site, here Germany.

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
	cmd := exec.Command("npx", "-y", "@zubair-hussain/sightline", "amazon", "B08N5WRWNW", "--marketplace", "de")
	cmd.Stdout, cmd.Stderr = os.Stdout, os.Stderr
	_ = cmd.Run()
	os.Exit(cmd.ProcessState.ExitCode())
}
```

Run it with: `go run main.go`

> Needs your own APIFY_TOKEN in the environment. Apify bills your account for each product.

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
