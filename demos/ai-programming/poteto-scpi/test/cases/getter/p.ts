class Session {
  get status() { return 'idle' }
  check() { return this.status === 'idle' }
  checkAgain() { const key = 'status'; return this[key] === 'idle' }
}
