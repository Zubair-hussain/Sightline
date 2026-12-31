# Fail a build when a secret is found in Go

Exit with code 1 if anything is found.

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
	cmd := exec.Command("npx", "-y", "@zubair-hussain/sightline", "secrets", "./my-project", "--fail-on-found")
	cmd.Stdout, cmd.Stderr = os.Stdout, os.Stderr
	_ = cmd.Run()
	os.Exit(cmd.ProcessState.ExitCode())
}
```

Run it with: `go run main.go`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
