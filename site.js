{
  const d = document.querySelector('dialog');
  // nella home le foto sono quelle della galleria in alto, aperte da un solo pulsante che le copre
  const apri = document.querySelector('.hero .apri');
  const hero = apri ? [...document.querySelectorAll('.hero img')] : [];
  const b = apri
    ? hero.map(x => ({ el: apri, full: (x.dataset.src || x.getAttribute('src')).replace(/-\d+\.webp$/, '-2000.webp'), alt: x.alt, t: `${x.dataset.t}. ${x.dataset.l}` }))
    : [...document.querySelectorAll('button[data-full]')].map(x => ({ el: x, full: x.dataset.full, alt: x.querySelector('img').alt, t: x.dataset.t ?? x.parentNode.querySelector('[data-t]')?.dataset.t }));
  if (d && b.length) {
    let i = 0, sx = 0;
    const im = d.querySelector('img'), p = d.querySelector('p');
    const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
    // in verticale sul telefono basta la foto da 1400: pesa meno della meta'
    const file = k => (innerWidth <= 720 ? b[k].full.replace('-2000.', '-1400.') : b[k].full);
    const go = n => {
      i = (n + b.length) % b.length;
      im.src = file(i);
      im.alt = b[i].alt;
      p.textContent = `${i + 1} / ${b.length}   ${b[i].t || ''}`;
      [1, -1].forEach(k => { new Image().src = file((i + k + b.length) % b.length); });
    };
    // clic sulla meta' destra: avanti; sulla meta' sinistra: indietro
    // un clic o un tocco sul nero attorno alla foto chiude
    const fuori = e => {
      if (!im.naturalWidth) return false;
      const r = im.getBoundingClientRect(), c = getComputedStyle(im), n = k => parseFloat(c[k]) || 0;
      const x = r.left + n('paddingLeft'), y = r.top + n('paddingTop');
      const w = r.width - n('paddingLeft') - n('paddingRight'), h = r.height - n('paddingTop') - n('paddingBottom');
      const z = Math.min(w / im.naturalWidth, h / im.naturalHeight);
      return Math.abs(e.clientX - x - w / 2) > im.naturalWidth * z / 2 || Math.abs(e.clientY - y - h / 2) > im.naturalHeight * z / 2;
    };
    im.addEventListener('mousemove', e => { im.style.cursor = fuori(e) ? 'zoom-out' : ''; });
    im.addEventListener('click', e => (fuori(e) ? d.close() : go(i + (e.clientX > innerWidth / 2 ? 1 : -1))));
    d.addEventListener('click', e => { if (e.target === d || e.target.className === 'bar') d.close(); });
    if (apri) {
      apri.hidden = false;
      apri.onclick = () => { go(Math.max(0, hero.findIndex(x => x.classList.contains('on')))); d.showModal(); };
    } else b.forEach((x, n) => x.el.addEventListener('click', () => { go(n); d.showModal(); }));
    d.querySelector('.prev').onclick = () => go(i - 1);
    d.querySelector('.fwd').onclick = () => go(i + 1);
    d.querySelector('.x').onclick = () => d.close();
    d.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') go(i + 1);
      if (e.key === 'ArrowLeft') go(i - 1);
    });
    // telefono: la foto segue il dito. Di lato si cambia, in basso si chiude, con due dita si ingrandisce
    const vv = window.visualViewport;
    const zoom = () => vv && vv.scale > 1.02;
    if (vv) vv.addEventListener('resize', () => { im.style.touchAction = zoom() ? 'auto' : ''; });
    let sy = 0, dx = 0, dy = 0, asse = '', giu = false, passa = false;
    const metti = (x, y, t) => {
      im.style.transition = t && !calmo ? `transform ${t}ms ease-out, opacity ${t}ms ease-out` : 'none';
      im.style.transform = x || y ? `translate(${x}px,${y}px)` : '';
      im.style.opacity = y ? Math.max(.25, 1 - y / 500) : '';
    };
    const cambia = async v => {
      if (calmo) { go(i + v); return metti(0, 0); }
      passa = true;
      metti(-v * innerWidth, 0, 160);
      await new Promise(f => setTimeout(f, 160));
      go(i + v);
      await im.decode().catch(() => {});
      metti(v * innerWidth, 0);
      im.getBoundingClientRect();
      metti(0, 0, 200);
      passa = false;
    };
    im.addEventListener('touchstart', e => {
      giu = e.touches.length === 1 && !zoom() && !passa;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = dy = 0; asse = '';
      if (!giu && !passa) metti(0, 0);
    }, { passive: true });
    im.addEventListener('touchmove', e => {
      if (!giu) return;
      dx = e.touches[0].clientX - sx; dy = e.touches[0].clientY - sy;
      if (!asse && Math.hypot(dx, dy) > 8) asse = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (asse === 'x') metti(dx, 0);
      if (asse === 'y') metti(0, Math.max(0, dy));
    }, { passive: true });
    const lascia = e => {
      if (!giu) return;
      giu = false;
      const ok = e.type === 'touchend';
      if (ok && asse === 'x' && Math.abs(dx) > 50) cambia(dx < 0 ? 1 : -1);
      else if (ok && asse === 'y' && dy > 90) d.close();
      else if (asse) metti(0, 0, 160);
    };
    im.addEventListener('touchend', lascia);
    im.addEventListener('touchcancel', lascia);
    // invito a girare il telefono: una volta sola per visita, e solo per le foto orizzontali
    const gira = document.createElement('p');
    gira.className = 'gira'; gira.textContent = 'Turn your phone for a larger photo';
    d.append(gira);
    const invita = () => {
      let visto = true;
      try { visto = sessionStorage.gira; sessionStorage.gira = 1; } catch {}
      if (visto) return;
      gira.classList.add('on');
      setTimeout(() => gira.classList.remove('on'), 3500);
    };
    im.addEventListener('load', () => {
      if (d.open && innerWidth <= 720 && innerHeight > innerWidth && im.naturalWidth > im.naturalHeight) invita();
    });
    d.addEventListener('close', () => { metti(0, 0); gira.classList.remove('on'); b[i].el.focus(); });
  }
}
{
  // barra del menu: scompare scorrendo verso il basso, riappare tornando su
  const h = document.querySelector('header');
  let last = Math.max(0, scrollY);
  addEventListener('scroll', () => {
    const y = Math.max(0, scrollY);
    document.body.classList.toggle('giu', y > 110);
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
      if (stop || !seen || busy || document.hidden || document.querySelector('dialog[open]')) return;
      busy = true;
      const k = (i + 1) % f.length;
      try {
        await load(f[k]);
        if (!stop) {
          f[i].classList.remove('on'); f[k].classList.add('on'); i = k;
          if (f[k].dataset.h) a.href = f[k].dataset.h; else a.removeAttribute('href');
          a.children[0].textContent = f[k].dataset.t; a.children[1].textContent = f[k].dataset.l;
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
{
  // a che punto sono della storia, e ritorno in alto. Compare solo mentre si scorre
  const f = [...document.querySelectorAll('main button[data-full]')];
  if (f.length > 20 && document.querySelector('.show')) {
    const c = document.createElement('button');
    c.type = 'button'; c.className = 'conta'; c.setAttribute('aria-label', 'Back to top');
    document.body.append(c);
    let t = 0, att = false;
    const agg = () => {
      att = false;
      const m = innerHeight / 2;
      let a = 0, z = f.length;
      while (a < z) { const k = (a + z) >> 1; if (f[k].getBoundingClientRect().top <= m) a = k + 1; else z = k; }
      const cr = document.querySelector('.credit');
      const fine = (cr || f[f.length - 1]).getBoundingClientRect().top < innerHeight;
      c.textContent = `${Math.max(1, a)} / ${f.length}  \u2191`;
      c.classList.toggle('on', a > 1 && !fine);
      clearTimeout(t);
      t = setTimeout(() => c.classList.remove('on'), 2500);
    };
    addEventListener('scroll', () => { if (!att) { att = true; requestAnimationFrame(agg); } }, { passive: true });
    c.onclick = () => scrollTo({ top: 0, behavior: 'instant' });
  }
}
{
  // passaggio morbido: prima di cambiare pagina si segna la foto cliccata, che nella pagina nuova diventa l'apertura
  const porte = [...document.querySelectorAll('.works a, a.next')];
  addEventListener('pageswap', e => {
    if (!e.viewTransition || !e.activation?.entry) return;
    const va = e.activation.entry.url?.split('#')[0];
    const a = porte.find(x => x.href === va);
    if (!a) return;
    document.querySelectorAll('.open img, .works img, .next img').forEach(x => { x.style.viewTransitionName = 'none'; });
    const x = a.querySelector('img');
    x.style.viewTransitionName = 'foto'; x.style.opacity = 1;
  });
  addEventListener('pageshow', () => porte.forEach(a => { a.querySelector('img').style.opacity = ''; }));
  // il reportage successivo si prepara prima: quando si arriva in fondo, o quando ci si passa sopra
  const fatti = new Set();
  const prepara = a => {
    if (fatti.has(a.href) || navigator.connection?.saveData) return;
    fatti.add(a.href);
    const l = document.createElement('link');
    l.rel = 'prefetch'; l.href = a.href;
    document.head.append(l);
    const x = a.querySelector('img'), i = new Image();
    i.sizes = `(max-width:720px) 100vw, min(94vw, calc((100vh - 250px) * ${(x.getAttribute('width') / x.getAttribute('height')).toFixed(4)}))`;
    i.srcset = x.srcset;
  };
  porte.forEach(a => ['pointerenter', 'touchstart', 'focus'].forEach(t => a.addEventListener(t, () => prepara(a), { passive: true })));
  const n = document.querySelector('a.next');
  if (n) new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { prepara(n); o.disconnect(); } }, { rootMargin: '150% 0px' }).observe(n);
}
