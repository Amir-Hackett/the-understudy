// The poster press. Takes the lit picture and prints it in four inks of bone and two of red, with halftone dots where
// one ink meets the next, black keylines round lit things, and thin pale outlines round things in the dark.
import { TORCH_GLSL } from './torch-glsl.js';

export const PRINT_VERTEX = `
in vec3 aPosition;
out vec2 vUv;
void main() { vUv = aPosition.xy * 0.5 + 0.5; gl_Position = vec4(aPosition.xy, 0.0, 1.0); }`;

export const PRINT_FRAGMENT = `
in vec2 vUv;
uniform sampler2D uLight;
uniform sampler2D uShape;
uniform vec2 uSize;
uniform float uDot; // pixels across one halftone cell
uniform float uTime;
uniform vec3 uEye;
uniform vec3 uRight;
uniform vec3 uUp;
uniform vec3 uAhead;
uniform float uFlash;
uniform float uSting;
uniform float uOutline;
${TORCH_GLSL}
out vec4 oInk;

const vec3 BLACK = vec3(0.027, 0.024, 0.024);
const vec3 SOOT = vec3(0.165, 0.149, 0.133);
const vec3 ASH = vec3(0.545, 0.502, 0.439);
const vec3 BONE = vec3(0.937, 0.894, 0.812);
const vec3 WINE = vec3(0.345, 0.031, 0.047);
const vec3 RED = vec3(0.784, 0.078, 0.102);

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

float airLight(vec3 way, float far) {
  if (uTorchCone.w <= 0.0) return 0.0;
  float reach = min(far, 14.0);
  float stride = reach / 18.0;
  float t = stride * hash(gl_FragCoord.xy + fract(uTime));
  float sum = 0.0;
  for (int i = 0; i < 18; i += 1) {
    vec3 p = uEye + way * t;
    float lit = torchAt(p);
    if (lit > 0.004) {
      float dust = 0.75 + 0.25 * sin(p.x * 3.1 + uTime * 0.4) * sin(p.y * 4.3 - uTime * 0.3) * sin(p.z * 3.7);
      sum += lit * dust * shadowAt(p, 0.03) * stride;
    }
    t += stride;
  }
  return sum * 0.13;
}

void main() {
  vec2 px = 1.0 / uSize;
  vec4 light = texture(uLight, vUv);
  vec4 here = texture(uShape, vUv);
  float far = here.w > 0.0 ? here.w : 60.0;
  float bend = 0.0;
  float jump = 0.0;
  float wide = max(1.0, uDot / 6.0);
  for (int i = 0; i < 2; i += 1) {
    vec2 o = (i == 0 ? vec2(px.x, 0.0) : vec2(0.0, px.y)) * wide;
    vec4 a = texture(uShape, vUv + o);
    vec4 b = texture(uShape, vUv - o);
    float da = a.w > 0.0 ? a.w : 60.0;
    float db = b.w > 0.0 ? b.w : 60.0;
    bend = max(bend, 1.0 - min(dot(a.xyz, here.xyz), dot(b.xyz, here.xyz)));
    jump = max(jump, abs(da + db - 2.0 * far) / far);
  }
  float edge = max(smoothstep(0.25, 0.6, bend) * 0.75, smoothstep(0.04, 0.12, jump));
  vec2 ndc = vUv * 2.0 - 1.0;
  vec3 way = normalize(uAhead + uRight * ndc.x + uUp * ndc.y);
  float bone = light.r + airLight(way, far) + uFlash;
  float red = light.g;
  vec2 round = ndc * vec2(0.72, 0.78);
  float corner = 1.0 - smoothstep(0.55, 1.15, length(round));
  bone *= mix(0.55, 1.0, corner);
  red *= mix(0.6, 1.0, corner);

  vec2 cell = mat2(0.7071, 0.7071, -0.7071, 0.7071) * gl_FragCoord.xy / uDot * 3.14159;
  float screen = 0.5 + 0.25 * (cos(cell.x * 2.0) + cos(cell.y * 2.0));
  float grain = hash(floor(gl_FragCoord.xy / max(1.0, uDot / 6.0)) + 0.37) - 0.5;
  float b = bone + (screen - 0.5) * 0.16 * smoothstep(0.02, 0.12, bone) + grain * 0.025;
  float r = red + (screen - 0.5) * 0.2 * smoothstep(0.02, 0.12, red) + grain * 0.03;
  float soft = 0.03;
  vec3 ink = BLACK;
  ink = mix(ink, SOOT, smoothstep(0.085 - soft, 0.085 + soft, b));
  ink = mix(ink, ASH, smoothstep(0.26 - soft, 0.26 + soft, b));
  ink = mix(ink, BONE, smoothstep(0.5 - soft, 0.5 + soft, b));
  vec3 stain = mix(WINE, RED, smoothstep(0.34 - soft, 0.34 + soft, r));
  ink = mix(ink, stain, smoothstep(0.1 - soft, 0.1 + soft, r) * step(bone * 0.75, red));

  float lit = max(bone, red);
  vec3 outline = mix(vec3(0.40, 0.37, 0.33), RED, step(0.5, light.b)) * uOutline / (1.0 + far * 0.09);
  ink = mix(ink, mix(outline + ink * 0.4, BLACK, smoothstep(0.1, 0.24, lit)), edge);
  ink = mix(ink, WINE, uSting * (1.0 - corner) * 0.9);
  float paper = hash(floor(gl_FragCoord.xy / max(1.0, uDot / 3.0)) + 3.1);
  ink *= 1.0 - 0.10 * step(0.975, paper) * step(0.4, lit);
  oInk = vec4(ink, 1.0);
}`;
