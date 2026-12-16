package httpapi

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"net/http"
	"net/mail"
	"strings"
	"time"

	"github.com/iweti/igluu-platform/backend/internal/auth"
	"github.com/iweti/igluu-platform/backend/internal/booking"
)

func (h handler) panelAccess(w http.ResponseWriter, r *http.Request) {
	if user, ok := h.loggedIn(w, r); ok {
		access, err := h.store.PanelAccess(r.Context(), user, r.PathValue("slug"))
		respond(w, access, err, http.StatusOK)
		return
	}
}

func (h handler) owner(w http.ResponseWriter, r *http.Request) (string, booking.PanelAccess, bool) {
	user, ok := h.loggedIn(w, r)
	if !ok {
		return "", booking.PanelAccess{}, false
	}
	access, err := h.store.PanelAccess(r.Context(), user, r.PathValue("slug"))
	if err == nil && access.Role != "owner" {
		err = booking.ErrNotFound
	}
	if err != nil {
		respond(w, nil, err, http.StatusOK)
		return "", booking.PanelAccess{}, false
	}
	return user, access, true
}

func (h handler) listStaff(w http.ResponseWriter, r *http.Request) {
	if user, _, ok := h.owner(w, r); ok {
		staff, err := h.store.Staff(r.Context(), user, r.PathValue("slug"))
		respond(w, staff, err, http.StatusOK)
	}
}

func (h handler) createStaff(w http.ResponseWriter, r *http.Request) {
	user, access, ok := h.owner(w, r)
	if !ok {
		return
	}
	if !access.StaffEnabled {
		fail(w, http.StatusForbidden, "A criação de contas está desabilitada para esta empresa.")
		return
	}
	var input struct {
		Name     string `json:"name"`
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if !decode(w, r, &input) {
		return
	}
	input.Name = strings.TrimSpace(input.Name)
	input.Email = strings.ToLower(strings.TrimSpace(input.Email))
	address, err := mail.ParseAddress(input.Email)
	if err != nil || address.Address != input.Email || len(input.Email) > 254 ||
		input.Name == "" || len(input.Name) > 120 || !validPassword(input.Password) {
		fail(w, http.StatusBadRequest, "Confira o nome, e-mail e senha inicial.")
		return
	}
	if !h.loginLimit.allow(limitKey{subject: user, peer: requestPeer(r), origin: h.publicOrigin}) {
		rateLimited(w)
		return
	}
	salt, hash, err := auth.NewPassword(input.Password)
	if err == nil {
		err = h.store.CreateStaff(r.Context(), user, r.PathValue("slug"), input.Name, input.Email, salt, hash)
	}
	if errors.Is(err, booking.ErrConflict) {
		fail(w, http.StatusConflict, "Não foi possível cadastrar uma nova conta com este e-mail.")
		return
	}
	respond(w, map[string]bool{"ok": true}, err, http.StatusCreated)
}

func (h handler) createAppointment(w http.ResponseWriter, r *http.Request) {
	if _, _, ok := h.owner(w, r); ok {
		h.reserve(w, r)
	}
}

func (h handler) changeAppointment(w http.ResponseWriter, r *http.Request) {
	user, ok := h.loggedIn(w, r)
	if !ok {
		return
	}
	var change booking.AppointmentChange
	if !decode(w, r, &change) {
		return
	}
	err := h.store.ChangeAppointment(r.Context(), user, r.PathValue("slug"), r.PathValue("id"), change)
	respond(w, map[string]bool{"ok": true}, err, http.StatusOK)
}

func (h handler) configureAgenda(w http.ResponseWriter, r *http.Request) {
	user, ok := h.loggedIn(w, r)
	if !ok {
		return
	}
	var agenda booking.InitialAgenda
	if !decode(w, r, &agenda) {
		return
	}
	respond(w, map[string]bool{"ok": true}, h.store.ConfigureAgenda(r.Context(), user, r.PathValue("slug"), agenda), http.StatusCreated)
}

func validPassword(password string) bool {
	return len(password) >= 12 && len(password) <= 256
}

func (h handler) changeTemporaryPassword(w http.ResponseWriter, r *http.Request) {
	session := sessionHash(r)
	if session == nil {
		fail(w, http.StatusUnauthorized, "Entre novamente com a senha inicial.")
		return
	}
	var input struct {
		Password string `json:"password"`
	}
	if !decode(w, r, &input) {
		return
	}
	if !validPassword(input.Password) {
		fail(w, http.StatusBadRequest, "Use uma senha de 12 a 256 bytes.")
		return
	}
	oldSalt, oldHash, err := h.store.TemporarySession(r.Context(), session)
	if errors.Is(err, booking.ErrNotFound) {
		fail(w, http.StatusUnauthorized, "Entre novamente com a senha inicial.")
		return
	}
	if err != nil {
		respond(w, nil, err, http.StatusOK)
		return
	}
	if !h.loginLimit.allow(limitKey{subject: string(session), peer: requestPeer(r), origin: h.publicOrigin}) {
		rateLimited(w)
		return
	}
	if auth.VerifyPassword(input.Password, oldSalt, oldHash) {
		fail(w, http.StatusBadRequest, "Escolha uma senha diferente da inicial.")
		return
	}
	salt, hash, err := auth.NewPassword(input.Password)
	var token [32]byte
	if err == nil {
		_, err = rand.Read(token[:])
	}
	if err == nil {
		newHash := sha256.Sum256(token[:])
		err = h.store.ReplaceTemporaryPassword(r.Context(), session, salt, hash, newHash[:], time.Now().Add(sessionDuration))
	}
	if errors.Is(err, booking.ErrNotFound) {
		fail(w, http.StatusUnauthorized, "Entre novamente com sua senha.")
		return
	}
	if err != nil {
		respond(w, nil, err, http.StatusOK)
		return
	}
	http.SetCookie(w, h.cookie(auth.SessionCookie, base64.RawURLEncoding.EncodeToString(token[:]), int(sessionDuration/time.Second)))
	h.clearLegacyCookie(w, r)
	write(w, http.StatusOK, map[string]bool{"ok": true})
}

func (h handler) ownerSlots(w http.ResponseWriter, r *http.Request) {
	if _, _, ok := h.owner(w, r); ok {
		h.slots(w, r)
	}
}

func (h handler) temporaryPasswordStatus(w http.ResponseWriter, r *http.Request) {
	_, _, err := h.store.TemporarySession(r.Context(), sessionHash(r))
	if errors.Is(err, booking.ErrNotFound) {
		fail(w, http.StatusUnauthorized, "Entre para trocar a senha.")
		return
	}
	respond(w, map[string]bool{"passwordChangeRequired": true}, err, http.StatusOK)
}
