const http = require('node:http')
const fs = require('node:fs')

const PORT = Number(process.env.PORT || 3000)
const MESSAGE = process.env.MESSAGE

const server = http.createServer(async (request, response) => {
  try {
    const information = fs.readFileSync(
      '/config/information.txt',
      'utf8'
    ).trim()

    const status = fs.readFileSync(
      '/shared/status.txt',
      'utf8'
    )

    const result = await fetch(
      'http://ping-pong-svc:2345/count',
      { signal: AbortSignal.timeout(5000) }
    )

    if (!result.ok) {
      throw new Error('Ping pong request failed')
    }

    const counter = await result.text()

    response.writeHead(200, {
      'Content-Type': 'text/plain; charset=utf-8'
    })

    response.end(
      `file content: ${information}\n` +
      `env variable: MESSAGE=${MESSAGE}\n` +
      `${status}\n` +
      `Ping / Pongs: ${counter}`
    )

  } catch (error) {
    console.error(error)
    response.writeHead(503)
    response.end('Service unavailable')
  }
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server started in port ${PORT}`)
})