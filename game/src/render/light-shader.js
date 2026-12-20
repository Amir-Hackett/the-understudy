// What light does to a surface: the torch with its shadows, the room's small lamps, and a thin rim on a figure's edge.
import { TORCH_GLSL } from './torch-glsl.js';

export const MOST_LAMPS = 6;

export const LIGHT_VERTEX = `
in vec3 aPosition;
in vec3 aNormal;
in vec2 aInk;
uniform mat4 uView;
uniform mat4 uModel;
out vec3 vAt;
out vec3 vNormal;
out vec2 vInk;
void main() {
  vec4 at = uModel * vec4(aPosition, 1.0);
  vAt = at.xyz;
  vNormal = mat3(uModel) * aNormal;
  vInk = aInk;
  gl_Position = uView * at;
}`;

export const LIGHT_FRAGMENT = `
in vec3 vAt;
in vec3 vNormal;
in vec2 vInk;
uniform vec3 uEye;
uniform vec4 uLampAt[${MOST_LAMPS}]; // place, reach
uniform vec2 uLampInk[${MOST_LAMPS}]; // strength, red
uniform int uLamps;
uniform vec4 uLook; // paleness, red, glow, rim
uniform float uDim;
${TORCH_GLSL}
layout(location = 0) out vec4 oLight;
layout(location = 1) out vec4 oShape;
void main() {
  vec3 n = normalize(vNormal);
  vec3 toEye = uEye - vAt;
  float far = length(toEye);
  if (dot(n, toEye) < 0.0) n = -n;
  vec3 toTorch = uTorchAt - vAt;
  float facing = dot(n, normalize(toTorch));
  float torch = facing > 0.0 ? torchAt(vAt) * (0.45 + 0.75 * facing) : 0.0;
  if (torch > 0.002) torch *= shadowAt(vAt + n * 0.02, 0.012);
  float white = 0.0;
  float red = 0.0;
  for (int i = 0; i < uLamps; i += 1) {
    vec3 to = uLampAt[i].xyz - vAt;
    float d = length(to);
    float fall = max(0.0, 1.0 - d / uLampAt[i].w);
    float lit = fall * fall * (0.35 + 0.65 * max(0.0, dot(n, to / d))) * uLampInk[i].x;
    white += lit * (1.0 - uLampInk[i].y);
    red += lit * uLampInk[i].y;
  }
  red = red / (1.0 + red * 0.9);
  float pale = vInk.x * uLook.x;
  float stain = clamp(vInk.y + uLook.y, 0.0, 1.0);
  float rim = pow(1.0 - max(0.0, dot(n, toEye / far)), 2.5) * uLook.w;
  float light = (torch * 1.5 + white) * uDim;
  float bone = pale * light * (1.0 - stain) + rim * (1.0 - stain);
  float scarlet = pale * red * uDim + max(pale, 0.55) * light * stain + rim * stain;
  oLight = vec4(clamp(bone + uLook.z * (1.0 - stain), 0.0, 1.0), clamp(scarlet + uLook.z * stain, 0.0, 1.0), stain, 1.0);
  oShape = vec4(n, far);
}`;

export const SHADOW_VERTEX = `
in vec3 aPosition;
uniform mat4 uView;
uniform mat4 uModel;
void main() { gl_Position = uView * uModel * vec4(aPosition, 1.0); }`;

export const SHADOW_FRAGMENT = 'void main() {}';
