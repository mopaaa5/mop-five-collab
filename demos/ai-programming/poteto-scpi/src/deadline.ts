export async function withDeadline<T>(
  ms: number, work: (signal: AbortSignal) => Promise<T>
): Promise<T> {
  const controller = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error('TIMEOUT')
      reject(error)
      controller.abort(error)
    }, ms)
  })
  try {
    return await Promise.race([limit, work(controller.signal)])
  } finally {
    clearTimeout(timer)
  }
}
