{
  const d = document.querySelector('dialog');
  const b = [...document.querySelectorAll('.seq button')];
  if (d && b.length) {
    let i = 0, sx = 0;
    const im = d.querySelector('img'), p = d.querySelector('p');
    const go = n => {
      i = (n + b.length) % b.length;
      im.src = b[i].dataset.full;
      im.alt = b[i].querySelector('img').alt;
      p.textContent = `${i + 1} / ${b.length}   ${b[i].parentNode.querySelector('figcaption')?.dataset.t || ''}`;
    };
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
