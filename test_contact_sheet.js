// test_contact_sheet.js - Renders 1 midpoint frame of selected shots across ALL 8 Acts for instant visual QC.
const fs = require('fs');
const path = require('path');
const { createCanvas } = require('@napi-rs/canvas');
const { W, H } = require('./engine/core');
const story = require('./story_full');

const outDir = path.join(__dirname, 'out', 'qc_shots');
fs.mkdirSync(outDir, { recursive: true });

const cv = createCanvas(W, H);
const ctx = cv.getContext('2d');

// Sample 18 representative shots spanning all 8 Acts
const indices = [0, 2, 4, 6, 7, 10, 12, 14, 16, 19, 21, 22, 23, 25, 28, 30, 33, 35, 36, 38, 39, 41, 42, 45];
const t0 = Date.now();
for (let k = 0; k < indices.length; k++) {
  const idx = indices[k];
  const s = story.SHOTS[idx];
  const next = story.SHOTS[idx + 1] ? story.SHOTS[idx + 1][0] : story.END;
  const midT = (s[0] + next) / 2;
  const f = Math.max(0, Math.min(story.TOTAL_FRAMES - 1, Math.round((midT - story.START) * 30)));
  story.draw(cv, ctx, f);
  const name = `${String(k).padStart(2, '0')}_s${String(idx).padStart(2, '0')}_${Math.round(midT)}s.png`;
  fs.writeFileSync(path.join(outDir, name), cv.toBuffer('image/png'));
}
console.log(`Rendered ${indices.length} QC frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
