import cds from '@sap/cds'
import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { setTimeout as wait } from 'node:timers/promises'

const received = []
let s4IsUp = false
const s4 = createServer((req, res) => {
  let body = ''
  req.on('data', chunk => body += chunk)
  req.on('end', () => {
    if (s4IsUp) received.push(JSON.parse(body))
    res.writeHead(s4IsUp ? 204 : 503).end()
  })
})
await new Promise(ready => s4.listen(0, ready))
cds.env.requires.S4Feedback.credentials.url = `http://localhost:${s4.address().port}`
after(() => s4.close())

const { POST } = cds.test(import.meta.dirname + '/..')
const url = '/odata/v4/exceptions/Exceptions'
const as = username => ({ auth: { username, password: 'x' } })

test('decisions made while S/4HANA is down arrive when it is back', async () => {
  await POST(url, { sourceId: 'O-1', purchaseOrder: '4500000901', poAmount: 1000, invoiceAmount: 1010 }, as('ivy'))
  const { data } = await POST(url,
    { sourceId: 'O-2', purchaseOrder: '4500000902', poAmount: 1000, invoiceAmount: 1150 }, as('ivy'))
  await POST(`${url}(${data.ID})/approve`, { comment: 'Agreed' }, as('anna'))

  await wait(1000)
  assert.equal(received.length, 0)

  s4IsUp = true
  for (let i = 0; i < 100 && received.length < 2; i++) await wait(100)

  assert.deepEqual(received.map(d => d.purchaseOrder).sort(), ['4500000901', '4500000902'])
})