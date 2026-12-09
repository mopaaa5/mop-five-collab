import * as THREE from 'three';
import { pivot } from './materials.js';

export function createFirewood(kit) {
  const root = new THREE.Group();
  root.add(kit.shadow(1.42, 0.86));
  const bundle = pivot(root, 0, 0.06, 0);
  bundle.rotation.set(0.04, -0.38, -0.16);
  bundle.add(kit.mesh('firewood', s => {
    const logs = [
      [-0.157, 0.19, 0.55, 0.51, 0x925433],
      [0.071, 0.17, 0.47, 0.53, 0xb47a47],
      [0.235, 0.235, 0.40, 0.45, 0x966343],
      [-0.056, 0.372, 0.46, 0.46, 0xac6f40],
      [0.131, 0.386, 0.40, 0.43, 0x74503b]
    ];
    for (const [z, y, a, b, bark] of logs) {
      s.rod([-a, y, z], [b, y + 0.042, z], 0.116, 0.10, 7, bark);
      s.rod([-a - 0.007, y, z], [-a - 0.001, y, z], 0.106, 0.11, 7, 0xe2b77d);
      s.rod([b - 0.001, y + 0.042, z], [b + 0.006, y + 0.042, z], 0.10, 0.094, 7, 0xf1c386);
      s.rod([b + 0.006, y + 0.048, z + 0.008], [b + 0.009, y + 0.048, z + 0.008], 0.043, 0.04, 6, 0xbd8952);
    }
    for (const x of [-0.259, 0.235]) {
      s.ring([x, 0.278, 0.04], 0.24, 0.03, 0xd09d53, [1.24, 0.94, 1], [0, Math.PI / 2, 0.06]);
      s.ring([x + 0.046, 0.278, 0.04], 0.24, 0.019, 0x715635, [1.24, 0.94, 1], [0, Math.PI / 2, 0.06]);
    }
    s.rod([0.236, 0.43, 0.204], [0.356, 0.58, 0.23], 0.016, 0.01, 5, 0xdfae63);
    s.polygon([[-0.16, 0.49, 0.01], [0.0, 0.499, 0.01], [0.07, 0.546, 0.09], [-0.028, 0.563, 0.13]], 0x9e482f);
  }));
  root.userData.body = bundle;
  return root;
}
