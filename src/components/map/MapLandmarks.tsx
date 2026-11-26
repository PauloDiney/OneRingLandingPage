import { useEffect, useMemo } from 'react';
import type { buildLandmarks } from './mapMiniatures';
import { landmarkMaterials } from './mapMiniatures';

type Props = {
  /** The merged miniatures (mapMiniatures.ts), built once the ground is known. */
  pieces: ReturnType<typeof buildLandmarks>;
  shadows: boolean;
};

/** The miniatures on the map: one mesh per material. */
export function MapLandmarks({ pieces, shadows }: Props) {
  const materials = useMemo(landmarkMaterials, []);

  useEffect(
    () => () => {
      Object.values(materials).forEach((m) => m.dispose());
      pieces.forEach((p) => p.geometry.dispose());
    },
    [materials, pieces],
  );

  return (
    <group>
      {pieces.map(({ paint, geometry }) => (
        <mesh key={paint} geometry={geometry} material={materials[paint]} castShadow={shadows && paint !== 'fire'} receiveShadow={shadows} />
      ))}
    </group>
  );
}
