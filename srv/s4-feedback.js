import cds from '@sap/cds'

export default class S4Feedback extends cds.Service {
  init() {
    const { url } = this.options.credentials

    this.on('ExceptionDecided', async msg => {
      let res
      try {
        res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(msg.data),
          signal: AbortSignal.timeout(5000)
        })
      } catch (err) {
        throw new Error(`S/4HANA cannot be reached: ${err.cause?.code ?? err.message}`)
      }

      if (res.ok) return console.log('SENT to S/4HANA', msg.data)

      const error = new Error(`S/4HANA answered ${res.status}`)
      if (res.status >= 400 && res.status < 500) error.unrecoverable = true
      throw error
    })

    return super.init()
  }
}