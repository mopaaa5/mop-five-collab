export class Session {
  connected = false
  configured = false
  triggered = false
  reading = false
}
const s = new Session()
s.triggered = true
console.log(JSON.stringify(s))
