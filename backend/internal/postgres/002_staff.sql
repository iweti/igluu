ALTER TABLE businesses ADD COLUMN staff_accounts_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE users
    ADD COLUMN display_name text NOT NULL DEFAULT '',
    ADD COLUMN temporary_password boolean NOT NULL DEFAULT false;
ALTER TABLE business_memberships DROP CONSTRAINT business_memberships_role_check;
ALTER TABLE business_memberships ADD CHECK (role IN ('owner', 'staff'));
ALTER TABLE sessions ADD COLUMN password_change_only boolean NOT NULL DEFAULT false;
