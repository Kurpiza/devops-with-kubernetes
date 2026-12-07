const http = require('node:http')
const fs = require('node:fs')

const PORT = Number(process.env.PORT || 3000)

const server = http.createServer((request, response) => {
  try {
    const status = fs.readFileSync('/shared/status.txt', 'utf8')

    let counter = '0'

    if (fs.existsSync('/data/counter.txt')) {
      counter = fs.readFileSync('/data/counter.txt', 'utf8')
    }

    response.writeHead(200, {
      'Content-Type': 'text/plain'
    })

    response.end(`${status}\nPing / Pongs: ${counter}`)
  } catch (error) {
    response.writeHead(503)
    response.end('Waiting for status')
  }
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server started in port ${PORT}`)
})