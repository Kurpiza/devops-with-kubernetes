const http = require('node:http')
const fs = require('node:fs')

const PORT = Number(process.env.PORT)
const IMAGE_PATH = process.env.IMAGE_PATH
const IMAGE_URL = process.env.IMAGE_URL
const CACHE_TIME = Number(process.env.CACHE_TIME)
const BACKEND_URL = process.env.BACKEND_URL
const REQUEST_TIMEOUT = Number(process.env.REQUEST_TIMEOUT)
const MAX_TODO_LENGTH = Number(process.env.MAX_TODO_LENGTH)

let downloading = null

const downloadImage = async () => {
  const response = await fetch(IMAGE_URL, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT)
  })

  if (!response.ok) {
    throw new Error('Image download failed')
  }

  const image = Buffer.from(await response.arrayBuffer())

  fs.writeFileSync(`${IMAGE_PATH}.tmp`, image)
  fs.renameSync(`${IMAGE_PATH}.tmp`, IMAGE_PATH)

  console.log('New image downloaded')
}

const getImage = async () => {
  if (fs.existsSync(IMAGE_PATH)) {
    const age = Date.now() - fs.statSync(IMAGE_PATH).mtimeMs

    if (age < CACHE_TIME) {
      return fs.readFileSync(IMAGE_PATH)
    }
  }

  if (!downloading) {
    downloading = downloadImage().finally(() => {
      downloading = null
    })
  }

  try {
    await downloading
  } catch (error) {
    if (!fs.existsSync(IMAGE_PATH)) {
      throw error
    }
  }

  return fs.readFileSync(IMAGE_PATH)
}

const escapeHtml = (text) => {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

const server = http.createServer(async (request, response) => {
  if (request.method === 'GET' && request.url === '/image') {
    try {
      const image = await getImage()

      response.writeHead(200, {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'no-store'
      })

      response.end(image)
    } catch (error) {
      console.error(error)
      response.writeHead(503)
      response.end('Image unavailable')
    }

    return
  }

  if (request.method === 'POST' && request.url === '/todos') {
    try {
      let body = ''

      for await (const chunk of request) {
        body += chunk
      }

      const form = new URLSearchParams(body)
      const todo = form.get('todo')

      const result = await fetch(`${BACKEND_URL}/todos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ todo }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT)
      })

      if (!result.ok) {
        response.writeHead(result.status)
        response.end('Todo creation failed')
        return
      }

      response.writeHead(303, {
        Location: '/'
      })

      response.end()
    } catch (error) {
      console.error(error)
      response.writeHead(503)
      response.end('Backend unavailable')
    }

    return
  }

  if (request.method === 'GET' && request.url === '/') {
    try {
      const result = await fetch(`${BACKEND_URL}/todos`, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT)
      })

      if (!result.ok) {
        throw new Error('Backend request failed')
      }

      const todos = await result.json()

      const todoList = todos
        .map(todo => `<li>${escapeHtml(todo)}</li>`)
        .join('')

      response.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8'
      })

      response.end(`
        <!DOCTYPE html>
        <html lang="fi">
          <head>
            <meta charset="UTF-8">
            <title>Todo app</title>
          </head>
          <body>
            <h1>Todo app</h1>

            <img src="/image" width="400" alt="Random image">

            <h2>Lisää tehtävä</h2>

            <form action="/todos" method="POST">
              <input
                type="text"
                name="todo"
                maxlength="${MAX_TODO_LENGTH}"
                placeholder="Kirjoita tehtävä"
                required
              >

              <button type="submit">Lähetä</button>
            </form>

            <h2>Tehtävät</h2>

            <ul>
              ${todoList}
            </ul>
          </body>
        </html>
      `)
    } catch (error) {
      console.error(error)
      response.writeHead(503)
      response.end('Backend unavailable')
    }

    return
  }

  response.writeHead(404)
  response.end('Not found')
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server started in port ${PORT}`)
})