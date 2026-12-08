const http = require('node:http')
const { Pool } = require('pg')

const PORT = Number(process.env.PORT)
const pool = new Pool()

const initializeDatabase = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS counter (
      id INTEGER PRIMARY KEY,
      value INTEGER NOT NULL
    )
  `)

  await pool.query(`
    INSERT INTO counter (id, value)
    VALUES (1, 0)
    ON CONFLICT (id) DO NOTHING
  `)
}

const server = http.createServer(async (request, response) => {
  response.setHeader('Content-Type', 'text/plain; charset=utf-8')

  try {
    if (request.method === 'GET' && request.url === '/') {
      response.writeHead(200)
      response.end('OK')
      return
    }

    if (request.method === 'GET' && request.url === '/pingpong') {
      const result = await pool.query(`
        UPDATE counter
        SET value = value + 1
        WHERE id = 1
        RETURNING value - 1 AS value
      `)

      response.writeHead(200)
      response.end(`pong ${result.rows[0].value}`)
      return
    }

    if (request.method === 'GET' && request.url === '/count') {
      const result = await pool.query(`
        SELECT value FROM counter WHERE id = 1
      `)

      response.writeHead(200)
      response.end(String(result.rows[0].value))
      return
    }

    response.writeHead(404)
    response.end('Not found')
  } catch (error) {
    console.error(error)
    response.writeHead(503)
    response.end('Database unavailable')
  }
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