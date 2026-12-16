package httpapi_test

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/iweti/igluu-platform/backend/internal/booking"
	"github.com/iweti/igluu-platform/backend/internal/httpapi"
	"github.com/iweti/igluu-platform/backend/internal/postgres"
)

func TestStaffLifecycleAndOwnerBooking(t *testing.T) {
	store := testStore(t)
	ctx := t.Context()
	const slug = "test-studio"
	const otherSlug = "other-studio"
	const initial = "initial-test-password"
	const changed = "new-test-password"
	setup := postgres.Setup{
		Business:      booking.Business{Slug: slug, Name: "Studio", OpensAt: 540, ClosesAt: 660, Weekdays: []int16{0, 1, 2, 3, 4, 5, 6}},
		OwnerEmail:    "owner@example.test",
		Services:      []postgres.ProvisionService{{Key: "corte", Service: booking.Service{Name: "Corte", Duration: 30}}},
		Professionals: []postgres.ProvisionProfessional{{Name: "Alex", ServiceKeys: []string{"corte"}}},
	}
	if err := store.Provision(ctx, setup, initial); err != nil {
		t.Fatal(err)
	}
	other := setup
	other.Business = booking.Business{Slug: otherSlug, Name: "Outra empresa"}
	other.OwnerEmail = "other-owner@example.test"
	other.OwnerTemporaryPassword = true
	other.AgendaUnconfigured = true
	other.Services = nil
	other.Professionals = nil
	if err := store.Provision(ctx, other, initial); err != nil {
		t.Fatal(err)
	}
	handler, err := httpapi.New(store, true, "https://igluu.example.test", false)
	if err != nil {
		t.Fatal(err)
	}
	send := func(method, path string, input any, cookie *http.Cookie, status int) *httptest.ResponseRecorder {
		t.Helper()
		var body bytes.Buffer
		if input != nil {
			if err := json.NewEncoder(&body).Encode(input); err != nil {
				t.Fatal(err)
			}
		}
		request := httptest.NewRequest(method, path, &body)
		request.Header.Set("Content-Type", "application/json")
		request.Header.Set("Origin", "https://igluu.example.test")
		if cookie != nil {
			request.AddCookie(cookie)
		}
		response := httptest.NewRecorder()
		handler.ServeHTTP(response, request)
		if response.Code != status {
			t.Fatalf("%s %s: HTTP %d, esperado %d: %s", method, path, response.Code, status, response.Body)
		}
		return response
	}
	readJSON := func(response *httptest.ResponseRecorder, dest any) {
		t.Helper()
		if err := json.Unmarshal(response.Body.Bytes(), dest); err != nil {
			t.Fatal(err)
		}
	}
	login := func(email, password string, expectedRestricted bool) *http.Cookie {
		t.Helper()
		response := send("POST", "/v1/session", map[string]string{"email": email, "password": password}, nil, 200)
		var result map[string]bool
		readJSON(response, &result)
		if result["passwordChangeRequired"] != expectedRestricted {
			t.Fatalf("estado de troca da senha: %v", result)
		}
		return response.Result().Cookies()[0]
	}
	owner := login(setup.OwnerEmail, initial, false)
	restrictedOwner := login(other.OwnerEmail, initial, true)
	send("GET", "/v1/session", nil, restrictedOwner, 401)
	otherOwner := send("POST", "/v1/session/password", map[string]string{"password": changed}, restrictedOwner, 200).Result().Cookies()[0]
	otherSchedule := "/v1/owner/businesses/" + otherSlug + "/schedule"
	initialAgenda := booking.InitialAgenda{
		Service: "Consulta", Professional: "Profissional", Duration: 30, PriceCents: 5000,
		OpensAt: 540, ClosesAt: 660, Weekdays: []int16{1, 2, 3, 4, 5},
	}
	send("POST", otherSchedule, initialAgenda, owner, 404)
	send("POST", otherSchedule, initialAgenda, otherOwner, 201)
	send("POST", otherSchedule, initialAgenda, otherOwner, 409)
	otherCatalog, err := store.Catalog(ctx, otherSlug)
	if err != nil || otherCatalog.Business.OpensAt != 540 || len(otherCatalog.Services) != 1 ||
		len(otherCatalog.Professionals) != 1 || len(otherCatalog.Professionals[0].ServiceIDs) != 1 {
		t.Fatalf("catálogo inicial inválido: %+v, %v", otherCatalog, err)
	}
	ownerPath := "/v1/owner/businesses/" + slug
	accessPath := "/v1/panel/businesses/" + slug + "/access"
	staffPath := ownerPath + "/staff"
	employee := map[string]string{"name": "Pessoa de teste", "email": "staff@example.test", "password": initial}
	var access booking.PanelAccess
	readJSON(send("GET", accessPath, nil, owner, 200), &access)
	if access.StaffEnabled || access.HasStaff {
		t.Fatalf("empresa nova deveria iniciar sem contas habilitadas: %+v", access)
	}
	send("POST", staffPath, employee, owner, 403)
	if err := store.SetStaffEnabled(ctx, slug, true); err != nil {
		t.Fatal(err)
	}
	send("POST", staffPath, employee, owner, 201)
	send("POST", staffPath, employee, owner, 409)
	restricted := login(employee["email"], initial, true)
	send("GET", ownerPath+"/agenda", nil, restricted, 401)
	send("GET", "/v1/session/password", nil, restricted, 200)
	endpoint := "/v1/session/password"
	send("POST", endpoint, map[string]string{"password": initial}, restricted, 400)
	response := send("POST", endpoint, map[string]string{"password": changed}, restricted, 200)
	staff := response.Result().Cookies()[0]
	send("GET", endpoint, nil, restricted, 401)
	send("POST", "/v1/session", map[string]string{"email": employee["email"], "password": initial}, nil, 401)
	send("GET", "/v1/owner/businesses/"+otherSlug+"/agenda", nil, staff, 404)
	send("GET", staffPath, nil, staff, 404)
	send("POST", ownerPath+"/appointments", nil, staff, 404)
	catalog, err := store.Catalog(ctx, slug)
	if err != nil {
		t.Fatal(err)
	}
	date := time.Now().In(booking.BusinessLocation).AddDate(0, 0, 1).Format(time.DateOnly)
	request := booking.Request{
		RequestID: "00000000-0000-4000-8000-000000000001",
		ServiceID: catalog.Services[0].ID, ProfessionalID: catalog.Professionals[0].ID,
		Date: date, Time: "09:00", Customer: booking.Customer{Name: "Cliente de teste", Phone: "11999990001"},
	}
	send("POST", "/v1/public/businesses/"+slug+"/appointments", request, nil, 404)
	send("POST", ownerPath+"/appointments", request, owner, 201)
	send("POST", ownerPath+"/appointments", request, owner, 201)
	var agenda []booking.AgendaItem
	readJSON(send("GET", ownerPath+"/agenda?date="+date, nil, staff, 200), &agenda)
	if len(agenda) != 1 || agenda[0].CustomerName != request.Customer.Name {
		t.Fatalf("agenda do funcionário: %+v", agenda)
	}
	changePath := ownerPath + "/appointments/" + agenda[0].ID
	change := booking.AppointmentChange{Action: "reschedule", Date: date, Time: "09:30"}
	send("PATCH", changePath, change, staff, 404)
	send("PATCH", changePath, change, otherOwner, 404)
	send("PATCH", "/v1/owner/businesses/"+otherSlug+"/appointments/"+agenda[0].ID, change, owner, 404)
	send("PATCH", changePath, change, nil, 401)
	send("PATCH", changePath, change, owner, 200)
	readJSON(send("GET", ownerPath+"/agenda?date="+date, nil, staff, 200), &agenda)
	if len(agenda) != 1 || agenda[0].Time != "09:30" {
		t.Fatalf("agenda após remarcar: %+v", agenda)
	}
	request.RequestID = "00000000-0000-4000-8000-000000000002"
	send("POST", ownerPath+"/appointments", request, owner, 201)
	change.Time = "09:00"
	send("PATCH", changePath, change, owner, 409)
	cancel := booking.AppointmentChange{Action: "cancel"}
	send("PATCH", changePath, cancel, owner, 200)
	send("PATCH", changePath, cancel, owner, 200)
	send("PATCH", changePath, change, owner, 409)
	readJSON(send("GET", ownerPath+"/agenda?date="+date, nil, staff, 200), &agenda)
	if len(agenda) != 2 || agenda[1].Status != "canceled" || agenda[1].Time != "09:30" {
		t.Fatalf("histórico após cancelar: %+v", agenda)
	}
	request.RequestID = "00000000-0000-4000-8000-000000000003"
	request.Time = "09:30"
	send("POST", ownerPath+"/appointments", request, owner, 201)
	if err := store.SetStaffEnabled(ctx, slug, false); err != nil {
		t.Fatal(err)
	}
	readJSON(send("GET", accessPath, nil, owner, 200), &access)
	if access.StaffEnabled || !access.HasStaff {
		t.Fatalf("desabilitar criação deve preservar a lista: %+v", access)
	}
	send("POST", staffPath, employee, owner, 403)
	send("GET", ownerPath+"/agenda", nil, staff, 200)
}
