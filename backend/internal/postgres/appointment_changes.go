package postgres

import (
	"context"
	"errors"
	"time"

	"github.com/iweti/igluu-platform/backend/internal/booking"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

func (s Store) ChangeAppointment(ctx context.Context, userID, slug, id string, change booking.AppointmentChange) error {
	if !booking.UUID.MatchString(id) || !change.Valid() {
		return booking.ErrInvalid
	}
	return pgx.BeginFunc(ctx, s.DB, func(tx pgx.Tx) error {
		var business booking.Business
		var start, end time.Time
		var status string
		err := tx.QueryRow(ctx, `
			SELECT b.id, b.opens_at, b.closes_at, b.weekdays, a.starts_at, a.ends_at, a.status
			FROM appointments a
			JOIN businesses b ON b.id = a.business_id
			JOIN business_memberships m ON m.business_id = b.id AND m.user_id = $1 AND m.role = 'owner'
			WHERE b.slug = $2 AND a.id = $3
			FOR UPDATE OF a FOR SHARE OF b, m`,
			userID, slug, id).Scan(&business.ID, &business.OpensAt, &business.ClosesAt, &business.Weekdays,
			&start, &end, &status)
		if err != nil {
			return notFound(err)
		}
		if change.Action == "cancel" && status == "canceled" {
			return nil
		}
		if status != "scheduled" && status != "confirmed" {
			return booking.ErrAppointmentState
		}
		if change.Action == "cancel" {
			_, err = tx.Exec(ctx, "UPDATE appointments SET status = 'canceled' WHERE business_id = $1 AND id = $2", business.ID, id)
			return err
		}
		local := start.In(booking.BusinessLocation)
		if local.Format(time.DateOnly) == change.Date && local.Format("15:04") == change.Time {
			return nil
		}
		interval, err := booking.RescheduleInterval(change, business, int(end.Sub(start).Minutes()), time.Now())
		if err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `
			UPDATE appointments SET starts_at = $3, ends_at = $4 WHERE business_id = $1 AND id = $2`,
			business.ID, id, interval.Start, interval.End)
		var databaseError *pgconn.PgError
		if errors.As(err, &databaseError) && databaseError.Code == "23P01" {
			return booking.ErrConflict
		}
		return err
	})
}
