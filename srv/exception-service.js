import cds from '@sap/cds'

const TOLERANCE_PCT = 2

export default class ExceptionService extends cds.ApplicationService {
  async init() {
    const { Exceptions } = this.entities
    const s4 = cds.queued(await cds.connect.to('S4Feedback'))

    this.before('CREATE', Exceptions, async req => {
      const { sourceId, poAmount, invoiceAmount } = req.data
      if (!(poAmount > 0) || invoiceAmount == null)
        return req.reject(400, 'poAmount (above zero) and invoiceAmount are required')

      if (await SELECT.one.from(Exceptions).where({ sourceId }))
        return req.reject(409, `Exception ${sourceId} was already received`)

      const pct = (invoiceAmount - poAmount) / poAmount * 100
      req.data.variancePct = Number(pct.toFixed(2))
      req.data.status = Math.abs(pct) <= TOLERANCE_PCT ? 'APPROVED' : 'OPEN'
    })

    const report = ({ ID, purchaseOrder, status }) =>
      s4.emit('ExceptionDecided', { exceptionId: ID, purchaseOrder, decision: status })

    this.after('CREATE', Exceptions, async (_, req) => {
      if (req.data.status === 'APPROVED') await report(req.data)
    })

    const decide = decision => async req => {
      const { ID } = req.params.at(-1)
      const changed = await UPDATE(Exceptions)
        .set({ status: decision, comment: req.data.comment })
        .where({ ID, status: 'OPEN' })
      if (!changed) return req.reject(409, 'Exception not found or already decided')

      const row = await SELECT.one.from(Exceptions).where({ ID })
      await report(row)
      return row
    }

    this.on('approve', Exceptions, decide('APPROVED'))
    this.on('decline', Exceptions, decide('REJECTED'))

    return super.init()
  }
}