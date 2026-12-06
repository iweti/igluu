.PHONY: dev setup stop-db

export SITE

dev:
	@node scripts/local.mjs dev

setup:
	@node scripts/local.mjs setup

stop-db:
	@node scripts/local.mjs stop-db
