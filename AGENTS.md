# igluu

A documentação oficial fica no [vault iweti-obsidian](https://github.com/iweti/iweti-obsidian), na nota [do projeto](https://github.com/iweti/iweti-obsidian/blob/main/igluu/igluu-platform/igluu-platform.md). No checkout irmão `../iweti-obsidian/`, procure a pasta Igluu e a nota da plataforma. Mantenha o README curto e as especificações no vault.

Antes de alterar o projeto, leia o índice do projeto e as notas relacionadas à mudança. O frontend usa dados fictícios no modo padrão. A Etapa 2 usa Go e PostgreSQL para agendamento e acesso do dono no modo `live`. As automações reais pertencem a etapas futuras.

Consulte o [Brain do Igluu-platform](https://github.com/iweti/iweti-obsidian/blob/main/igluu/igluu-platform/brain/brain.md) antes de implementar e registre nele as decisões relevantes, conforme as [orientações do vault](../iweti-obsidian/AGENTS.md#brain-dos-projetos).

Ao concluir, execute as verificações adequadas às áreas afetadas e registre as mudanças e os resultados na nota correspondente no vault.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
