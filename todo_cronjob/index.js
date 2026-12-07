const BACKEND_URL = process.env.BACKEND_URL
const WIKIPEDIA_URL = process.env.WIKIPEDIA_URL
const REQUEST_TIMEOUT = Number(process.env.REQUEST_TIMEOUT)
const MAX_TODO_LENGTH = Number(process.env.MAX_TODO_LENGTH)

const createTodo = async () => {
  for (let attempt = 0; attempt < 10; attempt++) {
    const response = await fetch(WIKIPEDIA_URL, {
      redirect: 'manual',
      headers: {
        'User-Agent': 'Kurpiza-Kubernetes-Course/1.0'
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT)
    })

    const location = response.headers.get('location')

    if (response.status < 300 || response.status >= 400 || !location) {
      throw new Error('Wikipedia redirect not found')
    }

    const articleUrl = new URL(location, WIKIPEDIA_URL).href

    const todo = `Read ${articleUrl}`

    if (todo.length > MAX_TODO_LENGTH) {
      continue
    }

    const result = await fetch(`${BACKEND_URL}/todos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ todo }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT)
    })

    if (!result.ok) {
      throw new Error(`Backend returned ${result.status}`)
    }

    console.log('Todo created:', todo)
    return
  }

  throw new Error('No suitable article found')
}

createTodo().catch(error => {
  console.error(error)
  process.exitCode = 1
})