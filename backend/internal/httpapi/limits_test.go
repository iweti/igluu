package httpapi

import (
	"net/netip"
	"testing"
)

func TestRequestLimiterIsolatesKeysWithinGlobalBudget(t *testing.T) {
	limiter := newRequestLimiter(0, 3, 0, 1)
	aurora := limitKey{subject: "aurora", peer: netip.MustParseAddr("192.0.2.1")}
	jardins := limitKey{subject: "jardins", peer: aurora.peer}
	anotherPeer := limitKey{subject: "aurora", peer: netip.MustParseAddr("192.0.2.2")}
	if !limiter.allow(aurora) || limiter.allow(aurora) {
		t.Fatal("a chave deve ter sua própria cota")
	}
	if !limiter.allow(jardins) || !limiter.allow(anotherPeer) {
		t.Fatal("outra conta ou origem deve conservar sua cota")
	}
	if limiter.allow(limitKey{subject: "terceira", peer: aurora.peer}) {
		t.Fatal("a cota global deve proteger o total de solicitações")
	}
}
