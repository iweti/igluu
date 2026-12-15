# igluu

Igluu reúne uma vitrine institucional em Astro, sites demonstrativos em Next.js com Node.js e Tailwind CSS e uma API Go com PostgreSQL. Para testar localmente, tenha Docker Compose, Go e Node.js 22.18 ou superior.

```sh
make setup
make dev SITE=studio-aurora
```

`make setup` prepara as contas de teste. `make dev` inicia o PostgreSQL local, a API e o Next.js na porta 3000. Use `make front` para abrir só a vitrine Astro na porta 4321 (requer Bun), `make web` para iniciar só o Next.js e `make backend` para iniciar a API e o banco. O [Makefile](Makefile) lista as opções de `SITE`.

A rota `/admin` de cada empresa usa a API Go. [Configuração do banco, da API e dos painéis](https://github.com/iweti/iweti-obsidian/blob/main/Igluu/Operacoes/Executar%20paineis%20Next.js.md).

A arquitetura e as decisões ficam no [vault iweti-obsidian](https://github.com/iweti/iweti-obsidian/blob/main/Igluu/Igluu-platform/Igluu-platform.md).
