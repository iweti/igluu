package command

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"syscall"
	"time"

	"github.com/iweti/igluu-platform/backend/internal/httpapi"
	"github.com/iweti/igluu-platform/backend/internal/postgres"
	"github.com/jackc/pgx/v5/pgxpool"
)

func Main(args []string) {
	if err := run(args); err != nil {
		slog.Error("igluu", "error", err)
		os.Exit(1)
	}
}

func run(args []string) error {
	if len(args) == 0 && os.Getenv("PORT") != "" {
		args = []string{"serve"}
	}
	if !(len(args) == 1 && (args[0] == "serve" || args[0] == "migrate" || args[0] == "provision")) &&
		!(len(args) == 3 && args[0] == "staff-accounts" && (args[2] == "on" || args[2] == "off")) {
		return errors.New("uso: igluu serve|migrate|provision ou igluu staff-accounts <slug> on|off")
	}
	databaseURL := config("DATABASE_URL")
	if databaseURL == "" {
		return errors.New("configure IGLUU_DATABASE_URL")
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	setupCtx, cancel := context.WithTimeout(ctx, 30*time.Second)
	defer cancel()
	pool, err := pgxpool.New(setupCtx, databaseURL)
	if err != nil {
		return errors.New("IGLUU_DATABASE_URL inválida")
	}
	defer pool.Close()
	if err := pool.Ping(setupCtx); err != nil {
		return errors.New("não foi possível conectar ao PostgreSQL")
	}
	store := postgres.Store{DB: pool}
	switch args[0] {
	case "migrate":
		return store.Migrate(setupCtx)
	case "staff-accounts":
		return store.SetStaffEnabled(setupCtx, args[1], args[2] == "on")
	case "provision":
		var data postgres.Setup
		decoder := json.NewDecoder(io.LimitReader(os.Stdin, 1<<20))
		decoder.DisallowUnknownFields()
		if err := decoder.Decode(&data); err != nil || decoder.Decode(new(any)) != io.EOF {
			return errors.New("envie a configuração do negócio em JSON pela entrada padrão")
		}
		return store.Provision(setupCtx, data, config("OWNER_PASSWORD"))
	}

	address := config("LISTEN_ADDR")
	if address == "" {
		address = "127.0.0.1:8080"
		if port := os.Getenv("PORT"); port != "" {
			address = net.JoinHostPort("0.0.0.0", port)
		}
	}
	secureCookie := true
	if value := config("COOKIE_SECURE"); value != "" {
		secureCookie, err = strconv.ParseBool(value)
		if err != nil {
			return errors.New("IGLUU_COOKIE_SECURE deve ser true ou false")
		}
	}
	if !secureCookie {
		host, _, err := net.SplitHostPort(address)
		if err != nil || !net.ParseIP(host).IsLoopback() {
			return errors.New("IGLUU_COOKIE_SECURE=false exige um endereço de loopback em IGLUU_LISTEN_ADDR")
		}
	}
	publicBooking := true
	if value := config("PUBLIC_BOOKING"); value != "" {
		publicBooking, err = strconv.ParseBool(value)
		if err != nil {
			return errors.New("IGLUU_PUBLIC_BOOKING deve ser true ou false")
		}
	}
	handler, err := httpapi.New(store, secureCookie, config("PUBLIC_ORIGIN"), publicBooking)
	if err != nil {
		return err
	}
	server := &http.Server{
		Addr: address, Handler: handler,
		ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 10 * time.Second,
		WriteTimeout: 15 * time.Second, IdleTimeout: 60 * time.Second,
	}
	go func() {
		<-ctx.Done()
		shutdown, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		if err := server.Shutdown(shutdown); err != nil {
			slog.Error("encerramento HTTP", "error", err)
		}
	}()
	slog.Info("API igluu", "address", address)
	if err := server.ListenAndServe(); !errors.Is(err, http.ErrServerClosed) {
		return fmt.Errorf("servidor HTTP: %w", err)
	}
	return nil
}

func config(name string) string {
	if value, ok := os.LookupEnv("IGLUU_" + name); ok {
		return value
	}
	return os.Getenv("BOOKINFY_" + name)
}
