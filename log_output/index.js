const http = require('node:http')
const { randomUUID } = require('node:crypto')

const randomString = randomUUID()
const PORT = Number(process.env.PORT || 3000)

const getStatus = () => {
  return `${new Date().toISOString()}: ${randomString}`
}

setInterval(() => {
  console.log(getStatus())
}, 5000)

const server = http.createServer((request, response) => {
  response.writeHead(200, {
    'Content-Type': 'text/plain'
  })

  response.end(getStatus())
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server started in port ${PORT}`)
})