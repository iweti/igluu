package postgres

import (
	"context"
	"time"

	"github.com/iweti/igluu-platform/backend/internal/booking"
	"github.com/jackc/pgx/v5"
)

func (s Store) PanelAccess(ctx context.Context, userID, slug string) (booking.PanelAccess, error) {
	var result booking.PanelAccess
	err := s.DB.QueryRow(ctx, `
		SELECT m.role, b.name, b.staff_accounts_enabled,
			EXISTS (SELECT FROM business_memberships staff WHERE staff.business_id = b.id AND staff.role = 'staff')
		FROM businesses b JOIN business_memberships m ON m.business_id = b.id
		WHERE b.slug = $1 AND m.user_id = $2`, slug, userID).
		Scan(&result.Role, &result.BusinessName, &result.StaffEnabled, &result.HasStaff)
	if result.Role != "owner" {
		result.StaffEnabled = false
		result.HasStaff = false
	}
	return result, notFound(err)
}

func (s Store) Staff(ctx context.Context, owner, slug string) ([]booking.StaffAccount, error) {
	rows, err := s.DB.Query(ctx, `
		SELECT u.display_name, u.email, u.temporary_password
		FROM businesses b JOIN business_memberships m ON m.business_id = b.id
		JOIN users u ON u.id = m.user_id
		JOIN business_memberships o ON o.business_id = b.id AND o.user_id = $2 AND o.role = 'owner'
		WHERE b.slug = $1 AND m.role = 'staff'
		ORDER BY u.display_name, u.email`, slug, owner)
	if err != nil {
		return nil, err
	}
	staff := []booking.StaffAccount{}
	defer rows.Close()
	for rows.Next() {
		var account booking.StaffAccount
		if err := rows.Scan(&account.Name, &account.Email, &account.PasswordPending); err != nil {
			return nil, err
		}
		staff = append(staff, account)
	}
	return staff, rows.Err()
}

func (s Store) CreateStaff(ctx context.Context, owner, slug, name, email string, salt, hash []byte) error {
	return pgx.BeginFunc(ctx, s.DB, func(tx pgx.Tx) error {
		var businessID, userID string
		err := tx.QueryRow(ctx, `
			SELECT b.id FROM businesses b JOIN business_memberships m ON m.business_id = b.id
			WHERE b.slug = $1 AND m.user_id = $2 AND m.role = 'owner' AND b.staff_accounts_enabled
			FOR UPDATE OF b, m`, slug, owner).Scan(&businessID)
		if err != nil {
			return notFound(err)
		}
		err = tx.QueryRow(ctx, `
			INSERT INTO users (email, display_name, password_salt, password_hash, temporary_password)
			VALUES ($1, $2, $3, $4, true)
			ON CONFLICT (email) DO NOTHING RETURNING id`, email, name, salt, hash).Scan(&userID)
		if err == pgx.ErrNoRows {
			return booking.ErrConflict
		}
		if err != nil {
			return err
		}
		_, err = tx.Exec(ctx, "INSERT INTO business_memberships (user_id, business_id, role) VALUES ($1, $2, 'staff')", userID, businessID)
		return err
	})
}

func (s Store) SetStaffEnabled(ctx context.Context, slug string, enabled bool) error {
	result, err := s.DB.Exec(ctx, "UPDATE businesses SET staff_accounts_enabled = $2 WHERE slug = $1", slug, enabled)
	if err == nil && result.RowsAffected() == 0 {
		return booking.ErrNotFound
	}
	return err
}

func (s Store) TemporarySession(ctx context.Context, session []byte) ([]byte, []byte, error) {
	var salt, hash []byte
	err := s.DB.QueryRow(ctx, `
		SELECT u.password_salt, u.password_hash FROM sessions s JOIN users u ON u.id = s.user_id
		WHERE s.token_hash = $1 AND s.expires_at > now() AND s.password_change_only
		  AND u.temporary_password`, session).Scan(&salt, &hash)
	return salt, hash, notFound(err)
}

func (s Store) ReplaceTemporaryPassword(ctx context.Context, session, salt, hash, replacement []byte, expiry time.Time) error {
	var token []byte
	err := s.DB.QueryRow(ctx, `
		WITH changed AS (
			UPDATE users u SET password_salt = $2, password_hash = $3, temporary_password = false
			FROM sessions s WHERE u.id = s.user_id AND s.token_hash = $1 AND s.expires_at > now()
			  AND s.password_change_only AND u.temporary_password
			RETURNING u.id
		), revoked AS (
			DELETE FROM sessions WHERE user_id IN (SELECT id FROM changed)
		)
		INSERT INTO sessions (user_id, token_hash, expires_at)
		SELECT id, $4, $5 FROM changed RETURNING token_hash`, session, salt, hash, replacement, expiry).Scan(&token)
	return notFound(err)
}
