const root = globalThis
const key = 'set' + 'Timeout'
root[key](() => {},1)
const { setTimeout: later } = root
later(() => {},1)
