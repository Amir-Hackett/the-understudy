// Dust: a few hundred specks that hang round the player and show only where the torch catches them.
import { TORCH_GLSL } from './torch-glsl.js';

export const SPECKS = 520;

export const DUST_VERTEX = `
in vec3 aPosition;
uniform mat4 uView;
uniform vec3 uEye;
uniform float uTime;
uniform float uDot;
uniform sampler2D uShape;
${TORCH_GLSL}
out float vLit;
void main() {
  vec3 drift = vec3(sin(uTime * 0.11 + aPosition.y * 9.0), -uTime * 0.03, cos(uTime * 0.09 + aPosition.x * 7.0)) * 0.4;
  vec3 box = vec3(9.0, 3.2, 9.0);
  vec3 at = uEye + (fract(aPosition + drift / box - uEye / box) - 0.5) * box;
  vec4 clip = uView * vec4(at, 1.0);
  vec2 uv = clip.xy / clip.w * 0.5 + 0.5;
  float wall = texture(uShape, uv).w;
  float far = distance(uEye, at);
  bool seen = clip.w > 0.0 && (wall <= 0.0 || far < wall);
  vLit = seen ? torchAt(at) * shadowAt(at, 0.02) : 0.0;
  gl_Position = vLit > 0.12 ? clip : vec4(2.0, 2.0, 2.0, 1.0);
  gl_PointSize = clamp(uDot * 1.6 / max(far, 0.6), uDot * 0.22, uDot * 0.9);
}`;

export const DUST_FRAGMENT = `
in float vLit;
out vec4 oInk;
void main() {
  if (length(gl_PointCoord - 0.5) > 0.5) discard;
  oInk = vec4(0.937, 0.894, 0.812, clamp(vLit * 1.2, 0.0, 0.9));
}`;
