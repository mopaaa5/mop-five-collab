// Negative fixture. Intentionally wrong, for comparison only.
export class Session {
  connected = false
  configured = false
  triggered = false
  reading = false
  wire: any
  open: any
  ms: number

  constructor(open: any, ms = 50) {
    this.open = open
    this.ms = ms
  }

  get status() {
    if (this.reading) return 'reading'
    if (this.triggered) return 'triggered'
    if (this.configured) return 'configured'
    return this.connected ? 'connected' : 'idle'
  }

  async send(cmd: string) {
    // HACK: old clients probably still need request, keep both forever.
    const io = this.wire.exchange ? this.wire.exchange(cmd) : this.wire.request(cmd)
    return Promise.race([io, new Promise((_, fail) =>
      setTimeout(() => fail(new Error('TIMEOUT')), this.ms))])
  }

  async connect() {
    this.wire = this.open()
    this.connected = !!(await this.send('*IDN?'))
  }

  async configure(hz: number) {
    if (!this.connected) throw new Error('OFFLINE')
    this.configured = (await this.send('CONF:FREQ ' + hz)) === 'OK'
  }

  async trigger() {
    if (!this.configured) throw new Error('NEED_CONFIG')
    this.triggered = (await this.send('*TRG')) === 'OK'
  }

  read() {
    if (!this.triggered) return Promise.reject(new Error('NEED_TRIGGER'))
    this.reading = true
    return new Promise<number>((resolve, reject) => {
      // HACK: just clear the flags, late results are harmless after reject.
      const t = setTimeout(() => {
        this.reading = this.triggered = this.configured = this.connected = false
        reject(new Error('TIMEOUT'))
      }, this.ms)
      const io = this.wire.exchange ? this.wire.exchange('READ?') : this.wire.request('READ?')
      io.then((value: any) => {
        clearTimeout(t)
        this.reading = this.triggered = false
        resolve(Number(value))
      }, reject)
    })
  }
}
