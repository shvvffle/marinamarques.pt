/*
Please do not claim this website as your own. You don't have to give me credit but DON'T claim it's your code.
When you use this as a base for your website please remove the tracking (Heap) in index.html.
*/

// The castle is a map of 1x1 bricks, drawn as isometric SVG paths.
// Every brick belongs to a stage from 1 to 5. The hero builds them one by one,
// and each job in the experience section adds the stages listed in JOBS.
(function () {
  const U = 20, HZ = 17, INK = '#16233B';
  const COLORS = { base: '#5FA36A', pa: '#FFC61A', bnp: '#1E9A78', shp: '#E23D25', ai: '#2F6FD0' };
  const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const P = (x, y, z) => ((x - y) * 0.866 * U).toFixed(1) + ' ' + ((x + y) * 0.5 * U - z * HZ).toFixed(1);
  const poly = (...pts) => 'M' + pts.map((p) => P(...p)).join('L') + 'Z';
  function castleCells() {
    const m = new Map(), put = (x, y, z, c, st) => m.set(x + ',' + y + ',' + z, { x, y, z, c, st });
    const corner = (x, y) => (x < 2 || x > 7) && (y < 2 || y > 7);
    const edge = (x, y) => x === 0 || y === 0 || x === 9 || y === 9;
    for (let x = 0; x < 10; x++) for (let y = 0; y < 10; y++) {
      if (corner(x, y)) {
        for (let z = 0; z < 5; z++) put(x, y, z, 'bnp', 3);
        if ((x + y) % 2 === 0) put(x, y, 5, 'bnp', 4);
      } else if (edge(x, y)) {
        const gate = y === 9 && (x === 4 || x === 5);
        if (!gate) { put(x, y, 0, 'pa', 1); put(x, y, 1, 'pa', 2); }
        put(x, y, 2, 'pa', 2);
        if ((x + y) % 2 === 0) put(x, y, 3, 'bnp', 4);
      } else if (x > 2 && x < 7 && y > 2 && y < 7) {
        for (let z = 0; z < 7; z++) put(x, y, z, 'shp', 5);
        const ring = x === 3 || y === 3 || x === 6 || y === 6;
        if (ring && (x + y) % 2 === 0) put(x, y, 7, 'shp', 5);
        if (!ring) put(x, y, 7, 'shp', 5);
      }
    }
    return m;
  }
  function render(cells, opt) {
    const out = [], has = (x, y, z) => cells.has(x + ',' + y + ',' + z);
    const stud = (x, y, z, c, s, w) => {
      const cx = (x - y) * 0.866 * U, cy = (x + y + 1) * 0.5 * U - z * HZ, rx = 6.4, ry = 3.7;
      const a = (cx - rx).toFixed(1), t = (cy - 3.6).toFixed(1);
      out.push({ d: `M${a} ${t}v3.6a${rx} ${ry} 0 0 0 ${2 * rx} 0v-3.6z`, f: mix(c, '#000000', 0.2), s, w });
      out.push({ d: `M${a} ${t}a${rx} ${ry} 0 0 0 ${2 * rx} 0a${rx} ${ry} 0 0 0 ${-2 * rx} 0z`, f: mix(c, '#ffffff', 0.22), s, w });
    };
    if (opt.base) {
      const b = opt.pale && !opt.now.includes(1) ? mix(COLORS.base, '#ffffff', 0.55) : COLORS.base, s = mix(b, '#000000', 0.25);
      out.push({ d: poly([10, 0, 0], [10, 10, 0], [10, 10, -0.6], [10, 0, -0.6]), f: mix(b, '#000000', 0.32), s, w: 0.6 });
      out.push({ d: poly([0, 10, 0], [10, 10, 0], [10, 10, -0.6], [0, 10, -0.6]), f: mix(b, '#000000', 0.16), s, w: 0.6 });
      out.push({ d: poly([0, 0, 0], [10, 0, 0], [10, 10, 0], [0, 10, 0]), f: b, s, w: 0.6 });
      for (let x = 0; x < 10; x++) for (let y = 0; y < 10; y++) if (!has(x, y, 0)) stud(x, y, 0, b, s, 0.4);
    }
    [...cells.values()].sort((a, b) => a.x + a.y - b.x - b.y || a.z - b.z).forEach(({ x, y, z, c, st }) => {
      const fresh = opt.pale && opt.now.includes(st);
      const col = opt.pale && !fresh ? mix(COLORS[c], '#ffffff', 0.6) : COLORS[c];
      const s = fresh ? INK : mix(col, '#000000', 0.3), w = fresh ? 1.1 : 0.6;
      const F = (d, f) => out.push({ d, f, s: opt.seamless ? f : s, w });
      if (!has(x + 1, y, z)) F(poly([x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]), mix(col, '#000000', 0.28));
      if (!has(x, y + 1, z)) F(poly([x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]), mix(col, '#000000', 0.12));
      if (!has(x, y, z + 1)) { F(poly([x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]), col); stud(x, y, z + 1, col, s, opt.seamless ? 0.6 : w * 0.8); }
    });
    if (opt.flag) {
      const y0 = 5 * U - 8 * HZ;
      out.push({ d: `M-1.5 ${y0}v-42h3v42z`, f: INK, s: INK, w: 0.5 });
      out.push({ d: `M1.5 ${y0 - 42}h34l-8 10l8 10h-34z`, f: '#FFC61A', s: INK, w: 1.2 });
    }
    return out;
  }
  const ALL = castleCells();
  const upTo = (n) => new Map([...ALL].filter(([, c]) => c.st <= n));
  const COVERS = [0, 1, 2, 3, 4, 5].map((n) => render(upTo(n), { base: true, flag: n === 5 }));
  const JOBS = [[1, 2], [3, 4], [5]];
  const STEPS = JOBS.map((now) => render(upTo(Math.max(...now)), { base: true, pale: true, now, flag: now.includes(5) }));
  const brick = (w, d, c) => { const m = new Map(); for (let x = 0; x < w; x++) for (let y = 0; y < d; y++) m.set(x + ',' + y + ',0', { x, y, z: 0, c, st: 1 }); return render(m, { seamless: true }); };

  // Bricks for "What's in the box": width, depth, color
  const BRICKS = {
    product: brick(4, 2, 'pa'),
    frontend: brick(3, 2, 'bnp'),
    quality: brick(2, 2, 'shp'),
    ai: brick(4, 1, 'ai')
  };

  const draw = (svg, paths) => {
    svg.innerHTML = paths.map((p) => `<path d="${p.d}" fill="${p.f}" stroke="${p.s}" stroke-width="${p.w}"/>`).join('');
  };

  document.querySelectorAll('[data-brick]').forEach((svg) => draw(svg, BRICKS[svg.dataset.brick]));
  document.querySelectorAll('[data-step]').forEach((svg) => draw(svg, STEPS[svg.dataset.step - 1]));

  const cover = document.getElementById('castle');
  const button = document.getElementById('build');
  const LAST = COVERS.length - 1;
  let timer;

  draw(cover, COVERS[LAST]);

  button.hidden = false;
  button.addEventListener('click', () => {
    clearInterval(timer);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let stage = 0;
    draw(cover, COVERS[stage]);
    timer = setInterval(() => {
      stage += 1;
      draw(cover, COVERS[stage]);
      if (stage === LAST) clearInterval(timer);
    }, 650);
  });
})();
