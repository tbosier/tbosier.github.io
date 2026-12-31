// Click the cats and Louie nuzzles Hamlet, rolls onto his back and stretches, Hamlet licks his head,
// and they both go back to sleep. Once they settle, another click curls him back up.
// The page works without this file: the cats are then a plain picture, asleep and breathing.
(() => {
  let svg;
  const $ = id => svg.querySelector('#' + id);
  const tucked = (x, y) => [x, y, x, y, x, y, x, y, 0]; // a limb hidden inside the body

  // Every part, asleep and curled up. Limbs are one cubic curve plus a width.
  const curled = {
    Lhead: [163, 277, -13], Hhead: [106, 264, 10],
    body: [126, 346, 120, 300, 146, 266, 184, 262, 216, 259, 238, 292, 230, 346],
    white: [120, 350, 116, 306, 134, 290, 158, 292, 184, 294, 192, 320, 188, 350, 170, 350, 140, 350, 120, 350],
    stripes: [0, 0],
    arm1: [172, 318, 168, 328, 162, 332, 152, 332, 14], arm2: tucked(165, 306),
    legF: tucked(214, 306), legN: tucked(218, 312),
    toes: [1], yawn: [0], eyes: [0], look: [0], tongue: [0], shake: [0],
  };
  const onBack = {
    Lhead: [166, 290, -126],
    body: [156, 341, 148, 306, 170, 275, 201, 272, 233, 269, 249, 304, 224, 341],
    white: [142, 320, 146, 280, 170, 258, 204, 258, 238, 258, 254, 284, 246, 298, 222, 311, 186, 306, 142, 320],
    stripes: [4, 46],
  };
  const reach = {
    arm1: [190, 288, 184, 264, 166, 252, 148, 256, 13], arm2: [204, 284, 204, 258, 190, 240, 170, 238, 13],
    legF: [222, 292, 242, 288, 260, 284, 275, 270, 13], legN: [222, 306, 242, 308, 264, 308, 279, 298, 14],
  };
  const flop = {
    arm1: [186, 288, 184, 272, 184, 262, 173, 262, 12], arm2: [203, 286, 205, 270, 211, 260, 221, 267, 12],
    legF: [222, 292, 238, 280, 252, 274, 263, 282, 13], legN: [222, 306, 240, 300, 256, 304, 261, 321, 14],
  };

  // The scene: [seconds, value] stops for each part, easing from one stop to the next.
  const c = curled, T = {};
  T.Lhead = [[0, c.Lhead], [.5, [158, 272, -25]], [.85, [160, 278, -12]], [1.25, [156, 270, -28]], [1.6, [159, 277, -13]],
    [2, [155, 270, -29]], [2.4, [158, 274, -24]], [3.6, onBack.Lhead], [4.4, [165, 292, -136]], [5.6, onBack.Lhead]];
  T.Hhead = [[0, c.Hhead], [.5, [101, 262, 5]], [.85, [105, 264, 9]], [1.25, [100, 261, 3]], [1.6, [104, 264, 8]],
    [2, [99, 261, 2]], [2.6, [102, 262, 6]], [5.2, [102, 261, 4]]];
  for (const k of ['body', 'white', 'stripes']) T[k] = [[2.3, c[k]], [3.6, onBack[k]]];
  T.arm1 = [[2.3, c.arm1], [3.2, flop.arm1], [4.2, reach.arm1], [5, reach.arm1], [5.8, flop.arm1]];
  for (const k of ['arm2', 'legF', 'legN']) T[k] = [[2.7, c[k]], [3.5, flop[k]], [4.3, reach[k]], [5, reach[k]], [5.8, flop[k]]];
  T.toes = [[2.2, [1]], [2.5, [0]]];
  T.yawn = [[3.8, [0]], [4.4, [1]], [4.9, [1]], [5.4, [0]]];
  T.shake = [[4.2, [0]], [4.5, [1]], [4.9, [1]], [5.1, [0]]];
  T.eyes = [[.9, [0]], [1.5, [.55]], [3, [.55]], [3.4, [.95]], [5.4, [.8]], [6.2, [.3]], [9.2, [.3]], [10, [0]]];
  T.look = [[2.4, [0]], [3, [1]], [9.4, [1]], [10, [0]]];
  T.tongue = [[5.9, [0]]];
  for (let i = 0; i < 4; i++) { // four licks: tongue out low, drawn up over his head, back in
    const t = 6.1 + i * .72;
    T.Hhead.push([t, [124, 270, -19]], [t + .45, [126, 260, -25]]);
    T.tongue.push([t - .1, [i ? .15 : 0]], [t + .1, [1]], [t + .42, [.9]]);
    T.Lhead.push([t + .05, [166, 292, -128]], [t + .45, [167, 288, -120]]);
  }
  T.tongue.push([9, [0]]);
  T.Lhead.push([9.4, onBack.Lhead]);
  T.Hhead.push([9.2, [121, 264, -14]], [10.4, [115, 265, -5]]);
  const END = 10.5;

  const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  const ease = u => u < 0 ? 0 : u > 1 ? 1 : (1 - Math.cos(Math.PI * u)) / 2;
  const sample = (stops, t) => {
    const i = stops.findIndex(s => s[0] > t);
    if (i === 0) return stops[0][1];
    if (i < 0) return stops[stops.length - 1][1];
    const [t0, a] = stops[i - 1], [t1, b] = stops[i];
    return mix(a, b, ease((t - t0) / (t1 - t0)));
  };
  const scene = t => Object.fromEntries(Object.entries(T).map(([k, stops]) => [k, sample(stops, t)]));

  const f = n => n.toFixed(2);
  const curve = p => {
    let d = `M${f(p[0])} ${f(p[1])}`;
    for (let i = 2; i + 5 < p.length; i += 6) d += 'C' + p.slice(i, i + 6).map(f).join(' ');
    return d;
  };
  const sock = (p, u) => { // the last part of a limb
    const l = (a, b) => mix(a, b, u), P = [0, 2, 4, 6].map(i => p.slice(i, i + 2));
    const a = l(P[0], P[1]), b = l(P[1], P[2]), e = l(P[2], P[3]), g = l(a, b), h = l(b, e);
    return [...l(g, h), ...h, ...e, ...P[3]];
  };

  let now = curled;
  function draw(p, t = 0) {
    now = p;
    const s = p.shake[0] * Math.sin(t * 60) * .7;
    $('louie-shape').setAttribute('d', curve(p.body) + 'Z');
    $('louie-white').setAttribute('d', curve(p.white) + 'Z');
    $('louie-stripes').setAttribute('transform', `translate(${p.stripes.map(f)})`);
    $('louie-face').setAttribute('transform', `translate(${f(p.Lhead[0])} ${f(p.Lhead[1] + s * .5)}) rotate(${f(p.Lhead[2])})`);
    $('hamlet-face').setAttribute('transform', `translate(${f(p.Hhead[0])} ${f(p.Hhead[1])}) rotate(${f(p.Hhead[2])}) scale(1.14)`);
    for (const k of ['arm1', 'arm2', 'legF', 'legN']) {
      const q = p[k].slice(0, 8), width = p[k][8];
      q[6] += s; q[7] += s;
      ($(k).tagName === 'g' ? [...$(k).children] : [$(k)]).forEach((e, i) => {
        e.setAttribute('d', curve(i ? sock(q, .68) : q));
        e.setAttribute('stroke-width', f(width));
        e.style.visibility = width < .3 ? 'hidden' : '';
      });
    }
    $('toes').setAttribute('opacity', f(p.toes[0] ** 12)); // only once the paw is nearly there
    $('yawn').setAttribute('transform', `translate(0 10) scale(${f(.6 + .4 * p.yawn[0])} ${f(p.yawn[0])})`);
    const open = p.eyes[0], low = 5.5 + 2 * open, up = low - 18 * open, [lens, ...pupils] = $('eyes').children;
    lens.setAttribute('d', [-17, 8].map(x => `M${x} 1Q${x + 4.5} ${f(up)} ${x + 9} 1Q${x + 4.5} ${low} ${x} 1Z`).join(''));
    pupils.forEach((e, i) => {
      e.setAttribute('cx', f([-12.5, 12.5][i] + p.look[0] * 1.6));
      e.setAttribute('cy', f((up + low + 2) / 4));
      e.setAttribute('ry', f(Math.min(3.4, Math.max(0, (low - up) / 4 - .5))));
    });
    const L = p.tongue[0] * 17;
    $('tongue').setAttribute('d', L < .4 ? '' : `M-3.4 12V${f(11 + L * .75)}a3.4 ${f(1 + L * .22)} 0 0 0 6.8 0V12Z`);
  }

  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let moving = false;
  function go(target, length, blend) { // leave the pose they are in, then follow the target
    const from = now;
    let t = 0, last = performance.now();
    moving = true;
    (function step() {
      const time = performance.now();
      t = lessMotion.matches ? length : Math.min(t + Math.min((time - last) / 1000, .1), length); // a hidden tab pauses the scene
      last = time;
      const p = target(t), u = ease(t / blend);
      draw(Object.fromEntries(Object.keys(curled).map(k => [k, mix(from[k], p[k], u)])), t);
      if (t < length) requestAnimationFrame(step);
      else moving = false;
    })();
  }

  // Swap the picture for the same drawing inline, so its parts can move, and lay a button over it.
  const picture = document.querySelector('.cats picture'), img = picture.querySelector('img');
  fetch(img.src).then(r => r.ok ? r.text() : Promise.reject(r.status)).then(text => {
    const file = new DOMParser().parseFromString(text, 'image/svg+xml');
    if (file.querySelector('parsererror')) throw new Error('cats.svg did not arrive whole');
    svg = document.importNode(file.documentElement, true);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', img.alt);
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Roll Louie onto his back');
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      if (moving) return; // let them finish
      const nuzzle = button.getAttribute('aria-pressed') === 'false';
      button.setAttribute('aria-pressed', nuzzle);
      if (nuzzle) go(scene, END, .3);
      else go(() => curled, 1.7, 1.7);
    });
    draw(curled);
    picture.replaceWith(svg, button);
  }).catch(() => {}); // no drawing to move: the picture stays as it was
})();
