const http = require('node:http')
const fs = require('node:fs')

const PORT = Number(process.env.PORT || 3000)
const file = '/data/counter.txt'

let counter = 0

if (fs.existsSync(file)) {
  counter = Number(fs.readFileSync(file, 'utf8'))
} else {
  fs.writeFileSync(file, '0')
}

const server = http.createServer((request, response) => {
  if (request.method === 'GET' && request.url === '/pingpong') {
    const message = `pong ${counter}`

    counter++

    fs.writeFileSync('/data/counter.tmp', String(counter))
    fs.renameSync('/data/counter.tmp', file)

    response.writeHead(200, {
      'Content-Type': 'text/plain'
    })

    response.end(message)
  } else {
    response.writeHead(404)
    response.end('Not found')
  }
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server started in port ${PORT}`)
})