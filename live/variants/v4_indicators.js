// Concept v4 emblems: four compact bonus indicators (existing B medallion art m_*.webp) instead of the linear map. Visual proposal only,
// no game logic: the first is shown as the next bonus with the progress text the approved build already uses.
(() => {
  const ITEMS = [['m_cyclops', 'CYCLOPS', 'next · 8 wins'], ['m_siren', 'SIRENS', 'hold & win'], ['m_scylla', 'SCYLLA', 'super bonus'], ['m_ithaca', 'ITHACA', 'home']];
  const css = `#ind4{position:absolute;z-index:9;display:flex;pointer-events:none}
    #ind4 .i{display:flex;flex-direction:column;align-items:center;font:800 13px var(--f-title,serif);letter-spacing:.12em;color:#f3d48a;text-shadow:0 2px 4px #000}
    #ind4 .i img{width:84px;height:84px;border-radius:50%;object-fit:cover;border:3px solid #d9a441;box-shadow:0 0 0 2px #3b2208,0 6px 14px rgba(0,0,0,.55);filter:saturate(.9) brightness(.85)}
    #ind4 .i.on img{filter:none;box-shadow:0 0 0 2px #3b2208,0 0 18px 4px rgba(255,196,90,.75)}
    #ind4 .i small{font:600 10px var(--f-ui,sans-serif);letter-spacing:.08em;color:#cdbfe6;text-transform:uppercase;margin-top:1px}
    #stage:not(.port) #ind4{left:250px;top:58px;width:1100px;justify-content:space-between}
    #stage:not(.port) #ind4 .gap{width:320px}
    #stage.port #ind4{left:40px;top:calc(176px + var(--ex,0px)*.22);width:820px;justify-content:space-between}
    #stage.port #ind4 .gap{display:none}
    #stage.port #ind4 .i img{width:120px;height:120px}#stage.port #ind4 .i{font-size:18px}#stage.port #ind4 .i small{font-size:13px}
    #stage.port:not(.bonus) #map{display:none!important}
    #stage.bonus #ind4{display:none}`;
  const add = () => {
    const st = document.getElementById('stage'); if (!st || document.getElementById('ind4')) return;
    const s = document.createElement('style'); s.textContent = css; document.head.append(s);
    const d = document.createElement('div'); d.id = 'ind4';
    d.innerHTML = ITEMS.map(([img, name, sub], k) => (k === 2 ? '<span class="gap"></span>' : '') +
      `<div class="i ${k === 0 ? 'on' : ''}"><img src="img/${img}.webp" alt=""><span>${name}</span><small>${sub}</small></div>`).join('');
    st.appendChild(d);
  };
  document.addEventListener('DOMContentLoaded', add); setTimeout(add, 500);
})();
