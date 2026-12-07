const http = require('node:http')

const PORT = Number(process.env.PORT || 3000)

let counter = 0

const server = http.createServer((request, response) => {
  if (request.method === 'GET' && request.url === '/pingpong') {
    response.writeHead(200, {
      'Content-Type': 'text/plain'
    })

    response.end(`pong ${counter}`)
    counter++

    return
  }

  if (request.method === 'GET' && request.url === '/count') {
    response.writeHead(200, {
      'Content-Type': 'text/plain'
    })

    response.end(String(counter))

    return
  }

  response.writeHead(404)
  response.end('Not found')
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server started in port ${PORT}`)
})