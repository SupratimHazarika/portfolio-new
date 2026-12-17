export interface FrameState {
  time: number;
  width: number;
  height: number;
  dpr: number;
  /** Pointer in CSS pixels, already smoothed. */
  px: number;
  py: number;
  /** 0..1 from the hero slider. */
  warp: number;
  /** Five colours, rgb 0..1, already blended between palettes. */
  colors: number[][];
  /** Scalloped gear: centre and radius in CSS pixels. */
  gear: { x: number; y: number; r: number };
}

export interface BackdropRenderer {
  draw(s: FrameState): void;
  destroy(): void;
}
