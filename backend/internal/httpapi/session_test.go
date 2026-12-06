package httpapi_test

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/iweti/igluu-platform/backend/internal/httpapi"
)

func TestSessionRejectsCrossOriginWrites(t *testing.T) {
	handler := httpapi.New(nil, true)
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
