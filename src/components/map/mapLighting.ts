import {
  BackSide,
  Box3,
  Color,
  Mesh,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  type DirectionalLight,
  type Texture,
  type WebGLRenderer,
} from 'three';

/*
 * The atlas's light: late afternoon over the West.
 *
 *   SUN    low, warm, from the west-south-west: it rakes across the ranges,
 *          so every ridge throws a long shadow east and the relief reads.
 *   SKY    the cool blue of the open sky on whatever faces up; the ground
 *          gives back a little warm bounce, so valleys are never dead black.
 *   RIM    a pale light from behind the mountains (north-east, away from the
 *          camera): it outlines crests and treetops against the land beyond.
 *   FILL   a whisper from the east, so the shadowed faces keep their shape.
 *   SKYBOX never drawn, only reflected: a soft gradient sky lights every
 *          material a little from all around and gives the water a sheen.
 */
export const LIGHT = {
  sun: { position: [-7.4, 3.6, 2.6] as const, intensity: 2.75, color: '#ffeedd' },
  sky: { sky: '#aebfd4', ground: '#2e281f', intensity: 0.4 },
  rim: { position: [3.2, 2.6, -7.5] as const, intensity: 0.75, color: '#cddcff' },
  fill: { position: [6.5, 2.5, -1.5] as const, intensity: 0.2, color: '#9fb2c9' },
  environment: 0.28,
  exposure: 1.2,
} as const;

/** The sky the materials see: horizon warm under the sun, zenith blue, the ground dark earth. */
export function skyEnvironment(gl: WebGLRenderer): Texture {
  const sun = new Vector3(...LIGHT.sun.position).normalize();
  const material = new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    uniforms: {
      uSun: { value: sun },
      uZenith: { value: new Color('#6f8fb8') },
      uHorizon: { value: new Color('#c9cfcf') },
      uGround: { value: new Color('#2b241d') },
      uGlow: { value: new Color('#ffd49a') },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun, uZenith, uHorizon, uGround, uGlow;
      varying vec3 vDir;
      void main() {
        float up = vDir.y;
        vec3 sky = mix(uHorizon, uZenith, smoothstep(0.0, 0.65, up));
        vec3 color = up >= 0.0 ? sky : mix(uHorizon * 0.55, uGround, smoothstep(0.0, 0.25, -up));
        // The sun's glow, broad and soft: it lights the water's sheen, not a disc.
        float glow = pow(max(dot(vDir, uSun), 0.0), 6.0);
        color += uGlow * glow * 0.8;
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });
  const scene = new Scene();
  scene.add(new Mesh(new SphereGeometry(1, 48, 24), material));
  const pmrem = new PMREMGenerator(gl);
  const texture = pmrem.fromScene(scene, 0.035).texture;
  pmrem.dispose();
  material.dispose();
  return texture;
}

/**
 * Fits the sun's shadow camera tightly around the map, in the light's own
 * frame: every texel of the shadow map falls on the land, none on the void.
 */
export function fitShadow(light: DirectionalLight, box: Box3) {
  const camera = light.shadow.camera;
  light.updateMatrixWorld();
  light.target.updateMatrixWorld();
  camera.position.copy(light.position);
  camera.lookAt(light.target.position);
  camera.updateMatrixWorld();
  const inverse = camera.matrixWorldInverse;
  const bounds = new Box3();
  const corner = new Vector3();
  for (let i = 0; i < 8; i++) {
    corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z);
    bounds.expandByPoint(corner.applyMatrix4(inverse));
  }
  const margin = 0.15;
  camera.left = bounds.min.x - margin;
  camera.right = bounds.max.x + margin;
  camera.bottom = bounds.min.y - margin;
  camera.top = bounds.max.y + margin;
  // The camera looks down -z in its own frame.
  camera.near = Math.max(0.1, -bounds.max.z - 1);
  camera.far = -bounds.min.z + 1;
  camera.updateProjectionMatrix();
}
