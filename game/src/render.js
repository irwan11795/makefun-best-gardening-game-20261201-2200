// GOLDENROW FARM — canvas rendering over the season photo: bed highlights,
// growth-stage chips, READY tags, watering droplets, floating numbers, pest
// markers, rain and the moonbloom glow. No text is ever drawn into the photo
// file itself — every label is a live overlay.
import { W, H, BEDS, STAGES } from './config.js';
import { cropById, pestById } from './data.js';

function quadPath(ctx, quad) {
  ctx.beginPath();
  ctx.moveTo(quad[0][0], quad[0][1]);
  for (let i = 1; i < 4; i++) ctx.lineTo(quad[i][0], quad[i][1]);
  ctx.closePath();
}

function quadCenter(quad) {
  return {
    x: (quad[0][0] + quad[1][0] + quad[2][0] + quad[3][0]) / 4,
    y: (quad[0][1] + quad[1][1] + quad[2][1] + quad[3][1]) / 4,
  };
}

function pill(ctx, x, y, text, bg, fg, font = 'bold 15px system-ui, sans-serif') {
  ctx.font = font;
  const w = ctx.measureText(text).width + 18;
  // Keep pills clear of the left hotbar (ends ~x204) and the right panel.
  x = Math.max(x, w / 2 + 210);
  x = Math.min(x, 1272 - w / 2);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 13, w, 26, 13);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

export function pointInQuad(x, y, quad) {
  // Convex quad: the point must be on the same side of every edge.
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const [x1, y1] = quad[i];
    const [x2, y2] = quad[(i + 1) % 4];
    const cross = (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1);
    if (cross !== 0) {
      const s = Math.sign(cross);
      if (sign === 0) sign = s;
      else if (s !== sign) return false;
    }
  }
  return true;
}

export function bedAt(x, y) {
  for (let i = 0; i < BEDS.length; i++) {
    if (pointInQuad(x, y, BEDS[i].quad)) return i;
  }
  return -1;
}

export function drawScene(ctx, world, photo, time) {
  ctx.clearRect(0, 0, W, H);
  if (photo && photo.complete && photo.naturalWidth > 0) {
    ctx.drawImage(photo, 0, 0, W, H);
  } else {
    ctx.fillStyle = '#5d7a3a';
    ctx.fillRect(0, 0, W, H);
  }

  // Winter night: deepen the dusk a touch so the lantern and moonbloom glow.
  if (world.seasonIndex() === 3) {
    ctx.fillStyle = 'rgba(20, 40, 90, 0.10)';
    ctx.fillRect(0, 0, W, H);
  }

  // ---- beds ----
  for (let i = 0; i < BEDS.length; i++) {
    const bed = world.beds[i];
    const quad = BEDS[i].quad;
    const c = quadCenter(quad);

    // Watered beds glisten; wilted beds look parched.
    if (bed.crop && bed.watered) {
      quadPath(ctx, quad);
      ctx.fillStyle = 'rgba(90, 160, 255, 0.14)';
      ctx.fill();
    }
    if (bed.wilted) {
      quadPath(ctx, quad);
      ctx.fillStyle = 'rgba(120, 70, 20, 0.25)';
      ctx.fill();
    }
    // Selected / hovered bed gets a glowing outline.
    if (world.selectedBed === i || world.hoverBed === i) {
      quadPath(ctx, quad);
      ctx.strokeStyle = world.selectedBed === i ? '#ffd94d' : 'rgba(255,255,255,0.85)';
      ctx.lineWidth = world.selectedBed === i ? 4 : 2;
      ctx.stroke();
    }

    if (!bed.crop) {
      // Empty bed: faint hint so the player knows it is clickable.
      quadPath(ctx, quad);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
      continue;
    }

    const crop = cropById(bed.crop);
    // Crop name, small, at the bed's far end.
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const topX = (quad[0][0] + quad[1][0]) / 2;
    const topY = (quad[0][1] + quad[1][1]) / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    const nw = ctx.measureText(crop.name).width + 12;
    ctx.beginPath();
    ctx.roundRect(topX - nw / 2, topY - 26, nw, 20, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(crop.name, topX, topY - 15);

    // Growth-stage chip at the bed's near end.
    const botX = (quad[2][0] + quad[3][0]) / 2;
    const botY = (quad[2][1] + quad[3][1]) / 2;
    const stage = STAGES[bed.stage];
    if (bed.stage >= 3) {
      pill(ctx, c.x, topY - 52, '★ READY', '#ffd94d', '#1a1a1a', 'bold 16px system-ui, sans-serif');
      pill(ctx, botX, botY + 16, stage, 'rgba(20,20,20,0.72)', '#ffd94d');
    } else {
      pill(ctx, botX, botY + 16, bed.wilted ? 'WILTED' : stage, 'rgba(20,20,20,0.72)', bed.wilted ? '#ff9a7a' : '#ffffff');
    }

    // Moonbloom glows blue at night.
    if (crop.moon) {
      const glow = 0.5 + 0.3 * Math.sin(time * 2 + i);
      ctx.fillStyle = `rgba(140, 190, 255, ${glow})`;
      for (let k = 0; k < 7; k++) {
        const gx = c.x - 28 + k * 9 + Math.sin(time + k * 2) * 3;
        const gy = c.y - 8 + ((k % 3) - 1) * 10;
        ctx.beginPath();
        ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // ---- pest markers on their beds ----
  for (const th of world.threats) {
    const pest = pestById(th.pestId);
    const c = quadCenter(BEDS[th.bed].quad);
    const y = c.y - 78;
    ctx.font = 'bold 13px system-ui, sans-serif';
    const tw = ctx.measureText(pest.name).width + 12;
    // Keep the marker clear of the left hotbar (ends ~x204).
    const cx = Math.max(c.x, tw / 2 + 210);
    ctx.fillStyle = '#e23b2e';
    ctx.beginPath();
    ctx.moveTo(cx, y - 14);
    ctx.lineTo(cx + 13, y + 8);
    ctx.lineTo(cx - 13, y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', cx, y - 1);
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, y + 12, tw, 20, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd0c8';
    ctx.fillText(pest.name, cx, y + 23);
  }

  // ---- watering droplets ----
  if (world.waterFx) {
    const c = quadCenter(BEDS[world.waterFx.bed].quad);
    const t = world.waterFx.t;
    ctx.strokeStyle = 'rgba(140, 200, 255, 0.95)';
    ctx.lineWidth = 2;
    for (let k = 0; k < 9; k++) {
      const dx = -34 + k * 8;
      const fall = ((t * 340 + k * 47) % 90);
      const x = c.x + dx;
      const y = c.y - 70 + fall;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 2, y + 12);
      ctx.stroke();
    }
  }

  // ---- rain streaks ----
  if (world.rainFx) {
    ctx.strokeStyle = 'rgba(200, 220, 255, 0.35)';
    ctx.lineWidth = 1.5;
    for (let k = 0; k < 40; k++) {
      const x = ((k * 97 + time * 60) % (W + 40)) - 20;
      const y = ((k * 173 + time * 420) % H);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 18);
      ctx.stroke();
    }
  }

  // ---- floating numbers ----
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const f of world.floaters) {
    const alpha = f.fixed ? 1 : Math.max(0, 1 - f.t / 1.6);
    const rise = f.fixed ? 0 : f.t * 34;
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 22px system-ui, sans-serif';
    const fw = ctx.measureText(f.text).width;
    const fx = Math.max(f.x, fw / 2 + 212);
    const fx2 = Math.min(fx, 1278 - fw / 2);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillText(f.text, fx2 + 2, f.y - rise + 2);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, fx2, f.y - rise);
    ctx.globalAlpha = 1;
  }
}
