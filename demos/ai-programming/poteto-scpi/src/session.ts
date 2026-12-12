import { withDeadline } from './deadline.ts'

export type Command = '*IDN?' | `CONF:FREQ ${number}` | '*TRG' | 'READ?'
export interface Link {
  exchange(command: Command, signal: AbortSignal): Promise<unknown>
  close(): Promise<void>
}

const claimed = new WeakSet<Link>()
const transfers = new WeakMap<Link, () => Link>()

function takeLink(handle: Link): Link {
  if (claimed.has(handle)) throw new Error('LINK_ALREADY_USED')
  claimed.add(handle)
  return transfers.get(handle)?.() ?? handle
}

// A driver must supply a fresh, unaliased transport. This handle revokes even pre-bound methods.
export function transferable(driver: Link): Link {
  const target = takeLink(driver)
  let moved = false
  function manual(): Link {
    if (moved) throw new Error('LINK_TRANSFERRED')
    claimed.add(handle)
    return target
  }
  const handle: Link = {
    async exchange(command, signal) { return manual().exchange(command, signal) },
    async close() { await manual().close() }
  }
  transfers.set(handle, () => {
    moved = true
    return target
  })
  return Object.freeze(handle)
}

type Ready = Readonly<
  | { tag: 'connected'; link: Link; hz?: never }
  | { tag: 'configured'; link: Link; hz: number }
  | { tag: 'triggered'; link: Link; hz: number }
>

type State = Readonly<
  | { tag: 'idle'; link?: never; hz?: never }
  | { tag: 'busy'; link?: never; hz?: never }
  | Ready
>
export type Status = State['tag']

function expectReply(raw: unknown, expected: string): void {
  if (raw !== expected) throw new Error('BAD_REPLY')
}

function parseReading(raw: unknown): number {
  if (typeof raw !== 'string' || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(raw))
    throw new Error('BAD_READING')
  const value = Number(raw)
  if (!Number.isFinite(value)) throw new Error('BAD_READING')
  return value
}

export class Session {
  readonly #open: () => Link
  readonly #ms: number
  #state: State = { tag: 'idle' }

  constructor(open: () => Link, timeoutMs = 50) {
    if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 2_147_483_647)
      throw new RangeError('BAD_TIMEOUT')
    this.#open = open
    this.#ms = timeoutMs
  }

  get status(): Status { return this.#state.tag }

  async connect(): Promise<void> {
    if (this.#state.tag !== 'idle') throw new Error('NEED_IDLE')
    return this.#run(undefined, '*IDN?', (link, raw) => {
      expectReply(raw, 'LAB,VIRTUAL,001,1')
      return [{ tag: 'connected', link }, undefined]
    })
  }

  async configure(hz: number): Promise<void> {
    const s = this.#state
    if (s.tag !== 'connected' && s.tag !== 'configured') throw new Error('NEED_CONNECTION')
    if (!Number.isSafeInteger(hz) || hz <= 0) throw new RangeError('BAD_HZ')
    return this.#run(s.link, `CONF:FREQ ${hz}`, (link, raw) => {
      expectReply(raw, 'OK')
      return [{ tag: 'configured', hz, link }, undefined]
    })
  }

  async trigger(): Promise<void> {
    const s = this.#state
    if (s.tag !== 'configured') throw new Error('NEED_CONFIG')
    return this.#run(s.link, '*TRG', (link, raw) => {
      expectReply(raw, 'OK')
      return [{ tag: 'triggered', link, hz: s.hz }, undefined]
    })
  }

  async read(): Promise<number> {
    const s = this.#state
    if (s.tag !== 'triggered') throw new Error('NEED_TRIGGER')
    return this.#run(s.link, 'READ?', (link, raw) =>
      [{ tag: 'configured', link, hz: s.hz }, parseReading(raw)])
  }

  async close(): Promise<void> {
    const s = this.#state
    if (s.tag === 'busy') throw new Error('BUSY')
    if (s.tag === 'idle') return
    this.#state = { tag: 'busy' }
    await this.#release(s.link)
  }

  async #release(link: Link | undefined): Promise<void> {
    try {
      await link?.close()
    } finally {
      this.#state = { tag: 'idle' }
    }
  }

  async #run<T>(
    current: Link | undefined, command: Command,
    commit: (link: Link, raw: unknown) => [Ready, T]
  ): Promise<T> {
    this.#state = { tag: 'busy' }
    let active: Link | undefined
    try {
      const link = current ?? takeLink(this.#open())
      active = link
      const raw = await withDeadline(this.#ms, signal => link.exchange(command, signal))
      const [next, result] = commit(link, raw)
      this.#state = next
      return result
    } catch (error) {
      try {
        await this.#release(active)
      } catch (cleanup) {
        throw new AggregateError([error, cleanup], 'COMMAND_AND_CLOSE_FAILED')
      }
      throw error
    }
  }
}
