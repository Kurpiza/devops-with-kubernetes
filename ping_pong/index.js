const http = require('node:http')
const { Pool } = require('pg')

const PORT = Number(process.env.PORT)

const pool = new Pool()

const initialize = async () => {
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

const server = http.createServer(async (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')

  try {
    if (req.method === 'GET' && req.url === '/') {
      const result = await pool.query(`
        UPDATE counter
        SET value = value + 1
        WHERE id = 1
        RETURNING value - 1 AS value
      `)

      res.statusCode = 200
      res.end(`pong ${result.rows[0].value}`)
      return
    }

    if (req.method === 'GET' && req.url === '/count') {
      const result = await pool.query(`
        SELECT value FROM counter WHERE id = 1
      `)

      res.statusCode = 200
      res.end(String(result.rows[0].value))
      return
    }

    res.statusCode = 404
    res.end('Not found')
  } catch (error) {
    console.error(error)
    res.statusCode = 503
    res.end('Database unavailable')
  }
})

const start = async () => {
  while (true) {
    try {
      await initialize()
      break
    } catch (error) {
      console.error(error)
      await new Promise(resolve => setTimeout(resolve, 3000))
    }
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server started in port ${PORT}`)
  })
}

start()