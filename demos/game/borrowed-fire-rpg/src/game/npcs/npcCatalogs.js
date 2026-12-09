import { createGrannyLuo } from '../../entities/grannyLuo.js'
import { createTaoGuizhi } from '../../entities/taoGuizhi.js'
import { createSuZhuo } from '../../entities/suZhuo.js'
import { grannyLuo } from '../../dialogue/grannyLuo.js'
import { taoGuizhi } from '../../dialogue/taoGuizhi.js'
import { suZhuo } from '../../dialogue/suZhuo.js'

const interact = (quest, npcId) => quest.interact(npcId)
const forNpc = npcId => (quest, _callerNpcId) => interact(quest, npcId)

export const npcCatalogs = {
  models: { 'granny-luo': createGrannyLuo, 'tao-guizhi': createTaoGuizhi, 'su-zhuo': createSuZhuo },
  dialogues: { grannyLuo, taoGuizhi, suZhuo },
  interactionHandlers: { 'npc-talk': interact },
  questHandlers: {
    'luo-meet': forNpc('luo'),
    'luo-delivery': forNpc('luo'),
    'luo-settlement': forNpc('luo'),
    'tao-inquiry': forNpc('tao'),
    'su-meet': forNpc('su'),
    'su-retry': forNpc('su')
  }
}
