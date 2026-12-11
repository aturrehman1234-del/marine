/* The uploaded photograph, untouched and only re-encoded for delivery.
   Same resolution as the original (720x394), three formats, plus a 222-byte
   inlined placeholder so the Polaroid never flashes empty. */
// BASE_URL keeps the paths working when the site is served from a subfolder
// (GitHub Pages puts it at /<repo>/), and from the domain root.
const BASE = import.meta.env.BASE_URL;

export const PHOTO = {
  avif: `${BASE}memory/memory-720.avif`,
  webp: `${BASE}memory/memory-720.webp`,
  jpg: `${BASE}memory/memory-720.jpg`,
  width: 720,
  height: 394,
  alt: 'A photograph of a memory Marine keeps close to her heart.',
  lqip: 'data:image/webp;base64,UklGRtYAAABXRUJQVlA4IMoAAACwBACdASoYAA0APu1iqU2ppaOiMAgBMB2JbACdMoAluRQixFTwjssXI96MRpqAAP7Qa3k8n3BckD0o+KEsnR5MItj6uCm7WttRILiGFy+bb5NL0vLYw21LKLE3ezD6DXxpTb6uRMaEhM94V0uvyy/NW5Z+FpVWli8kPI72nPeRy23EW1Z5AociujgvJEnWRJpAwpRtaW5j2AzgODyc8lwfijXcdWbJN8r0MMqiVXEHPc2x/6HatmmzeYHg/0ckkTL5+2lND2BmpAgA',
};
