varying vec3 vLandPoint;
varying vec3 vLandNormal;
uniform sampler2D uGrassAlbedo, uGrassNormal, uDryAlbedo, uDryNormal;
uniform sampler2D uDirtAlbedo, uDirtNormal, uRockAlbedo, uRockNormal, uSnowAlbedo, uSnowNormal;
uniform float uLandNormalScale;

struct GroundSample {
  vec3 color;
  vec3 tilt; // Tangential offsets in atlas coordinates, before whiteout blending.
  float nz;
};

const vec3 east = vec3(1., 0., 0.);
const vec3 up = vec3(0., 1., 0.);
const vec3 south = vec3(0., 0., 1.);

// Project both the UVs and their screen derivatives. Explicit gradients preserve
// mip selection even when neighbouring fragments need different biome layers.
void sampleGround(inout GroundSample result, sampler2D albedo, sampler2D normals,
                  float weight, vec3 u, vec3 v, float frequency, float strength,
                  vec3 p, vec3 dx, vec3 dy) {
  vec2 uv = vec2(dot(p,u), dot(p,v)) * frequency;
  vec2 du = vec2(dot(dx,u), dot(dx,v)) * frequency;
  vec2 dv = vec2(dot(dy,u), dot(dy,v)) * frequency;
  result.color += weight * textureGrad(albedo, uv, du, dv).rgb;
  // Some supplied blue channels cross the tangent horizon. Decode XY and
  // reconstruct a positive Z after the requested attenuation.
  vec2 xy = (textureGrad(normals, uv, du, dv).rg * 2. - 1.) * strength;
  result.tilt += weight * (xy.x * u + xy.y * v);
  result.nz += weight * sqrt(max(0., 1. - dot(xy,xy)));
}

void sampleField(inout GroundSample result, sampler2D albedo, sampler2D normals,
                 float weight, vec3 p, vec3 dx, vec3 dy) {
  if (weight <= 0.) return;
  // The fine scale carries the detail: averaging scales of equal weight
  // cancels each other's contrast and leaves a smooth, plastic ground.
  // 40 repetitions per atlas unit: at a regional view a tile spans ~90 px,
  // so tufts and pebbles read instead of averaging away in the mipmaps.
  sampleGround(result, albedo, normals, weight * .75, east, south, 40., uLandNormalScale, p, dx, dy);
  // A second, rotated scale only breaks the repetition between tiles.
  sampleGround(result, albedo, normals, weight * .25, .8*east+.6*south, -.6*east+.8*south,
               40.*.37, uLandNormalScale, p, dx, dy);
}

// Fractures are wider than grains. Both follow the same plane, including
// their normals, so the stone keeps its bedding on an almost vertical face.
void sampleStone(inout GroundSample result, float w, vec3 u, vec3 v, vec3 p, vec3 dx, vec3 dy) {
  if (w <= 0.) return;
  sampleGround(result, uRockAlbedo, uRockNormal, w*.72, u, v, 22., uLandNormalScale, p, dx, dy);
  sampleGround(result, uRockAlbedo, uRockNormal, w*.28, u, v, 3.7, uLandNormalScale, p, dx, dy);
}

GroundSample groundLayers(vec3 macro, vec3 n, vec3 p, vec3 dx, vec3 dy, out float rock, out float snow) {
  float breakup = ambNoise(p.xz * 8.3) - .5;
  float slope = abs(n.y);
  // Higher shoulders accumulate snow on somewhat steeper slopes; the
  // sharpest faces still show exposed stone even above the snow line.
  float elevation = p.y + .045 * breakup;
  // Lower down, snow lies only on the gentler shoulders; towards the summits
  // it holds on steep faces too (the map's peaks are steep), leaving only
  // the sheerest walls bare.
  float summit = smoothstep(.27, .35, elevation);
  float holds = mix(smoothstep(.37, .76, slope), smoothstep(.06, .32, slope), summit);
  snow = smoothstep(.235, .30, elevation) * holds;
  rock = (1. - snow) * (1. - smoothstep(.52, .80, slope + breakup * .10));
  float soil = max(0., 1. - rock - snow);
  // Same for stone against soil: short transitions, not a translucent mix.
  vec3 cover = pow(vec3(soil, rock, snow) + 1e-4, vec3(3.));
  cover /= cover.x + cover.y + cover.z;
  soil = cover.x; rock = cover.y; snow = cover.z;
  // Ratios are independent of exposure. Muted greys and browns expose soil.
  vec3 hue = macro / max(max(macro.r, macro.g), .015);
  float vegetation = smoothstep(.18, .44, hue.g - hue.b + breakup * .15);
  float dry = smoothstep(-.015, .20, hue.r - hue.g + breakup * .10);
  GroundSample result = GroundSample(vec3(0.), vec3(0.), 0.);
  // One layer dominates each spot: summing grass, straw and soil at similar
  // weights averages three unrelated photos into a featureless mud. Raise
  // the weights to a power and renormalize, so blends stay short bands.
  vec3 fields = pow(vec3(vegetation*(1.-dry), vegetation*dry, 1.-vegetation) + 1e-4, vec3(6.));
  fields *= soil / (fields.x + fields.y + fields.z);
  sampleField(result, uGrassAlbedo, uGrassNormal, fields.x, p, dx, dy);
  sampleField(result, uDryAlbedo, uDryNormal, fields.y, p, dx, dy);
  sampleField(result, uDirtAlbedo, uDirtNormal, fields.z, p, dx, dy);
  if (rock > 0.) {
#ifdef ATLAS_PLANAR_ROCK
    sampleStone(result, rock, east, south, p, dx, dy);
#else
    vec3 w = max(pow(abs(n), vec3(4.)) - .012, 0.);
    w /= max(w.x+w.y+w.z, .0001);
    sampleStone(result, rock*w.x, -sign(n.x)*south, up, p, dx, dy);
    sampleStone(result, rock*w.y, east, south, p, dx, dy);
    sampleStone(result, rock*w.z, sign(n.z)*east, up, p, dx, dy);
#endif
  }
  if (snow > 0.) sampleGround(result, uSnowAlbedo, uSnowNormal, snow, east, south, 9., .65, p, dx, dy);
  return result;
}
