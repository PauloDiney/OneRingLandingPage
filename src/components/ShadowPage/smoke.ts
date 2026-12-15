/*
 * The Shadow itself: smoke drawn by one fragment shader on a full-screen
 * canvas, between the pictures and the words. It comes in from the side the
 * words are on, and how far it reaches is the story's doing (data/lore/shadow).
 */

const VERTEX = `
attribute vec2 a;
varying vec2 uv;
void main() { uv = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }
`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv;
uniform float uPhase;   // how far the smoke has drifted
uniform float uAspect;
uniform float uAmount;  // 0: none, 1: the whole page
uniform float uSide;    // 0: from the left, 1: from the right
uniform float uDoor;    // 1: closes in from every edge instead
uniform float uWind;    // 1: torn into streaks and carried off
uniform vec3 uColor;
uniform vec3 uGaze;     // a patch of thinner dark: x, y, strength

float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x * 43.7);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 p = vec2(uv.x * uAspect * mix(1.0, 0.55, uWind), uv.y * mix(1.0, 2.1, uWind)) * 2.3;
  p.x -= uPhase;
  vec2 warp = vec2(fbm(p + uPhase * 0.35), fbm(p + vec2(5.2, 1.3) - uPhase * 0.22));
  float n = fbm(p + warp * 1.9);

  // How deep into the page this point is, seen from where the Shadow enters.
  // On tall screens the words are below the picture, so it rises from there.
  float along = mix(uv.x, 1.0 - uv.x, uSide);
  along = mix(along, uv.y, uAspect < 1.0 ? 0.75 : 0.0);
  // At the door the light must be as wide as the title, on tall screens too.
  float ring = 1.0 - length((uv - 0.5) * vec2(uAspect < 1.0 ? 0.85 : 1.5, 1.85));
  float depth = mix(along, ring, uDoor) + (n - 0.48) * 0.95;

  float reach = uAmount * 1.75 - 0.32;
  float smoke = 1.0 - smoothstep(reach - 0.26, reach + 0.2, depth);
  smoke *= smoothstep(0.0, 0.1, uAmount);

  float gaze = length((uv - uGaze.xy) * vec2(uAspect, 1.0));
  smoke *= 1.0 - uGaze.z * (1.0 - smoothstep(0.12, 0.62, gaze + (n - 0.48) * 0.28));

  float alpha = smoke * 0.97;
  gl_FragColor = vec4(uColor * (1.0 + (n - 0.5) * 0.35) * alpha, alpha);
}
`;

export type SmokeState = {
  phase: number;
  amount: number;
  side: number;
  door: number;
  wind: number;
  color: [number, number, number];
  gaze: [x: number, y: number, strength: number];
};

export type Smoke = { draw: (state: SmokeState) => void; resize: () => void };

/** Smoke is soft: it is drawn small and enlarged by the browser, which keeps it cheap. */
const MAX_SIZE = 640;

/** Sets the shader up on the canvas, or returns null where WebGL is missing. */
export function createSmoke(canvas: HTMLCanvasElement): Smoke | null {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl || gl.isContextLost()) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // One triangle that covers the screen.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniform = {
    phase: at('uPhase'),
    aspect: at('uAspect'),
    amount: at('uAmount'),
    side: at('uSide'),
    door: at('uDoor'),
    wind: at('uWind'),
    color: at('uColor'),
    gaze: at('uGaze'),
  };

  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    const scale = Math.min(1, MAX_SIZE / Math.max(clientWidth, clientHeight));
    canvas.width = Math.round(clientWidth * scale);
    canvas.height = Math.round(clientHeight * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uniform.aspect, clientWidth / clientHeight);
  };

  return {
    resize,
    draw(s) {
      gl.uniform1f(uniform.phase, s.phase);
      gl.uniform1f(uniform.amount, s.amount);
      gl.uniform1f(uniform.side, s.side);
      gl.uniform1f(uniform.door, s.door);
      gl.uniform1f(uniform.wind, s.wind);
      gl.uniform3f(uniform.color, ...s.color);
      gl.uniform3f(uniform.gaze, ...s.gaze);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
