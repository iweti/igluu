package main

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
)

func TestWebDispatch(t *testing.T) {
	root := t.TempDir()
	for name, content := range map[string]string{
		"index.html":     "Vitrine",
		"index.csr.html": "Entrada Angular",
	} {
		if err := os.WriteFile(filepath.Join(root, name), []byte(content), 0600); err != nil {
			t.Fatal(err)
		}
	}
	api := http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		_, _ = w.Write([]byte("API Go"))
	})
	handler, err := withWeb(api, root)
	if err != nil {
		t.Fatal(err)
	}

	for _, tc := range []struct{ method, path, body string }{
		{http.MethodGet, "/", "Vitrine"},
		{http.MethodGet, "/empresas/studio-aurora/admin", "Entrada Angular"},
		{http.MethodGet, "/empresas/aurora-jardins/admin/login", "Entrada Angular"},
		{http.MethodPost, "/v1/session", "API Go"},
		{http.MethodGet, "/v1/owner/businesses/studio-aurora/agenda", "API Go"},
	} {
		t.Run(tc.method+" "+tc.path, func(t *testing.T) {
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, httptest.NewRequest(tc.method, tc.path, nil))
			if response.Code != http.StatusOK || response.Body.String() != tc.body {
				t.Fatalf("HTTP %d, corpo %q", response.Code, response.Body)
			}
		})
	}
}
