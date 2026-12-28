// render_shard.js - Renders [startFrame, endFrame) of story_full.js to an exact CFR 1920x1080 30fps h264 yuv420p MP4.
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const { createCanvas } = require('@napi-rs/canvas');
const { W, H } = require('./engine/core');
const story = require('./story_full_v3');

const startFrame = parseInt(process.argv[2] || '0', 10);
const endFrame = parseInt(process.argv[3] || String(story.TOTAL_FRAMES), 10);
const outPath = process.argv[4] || path.join(__dirname, 'out', `shard_${startFrame}_${endFrame}.mp4`);

fs.mkdirSync(path.dirname(outPath), { recursive: true });

const cv = createCanvas(W, H);
const ctx = cv.getContext('2d');
const total = endFrame - startFrame;

const ff = spawn('ffmpeg', [
  '-y', '-hide_banner', '-loglevel', 'error',
  '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', '30',
  '-i', '-',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
  '-pix_fmt', 'yuv420p', '-r', '30',
  '-movflags', '+faststart',
  outPath,
], { stdio: ['pipe', 'inherit', 'inherit'] });

const t0 = Date.now();
let err = null;
ff.on('error', e => { err = e; });

(async () => {
  for (let i = 0; i < total; i++) {
    if (err) throw err;
    const f = startFrame + i;
    story.draw(cv, ctx, f);
    const buf = cv.data();
    const ok = ff.stdin.write(buf);
    if (!ok) await new Promise(res => ff.stdin.once('drain', res));
    if ((i + 1) % 150 === 0 || i + 1 === total) {
      const s = (Date.now() - t0) / 1000;
      console.log(`[shard ${startFrame}-${endFrame}] ${i + 1}/${total} (${((i + 1) / s).toFixed(1)} fps, ${s.toFixed(1)}s)`);
    }
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', code => code === 0 ? res() : rej(new Error(`ffmpeg exited ${code}`))));
  console.log(`DONE ${outPath}`);
})().catch(e => { console.error(e); process.exit(1); });
