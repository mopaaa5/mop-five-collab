type Driver = { close(): Promise<void> }
export async function release(d: Driver) {
  await d.close()
}
export function relay(d: Driver) {
  return d.close()
}
