type Driver = { close(): Promise<void> }
export function broken(d: Driver) {
  d.close()
}
