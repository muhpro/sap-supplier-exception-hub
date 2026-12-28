import cds from '@sap/cds'
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { GET, POST } = cds.test(import.meta.dirname + '/..')

const url = '/odata/v4/exceptions/Exceptions'
const as = username => ({ auth: { username, password: 'x' }, validateStatus: () => true })
const mismatch = (sourceId, poAmount, invoiceAmount) =>
  ({ sourceId, purchaseOrder: '4500000999', poAmount, invoiceAmount })

test('refuses callers who are not logged in', async () => {
  const res = await GET(url, { validateStatus: () => true })
  assert.equal(res.status, 401)
})

test('approves a 2% difference automatically', async () => {
  const res = await POST(url, mismatch('T-LIMIT', 1000, 1020), as('ivy'))
  assert.equal(res.status, 201)
  assert.equal(res.data.status, 'APPROVED')
})

test('holds a difference just above 2%', async () => {
  const res = await POST(url, mismatch('T-ABOVE', 1000, 1020.01), as('ivy'))
  assert.equal(res.status, 201)
  assert.equal(res.data.status, 'OPEN')
})

test('stores a repeated message only once', async () => {
  await POST(url, mismatch('T-TWICE', 1000, 1150), as('ivy'))
  const second = await POST(url, mismatch('T-TWICE', 1000, 1150), as('ivy'))
  assert.equal(second.status, 409)
})

test('lets only an approver decide, and only once', async () => {
  const { data } = await POST(url, mismatch('T-DECIDE', 1000, 1150), as('ivy'))
  const approve = `${url}(${data.ID})/approve`

  assert.equal((await POST(approve, { comment: 'x' }, as('ivy'))).status, 403)

  const first = await POST(approve, { comment: 'Agreed' }, as('anna'))
  assert.equal(first.status, 200)
  assert.equal(first.data.status, 'APPROVED')

  assert.equal((await POST(approve, { comment: 'x' }, as('anna'))).status, 409)
})