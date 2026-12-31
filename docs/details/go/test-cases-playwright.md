# Export Playwright tests in Go

A TypeScript test file for Playwright, built from the audit.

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
	cmd := exec.Command("npx", "-y", "@zubair-hussain/sightline", "https://example.com", "--test-cases", "site.spec.ts")
	cmd.Stdout, cmd.Stderr = os.Stdout, os.Stderr
	_ = cmd.Run()
	os.Exit(cmd.ProcessState.ExitCode())
}
```

Run it with: `go run main.go`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
