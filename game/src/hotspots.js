// The Last Light — hotspot geometry on the 1280x480 scene canvas.
// Rects and circles in canvas pixels; the same table drives hover labels,
// the pointer cursor, the glint the scene draws, and the test script's clicks.

export const SCENE_W = 1280;
export const SCENE_H = 480;

// x, y, w, h for rects; x, y, r for circles. Drawn to match the painted
// props in scene.js: the logbook on the desk, the coat on its hook, the
// supply cabinet, the great lamp, its crank wheel, and the round windows.
export const HOTSPOTS = [
  { id: 'window', kind: 'circle', x: 215, y: 205, r: 108 },
  { id: 'coat', kind: 'rect', x: 58, y: 168, w: 96, h: 185 },
  { id: 'logbook', kind: 'rect', x: 168, y: 322, w: 140, h: 62 },
  { id: 'lamp', kind: 'rect', x: 545, y: 66, w: 190, h: 268 },
  { id: 'crank', kind: 'circle', x: 748, y: 388, r: 46 },
  { id: 'cabinet', kind: 'rect', x: 992, y: 296, w: 164, h: 174 },
  { id: 'window', kind: 'circle', x: 1065, y: 205, r: 108 },
];

/** The centre of a hotspot, for the test script and the ?shot= staging. */
export function hotspotCentre(id) {
  const hit = HOTSPOTS.find((h) => h.id === id);
  if (!hit) return null;
  if (hit.kind === 'circle') return { x: hit.x, y: hit.y };
  return { x: hit.x + hit.w / 2, y: hit.y + hit.h / 2 };
}

/** The hotspot under canvas point (x, y), or null. Later entries win ties. */
export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const h = HOTSPOTS[i];
    if (h.kind === 'circle') {
      const dx = x - h.x;
      const dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    } else if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      return h;
    }
  }
  return null;
}
