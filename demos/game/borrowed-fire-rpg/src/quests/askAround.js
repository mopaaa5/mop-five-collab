import { taoGuizhi } from '../dialogue/taoGuizhi.js'

export function taoEncounter(stage) {
  switch (stage) {
    case 'meetLuo':
      return { lines: taoGuizhi.first }
    case 'gatherWood':
    case 'deliverWood':
      return { lines: taoGuizhi.wood }
    case 'askTao':
      return { lines: taoGuizhi.rumour, next: 'meetSu' }
    case 'returnLuo':
      return { lines: taoGuizhi.clearRoad }
    default:
      return { lines: taoGuizhi.uphill }
  }
}
