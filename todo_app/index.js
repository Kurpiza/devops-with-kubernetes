const http = require('node:http')
const fs = require('node:fs')

const PORT = Number(process.env.PORT || 3000)
const IMAGE_PATH = '/data/image.jpg'
const CACHE_TIME = 10 * 60 * 1000

let downloading = null

const downloadImage = async () => {
  const response = await fetch('https://picsum.photos/1200')

  if (!response.ok) {
    throw new Error('Image download failed')
  }

  const image = Buffer.from(await response.arrayBuffer())

  fs.writeFileSync('/data/image.tmp', image)
  fs.renameSync('/data/image.tmp', IMAGE_PATH)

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

const server = http.createServer(async (request, response) => {
  if (request.url === '/image') {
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

  if (request.url === '/') {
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

          <input
            type="text"
            maxlength="140"
            placeholder="Kirjoita tehtävä"
          >

          <button type="button">Lähetä</button>

          <h2>Tehtävät</h2>

          <ul>
            <li>Opiskele Kubernetesia</li>
            <li>Tee ruokaa</li>
            <li>Käy kaupassa</li>
          </ul>
        </body>
      </html>
    `)

    return
  }

  response.writeHead(404)
  response.end('Not found')
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server started in port ${PORT}`)
})