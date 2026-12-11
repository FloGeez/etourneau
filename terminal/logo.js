/* The starling of the logo, perched, in braille: filled on the dot grid with @flogeez/murmuration's lettering (the same
   scanline as the words), each cell in the colour of the part most of its dots belong to. The plumage is the dark
   theme's, and the eye is left out, a dot of night. */
import { edgesOf, fill } from '@flogeez/murmuration/lettering';
import { PERCHED, wing } from '../starling/index.js';

// The header's frame around the bird, in the starling's own units.
const VIEW = { x: 40, y: 24, width: 140, height: 176 };
// The dark theme's plumage: body, folded wing, belly and beak.
const BODY = 0xae92ea, WING = 0x5b2a9e, BELLY = 0xf7f4ef, BEAK = 0xf7f4ef;
const BRAILLE = 0x2800;
const DOTS = [0x01, 0x08, 0x02, 0x10, 0x04, 0x20, 0x40, 0x80];

// the starling's paths are absolute M, L, C and Z only
const commandsOf = (d) => {
  const tokens = d.match(/[MLCZ]|-?\d*\.?\d+/g) ?? [], commands = [];
  let i = 0;
  const n = () => Number(tokens[i++]);
  while (i < tokens.length) {
    const type = tokens[i++];
    if (type === 'M' || type === 'L') commands.push({ type, x: n(), y: n() });
    else if (type === 'C') commands.push({ type, x1: n(), y1: n(), x2: n(), y2: n(), x: n(), y: n() });
    else commands.push({ type: 'Z' });
  }
  return commands;
};

// a circle as a closed path
const circle = ({ cx, cy, r }) =>
  Array.from({ length: 16 }, (_, k) => `${k ? 'L' : 'M'}${cx + r * Math.cos((k * Math.PI) / 8)} ${cy + r * Math.sin((k * Math.PI) / 8)}`).join(' ') + ' Z';

/** The starling `rows` cells high: { columns, rows, chars, colors }, per cell by row its braille character (0 for none)
 * and its colour as 0xrrggbb. */
export function logo(rows) {
  const scale = (rows * 4) / VIEW.height;
  const width = Math.ceil((VIEW.width * scale) / 2) * 2, height = rows * 4;
  const layer = (d) => {
    const edges = edgesOf(commandsOf(d)).map((v, k) => (k % 2 ? (v - VIEW.y) * scale : (v - VIEW.x) * scale));
    return fill(edges, 0, 0, width, height).data;
  };
  const body = layer(PERCHED.BODY), belly = layer(PERCHED.BELLY), folded = layer(wing(0)), beak = layer(PERCHED.BEAK), eye = layer(circle(PERCHED.EYE));
  // the colour of each dot: the beak, then inside the body its wing, its belly, or itself
  const colour = (k) => (eye[k] ? 0 : beak[k] ? BEAK : !body[k] ? 0 : folded[k] ? WING : belly[k] ? BELLY : BODY);
  const columns = width / 2, chars = [], colors = [];
  for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
    let bits = 0;
    const votes = new Map();
    for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) {
      const c = colour((row * 4 + y) * width + column * 2 + x);
      if (!c) continue;
      bits |= DOTS[y * 2 + x];
      votes.set(c, (votes.get(c) ?? 0) + 1);
    }
    chars.push(bits ? BRAILLE + bits : 0);
    colors.push([...votes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0);
  }
  return { columns, rows, chars, colors };
}
