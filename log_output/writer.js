const fs = require('node:fs')
const { randomUUID } = require('node:crypto')

const randomString = randomUUID()
const file = '/shared/status.txt'

const writeStatus = () => {
  const status = `${new Date().toISOString()}: ${randomString}`

  fs.writeFileSync(file, status)
  console.log(status)
}

writeStatus()

setInterval(writeStatus, 5000)