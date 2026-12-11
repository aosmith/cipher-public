// Generates assets/social-card.png, the 1200x630 link-preview image used by the
// og:image / twitter:image tags in index.html.
//
// Usage: npm ci && node generate-card.js
const fs = require('fs');
const path = require('path');
const { createCanvas } = require('canvas');

const W = 1200;
const H = 630;
const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');

// node-canvas cannot parse CSS keywords such as -apple-system: a font string that
// starts with one is rejected and the text silently falls back to 10px. Name real
// families only; the first one installed wins.
const FONT = '"Helvetica Neue", Helvetica, Arial, "Liberation Sans", "DejaVu Sans", sans-serif';
const font = (weight, size) => `${weight} ${size}px ${FONT}`;

// Background: the site's dark theme gradient.
const bg = ctx.createLinearGradient(0, 0, W, H);
bg.addColorStop(0, '#1a1a2e');
bg.addColorStop(1, '#16213e');
ctx.fillStyle = bg;
ctx.fillRect(0, 0, W, H);

// App icon: white rounded tile with the pixel-art padlock, drawn from the same
// SVG the site uses as its favicon so the two never drift apart.
const TILE = 300;
const tileX = 110;
const tileY = (H - TILE) / 2;

ctx.save();
ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
ctx.shadowBlur = 40;
ctx.shadowOffsetY = 12;
ctx.fillStyle = '#ffffff';
ctx.beginPath();
ctx.roundRect(tileX, tileY, TILE, TILE, 66);
ctx.fill();
ctx.restore();

drawPadlock(ctx, tileX + TILE / 2, tileY + TILE / 2, 9);

// Text column.
const textX = 480;

ctx.fillStyle = '#e94560';
ctx.font = font('bold', 26);
ctx.fillText('CIPHER', textX, 196);

ctx.fillStyle = '#f8fafc';
ctx.font = font('bold', 58);
ctx.fillText('Stay in touch with', textX, 270);
ctx.fillText('the people who matter.', textX, 340);

ctx.fillStyle = '#94a3b8';
ctx.font = font('normal', 28);
ctx.fillText('End-to-end encrypted, peer-to-peer.', textX, 406);
ctx.fillText('No servers in the middle.', textX, 446);

// Badge.
const badge = 'BETA  •  FREE & OPEN SOURCE';
ctx.font = font('bold', 18);
const badgeW = ctx.measureText(badge).width + 44;
const badgeH = 40;
const badgeY = 482;
ctx.fillStyle = 'rgba(233, 69, 96, 0.18)';
ctx.strokeStyle = 'rgba(233, 69, 96, 0.55)';
ctx.lineWidth = 2;
ctx.beginPath();
ctx.roundRect(textX, badgeY, badgeW, badgeH, badgeH / 2);
ctx.fill();
ctx.stroke();
ctx.fillStyle = '#ff6b85';
ctx.textBaseline = 'middle';
ctx.fillText(badge, textX + 22, badgeY + badgeH / 2 + 1);
ctx.textBaseline = 'alphabetic';

fs.writeFileSync(path.join(__dirname, 'assets/social-card.png'), canvas.toBuffer('image/png'));
console.log('Social card generated: assets/social-card.png');

// Draws the 20x20 padlock from assets/icons/icon.svg, centred on (cx, cy), with
// each art pixel drawn as a `scale`-sized square. The SVG's paths are all runs
// of the form "Mx yhWv1h-Wz" inside a translate(6 6) group on a 32-unit grid.
function drawPadlock(ctx, cx, cy, scale) {
  const svg = fs.readFileSync(path.join(__dirname, 'assets/icons/icon.svg'), 'utf8');
  const group = svg.match(/<g transform="translate\(6 6\)">([\s\S]*?)<\/g>/)[1];
  const left = cx - 10 * scale;
  const top = cy - 10 * scale;
  for (const [, fill, d] of group.matchAll(/<path fill="([^"]+)" d="([^"]+)"/g)) {
    ctx.fillStyle = fill;
    for (const [, x, y, w] of d.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
      ctx.fillRect(left + x * scale, top + y * scale, w * scale, scale);
    }
  }
}
