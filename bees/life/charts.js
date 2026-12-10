// Line charts shared by the pages of the drone-bee experiments: direct labels, a crosshair tooltip, dashed body changes.
export const color = key => 'var(--' + key + ')';

// A line chart with direct labels, a crosshair tooltip and dashed body changes. series: [{ key, name, values, sd? }]
export function lineChart(node, series, { min, max, format, bodyGen, zero }) {
  const W = 900, H = 300, L = 44, R = 150, T = 12, B = 30;
  const n = series[0].values.length;
  const x = i => L + (i / (n - 1)) * (W - L - R);
  const y = v => T + (1 - (v - min) / (max - min)) * (H - T - B);
  const ticks = 5;
  let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + series.map(s => s.name).join(', ') + ' by life generation">';
  for (let t = 0; t <= ticks; t += 1) {
    const v = min + (max - min) * t / ticks;
    svg += '<line class="gridline" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '"></line>'
      + '<text class="axis" x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + format(v) + '</text>';
  }
  if (zero) svg += '<line class="zero" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(0) + '" y2="' + y(0) + '"></line>';
  for (let i = 0; i < n; i += 5) svg += '<text class="axis" x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + i + '</text>';
  if (bodyGen) bodyGen.forEach((b, i) => {
    if (i > 0 && b !== bodyGen[i - 1]) svg += '<line class="bodyline" x1="' + x(i) + '" x2="' + x(i) + '" y1="' + T + '" y2="' + (H - B) + '"></line>'
      + '<text class="axis" x="' + (x(i) + 4) + '" y="' + (T + 12) + '">body ' + b + '</text>';
  });
  for (const s of series) {
    if (s.sd) {
      const up = s.values.map((v, i) => x(i) + ',' + y(Math.min(max, v + s.sd[i])));
      const down = s.values.map((v, i) => x(i) + ',' + y(Math.max(min, v - s.sd[i]))).reverse();
      svg += '<polygon class="band" fill="' + color(s.color || s.key) + '" points="' + up.concat(down).join(' ') + '"></polygon>';
    }
  }
  const ends = [];
  for (const s of series) {
    svg += '<polyline class="series" stroke="' + color(s.color || s.key) + '"' + (s.dash ? ' stroke-dasharray="7 5"' : '') + ' points="' + s.values.map((v, i) => x(i) + ',' + y(v)).join(' ') + '"></polyline>';
    ends.push({ s, y: y(s.values.at(-1)) });
  }
  ends.sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i += 1) if (ends[i].y - ends[i - 1].y < 16) ends[i].y = ends[i - 1].y + 16;
  for (const e of ends) svg += '<text class="label" x="' + (W - R + 8) + '" y="' + (e.y + 4) + '">' + e.s.name + ' ' + format(e.s.values.at(-1)) + '</text>';
  svg += '<line id="' + node.id + '-cross" class="bodyline" x1="0" x2="0" y1="' + T + '" y2="' + (H - B) + '" visibility="hidden"></line>';
  svg += '<rect x="' + L + '" y="' + T + '" width="' + (W - L - R) + '" height="' + (H - T - B) + '" fill="transparent" data-hit="1"></rect></svg>';
  node.innerHTML = svg + '<div class="tip"></div>';
  const hit = node.querySelector('[data-hit]');
  const tip = node.querySelector('.tip');
  const cross = node.querySelector('#' + node.id + '-cross');
  const show = ev => {
    const box = node.querySelector('svg').getBoundingClientRect();
    const sx = (ev.clientX - box.left) / box.width * W;
    const i = Math.max(0, Math.min(n - 1, Math.round((sx - L) / (W - L - R) * (n - 1))));
    cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible');
    tip.innerHTML = '<b>Generation ' + i + (bodyGen ? ', body ' + bodyGen[i] : '') + '</b><br>'
      + series.map(s => '<span style="color:' + color(s.color || s.key) + '">■</span> ' + s.name + ': ' + format(s.values[i])).join('<br>');
    tip.style.display = 'block';
    const px = (x(i) / W) * box.width;
    tip.style.left = Math.min(box.width - tip.offsetWidth, px + 12) + 'px';
    tip.style.top = '12px';
  };
  hit.addEventListener('pointermove', show);
  hit.addEventListener('pointerleave', () => { tip.style.display = 'none'; cross.setAttribute('visibility', 'hidden'); });
}

