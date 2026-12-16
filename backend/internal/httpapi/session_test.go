package httpapi_test

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/iweti/igluu-platform/backend/internal/httpapi"
)

func TestSessionRejectsCrossOriginWrites(t *testing.T) {
	handler, err := httpapi.New(nil, true, "https://igluu.example", false)
	if err != nil {
		t.Fatal(err)
	}
	for _, method := range []string{http.MethodPost, http.MethodDelete} {
		t.Run(method, func(t *testing.T) {
			request := httptest.NewRequest(method, "https://igluu.example/v1/session", nil)
			request.Header.Set("Origin", "https://outro.example")
			request.Header.Set("Sec-Fetch-Site", "cross-site")
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != http.StatusForbidden {
				t.Fatalf("HTTP %d, esperado %d", response.Code, http.StatusForbidden)
			}
		})
	}
}

func TestSessionOriginBehindProxy(t *testing.T) {
	for _, tc := range []struct {
		name, configured, origin, peer string
		secure                         bool
		want                           int
	}{
		{"public HTTPS", "https://igluu.example", "https://igluu.example", "127.0.0.1:1234", true, http.StatusOK},
		{"local preview", "", "http://127.0.0.1:4321", "127.0.0.1:1234", false, http.StatusOK},
		{"different scheme", "https://igluu.example", "http://igluu.example", "127.0.0.1:1234", true, http.StatusForbidden},
		{"untrusted local peer", "", "http://127.0.0.1:4321", "192.0.2.1:1234", false, http.StatusForbidden},
	} {
		t.Run(tc.name, func(t *testing.T) {
			handler, err := httpapi.New(nil, tc.secure, tc.configured, false)
			if err != nil {
				t.Fatal(err)
			}
			request := httptest.NewRequest(http.MethodDelete, "http://127.0.0.1:8080/v1/session", nil)
			request.RemoteAddr = tc.peer
			request.Header.Set("Origin", tc.origin)
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, request)
			if response.Code != tc.want {
				t.Fatalf("HTTP %d, esperado %d", response.Code, tc.want)
			}
		})
	}
}
