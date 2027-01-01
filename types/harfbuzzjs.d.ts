/** The small part of harfbuzzjs that Sightline uses. */
declare module 'harfbuzzjs' {
  interface Glyph { g: number; cl: number; ax: number; ay: number; dx: number; dy: number }
  interface Font { ptr: number; glyphToPath(glyph: number): string; destroy(): void }
  interface TextBuffer { addText(text: string): void; guessSegmentProperties(): void; json(): Glyph[]; destroy(): void }
  interface HarfBuzz { createBlob(data: Uint8Array): { ptr: number; destroy(): void }; createFace(blob: { ptr: number }, index: number): { ptr: number; destroy(): void }; createFont(face: { ptr: number }): Font; createBuffer(): TextBuffer; shape(font: Font, buffer: TextBuffer): void }
  const ready: Promise<HarfBuzz>;
  export default ready;
}
