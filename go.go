//go:build ignore

// HTML -> PDF with Go net/http. Run: go run go.go. Output: out/go.pdf
package main

import (
	"bytes"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
)

func main() {
	base := os.Getenv("PDFIO_BASE_URL")
	if base == "" {
		base = "https://api.pdfio.dev"
	}
	body := []byte(`{"html":"<h1>Hello from pdfio</h1>","format":"A4"}`)
	req, _ := http.NewRequest("POST", base+"/v1/pdf", bytes.NewReader(body))
	req.Header.Set("Authorization", "Bearer "+os.Getenv("PDFIO_API_KEY"))
	req.Header.Set("Content-Type", "application/json")
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		panic(err)
	}
	defer res.Body.Close()
	data, _ := io.ReadAll(res.Body)
	if res.StatusCode != 200 {
		fmt.Fprintf(os.Stderr, "HTTP %d: %s\n", res.StatusCode, data)
		os.Exit(1)
	}
	os.MkdirAll("out", 0o755)
	if err := os.WriteFile(filepath.Join("out", "go.pdf"), data, 0o644); err != nil {
		panic(err)
	}
	fmt.Println("wrote out/go.pdf")
}
