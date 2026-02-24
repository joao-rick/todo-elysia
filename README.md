# Todo App Completo (Elysia + Vue + SQLite)

Aplicacao full stack de tarefas com:
- Backend: ElysiaJS
- Banco: SQLite (persistente em `data/tasks.db`)
- Frontend: Vue 3 + Vite + Ant Design Vue

## Estrutura

- `src/server.ts`: API backend
- `src/index.ts`: entrada alternativa (importa o servidor)
- `frontend/`: aplicacao Vue
- `data/tasks.db`: banco SQLite (criado automaticamente)

## Requisitos

- Bun instalado

## Instalacao

```bash
bun install
bun --cwd frontend install
```

## Rodar o backend

```bash
bun run dev:api
```

API em `http://localhost:3000`.

## Rodar o frontend

Em outro terminal:

```bash
bun run dev:web
```

Frontend em `http://localhost:5173`.

## Endpoints da API

- `GET /api/health`
- `GET /api/tasks`
- `GET /api/tasks/:id`
- `POST /api/tasks`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`

## Exemplo rapido de teste

Criar tarefa:

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Estudar Elysia + Vue"}'
```

Listar tarefas:

```bash
curl http://localhost:3000/api/tasks
```