import * as THREE from 'three';
import { pivot } from './materials.js';
import { CONFIG } from '../config.js';

function debtNote(s) {
  const paper = [[-0.29,0.025,-0.65],[0.23,0.027,-0.67],[0.32,0.028,-0.56],[0.28,0.024,0.51],[-0.24,0.036,0.62],[-0.31,0.093,0.52]];
  s.polygon(paper, 0xfff6db);
  s.polygon([[0.23,0.029,-0.67],[0.32,0.031,-0.56],[0.19,0.077,-0.55]], 0xe2d6b8);
  // Hand-drawn characters keep the IOU legible offline, including systems without CJK fonts.
  function ink(x1, z1, x2, z2, width, color) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const dx = (z2 - z1) * width / len;
    const dz = (x1 - x2) * width / len;
    s.polygon([[x1-dx,0.044,z1-dz],[x1+dx,0.044,z1+dz],[x2+dx*0.55,0.044,z2+dz*0.55],[x2-dx*0.55,0.044,z2-dz*0.55]], color);
  }
  function glyph(strokes, z) {
    for (const [x1,y1,x2,y2] of strokes) ink((x1-0.5)*0.30,z+y1*0.32,(x2-0.5)*0.30,z+y2*0.32,0.017,0x494638);
  }
  glyph([[0.37,0.02,0.12,0.43],[0.31,0.27,0.89,0.21],[0.89,0.21,0.76,0.42],
    [0.55,0.39,0.41,0.69],[0.41,0.69,0.06,0.96],[0.49,0.55,0.64,0.73],[0.64,0.73,0.96,0.94]], -0.46);
  glyph([[0.43,0.02,0.2,0.29],[0.38,0.14,0.76,0.12],[0.76,0.12,0.43,0.36],
    [0.43,0.36,0.06,0.47],[0.31,0.21,0.94,0.46],[0.12,0.62,0.88,0.60],[0.50,0.46,0.5,0.99],
    [0.44,0.64,0.11,0.91],[0.57,0.64,0.90,0.87]], -0.07);
  const seal = 0xa64632;
  for (const [a,b,c,d] of [[0.09,0.34,0.22,0.34],[0.22,0.34,0.22,0.46],[0.22,0.46,0.09,0.46],[0.09,0.46,0.09,0.34],[0.13,0.36,0.13,0.43],[0.13,0.38,0.19,0.38],[0.18,0.38,0.18,0.43]]) ink(a,b,c,d,0.008,seal);
}

function collector(s) {
  const dark = 0x4b5145;
  const skin = 0xac916d;
  const light = 0xc1a17b;
  s.pole([0,0.095,0.07], 0.277,0.388,0.15,8,0x4a534b,[1.18,1,0.78]);
  s.rod([-0.16,0.10,0.135],[-0.075,0.59,0],0.24,0.184,7,dark);
  s.rod([-0.095,0.41,0.045],[-0.06,0.574,0],0.215,0.204,7,0x9e523a);
  s.rod([-0.074,0.521,0.01],[-0.062,0.563,0.001],0.214,0.208,7,0xd2aa69);
  s.rod([-0.068,0.546,0],[0.005,0.77,-0.043],0.128,0.18,7,skin);
  s.stone([0.011,0.87,-0.035], [0.25,0.26,0.12], skin,1,[0.04,0,0.09],0.06);
  s.rod([-0.142,0.827,-0.015],[-0.353,0.952,0.054],0.095,0.078,6,skin);
  s.rod([-0.353,0.952,0.054],[-0.384,1.093,0.131],0.079,0.052,6,light);
  s.rod([-0.384,1.093,0.131],[-0.322,1.147,0.158],0.053,0.017,5,0xe0c9a4);
  for (let i=0;i<4;i++) {
    const x = -0.147 + i * 0.106;
    const tip = [1.397,1.463,1.411,1.294][i];
    const drift = [-0.088,-0.026,0.033,0.087][i];
    const p0 = [x,1.025 - i*0.008,-0.052];
    const p1 = [x+drift*0.62,tip-0.071,-0.032];
    const p2 = [x+drift,tip,0.089];
    const p3 = [x+drift*0.88,tip-0.066,0.176];
    s.rod(p0,p1,0.061-i*0.003,0.049-i*0.002,6,skin);
    s.rod(p1,p2,0.050-i*0.002,0.042-i*0.002,6,light);
    s.rod(p2,p3,0.043-i*0.002,0.016,5,0xe1cba4);
  }
}

export function createDebtHand(kit) {
  const root = new THREE.Group();
  const shadow = kit.shadow(1.47,1.11);
  const hand = pivot(root,0,0,0);
  hand.add(kit.mesh('debt collector', collector));
  const paper = pivot(root,0,0.039,0);
  paper.add(kit.mesh('white IOU', debtNote));
  root.add(shadow);
  root.userData.parts = { shadow, hand, paper };
  return root;
}

export function animateDebtHand(group, entity, time) {
  const { hand, paper, shadow } = group.userData.parts;
  hand.visible = entity.active;
  const reach = 1 - (1 - entity.progress) ** 3;
  if (hand.visible) {
    hand.scale.set(1.08 - reach*0.08, 0.16 + reach*0.84, 1);
    hand.rotation.x = -0.23 + 0.32 * reach;
    hand.rotation.z = -0.11 * reach;
  }
  const timeSinceRelease = entity.active ? Math.max(0, time - entity.warnedAt - CONFIG.paperLead) : 0;
  paper.visible = entity.warning || (entity.active && timeSinceRelease < 0.23);
  if (paper.visible) {
    const slide = Math.min(1, entity.warningProgress * 2);
    paper.position.z = -1.08 * (1 - slide) + timeSinceRelease * 2.8;
    paper.position.x = 0.25 * (1 - slide) - timeSinceRelease;
    paper.rotation.y = -0.16 + (1 - slide)*0.42;
    paper.rotation.x = entity.active ? -timeSinceRelease * 1.4 : Math.sin(slide*Math.PI)*0.12;
  }
  shadow.visible = entity.active;
  shadow.scale.x = 0.85 + 0.62 * reach;
}
