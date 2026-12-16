package postgres

import (
	"context"
	"errors"
	"fmt"
	"net/mail"
	"slices"
	"strings"

	"github.com/iweti/igluu-platform/backend/internal/auth"
	"github.com/iweti/igluu-platform/backend/internal/booking"
	"github.com/jackc/pgx/v5"
)

type ProvisionService struct {
	booking.Service
	Key string `json:"key"`
}

type ProvisionProfessional struct {
	Name        string   `json:"name"`
	Specialty   string   `json:"specialty"`
	ServiceKeys []string `json:"serviceKeys"`
}

type Setup struct {
	StaffAccountsEnabled   bool                    `json:"staffAccountsEnabled,omitempty"`
	OwnerTemporaryPassword bool                    `json:"ownerTemporaryPassword,omitempty"`
	AgendaUnconfigured     bool                    `json:"agendaUnconfigured,omitempty"`
	Business               booking.Business        `json:"business"`
	OwnerEmail             string                  `json:"ownerEmail"`
	Services               []ProvisionService      `json:"services"`
	Professionals          []ProvisionProfessional `json:"professionals"`
}

func (s Store) Provision(ctx context.Context, setup Setup, password string) error {
	b := setup.Business
	email := strings.ToLower(strings.TrimSpace(setup.OwnerEmail))
	address, err := mail.ParseAddress(email)
	if err != nil || address.Address != email || len(email) > 254 || len(password) < 12 || len(password) > 256 {
		return errors.New("informe um e-mail e uma senha de 12 a 256 bytes")
	}
	if !booking.Slug.MatchString(b.Slug) || len(b.Slug) > 63 || strings.TrimSpace(b.Name) == "" {
		return errors.New("informe o negócio")
	}
	if setup.AgendaUnconfigured {
		if b.OpensAt != 0 || b.ClosesAt != 0 || len(b.Weekdays) != 0 || len(setup.Services) != 0 || len(setup.Professionals) != 0 {
			return errors.New("a agenda inicial deve começar sem expediente e catálogo")
		}
		b.Weekdays = []int16{}
	} else if !validSchedule(b.OpensAt, b.ClosesAt, b.Weekdays) || len(setup.Services) == 0 || len(setup.Professionals) == 0 {
		return errors.New("informe o negócio, expediente, serviços e profissionais")
	}
	salt, passwordHash, err := auth.NewPassword(password)
	if err != nil {
		return err
	}
	return pgx.BeginFunc(ctx, s.DB, func(tx pgx.Tx) error {
		var businessID, userID string
		if err := tx.QueryRow(ctx, `
			INSERT INTO businesses (slug, name, address, city, opens_at, closes_at, weekdays, staff_accounts_enabled)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
			b.Slug, b.Name, b.Address, b.City, b.OpensAt, b.ClosesAt, b.Weekdays, setup.StaffAccountsEnabled).Scan(&businessID); err != nil {
			return err
		}
		err := tx.QueryRow(ctx, `
			INSERT INTO users (email, password_salt, password_hash, temporary_password) VALUES ($1, $2, $3, $4)
			ON CONFLICT (email) DO NOTHING RETURNING id`, email, salt, passwordHash, setup.OwnerTemporaryPassword).Scan(&userID)
		if err == pgx.ErrNoRows {
			// Preserve credentials when provisioning another business for an existing owner.
			var currentSalt, currentHash []byte
			if err := tx.QueryRow(ctx, "SELECT id, password_salt, password_hash FROM users WHERE email = $1 AND NOT temporary_password", email).
				Scan(&userID, &currentSalt, &currentHash); err != nil {
				return err
			}
			if !auth.VerifyPassword(password, currentSalt, currentHash) {
				return errors.New("a senha informada diverge da conta existente")
			}
		} else if err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, "INSERT INTO business_memberships (user_id, business_id, role) VALUES ($1, $2, 'owner')",
			userID, businessID); err != nil {
			return err
		}

		return insertCatalog(ctx, tx, businessID, setup.Services, setup.Professionals)
	})
}

func validSchedule(opensAt, closesAt int, weekdays []int16) bool {
	return opensAt >= 0 && closesAt < 1440 && closesAt > opensAt && len(weekdays) > 0 &&
		!slices.ContainsFunc(weekdays, func(day int16) bool { return day < 0 || day > 6 })
}

func insertCatalog(ctx context.Context, tx pgx.Tx, businessID string, initialServices []ProvisionService, professionals []ProvisionProfessional) error {
	services := make(map[string]string, len(initialServices))
	for _, service := range initialServices {
		if service.Key == "" || services[service.Key] != "" || strings.TrimSpace(service.Name) == "" ||
			service.Duration < 15 || service.Duration > 480 || service.PriceCents < 0 {
			return fmt.Errorf("serviço inválido ou chave repetida: %q", service.Key)
		}
		var id string
		if err := tx.QueryRow(ctx, `
				INSERT INTO services (business_id, name, description, category, duration_minutes, price_cents)
				VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
			businessID, service.Name, service.Description, service.Category, service.Duration, service.PriceCents).Scan(&id); err != nil {
			return err
		}
		services[service.Key] = id
	}

	for _, professional := range professionals {
		if strings.TrimSpace(professional.Name) == "" || len(professional.ServiceKeys) == 0 {
			return errors.New("informe nome e serviços de cada profissional")
		}
		var id string
		if err := tx.QueryRow(ctx, "INSERT INTO professionals (business_id, name, specialty) VALUES ($1, $2, $3) RETURNING id",
			businessID, professional.Name, professional.Specialty).Scan(&id); err != nil {
			return err
		}
		for _, key := range professional.ServiceKeys {
			serviceID := services[key]
			if serviceID == "" {
				return fmt.Errorf("serviço desconhecido: %q", key)
			}
			if _, err := tx.Exec(ctx, "INSERT INTO professional_services (business_id, professional_id, service_id) VALUES ($1, $2, $3)",
				businessID, id, serviceID); err != nil {
				return err
			}
		}
	}
	return nil
}

func (s Store) ConfigureAgenda(ctx context.Context, user, slug string, agenda booking.InitialAgenda) error {
	agenda.Service = strings.TrimSpace(agenda.Service)
	agenda.Professional = strings.TrimSpace(agenda.Professional)
	if !validSchedule(agenda.OpensAt, agenda.ClosesAt, agenda.Weekdays) ||
		agenda.Duration < 15 || agenda.Duration > 480 || agenda.Duration > agenda.ClosesAt-agenda.OpensAt ||
		agenda.PriceCents < 0 || agenda.PriceCents > 999999999 ||
		agenda.Service == "" || len(agenda.Service) > 160 || agenda.Professional == "" || len(agenda.Professional) > 160 {
		return booking.ErrInvalid
	}
	return pgx.BeginFunc(ctx, s.DB, func(tx pgx.Tx) error {
		var businessID string
		var closesAt int
		err := tx.QueryRow(ctx, `
			SELECT b.id, b.closes_at FROM businesses b
			JOIN business_memberships m ON m.business_id = b.id AND m.user_id = $1 AND m.role = 'owner'
			WHERE b.slug = $2 FOR UPDATE OF b FOR SHARE OF m`, user, slug).Scan(&businessID, &closesAt)
		if err != nil {
			return notFound(err)
		}
		if closesAt != 0 {
			return booking.ErrAgendaConfigured
		}
		if _, err := tx.Exec(ctx, "UPDATE businesses SET opens_at = $2, closes_at = $3, weekdays = $4 WHERE id = $1",
			businessID, agenda.OpensAt, agenda.ClosesAt, agenda.Weekdays); err != nil {
			return err
		}
		services := []ProvisionService{{Key: "initial", Service: booking.Service{
			Name: agenda.Service, Duration: agenda.Duration, PriceCents: agenda.PriceCents,
		}}}
		professionals := []ProvisionProfessional{{Name: agenda.Professional, ServiceKeys: []string{"initial"}}}
		return insertCatalog(ctx, tx, businessID, services, professionals)
	})
}
