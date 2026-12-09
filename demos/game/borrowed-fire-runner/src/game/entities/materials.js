import * as THREE from 'three';

export const palette = {
  ink: 0x233532, hair: 0x292b26, hairLight: 0x45463b,
  robe: 0x38736a, robeLight: 0x699287, robeShadow: 0x294e49,
  red: 0xb8452e, coral: 0xde6944, brass: 0xc79851,
  hide: 0x795038, skin: 0xbc8865, cream: 0xf1dbab,
  light: 0xffc254, hot: 0xffe39a
};

class Sculpture {
  constructor() {
    this.positions = [];
    this.colors = [];
  }

  shape(geometry, position, scale, orientation, tint, mottling = 0) {
    const quat = orientation.isQuaternion ? orientation :
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...orientation));
    const matrix = new THREE.Matrix4().compose(new THREE.Vector3(...position), quat, new THREE.Vector3(...scale));
    const source = geometry.getAttribute('position');
    const index = geometry.index;
    const length = index ? index.count : source.count;
    const point = new THREE.Vector3();
    const color = new THREE.Color(tint);
    for (let i = 0; i < length; i++) {
      point.fromBufferAttribute(source, index ? index.getX(i) : i).applyMatrix4(matrix);
      this.positions.push(point.x, point.y, point.z);
      const face = Math.floor(i / 3) + 1;
      const variation = 1 + mottling * (Math.sin(face * 21.78) + Math.cos(face * 11.24)) * 0.5;
      this.colors.push(color.r * variation, color.g * variation, color.b * variation);
    }
    geometry.dispose();
    return this;
  }

  box(p, size, color, rotation = [0, 0, 0]) {
    return this.shape(new THREE.BoxGeometry(1, 1, 1), p, size, rotation, color);
  }

  pole(p, top, bottom, height, sides, color, scale = [1, 1, 1], rotation = [0, 0, 0]) {
    return this.shape(new THREE.CylinderGeometry(top, bottom, height, sides), p, scale, rotation, color);
  }

  rod(a, b, r1, r2, sides, color) {
    const axis = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const length = axis.length();
    if (!length) return this;
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
    return this.shape(new THREE.CylinderGeometry(r2, r1, length, sides),
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [1, 1, 1], quat, color);
  }

  stone(p, scale, color, detail = 0, rotation = [0, 0, 0], mottling = 0) {
    return this.shape(new THREE.IcosahedronGeometry(1, detail), p, scale, rotation, color, mottling);
  }

  ring(p, radius, thickness, color, scale = [1, 1, 1], rotation = [0, 0, 0]) {
    return this.shape(new THREE.TorusGeometry(radius, thickness, 5, 12), p, scale, rotation, color);
  }

  polygon(points, color) {
    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    for (let i = 2; i < points.length; i++) vertices.push(...points[0], ...points[i - 1], ...points[i]);
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    return this.shape(geometry, [0, 0, 0], [1, 1, 1], [0, 0, 0], color);
  }

  finish() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return geometry;
  }
}

function radialTexture() {
  const pixels = 64;
  const data = new Uint8Array(pixels * pixels * 4);
  for (let y = 0; y < pixels; y++) {
    for (let x = 0; x < pixels; x++) {
      const i = 4 * (y * pixels + x);
      const r = Math.hypot((x + 0.5) * 2 / pixels - 1, (y + 0.5) * 2 / pixels - 1);
      const edge = Math.max(0, 1 - r * r);
      data[i] = data[i + 1] = data[i + 2] = 255;
      data[i + 3] = Math.round(edge * edge * edge * 255);
    }
  }
  const texture = new THREE.DataTexture(data, pixels, pixels, THREE.RGBAFormat);
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

// Static pieces with the same motion share one draw call, even when their pigments differ.
export function createWorkshop() {
  const lit = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const luminous = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const texture = radialTexture();
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: texture, color: 0x3c3227, opacity: 0.39, transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
  });
  const haloMaterial = new THREE.SpriteMaterial({
    map: texture, color: 0xffbb48, opacity: 0.29, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const plane = new THREE.PlaneGeometry(1, 1);
  plane.rotateX(-Math.PI / 2);
  const geometries = new Map();
  return {
    mesh(key, recipe, unlit = false) {
      if (!geometries.has(key)) {
        const sculpture = new Sculpture();
        recipe(sculpture);
        geometries.set(key, sculpture.finish());
      }
      return new THREE.Mesh(geometries.get(key), unlit ? luminous : lit);
    },
    shadow(width, length) {
      const mesh = new THREE.Mesh(plane, shadowMaterial);
      mesh.scale.set(width, 1, length);
      mesh.position.y = 0.035;
      mesh.renderOrder = 1;
      return mesh;
    },
    halo(scale) {
      const sprite = new THREE.Sprite(haloMaterial);
      sprite.scale.setScalar(scale);
      return sprite;
    },
    dispose() {
      for (const geometry of geometries.values()) geometry.dispose();
      plane.dispose();
      for (const material of [lit, luminous, shadowMaterial, haloMaterial]) material.dispose();
      texture.dispose();
    }
  };
}

export function pivot(parent, x, y, z) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}
