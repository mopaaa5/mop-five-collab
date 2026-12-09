import { createBoulder } from '../entities/Boulder.js';
import { createScaleWeight } from '../entities/ScaleWeight.js';
import { createDebtHand, animateDebtHand } from '../entities/DebtHand.js';

// Model keys are presentation assets. Multiple obstacle definitions can share one.
export const obstacleModels = {
  boulder: {
    create: createBoulder,
    update(object, entity) {
      const body = object.userData.body;
      body.rotation.set(entity.z * 0.72, entity.id * 0.17, Math.sin(entity.z * 0.5) * 0.10);
      body.position.y = 0.651 + Math.abs(Math.sin(entity.z * 0.93)) * 0.062;
    }
  },
  scaleWeight: {
    create: createScaleWeight,
    update(object) {
      object.userData.body.rotation.y = -0.27;
    }
  },
  debtHand: {
    create: createDebtHand,
    update(object, entity, time) {
      object.visible = entity.warning || entity.active;
      if (object.visible) animateDebtHand(object, entity, time);
    }
  }
};
