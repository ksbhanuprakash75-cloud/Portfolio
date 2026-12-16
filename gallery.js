(async function () {
  const section = document.querySelector('#campus');
  const strip = document.querySelector('#photoStrip');
  const toggle = document.querySelector('#togglePhotos');
  const viewer = document.querySelector('#photoViewer');
  const group = document.createElement('div');
  group.className = 'photoGroup';
  const items = await Promise.all(campusPhotos.map(async ([src, title, top, bottom]) => {
    const img = new Image();
    img.alt = title;
    img.src = src;
    try { await img.decode(); } catch { return null; }
    const frame = document.createElement('span');
    frame.className = 'photoFrame';
    frame.style.setProperty('--ratio',714/(bottom-top));
    img.style.top = -100*top/(bottom-top)+'%';
    frame.append(img);
    const button = document.createElement('button');
    button.className = 'photoCard';
    button.style.width = "calc(clamp(200px,19vw,286px) * " + 714/(bottom-top) + " + 2px)";
    button.style.setProperty("--aspect",714/(bottom-top));
    const label = document.createElement('b');
    label.textContent = title;
    button.append(frame,label);
    button.setAttribute('aria-label','Enlarge '+title);
    return button;
  }));
  group.append(...items.filter(Boolean));
  if (!group.childElementCount) return;
  strip.append(group);
  section.hidden = false;
  const loop = group.cloneNode(true);
  loop.setAttribute('aria-hidden','true');
  loop.querySelectorAll('button').forEach(b => b.tabIndex = -1);
  strip.append(loop);
  const motion = strip.animate([{transform:'translateX(0)'},{transform:'translateX(-50%)'}],
    {duration:76000,iterations:Infinity});
  let viewing = false;
  let stopped = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sync() {
    if (stopped || viewer.open) motion.pause();
    else motion.play();
    toggle.textContent = stopped ? 'Play marquee' : 'Pause marquee';
    toggle.classList.toggle('stopped',stopped);
  }
  sync();
  toggle.onclick = () => { stopped = !stopped; sync(); };
  strip.onclick = e => {
    const card = e.target.closest('.photoCard');
    if (!card) return;
    viewer.querySelector('.photoFrame').replaceWith(card.firstChild.cloneNode(true));
    viewer.querySelector('span.caption').textContent = card.textContent;
    viewing = true; viewer.showModal();
    sync();
  };
  viewer.querySelector('button').onclick = () => viewer.close();
  viewer.onclose = () => { viewing = false; sync(); };
  group.addEventListener('focusin',e => {
    if (viewing || !e.target.matches(':focus-visible')) return;
    stopped = true;
    sync();
    const position = e.target.offsetLeft - group.firstChild.offsetLeft;
    motion.currentTime = 76000 * position / group.getBoundingClientRect().width;
    strip.parentElement.scrollLeft = 0;
  });
})();
