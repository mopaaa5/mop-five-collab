import { transferable, type Link } from './session.ts'

type Device =
  | { mode: 'new' | 'identified' | 'closed' }
  | { mode: 'ready' | 'armed'; hz: number }

export function virtualBench(dropFirstRead = false) {
  const trace: string[] = []
  let count = 0
  function open(): Link {
    const id = ++count
    let device: Device = { mode: 'new' }
    return transferable({
      async exchange(cmd, signal) {
        trace.push('#' + id + ' TX ' + cmd)
        let response: string
        if (device.mode === 'new' && cmd === '*IDN?') {
          device = { mode: 'identified' }
          response = 'LAB,VIRTUAL,001,1'
        } else if ((device.mode === 'identified' || device.mode === 'ready') &&
                   /^CONF:FREQ [1-9]\d*$/.test(cmd)) {
          const hz = Number(cmd.slice('CONF:FREQ '.length))
          if (!Number.isSafeInteger(hz)) throw new Error('RANGE')
          device = { mode: 'ready', hz }
          response = 'OK'
        } else if (device.mode === 'ready' && cmd === '*TRG') {
          device = { mode: 'armed', hz: device.hz }
          response = 'OK'
        } else if (device.mode === 'armed' && cmd === 'READ?') {
          const hz = device.hz
          device = { mode: 'ready', hz }
          if (dropFirstRead && id === 1) {
            return new Promise<never>((_, reject) => {
              signal.addEventListener('abort', () => {
                trace.push('#' + id + ' ABORT')
                const cause: unknown = signal.reason
                reject(cause)
              }, {once:true})
            })
          }
          response = String(hz)
        } else {
          throw new Error('DEVICE_SEQUENCE')
        }
        trace.push('#' + id + ' RX ' + response)
        return response
      },
      async close() {
        device = { mode: 'closed' }
        trace.push('#' + id + ' CLOSE')
      }
    })
  }
  return { open, trace }
}
