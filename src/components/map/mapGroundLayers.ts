import { useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import { LinearMipmapLinearFilter, NoColorSpace, RepeatWrapping, SRGBColorSpace, TextureLoader, type Texture } from 'three';

const layers = ['Grass', 'Dry', 'Dirt', 'Rock', 'Snow'] as const;
const channels = ['Albedo', 'Normal'] as const;
export type GroundUniforms = Record<`u${typeof layers[number]}${typeof channels[number]}`, { value: Texture }>;

/** R3F caches each URL set across materials, terrain LODs and remounts. */
export function useGroundLayers(baked: boolean, compact: boolean, anisotropy: number) {
  const urls = useMemo(() => baked ? layers.flatMap(layer => channels.map(channel =>
    `${import.meta.env.BASE_URL}textures/terrain/${layer.toLowerCase()}_${channel.toLowerCase()}${compact ? '_512' : ''}.webp`,
  )) : [], [baked, compact]);
  const textures = useLoader(TextureLoader, urls);
  return useMemo(() => {
    if (!baked) return null;
    const uniforms = {} as GroundUniforms;
    layers.forEach((layer, i) => channels.forEach((channel, j) => {
      const texture = textures[i * channels.length + j];
      texture.colorSpace = channel === 'Albedo' ? SRGBColorSpace : NoColorSpace;
      texture.wrapS = texture.wrapT = RepeatWrapping;
      texture.minFilter = LinearMipmapLinearFilter;
      texture.anisotropy = Math.min(8, anisotropy);
      texture.generateMipmaps = true;
      uniforms[`u${layer}${channel}`] = { value: texture };
    }));
    return uniforms;
  }, [baked, textures, anisotropy]);
}
