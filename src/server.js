import express from 'express'
import { initializeDatabase, pool } from './db.js'

const app = express()
const port = Number(process.env.PORT ?? 3000)

app.use(express.json())

function validateTask(body) {
  if (typeof body.title !== 'string' || body.title.trim().length === 0) {
    return 'El campo title es obligatorio.'
  }
  if (body.description !== undefined && typeof body.description !== 'string') {
    return 'El campo description debe ser texto.'
  }
  if (body.completed !== undefined && typeof body.completed !== 'boolean') {
    return 'El campo completed debe ser true o false.'
  }
  return null
}

app.get('/health', async (_request, response) => {
  await pool.query('SELECT 1')
  response.json({ status: 'ok', database: 'connected' })
})

app.get('/tasks', async (_request, response) => {
  const result = await pool.query('SELECT * FROM tasks ORDER BY id')
  response.json(result.rows)
})

app.get('/tasks/:id', async (request, response) => {
  const result = await pool.query('SELECT * FROM tasks WHERE id = $1', [request.params.id])
  if (result.rowCount === 0) return response.status(404).json({ message: 'Tarea no encontrada.' })
  response.json(result.rows[0])
})

app.post('/tasks', async (request, response) => {
  const validationError = validateTask(request.body)
  if (validationError) return response.status(400).json({ message: validationError })

  const { title, description = '', completed = false } = request.body
  const result = await pool.query(
    'INSERT INTO tasks (title, description, completed) VALUES ($1, $2, $3) RETURNING *',
    [title.trim(), description, completed],
  )
  response.status(201).json(result.rows[0])
})

app.put('/tasks/:id', async (request, response) => {
  const validationError = validateTask(request.body)
  if (validationError) return response.status(400).json({ message: validationError })

  const { title, description = '', completed = false } = request.body
  const result = await pool.query(
    'UPDATE tasks SET title = $1, description = $2, completed = $3 WHERE id = $4 RETURNING *',
    [title.trim(), description, completed, request.params.id],
  )
  if (result.rowCount === 0) return response.status(404).json({ message: 'Tarea no encontrada.' })
  response.json(result.rows[0])
})

app.delete('/tasks/:id', async (request, response) => {
  const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [request.params.id])
  if (result.rowCount === 0) return response.status(404).json({ message: 'Tarea no encontrada.' })
  response.status(204).send()
})

app.use((error, _request, response, _next) => {
  console.error(error)
  response.status(500).json({ message: 'Error interno del servidor.' })
})

initializeDatabase()
  .then(() => app.listen(port, () => console.log(`API disponible en http://localhost:${port}`)))
  .catch((error) => {
    console.error('No se pudo inicializar la base de datos:', error)
    process.exit(1)
  })
