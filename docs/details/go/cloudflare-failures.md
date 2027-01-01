# Read failed checks: Cloudflare and DNS in Go

Run only the Cloudflare and DNS audit and loop over what failed.

## You need

- Node.js 20 or newer (it provides `npx`, which downloads Sightline)
- Go 1.21 or newer, standard library only.

## Code: `main.go`

```go
package main

import (
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
)

type report struct {
	Score      *int `json:"score"`
	Categories map[string]struct {
		Checks []struct{ Title, Status, Fix string } `json:"checks"`
	} `json:"categories"`
}

func main() {
	cmd := exec.Command("npx", "-y", "@zubair-hussain/sightline", "https://example.com", "--modules", "cloudflare", "--json", "report.json")
	cmd.Stdout, cmd.Stderr = os.Stdout, os.Stderr
	_ = cmd.Run()
	data, err := os.ReadFile("report.json")
	if err != nil {
		panic(err)
	}
	var r report
	if err := json.Unmarshal(data, &r); err != nil {
		panic(err)
	}
	if r.Score != nil {
		fmt.Println("Score", *r.Score)
	}
	for name, category := range r.Categories {
		for _, c := range category.Checks {
			if c.Status == "fail" {
				fmt.Println(name, c.Title, "-", c.Fix)
			}
		}
	}
}
```

Run it with: `go run main.go`

> This example has not been run or syntax-checked automatically. If it fails, please open an issue.
