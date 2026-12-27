// Draws the ECG sheets. Real recordings from ecg-data.js, at true chart-paper proportions:
// 25 mm per second across, 10 mm per millivolt up.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const decode = s => {
    const bytes = Uint8Array.from(atob(s), c => c.charCodeAt(0));
    return Array.from(new Int16Array(bytes.buffer), v => v / 1000);
  };
  const leads = Object.fromEntries(Object.entries(ECG.leads).map(([k, v]) => [k, decode(v)]));
  const watch = decode(ECG.watch);
  const el = (parent, tag, attrs, text) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text) n.textContent = text;
    return parent.appendChild(n);
  };
  const path = (values, seconds, x, y, mm) => values.slice(0, seconds * ECG.fs + 1)
    .map((v, i) => `${i ? 'L' : 'M'}${(x + i / ECG.fs * 25 * mm).toFixed(1)} ${(y - v * 10 * mm).toFixed(1)}`).join('');

  // Every visit to a size redraws the sheet; the state (clinical or watch) lives on the element.
  const onResize = (node, draw) => {
    let width = 0;
    new ResizeObserver(() => { if (node.clientWidth !== width && node.clientWidth) draw(width = node.clientWidth); }).observe(node);
  };

  const demo = document.getElementById('demo');
  if (demo) {
    const svg = demo.querySelector('svg'), loss = demo.querySelector('.loss');
    const button = document.getElementById('switch'), say = document.getElementById('say');
    const wide = [['I', 'aVR', 'V1', 'V4'], ['II', 'aVL', 'V2', 'V5'], ['III', 'aVF', 'V3', 'V6']];
    const narrow = [['I', 'V1'], ['II', 'V2'], ['III', 'V3'], ['aVR', 'V4'], ['aVL', 'V5'], ['aVF', 'V6']];
    const clinicalText = say.textContent, clinicalButton = button.textContent;
    let on = false, drawn = false;

    const show = () => {
      demo.classList.toggle('on', on);
      loss.setAttribute('aria-hidden', !on);
      svg.querySelectorAll('.lead-trace').forEach(p => p.classList.toggle('gone', on));
      svg.querySelectorAll('.lead-name').forEach(t => t.classList.toggle('off', on));
      svg.querySelector('.trace.watch').classList.toggle('wait', !on);
      svg.querySelector('text.watch').classList.toggle('off', !on);
      svg.setAttribute('aria-label', on ? svg.dataset.watch : svg.dataset.clinical);
    };
    onResize(demo, width => {
      const rows = width >= 760 ? wide : narrow, cols = rows[0].length;
      const mm = width / (cols * 62.5), pad = 1.2 * mm;
      demo.style.setProperty('--mm', mm + 'px');
      demo.classList.remove('go');
      svg.replaceChildren();
      let y = 2 * mm, firstRowEnd = 0;
      rows.forEach((row, r) => {
        const used = row.flatMap(l => leads[l].slice(0, 2.5 * ECG.fs)).concat(r ? [] : watch);
        const base = y + 22 + Math.max(...used) * 10 * mm;
        row.forEach((lead, c) => {
          const x = c * 62.5 * mm;
          el(svg, 'path', { d: path(leads[lead], 2.44, x + pad / 2, base, mm), class: 'trace lead-trace', pathLength: 1, style: `--d:${(r * cols + c) * .04}s` });
          el(svg, 'text', { x: x + pad + 4, y: y + 15, class: 'lead-name' }, lead);
        });
        if (!r) {
          el(svg, 'path', { d: path(watch, 2.44, pad / 2, base, mm), class: 'trace watch wait', pathLength: 1, style: '--d:.45s' });
          el(svg, 'text', { x: pad + 4, y: y + 15, class: 'watch off' }, 'Watch');
        }
        y = base - Math.min(...used) * 10 * mm + 2 * mm;
        if (!r) firstRowEnd = y;
      });
      svg.setAttribute('height', y);
      Object.assign(loss.style, cols === 4 ? { left: '25%', right: 0, top: 0, bottom: 0 } : { left: 0, right: 0, top: firstRowEnd + 'px', bottom: 0 });
      show();
      if (!drawn) {               // the sheet prints once, on the first visit
        drawn = true;
        svg.querySelectorAll('.lead-trace').forEach(p => p.classList.add('wait'));
        svg.getBoundingClientRect();
        demo.classList.add('go');
        svg.querySelectorAll('.lead-trace').forEach(p => p.classList.remove('wait'));
      } else { svg.getBoundingClientRect(); demo.classList.add('go'); }
    });
    button.hidden = false;
    button.addEventListener('click', () => {
      on = !on;
      show();
      say.textContent = on ? button.dataset.say : clinicalText;
      button.textContent = on ? button.dataset.back : clinicalButton;
    });
  }

  // One heartbeat strip under the title of the other pages.
  document.querySelectorAll('.strip').forEach(strip => {
    const svg = strip.querySelector('svg'), both = strip.hasAttribute('data-both');
    onResize(strip, width => {
      const seconds = width >= 760 ? 6 : 3, mm = width / (seconds * 25);
      strip.style.setProperty('--mm', mm + 'px');
      svg.replaceChildren();
      const all = both ? watch.concat(leads.I) : watch, base = 2 * mm + Math.max(...all) * 10 * mm;
      svg.setAttribute('height', base - Math.min(...all) * 10 * mm + 2 * mm);
      if (both) el(svg, 'path', { d: path(leads.I, seconds - .01, 0, base, mm), class: 'trace' });
      el(svg, 'path', { d: path(watch, seconds - .01, 0, base, mm), class: 'trace watch' });
    });
  });
})();
