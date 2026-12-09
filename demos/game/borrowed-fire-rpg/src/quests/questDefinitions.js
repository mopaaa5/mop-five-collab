export const DEBT_LABEL = '欠苏拙：剑意一回'

const objectives = {
  meetLuo: '到渡口汤摊，和罗婆婆说话',
  gatherWood: (config) => `在村边拾齐 ${config.woodGoal} 捆干柴`,
  deliverWood: '把干柴送回渡口汤摊',
  askTao: '到杂货铺，向陶桂枝打听山路',
  meetSu: '沿石阶上山，向苏拙借一缕剑意',
  borrowing: '靠近大秤砣，等裂纹亮起再劈',
  retrySu: '剑意已散，回苏拙身边再试',
  returnLuo: '山道已通，回汤摊向罗婆婆交账',
  turningBowl: '看罗婆婆将碗转过半圈',
  finalWords: '听罗婆婆说完最后一句话',
  complete: '七十文欠账已清'
}

export function getObjective(stage, config, woodCount) {
  const objective = objectives[stage]
  return typeof objective === 'function' ? objective(config, woodCount) : objective
}
