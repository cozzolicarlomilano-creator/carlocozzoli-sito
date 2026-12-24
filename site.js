{
  const d = document.querySelector('dialog');
  const b = [...document.querySelectorAll('button[data-full]')];
  if (d && b.length) {
    let i = 0, sx = 0;
    const im = d.querySelector('img'), p = d.querySelector('p');
    const go = n => {
      i = (n + b.length) % b.length;
      im.src = b[i].dataset.full;
      im.alt = b[i].querySelector('img').alt;
      p.textContent = `${i + 1} / ${b.length}   ${(b[i].dataset.t ?? b[i].parentNode.querySelector('[data-t]')?.dataset.t) || ''}`;
      [1, -1].forEach(k => { new Image().src = b[(i + k + b.length) % b.length].dataset.full; });
    };
    // clic sulla meta' destra: avanti; sulla meta' sinistra: indietro
    // al computer: clic sul nero attorno alla foto chiude
    const mouse = matchMedia('(hover:hover) and (pointer:fine)');
    const fuori = e => {
      if (!mouse.matches || !im.naturalWidth) return false;
      const r = im.getBoundingClientRect(), c = getComputedStyle(im), n = k => parseFloat(c[k]) || 0;
      const x = r.left + n('paddingLeft'), y = r.top + n('paddingTop');
      const w = r.width - n('paddingLeft') - n('paddingRight'), h = r.height - n('paddingTop') - n('paddingBottom');
      const z = Math.min(w / im.naturalWidth, h / im.naturalHeight);
      return Math.abs(e.clientX - x - w / 2) > im.naturalWidth * z / 2 || Math.abs(e.clientY - y - h / 2) > im.naturalHeight * z / 2;
    };
    im.addEventListener('mousemove', e => { im.style.cursor = fuori(e) ? 'zoom-out' : ''; });
    im.addEventListener('click', e => (fuori(e) ? d.close() : go(i + (e.clientX > innerWidth / 2 ? 1 : -1))));
    d.addEventListener('click', e => { if (mouse.matches && (e.target === d || e.target.className === 'bar')) d.close(); });
    b.forEach((x, n) => x.addEventListener('click', () => { go(n); d.showModal(); }));
    d.querySelector('.prev').onclick = () => go(i - 1);
    d.querySelector('.fwd').onclick = () => go(i + 1);
    d.querySelector('.x').onclick = () => d.close();
    d.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') go(i + 1);
      if (e.key === 'ArrowLeft') go(i - 1);
    });
    im.addEventListener('touchstart', e => { sx = e.changedTouches[0].clientX; }, { passive: true });
    im.addEventListener('touchend', e => {
      const m = e.changedTouches[0].clientX - sx;
      if (Math.abs(m) > 50) go(i + (m < 0 ? 1 : -1));
    });
    d.addEventListener('close', () => b[i].focus());
  }
}
{
  // barra del menu: scompare scorrendo verso il basso, riappare tornando su
  const h = document.querySelector('header');
  let last = Math.max(0, scrollY);
  addEventListener('scroll', () => {
    const y = Math.max(0, scrollY);
    if (y < 80) h.classList.remove('up');
    else if (Math.abs(y - last) < 8) return;
    else h.classList.toggle('up', y > last);
    last = y;
  }, { passive: true });
}
{
  // galleria della home: una foto ogni 4 secondi, si ferma con Pause, fuori schermo o se la persona ha ridotto le animazioni
  const f = [...document.querySelectorAll('.hero img')], n = document.querySelector('.now');
  if (f.length > 1 && n) {
    const a = n.querySelector('a'), b = n.querySelector('button');
    let i = 0, stop = matchMedia('(prefers-reduced-motion:reduce)').matches, seen = true, busy = false;
    const load = x => {
      if (x.dataset.src) { x.srcset = x.dataset.srcset; x.src = x.dataset.src; delete x.dataset.src; }
      return x.decode();
    };
    const label = () => { b.textContent = stop ? 'Play' : 'Pause'; };
    const next = async () => {
      if (stop || !seen || busy || document.hidden) return;
      busy = true;
      const k = (i + 1) % f.length;
      try {
        await load(f[k]);
        if (!stop) {
          f[i].classList.remove('on'); f[k].classList.add('on'); i = k;
          a.href = f[k].dataset.h; a.children[0].textContent = f[k].dataset.t; a.children[1].textContent = f[k].dataset.l;
          load(f[(k + 1) % f.length]).catch(() => {});
        }
      } catch { f.splice(k, 1); if (k < i) i--; }
      busy = false;
    };
    b.hidden = false; label();
    b.onclick = () => { stop = !stop; label(); };
    new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(f[0].parentNode);
    if (!stop) addEventListener('load', () => load(f[1]).catch(() => {}));
    setInterval(next, 4000);
  }
}
