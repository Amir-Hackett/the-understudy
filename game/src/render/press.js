// The press: one frame from start to finish. Shadows from the torch, then the lit picture, then the print, then dust.
import { ROOM } from '../data/rooms.js';
import { beamOf, torchHand } from '../light/torch-cone.js';
import { glow } from '../light/battery-drain.js';
import { LAMPS, burning } from '../light/room-lamps.js';
import { look } from '../rooms/line-of-sight.js';
import { stagehandParts } from '../figures/stagehand.js';
import { costumeParts } from '../figures/costumes.js';
import { understudyParts } from '../figures/understudy.js';
import { Solid } from './solid.js';
import { makeMesh, makePlate, makeProgram, makeShadowPlate } from './canvas-gl.js';
import { lookAlong, multiply, perspective } from './matrix.js';
import { DUST_FRAGMENT, DUST_VERTEX, SPECKS } from './dust-shader.js';
import { LIGHT_FRAGMENT, LIGHT_VERTEX, MOST_LAMPS, SHADOW_FRAGMENT, SHADOW_VERTEX } from './light-shader.js';
import { PRINT_FRAGMENT, PRINT_VERTEX } from './print-shader.js';
import { FIELD_OF_VIEW } from './shoulder-camera.js';
import { buildHouse } from './rooms/room-meshes.js';
import { drawList, beingSearched } from './draw-list.js';
import { HIDEOUTS, frontOf } from '../data/hideouts.js';

const WORK_LIGHT = { reach: 3.6, strength: 1.6 };
import { roomsInView } from './rooms-in-view.js';

const SPILL = 0.95;
const SPILL_REACH = 9;
const SHADOW_SIZE = 1024;
const NEAR = 0.06;
const DISTANT = 60;
const DOTS_ACROSS = 1280 / 5.2;

const isSolid = (value) => value instanceof Solid;

/** Turns every solid in a tree of parts into a mesh. */
function meshAll(gl, tree) {
  if (isSolid(tree)) return makeMesh(gl, tree);
  if (Array.isArray(tree)) return tree.map((item) => (typeof item === 'number' ? item : meshAll(gl, item)));
  if (tree && typeof tree === 'object') return Object.fromEntries(Object.entries(tree).map(([name, item]) => [name, meshAll(gl, item)]));
  return tree;
}

function dustMesh(gl) {
  const solid = new Solid();
  for (let i = 0; i < SPECKS; i += 1) solid.data.push((i * 0.7548) % 1, (i * 0.5698) % 1, (i * 0.3247 + i * i * 0.013) % 1, 0, 0, 0, 0, 0);
  return makeMesh(gl, solid);
}

export function makePress(gl) {
  const light = makeProgram(gl, LIGHT_VERTEX, LIGHT_FRAGMENT);
  const shadow = makeProgram(gl, SHADOW_VERTEX, SHADOW_FRAGMENT);
  const print = makeProgram(gl, PRINT_VERTEX, PRINT_FRAGMENT);
  const dust = makeProgram(gl, DUST_VERTEX, DUST_FRAGMENT);
  const house = buildHouse(gl);
  const figures = { stagehand: meshAll(gl, stagehandParts()), costumes: meshAll(gl, costumeParts()), understudy: meshAll(gl, understudyParts()) };
  const sheet = makeMesh(gl, new Solid().triangle([-1, -1, 0], [3, -1, 0], [-1, 3, 0], 0));
  const specks = dustMesh(gl);
  const shadowPlate = makeShadowPlate(gl, SHADOW_SIZE);
  let plate = null;

  function setTorch(at, torch) {
    gl.uniform3fv(at.uTorchAt, torch.at);
    gl.uniform3fv(at.uTorchWay, torch.way);
    gl.uniform4f(at.uTorchCone, Math.cos(torch.half), Math.cos(torch.half * 0.55), torch.reach, torch.strength);
    gl.uniformMatrix4fv(at.uTorchView, false, torch.view);
    gl.uniform1i(at.uShadow, 2);
  }

  function torchNow(state) {
    const { player } = state;
    const hand = torchHand(player);
    const beam = beamOf(state);
    const way = [Math.cos(player.yaw) * Math.cos(player.pitch), Math.sin(player.pitch), Math.sin(player.yaw) * Math.cos(player.pitch)];
    const at = [hand.x + way[0] * 0.2, hand.y, hand.z + way[2] * 0.2];
    return { at, way, half: beam.half, reach: beam.reach, strength: beam.strength * glow(state), view: multiply(perspective(beam.half * 2.2, 1, 0.05, beam.reach + 1), lookAlong(at, way)) };
  }

  function castShadows(list, torch) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowPlate.frame);
    gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    if (torch.strength <= 0) return;
    gl.useProgram(shadow.program);
    gl.uniformMatrix4fv(shadow.at.uView, false, torch.view);
    for (const item of list) {
      if (item.figure) continue;
      gl.uniformMatrix4fv(shadow.at.uModel, false, item.m);
      gl.bindVertexArray(item.mesh.vao);
      gl.drawArrays(gl.TRIANGLES, 0, item.mesh.count);
    }
  }

  /** In the last scene a white work light hangs on each line, over its hiding place; the one the Understudy stands
   * under is drawn. It lights the doors and leaves the back turned to you black. Only the picture uses it: the rules'
   * lamps are in light/room-lamps.js. */
  function workLight(state, joined) {
    if (!state.inLastScene || !joined.includes('stage') || state.hunter.room !== 'stage') return null;
    const mark = HIDEOUTS.find((h) => h.room === 'stage' && beingSearched(state, h));
    if (!mark) return null;
    const over = frontOf(mark, -0.1);
    return { at: [over.x, ROOM.stage.y + 2.7, over.z, WORK_LIGHT.reach], ink: [WORK_LIGHT.strength, 0] };
  }

  /** The lamps that reach a room; the house and the stage light each other while the iron curtain is up. */
  function lampsFor(state, room, eye, figure, spill) {
    const joined = !state.doors.proscenium.shut && ['auditorium', 'stage'].includes(room) ? ['auditorium', 'stage'] : [room];
    const near = LAMPS.filter((l) => joined.includes(l.room) && burning(state, l)).map((l) => ({ at: [l.x, l.y, l.z, l.reach], ink: [l.strength * state.lamps, l.red] }));
    if (spill && joined.includes(spill.room)) near.unshift(spill);
    const work = workLight(state, joined);
    if (work) near.unshift(work);
    near.unshift(figure === 'player' ? { at: [eye[0], eye[1] + 1.1, eye[2], 4.6], ink: [1.05, 0] } : { at: [eye[0], eye[1] + 1.4, eye[2], 10], ink: [0.34, 0] });
    return near.slice(0, MOST_LAMPS);
  }

  /** What the torch throws back off the wall it strikes, which is what shows you the rest of a room. */
  function spillOf(state, torch) {
    if (torch.strength <= 0) return null;
    const { player } = state;
    const hit = look(state, player.room, player.x, player.z, Math.cos(player.yaw), Math.sin(player.yaw), torch.reach);
    const far = Math.max(0.6, hit.far * 0.82);
    return { room: hit.room, at: [player.x + Math.cos(player.yaw) * far, torch.at[1] + torch.way[1] * far + 0.5, player.z + Math.sin(player.yaw) * far, SPILL_REACH], ink: [SPILL * torch.strength, 0] };
  }

  function setLamps(state, room, eye, figure, spill) {
    const lamps = lampsFor(state, room, eye, figure, spill);
    gl.uniform1i(light.at.uLamps, lamps.length);
    if (!lamps.length) return;
    gl.uniform4fv(light.at.uLampAt, lamps.flatMap((l) => l.at));
    gl.uniform2fv(light.at.uLampInk, lamps.flatMap((l) => l.ink));
  }

  function lightScene(state, list, torch, view, eye) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, plate.frame);
    gl.viewport(0, 0, plate.width, plate.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(light.program);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, shadowPlate.depth);
    setTorch(light.at, torch);
    gl.uniformMatrix4fv(light.at.uView, false, view);
    gl.uniform3fv(light.at.uEye, eye);
    gl.uniform1f(light.at.uDim, 1);
    const spill = spillOf(state, torch);
    let lit = null;
    for (const item of list) {
      const key = item.room + (item.figure ?? '');
      if (key !== lit) setLamps(state, item.room, eye, item.figure, spill);
      lit = key;
      gl.uniform4f(light.at.uLook, item.tone ?? 1, item.red ?? 0, item.glow ?? 0, item.rim ?? 0);
      gl.uniformMatrix4fv(light.at.uModel, false, item.m);
      gl.bindVertexArray(item.mesh.vao);
      gl.drawArrays(gl.TRIANGLES, 0, item.mesh.count);
    }
  }

  function printSheet(state, torch, view, camera, width, height, outline) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(print.program);
    [[0, plate.light], [1, plate.shape], [2, shadowPlate.depth]].forEach(([slot, tex]) => {
      gl.activeTexture(gl.TEXTURE0 + slot);
      gl.bindTexture(gl.TEXTURE_2D, tex);
    });
    const at = print.at;
    setTorch(at, torch);
    gl.uniform1i(at.uLight, 0);
    gl.uniform1i(at.uShape, 1);
    gl.uniform2f(at.uSize, plate.width, plate.height);
    gl.uniform1f(at.uDot, width / DOTS_ACROSS);
    gl.uniform1f(at.uTime, state.t);
    gl.uniform1f(at.uFlash, state.flash);
    gl.uniform1f(at.uSting, state.player.sting);
    gl.uniform1f(at.uOutline, outline);
    const tall = Math.tan((camera.fov ?? FIELD_OF_VIEW) / 2);
    const s = [view.raw[0], view.raw[4], view.raw[8]];
    const u = [view.raw[1], view.raw[5], view.raw[9]];
    gl.uniform3fv(at.uEye, camera.eye);
    gl.uniform3fv(at.uAhead, camera.forward);
    gl.uniform3fv(at.uRight, s.map((v) => (v * tall * width) / height));
    gl.uniform3fv(at.uUp, u.map((v) => v * tall));
    gl.bindVertexArray(sheet.vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function blowDust(state, torch, view, eye, width) {
    if (torch.strength <= 0) return;
    gl.useProgram(dust.program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    setTorch(dust.at, torch);
    gl.uniformMatrix4fv(dust.at.uView, false, view);
    gl.uniform3fv(dust.at.uEye, eye);
    gl.uniform1f(dust.at.uTime, state.t);
    gl.uniform1f(dust.at.uDot, width / DOTS_ACROSS);
    gl.uniform1i(dust.at.uShape, 1);
    gl.bindVertexArray(specks.vao);
    gl.drawArrays(gl.POINTS, 0, specks.count);
    gl.disable(gl.BLEND);
  }

  return function pressFrame(state, camera, width, height, outline = 1) {
    if (!plate || plate.width !== width || plate.height !== height) {
      plate?.free();
      plate = makePlate(gl, width, height);
    }
    const rooms = roomsInView(state, camera.room);
    if (ROOM[state.player.room]) rooms.add(state.player.room);
    const list = drawList(state, house, figures, rooms, camera);
    const torch = torchNow(state);
    const raw = lookAlong(camera.eye, camera.forward);
    const view = multiply(perspective(camera.fov ?? FIELD_OF_VIEW, width / height, NEAR, DISTANT), raw);
    gl.enable(gl.DEPTH_TEST);
    castShadows(list, torch);
    lightScene(state, list, torch, view, camera.eye);
    printSheet(state, torch, { raw }, camera, width, height, outline);
    blowDust(state, torch, view, camera.eye, width);
  };
}
