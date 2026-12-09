import * as THREE from 'three';
import { palette as c, pivot } from './materials.js';

function torso(s) {
  s.pole([0, 0.91, 0], 0.22, 0.33, 0.46, 7, c.robe, [1, 1, 0.75]);
  s.pole([0, 1.14, 0], 0.30, 0.23, 0.35, 7, c.robeLight, [1, 1, 0.71]);
  s.pole([0, 0.99, 0], 0.25, 0.255, 0.09, 8, c.hide, [1, 1, 0.84]);
  s.box([0, 0.996, -0.2], [0.13, 0.078, 0.036], c.brass);
  s.polygon([[-0.19, 1.32, -0.105], [-0.125, 1.33, -0.15], [0.145, 1.04, -0.17], [0.093, 1.01, -0.19]], c.cream);
  s.polygon([[0.18, 1.31, -0.125], [0.13, 1.33, -0.15], [-0.13, 1.08, -0.17], [-0.07, 1.06, -0.185]], c.robeShadow);
  s.polygon([[-0.18, 0.95, -0.159], [-0.007, 0.94, -0.189], [0.045, 0.63, -0.19], [-0.227, 0.692, -0.17]], c.robeShadow);
  s.pole([0, 1.305, 0], 0.145, 0.125, 0.16, 7, c.skin);
  s.pole([0, 1.285, 0], 0.2, 0.245, 0.10, 7, c.red, [1, 1, 0.81], [0, 0, -0.095]);
  // A small wicker pack, tied to the shoulder with two worn leather straps.
  for (const side of [-1, 1]) {
    s.rod([side * 0.18, 1.29, -0.09], [side * 0.18, 1.30, 0.15], 0.034, 0.034, 4, c.hide);
    s.rod([side * 0.17, 1.27, -0.13], [side * 0.20, 1.03, -0.12], 0.032, 0.026, 4, c.hide);
  }
  s.pole([0, 1.045, 0.197], 0.237, 0.175, 0.34, 8, 0x9a703e, [1, 1, 0.74]);
  for (let i = 0; i < 4; i++) {
    const radius = 0.184 + i * 0.011;
    s.pole([0, 0.907 + i * 0.082, 0.197], radius, radius, 0.022, 8, i % 2 ? c.hide : c.brass, [1, 1, 0.76]);
  }
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.085;
    const top = [x + 0.12, 1.41 - 0.045 * i, 0.27 + i * 0.021];
    s.rod([x - 0.07, 1.04, 0.22], top, 0.043, 0.034, 6, i === 1 ? 0x8b5333 : 0x694b37);
    s.rod(top, [top[0] + 0.004, top[1] + 0.009, top[2]], 0.034, 0.032, 6, 0xd8a46c);
  }
}

function head(s) {
  s.pole([0, 1.53, -0.008], 0.221, 0.162, 0.31, 8, c.skin, [1, 1, 0.9], [0, Math.PI / 8, 0]);
  s.pole([0, 1.64, 0.006], 0.19, 0.237, 0.151, 8, c.hair, [1, 1, 0.95], [0, Math.PI / 8, -0.015]);
  s.stone([0.01, 1.706, 0.031], [0.2, 0.085, 0.19], c.hair, 1);
  s.stone([0.035, 1.803, 0.065], [0.124, 0.122, 0.114], c.hair, 1, [0.2, 0, 0.24]);
  s.pole([0.032, 1.758, 0.058], 0.084, 0.081, 0.032, 8, c.red);
  s.rod([-0.122, 1.77, 0.067], [0.17, 1.815, 0.08], 0.012, 0.017, 5, c.brass);
  s.stone([0.027, 1.596, 0.071], [0.215, 0.182, 0.156], c.hair, 1);
  s.polygon([[-0.205, 1.674, -0.121], [0.146, 1.68, -0.18], [0.065, 1.60, -0.204], [-0.108, 1.62, -0.189], [-0.196, 1.537, -0.138]], c.hair);
  for (const side of [-1, 1]) {
    s.stone([side * 0.194, 1.51, -0.004], [0.044, 0.061, 0.035], c.skin, 0);
    s.box([side * 0.082, 1.544, -0.185], [0.047, 0.016, 0.012], c.hair, [0, -side * 0.3, -side * 0.035]);
    s.box([side * 0.083, 1.572, -0.185], [0.059, 0.011, 0.011], c.hair, [0, -side * 0.3, side * 0.07]);
  }
  s.stone([0, 1.501, -0.185], [0.034, 0.039, 0.039], 0xae795c);
}

function makeLeg(kit, body, side) {
  const leg = pivot(body, side * 0.138, 0.739, 0);
  leg.add(kit.mesh('leg', s => {
    s.pole([0, -0.135, 0], 0.119, 0.095, 0.31, 7, 0x414e47, [1, 1, 0.94]);
  }));
  const shin = pivot(leg, 0, -0.29, 0);
  shin.add(kit.mesh('shin', s => {
    s.pole([0, -0.119, 0], 0.089, 0.074, 0.27, 7, 0x6e7467, [1, 1, 0.93]);
    for (let i = 0; i < 3; i++) s.pole([0, -0.076 - i * 0.061, 0], 0.092 - i * 0.004, 0.088 - i * 0.004, 0.027, 7, 0xb4a288);
    s.box([0, -0.347, -0.036], [0.173, 0.171, 0.275], 0x453d30, [-0.05, 0, 0]);
    s.box([0, -0.411, -0.052], [0.18, 0.055, 0.292], 0x684e37);
  }));
  return { leg, shin };
}

function makeArm(kit, body, side) {
  const arm = pivot(body, side * 0.266, 1.239, 0);
  arm.add(kit.mesh('sleeve' + side, s => {
    const a = [side * 0.077, -0.216, 0.015];
    s.rod([0, 0.018, 0], a, 0.117, 0.111, 7, c.robe);
    s.rod([side * 0.068, -0.179, 0.014], [side * 0.082, -0.235, 0.015], 0.112, 0.102, 7, c.robeLight);
    const hand = side === 1 ? [0.155, -0.346, -0.08] : [-0.07, -0.341, -0.107];
    s.rod(a, hand, 0.077, 0.06, 6, 0x896a50);
    s.stone(hand, [0.066, 0.069, 0.073], c.skin, 1);
  }));
  return arm;
}

function makeLamp(kit, arm) {
  const lamp = pivot(arm, 0.153, -0.349, -0.074);
  lamp.add(kit.mesh('lamp-frame', s => {
    s.ring([0, -0.085, 0], 0.081, 0.009, c.brass, [1, 1.13, 1]);
    s.pole([0, -0.19, 0], 0.071, 0.168, 0.074, 6, c.hide);
    s.pole([0, -0.223, 0], 0.169, 0.158, 0.029, 6, c.brass);
    s.pole([0, -0.448, 0], 0.154, 0.126, 0.054, 6, c.hide);
    s.pole([0, -0.469, 0], 0.107, 0.075, 0.037, 6, c.brass);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      s.rod([0.143 * Math.sin(a), -0.431, 0.143 * Math.cos(a)],
        [0.148 * Math.sin(a), -0.22, 0.148 * Math.cos(a)], 0.008, 0.008, 4, 0x845637);
    }
  }));
  lamp.add(kit.mesh('lamp-paper', s => {
    s.pole([0, -0.323, 0], 0.144, 0.139, 0.196, 6, c.light);
    s.pole([0, -0.326, 0], 0.145, 0.143, 0.054, 6, 0xffdc83);
  }, true));
  const glow = kit.halo(0.85);
  glow.position.y = -0.33;
  lamp.add(glow);
  return lamp;
}

export function createPlayer(kit) {
  const root = new THREE.Group();
  const body = pivot(root, 0, 0, 0);
  body.add(kit.mesh('boy coat', torso), kit.mesh('boy head', head));
  const leftLeg = makeLeg(kit, body, -1);
  const rightLeg = makeLeg(kit, body, 1);
  const leftArm = makeArm(kit, body, -1);
  const rightArm = makeArm(kit, body, 1);
  const lamp = makeLamp(kit, rightArm);
  const scarf = pivot(body, -0.08, 1.283, 0.145);
  scarf.add(kit.mesh('scarf streamers', s => {
    s.stone([0, 0, 0], [0.07, 0.064, 0.079], c.coral, 0);
    s.polygon([[-0.01, 0.035, 0.02], [-0.11, 0.026, 0.014], [-0.18, 0.003, 0.30], [-0.09, 0.052, 0.32]], c.coral);
    s.polygon([[-0.18, 0.003, 0.30], [-0.09, 0.052, 0.32], [-0.15, -0.021, 0.54], [-0.253, -0.034, 0.60]], c.red);
    s.polygon([[0.034, 0.002, 0], [-0.041, -0.006, 0], [0.035, -0.144, 0.38], [0.106, -0.112, 0.312]], c.red);
  }));
  const blade = pivot(leftArm, -0.075, -0.349, -0.11);
  blade.add(kit.mesh('borrowed sword', s => {
    s.box([0, 0.01, 0], [0.22, 0.035, 0.07], 0xffbf5e);
    s.polygon([[0, 0, 0.026], [-0.087, -0.055, -0.018], [-0.02, -0.56, -0.63], [0.015, -0.71, -0.85]], 0xffecaa);
    s.polygon([[0, 0, 0.026], [0.07, -0.045, -0.04], [0.015, -0.71, -0.85]], 0xf9fff1);
  }, true));
  blade.visible = false;
  root.userData.rig = { body, leftLeg, rightLeg, leftArm, rightArm, lamp, scarf, blade };
  return root;
}

export function animatePlayer(player, state, poseTime, preview) {
  const { body, leftLeg, rightLeg, leftArm, rightArm, lamp, scarf, blade } = player.userData.rig;
  const running = !preview && state.mode !== 'over';
  const airborne = running && state.y > 0.035;
  const stride = state.distance * 1.02;
  const wave = Math.sin(stride);
  const dash = state.dash > 0 && !preview;
  const lean = preview ? 0 : state.lean || 0;
  const swing = running && !airborne ? (dash ? 0.70 : 0.59) : 0;
  leftLeg.leg.rotation.x = swing * wave + (airborne ? 0.50 : -0.025);
  rightLeg.leg.rotation.x = -swing * wave + (airborne ? -0.62 : 0.04);
  leftLeg.shin.rotation.x = airborne ? -0.8 : -Math.max(0, Math.cos(stride)) * swing * 0.81;
  rightLeg.shin.rotation.x = airborne ? -1.02 : -Math.max(0, -Math.cos(stride)) * swing * 0.81;
  leftArm.rotation.x = -swing * 0.72 * wave + (airborne ? -0.42 : 0.08);
  rightArm.rotation.x = swing * 0.38 * wave + (airborne ? -0.31 : -0.10);
  leftArm.rotation.z = -0.13 - (airborne ? 0.34 : 0) - (dash ? 0.28 : 0);
  rightArm.rotation.z = 0.34 + (airborne ? 0.17 : 0);
  lamp.rotation.z = -rightArm.rotation.z + (running ? 0.05 * wave : Math.sin(poseTime * 1.6) * 0.035);
  lamp.rotation.x = -rightArm.rotation.x + (running ? Math.cos(stride) * 0.085 : 0);
  body.position.y = running && !airborne ? Math.abs(Math.cos(stride)) * 0.046 : Math.sin(poseTime * 2) * 0.009;
  body.rotation.x = dash ? -0.125 : running ? -0.065 : -0.015;
  body.rotation.z = -lean * 0.105 + (state.hit > 0 && !preview ? Math.sin(poseTime * 34) * 0.05 : 0);
  body.rotation.y = lean * -0.10;
  scarf.rotation.x = preview ? 0.19 + Math.sin(poseTime * 2.8) * 0.09 : Math.sin(poseTime * 12) * 0.13 - (dash ? 0.16 : 0);
  scarf.rotation.y = Math.sin(poseTime * (preview ? 2.3 : 9.5)) * 0.12 + lean * 0.14;
  blade.visible = dash;
}
