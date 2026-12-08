const http = require('node:http')
const { Pool } = require('pg')

const PORT = Number(process.env.PORT)
const MAX_TODO_LENGTH = Number(process.env.MAX_TODO_LENGTH)

const pool = new Pool()

const initializeDatabase = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS todos (
      id SERIAL PRIMARY KEY,
      todo TEXT NOT NULL
    )
  `)

  console.log('Database initialized')
}

const server = http.createServer(async (request, response) => {
  response.setHeader('Content-Type', 'application/json; charset=utf-8')

  if (request.method === 'GET' && request.url === '/todos') {
    try {
      const result = await pool.query(
        'SELECT todo FROM todos ORDER BY id'
      )

      const todos = result.rows.map(row => row.todo)

      response.writeHead(200)
      response.end(JSON.stringify(todos))
    } catch (error) {
      console.error(error)
      response.writeHead(503)
      response.end(JSON.stringify({ error: 'Database unavailable' }))
    }

    return
  }

  if (request.method === 'POST' && request.url === '/todos') {
    let data

    try {
      let body = ''

      for await (const chunk of request) {
        body += chunk
      }

      data = JSON.parse(body)
    } catch (error) {
      console.warn('Rejected request: Invalid JSON')

      response.writeHead(400)
      response.end(JSON.stringify({ error: 'Invalid request' }))
      return
    }

    const todo = data?.todo

    console.log('Received todo:', JSON.stringify(todo))

    if (typeof todo !== 'string' || todo.trim().length === 0) {
      console.warn('Rejected todo: Invalid or empty todo', JSON.stringify(todo))

      response.writeHead(400)
      response.end(JSON.stringify({ error: 'Invalid todo' }))
      return
    }

    if (todo.length > MAX_TODO_LENGTH) {
      console.warn(
        `Rejected todo: ${todo.length} characters, maximum ${MAX_TODO_LENGTH}. Todo:`,
        JSON.stringify(todo)
      )

      response.writeHead(400)
      response.end(JSON.stringify({
        error: `Todo must not exceed ${MAX_TODO_LENGTH} characters`
      }))
      return
    }

    try {
      await pool.query(
        'INSERT INTO todos (todo) VALUES ($1)',
        [todo.trim()]
      )

      console.log('Accepted todo:', JSON.stringify(todo.trim()))

      response.writeHead(201)
      response.end(JSON.stringify({ todo: todo.trim() }))
    } catch (error) {
      console.error(error)
      response.writeHead(503)
      response.end(JSON.stringify({ error: 'Database unavailable' }))
    }

    return
  }

  response.writeHead(404)
  response.end(JSON.stringify({ error: 'Not found' }))
})

const start = async () => {
  while (true) {
    try {
      await initializeDatabase()
      break
    } catch (error) {
      console.error('Waiting for database:', error.message)
      await new Promise(resolve => setTimeout(resolve, 3000))
    }
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server started in port ${PORT}`)
  })
}

start()