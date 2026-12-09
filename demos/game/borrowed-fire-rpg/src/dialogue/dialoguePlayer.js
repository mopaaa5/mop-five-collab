// One explicit advance consumes one line, including the final acknowledgement.
export function createDialoguePlayer() {
  let conversation = null

  function current() {
    if (!conversation) return null
    const { lines, offset } = conversation
    return { ...lines[offset], index: offset + 1, total: lines.length }
  }

  function start(lines, onFinish) {
    if (conversation || !lines.length) return false
    conversation = { lines, offset: 0, onFinish }
    return true
  }

  function advance() {
    if (!conversation) return false
    conversation.offset += 1
    if (conversation.offset === conversation.lines.length) {
      const { onFinish } = conversation
      conversation = null
      onFinish?.()
    }
    return true
  }

  return {
    current,
    start,
    advance,
    reset() {
      conversation = null
    }
  }
}
