// Present mode for the Block #000001 slides: one slide at a time, full screen.
// Keys: → / space / PageDown = next, ← / PageUp = previous, Home/End, Esc = exit.
(function () {
  const deck = document.getElementById('slides');
  const btn = document.getElementById('present-btn');
  if (!deck || !btn) return;
  const frames = Array.from(deck.querySelectorAll('.frame'));
  let i = 0;

  function show(n) {
    i = Math.max(0, Math.min(frames.length - 1, n));
    frames.forEach((f, k) => f.classList.toggle('current', k === i));
    history.replaceState(null, '', '#slide-' + (i + 1));
  }

  function enter() {
    const m = /^#slide-(\d+)$/.exec(location.hash);
    // start from the slide in the URL, else the first one at least half on screen
    let start = m ? Number(m[1]) - 1 : frames.findIndex(f => f.getBoundingClientRect().bottom > window.innerHeight / 2);
    deck.classList.add('presenting');
    show(start < 0 ? 0 : start);
    if (deck.requestFullscreen) deck.requestFullscreen().catch(() => {});
  }

  function exit() {
    deck.classList.remove('presenting');
    frames.forEach(f => f.classList.remove('current'));
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    frames[i].scrollIntoView({ block: 'start' });
  }

  btn.addEventListener('click', enter);
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && deck.classList.contains('presenting')) exit();
  });
  document.addEventListener('keydown', e => {
    if (!deck.classList.contains('presenting')) return;
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { show(i + 1); e.preventDefault(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { show(i - 1); e.preventDefault(); }
    else if (e.key === 'Home') show(0);
    else if (e.key === 'End') show(frames.length - 1);
    else if (e.key === 'Escape') exit();
  });
  deck.addEventListener('click', e => {
    if (!deck.classList.contains('presenting')) return;
    show(e.clientX > window.innerWidth / 2 ? i + 1 : i - 1);
  });
})();
