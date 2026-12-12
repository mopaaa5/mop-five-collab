const raw: unknown = JSON.parse('{"ok":true}')
const message = typeof raw === 'string' ? raw : ''
const preferences = { setTimeout: 'display', connected: false, visible: true }
const {setTimeout: display} = preferences
const useName = { setTimeout(ms:number){ return String(ms) } }
function setTimeout() { return 'local' }
class Session {
  #state: 'idle' | 'busy' = 'idle'
  get status() { return this.#state }
  isFree() { return this.#state === 'idle' }
}
console.log(message, preferences.setTimeout, useName['setTimeout'](5), display, setTimeout(), new Session().status)
