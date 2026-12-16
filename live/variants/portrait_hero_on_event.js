// VK-001 / AN-007: in portrait the hero is hidden and appears only while a win is shown or a bonus runs (visual demo,
// no game logic changed: it only watches the DOM). Desktop and landscape unchanged.
(() => {
  const ids = ['hero', 'heroClip', 'heroSh'];
  setInterval(() => {
    const st = document.getElementById('stage'); if (!st) return;
    const port = st.classList.contains('port');
    const event = !!document.querySelector('.cell.win') || st.classList.contains('bonus') || !!document.querySelector('#ovBig.on');
    for (const id of ids) { const e = document.getElementById(id); if (!e) continue;
      e.style.transition = 'opacity .45s ease';
      e.style.opacity = !port || event ? '' : '0'; }
  }, 100);
})();
