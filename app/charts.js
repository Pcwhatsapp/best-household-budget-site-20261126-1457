// Hearth — charts drawn with plain Canvas 2D. No libraries, no network.

function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  // Draw at the size CSS gives the canvas (the trend chart is width:100%, so
  // on a phone it is ~350px, not its 560px attribute width). Fall back to
  // the attribute size when the canvas has no laid-out size yet.
  const w = Math.round(canvas.clientWidth || canvas.width);
  const h = Math.round(canvas.clientHeight || canvas.height);
  const ctx = canvas.getContext('2d');
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  return { ctx, w, h };
}

// Donut of spending by category. slices: [{label, value, color}].
// Groups slices under 2% of the total into "Other" so the chart stays readable.
export function drawDonut(canvas, slices, centerLabel, centerValue) {
  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (total <= 0) {
    ctx.fillStyle = '#5c6b62';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No spending yet this month.', w / 2, h / 2);
    return;
  }
  const big = [];
  let other = 0;
  for (const s of slices) {
    if (s.value / total >= 0.02) big.push(s);
    else other += s.value;
  }
  if (other > 0) big.push({ label: 'Other', value: other, color: '#9c9c9c' });

  const cx = w / 2;
  const cy = h / 2;
  const outer = Math.min(w, h) / 2 - 6;
  const inner = outer * 0.62;
  let angle = -Math.PI / 2;
  for (const s of big) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.arc(cx, cy, inner, angle + sweep, angle, true);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  // Center text is drawn by the page (HTML overlay) — this only draws the ring.
  void centerLabel;
  void centerValue;
}

// Grouped bars: months on the x axis, one income bar and one spending bar each.
export function drawTrend(canvas, months) {
  const { ctx, w, h } = setupCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const padL = 52, padR = 12, padT = 14, padB = 30;
  const maxV = Math.max(...months.flatMap((m) => [m.income, m.spent])) * 1.08;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const n = months.length;
  const groupW = plotW / n;
  const barW = Math.min(22, (groupW - 18) / 2);

  // Gridlines + y labels.
  ctx.font = '11px sans-serif';
  ctx.fillStyle = '#5c6b62';
  ctx.textAlign = 'right';
  ctx.strokeStyle = '#e5dcc9';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const v = (maxV / 4) * i;
    const y = padT + plotH - (v / maxV) * plotH;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillText('$' + Math.round(v / 1000) + 'k', padL - 8, y + 4);
  }

  months.forEach((m, i) => {
    const gx = padL + i * groupW + groupW / 2;
    const yIncome = padT + plotH - (m.income / maxV) * plotH;
    const ySpent = padT + plotH - (m.spent / maxV) * plotH;
    ctx.fillStyle = '#20513d';
    ctx.fillRect(gx - barW - 2, yIncome, barW, padT + plotH - yIncome);
    ctx.fillStyle = '#c2603a';
    ctx.fillRect(gx + 2, ySpent, barW, padT + plotH - ySpent);
    ctx.fillStyle = '#22312a';
    ctx.textAlign = 'center';
    ctx.font = '12px sans-serif';
    ctx.fillText(m.label, gx, h - 8);
  });
}
