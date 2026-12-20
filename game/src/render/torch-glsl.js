// The torch in shader words, shared by everything it falls on and by the dusty air it passes through.

export const TORCH_GLSL = `
uniform vec3 uTorchAt;
uniform vec3 uTorchWay;
uniform vec4 uTorchCone; // cosine of the edge, cosine of the core, reach, strength
uniform mat4 uTorchView;
uniform sampler2DShadow uShadow;

float shadowAt(vec3 p, float slack) {
  vec4 q = uTorchView * vec4(p, 1.0);
  if (q.w <= 0.0) return 0.0;
  vec3 s = q.xyz / q.w * 0.5 + 0.5;
  if (s.x < 0.0 || s.x > 1.0 || s.y < 0.0 || s.y > 1.0) return 0.0;
  return texture(uShadow, vec3(s.xy, s.z - slack / q.w));
}

float torchAt(vec3 p) {
  vec3 to = p - uTorchAt;
  float far = length(to);
  float aim = dot(to / max(far, 0.001), uTorchWay);
  float cone = smoothstep(uTorchCone.x, uTorchCone.y, aim);
  float reach = uTorchCone.z;
  float fall = smoothstep(reach, reach * 0.35, far) / (1.0 + 2.2 * (far / reach) * (far / reach));
  return cone * fall * uTorchCone.w;
}
`;
