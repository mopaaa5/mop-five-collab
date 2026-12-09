import * as THREE from 'three';

const CAPACITY = 72;
const COLORS = {
  break: [0xffdfa0, 0xcc9461, 0x777e72],
  wood: [0xfac373, 0xad7449, 0xffdda2],
  oil: [0x9edbc3, 0xedda99, 0x8bc6b2],
  hit: [0xbb603d, 0xe6ae68, 0xf6cc82]
};

function swordArc() {
  const vertices = [];
  const segments = 19;
  function point(fraction, outer) {
    const theta = -1.08 + 2.55 * fraction;
    const width = Math.sin(Math.PI * fraction) ** 0.65 * 0.28;
    const radius = 1.17 + (outer ? 0 : -width);
    return [Math.sin(theta) * radius, Math.cos(theta) * radius * 0.60, (fraction - 0.5) * 0.20];
  }
  for (let i = 0; i < segments; i++) {
    const t = i / segments, t1 = (i + 1) / segments;
    const a = point(t, true), b = point(t1, true), c = point(t1, false), d = point(t, false);
    vertices.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  return geometry;
}

export function createEffects(scene) {
  const material = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const geometry = new THREE.OctahedronGeometry(1, 0);
  const particles = new THREE.InstancedMesh(geometry, material, CAPACITY);
  particles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  particles.count = 0;
  particles.frustumCulled = false;
  const pool = Array.from({ length: CAPACITY }, () => ({ life: 0 }));
  const matrixObject = new THREE.Object3D();
  const color = new THREE.Color();
  const arcGeo = swordArc();
  const arcs = [];
  let latest = 0;
  let nextArc = 0;
  let strokeNumber = 0;
  for (let i = 0; i < 4; i++) {
    const mesh = new THREE.Mesh(arcGeo, new THREE.MeshBasicMaterial({
      color: i % 2 ? 0xffd18b : 0xfff5cf, transparent: true, depthWrite: false, side: THREE.DoubleSide
    }));
    mesh.visible = false;
    arcs.push({ mesh, life: 0 });
    scene.add(mesh);
  }
  scene.add(particles);

  function bladeStroke(x, z) {
    strokeNumber++;
    const arc = arcs[nextArc];
    nextArc = (nextArc + 1) % arcs.length;
    arc.life = 0.24;
    arc.mesh.visible = true;
    arc.mesh.position.set(x, 0.72, z + 0.23);
    arc.mesh.rotation.set(-0.12, -0.26 + (strokeNumber % 3) * 0.20, strokeNumber % 2 ? 0.52 : -0.51);
    arc.mesh.scale.setScalar(0.85);
    arc.mesh.material.opacity = 0.98;
  }

  function event(e) {
    const colors = COLORS[e.type];
    if (!colors) return;
    const breaking = e.type === 'break';
    const pickup = e.type === 'wood' || e.type === 'oil';
    const count = breaking ? 16 : pickup ? 7 : 11;
    if (breaking) bladeStroke(e.x, e.z);
    for (let i = 0; i < count; i++) {
      const p = pool[latest];
      latest = (latest + 1) % CAPACITY;
      const theta = i * 2.39996 + Math.random() * 0.2;
      const spread = (0.6 + Math.random() * 1.9) * (pickup ? 0.70 : 1.42);
      p.life = p.total = 0.25 + Math.random() * (breaking ? 0.48 : 0.34);
      p.x = e.x + Math.cos(theta) * 0.16;
      p.y = pickup ? 0.53 : 0.52 + Math.random() * 0.65;
      p.z = e.z + Math.sin(theta) * 0.15;
      p.vx = Math.cos(theta) * spread;
      p.vy = 1.0 + Math.random() * 2.5;
      p.vz = Math.sin(theta) * spread + (breaking ? 2.6 : 0.8);
      p.r = theta;
      p.size = (0.045 + Math.random() * 0.068) * (breaking ? 1.5 : 0.8);
      p.color = colors[i % colors.length];
    }
  }

  function update(dt) {
    let count = 0;
    for (const p of pool) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vy -= dt * 7.3;
      if (p.y < 0.05) { p.life = 0; continue; }
      p.r += dt * 6.5;
      matrixObject.position.set(p.x, p.y, p.z);
      matrixObject.rotation.set(p.r * 0.8, p.r, p.r * 0.23);
      const size = p.size * Math.min(1, p.life / p.total * 2);
      matrixObject.scale.set(size * 0.56, size * 1.34, size * 0.65);
      matrixObject.updateMatrix();
      particles.setMatrixAt(count, matrixObject.matrix);
      particles.setColorAt(count, color.setHex(p.color));
      count++;
    }
    particles.count = count;
    if (count) {
      particles.instanceMatrix.needsUpdate = true;
      particles.instanceColor.needsUpdate = true;
    }
    for (const arc of arcs) {
      if (arc.life <= 0) continue;
      arc.life -= dt;
      arc.mesh.visible = arc.life > 0;
      if (arc.mesh.visible) {
        const fraction = arc.life / 0.24;
        arc.mesh.scale.setScalar(0.90 + (1 - fraction) * 0.57);
        arc.mesh.material.opacity = Math.min(1, fraction * 1.64);
        arc.mesh.position.z += 1.8 * dt;
      }
    }
  }

  function reset() {
    for (const p of pool) p.life = 0;
    particles.count = 0;
    for (const arc of arcs) { arc.life = 0; arc.mesh.visible = false; }
  }

  return {
    event, update, reset,
    dispose() {
      scene.remove(particles);
      particles.dispose();
      geometry.dispose();
      material.dispose();
      for (const arc of arcs) {
        scene.remove(arc.mesh);
        arc.mesh.material.dispose();
      }
      arcGeo.dispose();
    }
  };
}
