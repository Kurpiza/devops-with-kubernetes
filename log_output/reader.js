const http = require('node:http')
const fs = require('node:fs')

const PORT = Number(process.env.PORT || 3000)
const file = '/shared/status.txt'

const server = http.createServer((request, response) => {
  try {
    const status = fs.readFileSync(file, 'utf8')

    response.writeHead(200, {
      'Content-Type': 'text/plain'
    })

    response.end(status)
  } catch (error) {
    response.writeHead(503)
    response.end('Waiting for status')
  }
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server started in port ${PORT}`)
})