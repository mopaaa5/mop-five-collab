const keyActions = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', Space: 'jump', ShiftLeft: 'borrow', ShiftRight: 'borrow',
  Escape: 'togglePause', KeyP: 'togglePause', Enter: 'confirm', NumpadEnter: 'confirm'
};

export function bindInput(target, dispatch) {
  const doc = target.document || target.ownerDocument || target;
  function keydown(event) {
    if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    const el = event.target;
    if (el?.isContentEditable || el?.closest?.('input,textarea,select,[contenteditable="true"]')) return;
    const action = keyActions[event.code] || keyActions[event.key];
    if (!action) return;
    const nativeButton = el?.closest?.('button,a[href],summary,[role="button"]');
    if (action === 'confirm' && nativeButton) return;
    if (event.repeat) {
      // Keep holding a movement key from paging the document or changing two lanes.
      if (!nativeButton || (event.code !== 'Space' && action !== 'confirm')) event.preventDefault();
      return;
    }
    if (dispatch(action)) event.preventDefault();
  }
  function hidden() {
    if (doc.hidden) dispatch('pause');
  }
  target.addEventListener('keydown', keydown);
  doc.addEventListener('visibilitychange', hidden);
  return () => {
    target.removeEventListener('keydown', keydown);
    doc.removeEventListener('visibilitychange', hidden);
  };
}
