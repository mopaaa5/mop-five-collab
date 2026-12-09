import * as THREE from 'three';
import { pivot } from './materials.js';

export function createBoulder(kit) {
  const root = new THREE.Group();
  root.add(kit.shadow(2.17, 1.59));
  const stone = pivot(root, 0, 0.64, 0);
  stone.add(kit.mesh('mountain boulder', s => {
    s.stone([0, 0, 0], [0.835, 0.722, 0.69], 0x667478, 0, [0.17, 0.23, -0.21], 0.34);
    s.stone([0.11, 0.042, -0.02], [0.72, 0.67, 0.67], 0x77817d, 0, [-0.28, 0.4, 0.34], 0.24);
    s.stone([-0.48, -0.14, 0.12], [0.37, 0.29, 0.42], 0x636f70, 0, [0.1, 0.3, 0.5], 0.23);
  }));
  root.userData.body = stone;
  return root;
}
