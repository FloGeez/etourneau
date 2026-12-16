/* etourneau/terminal — the brand in a terminal: @flogeez/murmuration's braille flock in the dark theme's purples, writing
   in the brand's type (Bricolage Grotesque 800, shipped beside this file) and drawing the brand's shapes, and the
   starling of the logo in braille.
     import font from 'etourneau/terminal/bricolage-grotesque-800.woff';   // its bytes, however the app loads a file
     const flock = createFlock({ font });
     flock.step({ time, columns, rows, pointer }); flock.draw((column, row, char, colour) => …); flock.write('bonjour');
     flock.form('starling');   // a shape of etourneau/murmuration, by name
     flock.wire({ instant: true });   // perched on a wire at the foot of the frame; flock.still(): nothing moves
     const bird = logo(11);    // the starling 11 cells high: { columns, rows, chars, colors } */
import { createBraille } from '@flogeez/murmuration/braille';
import { createLettering } from '@flogeez/murmuration/lettering';
import { parse } from 'opentype.js/dist/opentype.mjs';
import { shapes } from '../murmuration/shapes.js';
export { logo } from './logo.js';
export { PX, atDot, atCell } from '@flogeez/murmuration/braille';

/** The flock's purples, sparse to dense (tokens, dark theme), as 0xrrggbb. */
export const SHADES = [0x7d4fc8, 0x9571da, 0xae92ea, 0xc8b3fa, 0xdfd3ff];

/** createBraille of @flogeez/murmuration with the brand's purples, type and shapes. `font`: the bytes of
 * bricolage-grotesque-800.woff, for write(); without them the flock still flies, lands and draws. */
export function createFlock({ font, ...options } = {}) {
  const flock = createBraille({ shades: SHADES, ...options });
  let figure = null;
  const form = (name) => { if (!shapes[name]) return; figure = name; flock.form(shapes[name]); };
  /** The brand's type, as the bytes of its font file. */
  const useFont = (bytes) => {
    flock.useLettering(createLettering(parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))));
    // the shapes that write (the editor's keys) take the brand's type too, where a worker or a page can load it
    if (typeof FontFace !== 'undefined' && typeof self !== 'undefined' && 'fonts' in self)
      new FontFace('Bricolage Grotesque', bytes.slice().buffer, { weight: '800' }).load()
        .then((face) => { self.fonts.add(face); if (figure && flock.shape()) form(figure); })
        .catch(() => {});
  };
  if (font) useFont(font);
  return {
    ...flock, form, useFont,
    /** The name of the shape the flock holds, if it holds one. */
    shape: () => (flock.shape() ? figure : null),
  };
}
