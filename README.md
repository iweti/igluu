# igluu

Igluu reúne uma vitrine institucional em Astro, sites demonstrativos em Angular e uma API Go com PostgreSQL. Para testar localmente, tenha Docker Compose, Go e Node.js.

```sh
make setup
make dev SITE=studio-aurora
```

`make setup` prepara as contas de teste. `make dev` inicia o PostgreSQL local, a API e o Angular na porta 4200. Para abrir a vitrine Astro na porta 4321, rode `make -C apps/portfolio dev` em outro terminal.

A rota `/admin` de cada empresa usa a API Go. [Configuração do banco, da API e dos painéis](https://github.com/iweti/iweti-obsidian/blob/main/Igluu/Operacoes/Executar%20paineis%20Angular.md).

A arquitetura e as decisões ficam no [vault iweti-obsidian](https://github.com/iweti/iweti-obsidian/blob/main/Igluu/Igluu-platform/Igluu-platform.md).
