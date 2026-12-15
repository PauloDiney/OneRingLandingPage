/// <reference types="vite/client" />

/** Path of the optional ring artwork, or null when it is absent. Set in vite.config.ts. */
declare const __RING_IMAGE__: string | null;

/** The character portraits present in public/images/Characters, by id. Built by vite.config.ts. */
declare module 'virtual:character-images' {
  const images: Record<string, { src: string; small: string }>;
  export default images;
}

/** The Chronicle's pictures present in public/images/Chronicle, by id. Built by vite.config.ts. */
declare module 'virtual:chronicle-images' {
  const images: Record<string, { src: string; small: string }>;
  export default images;
}

/** The peoples' pictures present in public/images/Peoples, by id. Built by vite.config.ts. */
declare module 'virtual:peoples-images' {
  const images: Record<string, { src: string; small: string }>;
  export default images;
}

/** The artifacts' photographs present in public/images/Artifacts, by id. Built by vite.config.ts. */
declare module 'virtual:artifact-images' {
  const images: Record<string, { src: string; small: string }>;
  export default images;
}

/** The Shadow's pictures present in public/images/Shadow, by id. Built by vite.config.ts. */
declare module 'virtual:shadow-images' {
  const images: Record<string, { src: string; small: string }>;
  export default images;
}
