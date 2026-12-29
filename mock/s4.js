import { createServer } from 'node:http'

const received = new Set()

createServer((req, res) => {
  let body = ''
  req.on('data', chunk => body += chunk)
  req.on('end', () => {
    const decision = JSON.parse(body)
    const repeated = received.has(decision.exceptionId)
    received.add(decision.exceptionId)
    console.log(repeated ? 'IGNORED repeat' : 'S/4HANA received', decision)
    res.writeHead(204).end()
  })
}).listen(4010, () => console.log('Pretend S/4HANA is up on port 4010'))