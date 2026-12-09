import * as THREE from 'three';
import { pivot } from './materials.js';

export function createScaleWeight(kit) {
  const root = new THREE.Group();
  root.add(kit.shadow(1.72, 1.52));
  const weight = pivot(root, 0, 0, 0);
  weight.add(kit.mesh('steelyard weight', s => {
    s.pole([0, 0.121, 0], 0.504, 0.43, 0.212, 8, 0x37423f, [1, 1, 0.92], [0, Math.PI / 8, 0]);
    s.pole([0, 0.414, 0], 0.338, 0.506, 0.4, 8, 0x344540, [1, 1, 0.92], [0, Math.PI / 8, 0]);
    s.pole([0, 0.663, 0], 0.218, 0.339, 0.113, 8, 0x5e6c59, [1, 1, 0.92], [0, Math.PI / 8, 0]);
    s.pole([0, 0.12, 0], 0.508, 0.502, 0.049, 8, 0x9c8054, [1, 1, 0.92], [0, Math.PI / 8, 0]);
    s.ring([0, 0.84, 0], 0.183, 0.054, 0x80714e, [1.12, 1.02, 1]);
    s.ring([0, 0.84, -0.016], 0.183, 0.038, 0xa08756, [1.12, 1.02, 1]);
    const tilt = -0.36;
    s.box([0, 0.400, 0.37], [0.218, 0.222, 0.018], 0xb08e58, [tilt, 0, 0.0]);
    s.box([0, 0.401, 0.384], [0.170, 0.172, 0.012], 0x6d4937, [tilt, 0, 0.0]);
    s.box([0, 0.401, 0.398], [0.017, 0.139, 0.01], 0xd9b273, [tilt, 0, 0]);
    s.box([0, 0.414, 0.394], [0.11, 0.016, 0.01], 0xd9b273, [tilt, 0, 0]);
  }));
  root.userData.body = weight;
  return root;
}
