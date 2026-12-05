type HexColor = `#${string}`;

export type NotePalette = {
  /** Sticky-note paper color. */
  background: HexColor;
  /** Main text on the paper. */
  ink: HexColor;
  /** Secondary text on the paper. */
  muted: HexColor;
  /** Slightly darker paper edge. */
  border: HexColor;
};

const PALETTES: NotePalette[] = [
  { background: '#FFF3B0', ink: '#5C4B00', muted: '#8A7620', border: '#F0DE8A' },
  { background: '#FFD9C7', ink: '#6B2F18', muted: '#9A5B3F', border: '#F3C2AA' },
  { background: '#CFEFD9', ink: '#1D4D2E', muted: '#4F7A5D', border: '#B3E0C3' },
  { background: '#CFE4FF', ink: '#173A63', muted: '#4B6F99', border: '#B2D1F4' },
  { background: '#E4D6FF', ink: '#3B2A63', muted: '#6B5A94', border: '#D0BDF5' },
  { background: '#FFD6E0', ink: '#662336', muted: '#955066', border: '#F5B7C7' },
];

/** Stable pastel choice so a note keeps the same color everywhere. */
export function getNotePalette(seed: string): NotePalette {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) | 0;
  }
  return PALETTES[Math.abs(hash) % PALETTES.length];
}
