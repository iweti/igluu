# igluu

Igluu reúne uma vitrine institucional em Astro, sites demonstrativos em Angular e uma API Go com PostgreSQL.

```sh
npm --prefix apps/web ci
npm --prefix apps/web start
```

O Angular abre em `http://127.0.0.1:4200`. Em outro terminal, rode `make -C apps/portfolio dev` e abra `http://127.0.0.1:4321` para navegar da vitrine aos dois sites.

A arquitetura e as decisões ficam no [vault iweti-obsidian](https://github.com/iweti/iweti-obsidian/blob/main/Igluu/Igluu-platform/Igluu-platform.md).
