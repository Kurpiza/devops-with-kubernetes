const http = require('node:http')

const PORT = Number(process.env.PORT)
const MAX_TODO_LENGTH = Number(process.env.MAX_TODO_LENGTH)

const todos = [
  'Opiskele Kubernetesia',
  'Tee ruokaa',
  'Käy kaupassa'
]

const server = http.createServer(async (request, response) => {
  response.setHeader(
    'Content-Type',
    'application/json; charset=utf-8'
  )

  if (request.method === 'GET' && request.url === '/todos') {
    response.writeHead(200)
    response.end(JSON.stringify(todos))
    return
  }

  if (request.method === 'POST' && request.url === '/todos') {
    try {
      let body = ''

      for await (const chunk of request) {
        body += chunk
      }

      const data = JSON.parse(body)
      const todo = data.todo

      if (
        typeof todo !== 'string' ||
        todo.trim().length === 0 ||
        todo.length > MAX_TODO_LENGTH
      ) {
        response.writeHead(400)
        response.end(JSON.stringify({
          error: 'Invalid todo'
        }))
        return
      }

      todos.push(todo.trim())

      console.log('New todo:', todo.trim())

      response.writeHead(201)
      response.end(JSON.stringify({
        todo: todo.trim()
      }))
    } catch (error) {
      response.writeHead(400)
      response.end(JSON.stringify({
        error: 'Invalid request'
      }))
    }

    return
  }

  response.writeHead(404)
  response.end(JSON.stringify({
    error: 'Not found'
  }))
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server started in port ${PORT}`)
})