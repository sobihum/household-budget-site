// Canvas charts, drawn by hand — no chart library ships with the site.
// Both helpers size the canvas for the device pixel ratio so the charts stay
// crisp on a phone, and both are pure functions of the data they are given.

import { moneyShort } from './format.js';

// Donut: segments [{label, value, color}]. The total sits in the middle.
export function drawDonut(canvas, segments) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const size = canvas.clientWidth || 300;
  const height = size * 0.62;
  canvas.width = Math.round(size * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = `${height}px`;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, size, height);

  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const cx = size / 2;
  const cy = height / 2;
  const outer = Math.min(size, height) / 2 - 8;
  const inner = outer * 0.62;
  let angle = -Math.PI / 2;

  for (const seg of segments) {
    if (!seg.value) continue;
    const sweep = (seg.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = seg.color;
    ctx.fill();
    angle += sweep;
  }

  // Cut the hole.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  // Total in the middle.
  ctx.fillStyle = '#22301f';
  ctx.font = '700 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(moneyShort(total), cx, cy - 8);
  ctx.fillStyle = '#7a7264';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.fillText('SPENT IN NOVEMBER', cx, cy + 14);
}

// Grouped bars: income vs spending per month.
// months: [{month, income, spent}]
export function drawMonthBars(canvas, months) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 600;
  const height = 260;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = `${height}px`;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  const padLeft = 64;
  const padBottom = 26;
  const padTop = 14;
  const plotW = width - padLeft - 8;
  const plotH = height - padTop - padBottom;
  const max = Math.max(...months.flatMap((m) => [m.income, m.spent])) * 1.08;

  // Gridlines with rupiah labels.
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#7a7264';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const y = padTop + (plotH * i) / 4;
    const value = max * (1 - i / 4);
    ctx.fillText(moneyShort(value), padLeft - 8, y);
    ctx.strokeStyle = i === 4 ? '#e6ddcb' : '#efe8d8';
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - 8, y);
    ctx.stroke();
  }

  const groupW = plotW / months.length;
  const barW = Math.min(26, groupW * 0.28);
  months.forEach((m, i) => {
    const gx = padLeft + groupW * i + groupW / 2;
    const incomeH = (m.income / max) * plotH;
    const spentH = (m.spent / max) * plotH;
    // Income bar (green), spending bar (terracotta), side by side.
    ctx.fillStyle = '#2d5a3d';
    ctx.fillRect(gx - barW - 3, padTop + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = '#bc4b1f';
    ctx.fillRect(gx + 3, padTop + plotH - spentH, barW, spentH);
    // Month label.
    ctx.fillStyle = '#4c554a';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(m.month, gx, padTop + plotH + 8);
  });
}
