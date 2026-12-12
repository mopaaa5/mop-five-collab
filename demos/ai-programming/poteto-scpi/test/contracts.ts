import type { Link, Session, Status } from '../src/session.ts'
// @ts-expect-error The internal union is private. Structural probes run separately.
import type { State } from '../src/session.ts'
declare const link: Link
declare const session: Session

const pending: Promise<void> = session.close()
const closing: Promise<void> = link.close()
const phase: Status = session.status
// @ts-expect-error A transport must return a promise for close.
const synchronous: Link = { exchange: link.exchange, close() {} }
// @ts-expect-error Callers cannot forge a transition.
session.status = 'triggered'
// @ts-expect-error Only numeric Hz values pass the static API.
session.configure('1e9')
// @ts-expect-error Consumers cannot read internal state.
session.#state
