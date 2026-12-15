.PHONY: dev front web backend setup stop-db

# Use SITE para escolher a empresa em setup, dev, web ou front.
# SITE=studio-aurora          Studio Aurora
# SITE=aurora-jardins         Aurora Jardins
# Sem SITE, os dois sites ficam disponíveis.
export SITE

# Sobe Next.js (3000), API Go e PostgreSQL.
# make dev SITE=studio-aurora
dev:
	@node scripts/local.mjs dev

# Sobe só a vitrine institucional Astro (4321).
front:
	@$(MAKE) -C apps/portfolio dev

# Sobe só o Next.js (3000). Os painéis precisam da API.
# make web SITE=aurora-jardins
web:
	@node scripts/local.mjs web

# Sobe só a API Go (8080) e o PostgreSQL (5432).
backend:
	@node scripts/local.mjs backend

# Prepara o banco e as contas de demonstração.
# make setup SITE=studio-aurora
setup:
	@node scripts/local.mjs setup

# Para o PostgreSQL e preserva os dados.
stop-db:
	@node scripts/local.mjs stop-db
