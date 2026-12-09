import { config } from '../../config.js'

export const npcDefinitions = [
  {
    id: 'luo',
    displayName: '罗婆婆',
    model: { key: 'granny-luo' },
    placement: { x: -5.8, z: 2.9, facing: 0.15 },
    interaction: { type: 'dialogue', range: config.interactionDistance, handler: 'npc-talk' },
    dialogue: { script: 'grannyLuo' },
    questBindings: [
      { stage: 'meetLuo', handler: 'luo-meet' },
      { stage: 'deliverWood', handler: 'luo-delivery' },
      { stage: 'returnLuo', handler: 'luo-settlement' }
    ]
  },
  {
    id: 'tao',
    displayName: '陶桂枝',
    model: { key: 'tao-guizhi' },
    placement: { x: 3.4, z: -2.2, facing: -0.18 },
    interaction: { type: 'dialogue', range: config.interactionDistance, handler: 'npc-talk' },
    dialogue: { script: 'taoGuizhi' },
    questBindings: [{ stage: 'askTao', handler: 'tao-inquiry' }]
  },
  {
    id: 'su',
    displayName: '苏拙',
    model: { key: 'su-zhuo' },
    placement: { x: 17.2, z: -7.8, facing: -0.68 },
    interaction: { type: 'dialogue', range: config.interactionDistance, handler: 'npc-talk' },
    dialogue: { script: 'suZhuo' },
    questBindings: [
      { stage: 'meetSu', handler: 'su-meet' },
      { stage: 'retrySu', handler: 'su-retry' }
    ]
  }
]
