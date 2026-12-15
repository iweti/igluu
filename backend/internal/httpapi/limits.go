package httpapi

import (
	"net/http"
	"net/netip"
	"sync"
	"time"

	"golang.org/x/time/rate"
)

type limitKey struct {
	subject string
	peer    netip.Addr
	origin  string
}

type limitEntry struct {
	bucket   *rate.Limiter
	lastSeen time.Time
}

type requestLimiter struct {
	mu       sync.Mutex
	global   *rate.Limiter
	overflow *rate.Limiter
	perKey   rate.Limit
	burst    int
	keys     map[limitKey]limitEntry
	lastGC   time.Time
}

func newRequestLimiter(global rate.Limit, globalBurst int, perKey rate.Limit, burst int) *requestLimiter {
	return &requestLimiter{
		global: rate.NewLimiter(global, globalBurst), overflow: rate.NewLimiter(perKey, burst),
		perKey: perKey, burst: burst, keys: make(map[limitKey]limitEntry),
	}
}

func (l *requestLimiter) allow(key limitKey) bool {
	now := time.Now()
	l.mu.Lock()
	defer l.mu.Unlock()

	if now.Sub(l.lastGC) >= time.Minute {
		for key, entry := range l.keys {
			if now.Sub(entry.lastSeen) >= 5*time.Minute {
				delete(l.keys, key)
			}
		}
		l.lastGC = now
	}

	entry, ok := l.keys[key]
	if !ok {
		if len(l.keys) >= 4096 {
			return l.overflow.AllowN(now, 1) && l.global.AllowN(now, 1)
		}
		entry.bucket = rate.NewLimiter(l.perKey, l.burst)
	}
	entry.lastSeen = now
	l.keys[key] = entry
	return entry.bucket.AllowN(now, 1) && l.global.AllowN(now, 1)
}

func rateLimited(w http.ResponseWriter) {
	w.Header().Set("Retry-After", "1")
	fail(w, http.StatusTooManyRequests, "Aguarde um instante e tente novamente.")
}
