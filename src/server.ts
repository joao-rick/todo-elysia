import { Database } from 'bun:sqlite'
import { Elysia, t } from 'elysia'
import { cors } from '@elysiajs/cors'

type Task = {
  id: number
  title: string
  done: boolean
  createdAt: string
  updatedAt: string
}

type TaskRow = {
  id: number
  title: string
  done: number
  created_at: string
  updated_at: string
}

const db = new Database('data/tasks.db', { create: true })

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`)

const mapTask = (row: TaskRow): Task => ({
  id: row.id,
  title: row.title,
  done: row.done === 1,
  createdAt: row.created_at,
  updatedAt: row.updated_at
})

const getTaskByIdQuery = db.query('SELECT * FROM tasks WHERE id = ?')
const listTasksQuery = db.query('SELECT * FROM tasks ORDER BY created_at DESC')
const createTaskQuery = db.query(
  `INSERT INTO tasks (title, done, created_at, updated_at)
   VALUES (?, 0, datetime('now'), datetime('now'))`
)
const updateTaskQuery = db.query(
  `UPDATE tasks
   SET title = COALESCE(?, title),
       done = COALESCE(?, done),
       updated_at = datetime('now')
   WHERE id = ?`
)
const deleteTaskQuery = db.query('DELETE FROM tasks WHERE id = ?')

const app = new Elysia({ prefix: '/api' })
  .use(cors({ origin: true }))
  .get('/health', () => ({ status: 'ok' }))
  .get('/tasks', () => {
    const rows = listTasksQuery.all() as TaskRow[]
    return rows.map(mapTask)
  })
  .get('/tasks/:id', ({ params, set }) => {
    const id = Number(params.id)

    if (!Number.isInteger(id) || id <= 0) {
      set.status = 400
      return { message: 'ID invalido' }
    }

    const row = getTaskByIdQuery.get(id) as TaskRow | null

    if (!row) {
      set.status = 404
      return { message: 'Tarefa nao encontrada' }
    }

    return mapTask(row)
  })
  .post(
    '/tasks',
    ({ body, set }) => {
      const title = body.title.trim()

      if (title.length < 3) {
        set.status = 400
        return { message: 'Titulo invalido' }
      }

      createTaskQuery.run(title)

      const id = Number(db.query('SELECT last_insert_rowid() as id').get()?.id)
      const row = getTaskByIdQuery.get(id) as TaskRow | null

      if (!row) {
        set.status = 500
        return { message: 'Falha ao criar tarefa' }
      }

      set.status = 201
      return mapTask(row)
    },
    {
      body: t.Object({
        title: t.String({ minLength: 3, maxLength: 200 })
      })
    }
  )
  .patch(
    '/tasks/:id',
    ({ params, body, set }) => {
      const id = Number(params.id)

      if (!Number.isInteger(id) || id <= 0) {
        set.status = 400
        return { message: 'ID invalido' }
      }

      const hasTitle = body.title !== undefined
      const hasDone = body.done !== undefined

      if (!hasTitle && !hasDone) {
        set.status = 400
        return { message: 'Nenhum campo para atualizar' }
      }

      if (hasTitle && body.title!.trim().length < 3) {
        set.status = 400
        return { message: 'Titulo invalido' }
      }

      updateTaskQuery.run(hasTitle ? body.title?.trim() : null, hasDone ? (body.done ? 1 : 0) : null, id)

      const row = getTaskByIdQuery.get(id) as TaskRow | null

      if (!row) {
        set.status = 404
        return { message: 'Tarefa nao encontrada' }
      }

      return mapTask(row)
    },
    {
      body: t.Object({
        title: t.Optional(t.String({ minLength: 3, maxLength: 200 })),
        done: t.Optional(t.Boolean())
      })
    }
  )
  .delete('/tasks/:id', ({ params, set }) => {
    const id = Number(params.id)

    if (!Number.isInteger(id) || id <= 0) {
      set.status = 400
      return { message: 'ID invalido' }
    }

    const existing = getTaskByIdQuery.get(id) as TaskRow | null

    if (!existing) {
      set.status = 404
      return { message: 'Tarefa nao encontrada' }
    }

    deleteTaskQuery.run(id)
    return { message: 'Tarefa removida com sucesso' }
  })

app.listen(3000)

console.log('API Elysia rodando em http://localhost:3000')
