package main

import (
	"fmt"
	"io/fs"
	"net/http"
	"os"
)

func withWeb(api http.Handler, path string) (http.Handler, error) {
	if path == "" {
		return api, nil
	}
	web := os.DirFS(path)
	const shell = "index.csr.html"
	for _, file := range []string{"index.html", shell} {
		if info, err := fs.Stat(web, file); err != nil || !info.Mode().IsRegular() {
			return nil, fmt.Errorf("IGLUU_WEB_DIST deve apontar para o build Angular que contém %s", file)
		}
	}

	mux := http.NewServeMux()
	mux.Handle("/v1/", api)
	mux.Handle("/healthz", api)

	site := http.NewServeMux()
	admin := func(w http.ResponseWriter, r *http.Request) {
		http.ServeFileFS(w, r, web, shell)
	}
	site.HandleFunc("GET /empresas/{slug}/admin", admin)
	site.HandleFunc("GET /empresas/{slug}/admin/", admin)
	site.Handle("GET /", http.FileServerFS(web))
	mux.Handle("/", site)
	return mux, nil
}
