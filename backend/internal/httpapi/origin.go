package httpapi

import (
	"net"
	"net/http"
	"net/netip"
	"net/url"
	"strings"
)

func loopbackHost(host string) bool {
	return host == "localhost" || net.ParseIP(host).IsLoopback()
}

func parsePublicOrigin(value string, allowLocalHTTP bool) *url.URL {
	origin, err := url.Parse(value)
	if err != nil || origin.Hostname() == "" || origin.User != nil ||
		(origin.Path != "" && origin.Path != "/") || origin.RawPath != "" ||
		origin.ForceQuery || origin.RawQuery != "" || strings.Contains(value, "#") {
		return nil
	}
	host := strings.ToLower(origin.Hostname())
	port := origin.Port()
	switch origin.Scheme {
	case "https":
		if port == "443" {
			port = ""
		}
	case "http":
		if !allowLocalHTTP || !loopbackHost(host) {
			return nil
		}
		if port == "80" {
			port = ""
		}
	default:
		return nil
	}
	if port != "" {
		origin.Host = net.JoinHostPort(host, port)
	} else if strings.Contains(host, ":") {
		origin.Host = "[" + host + "]"
	} else {
		origin.Host = host
	}
	origin.Path = ""
	return origin
}

func requestPeer(r *http.Request) netip.Addr {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return netip.Addr{}
	}
	addr, _ := netip.ParseAddr(host)
	return addr.Unmap()
}

func (h handler) allowsSessionOrigin(r *http.Request, value string) bool {
	local := !h.secureCookie && requestPeer(r).IsLoopback()
	origin := parsePublicOrigin(value, local)
	if origin == nil || origin.String() != value {
		return false
	}
	if h.publicOrigin != "" {
		return value == h.publicOrigin
	}
	if local {
		return loopbackHost(origin.Hostname())
	}
	requestOrigin := parsePublicOrigin("https://"+r.Host, false)
	return requestOrigin != nil && value == requestOrigin.String()
}

func (h handler) protectSession(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Values("Origin")
		fetchSite := r.Header.Values("Sec-Fetch-Site")
		allowed := len(fetchSite) == 0 ||
			(len(fetchSite) == 1 && (fetchSite[0] == "same-origin" || fetchSite[0] == "none"))
		if !allowed || len(origin) > 1 || (len(origin) == 1 && !h.allowsSessionOrigin(r, origin[0])) {
			fail(w, http.StatusForbidden, "Origem da solicitação não autorizada.")
			return
		}
		next(w, r)
	}
}
