// Spinjoy standard layout for Odyssey B (concept): the parts of the Spinjoy shell B does not have (status line with game name and clock,
// bet history button) and the label TOTAL WIN. The route indicator (ship with the current destination on its sail, four stops)
// sits above the board (desktop) or under the logo (portrait, no permanent hero). Visual proposal only, no game logic.
(() => {
  // Route stops; the ring colour is the colour of that hero's HIGH symbol, the fill is that hero's bonus meter (demo values).
  const ITEMS = [['m_cyclops', 'CYCLOPS', '#F08A24', 72], ['m_siren', 'SIRENS', '#A35BE6', 38], ['m_scylla', 'SCYLLA', '#2FB36B', 16], ['m_ithaca', 'ITHACA', '#3F86F0', 0]];
  // route indicator (Victor 2026-12-11): every stop on one line, same size, readable label plates; the ship carries the current stop on
  // its sail, level with the others. Natural size 860x300; uniform scale only, so the medallions stay round.
  const css = `#ind4{position:absolute;z-index:4;width:860px;height:300px;pointer-events:none}
    #ind4 .ship{position:absolute;left:-6px;top:-10px;width:330px;height:330px}
    #ind4 .ship>img{width:100%;height:100%;display:block}
    #ind4 .sail{position:absolute;left:162px;top:118px;transform:translate(-50%,-50%)}
    #ind4 .route{position:absolute;left:330px;top:66px;width:520px;display:flex;justify-content:space-between}
    #ind4 .route::before{content:"";position:absolute;left:-40px;right:70px;top:52px;border-top:3px dashed rgba(243,212,138,.55)}
    #ind4 .i{position:relative;display:flex;flex-direction:column;align-items:center;width:150px}
    #ind4 .md{position:relative;width:108px;height:108px;border-radius:50%;padding:7px;box-sizing:border-box;box-shadow:0 6px 14px rgba(0,0,0,.6)}
    #ind4 .md img{width:100%;height:100%;display:block;border-radius:50%;object-fit:cover;border:2px solid #2a1606;box-sizing:border-box}
    #ind4 .lb{margin-top:6px;font:800 17px var(--f-title,serif);letter-spacing:.08em;color:#ffe7a1;background:rgba(18,9,26,.86);border:1.5px solid rgba(243,212,138,.6);border-radius:10px;padding:2px 10px 1px;white-space:nowrap}
    #ind4 .sail .lb{position:absolute;left:50%;top:114px;transform:translateX(-50%)}
    #ind4 .sail .md{box-shadow:0 0 16px 4px rgba(255,196,90,.75)}
    #stage:not(.port) #ind4{left:563px;top:0;transform:scale(.55);transform-origin:0 0}
    #stage.port #ind4{left:20px;top:calc(50% - 640px)}
    #stage.bonus #ind4{display:none}
    @media (min-aspect-ratio: 1/2){#stage.port #ind4{top:calc(50% - 556px);transform:scale(.72);transform-origin:50% 0}}`;
  const med = ([img, , c, p]) => `<div class="md" style="background:conic-gradient(${c} ${p * 3.6}deg, rgba(10,6,18,.85) 0)"><img src="img/${img}.webp" alt=""></div>`;
  const two = n => String(n).padStart(2, '0');
  const add = () => {
    const st = document.getElementById('stage'); if (!st || document.getElementById('sjbar')) return;
    const s = document.createElement('style'); s.textContent = css; document.head.append(s);
    const bar = document.createElement('div'); bar.id = 'sjbar';
    const d = new Date(); bar.innerHTML = `<span class="nm"><img src="img/sj_logo_round.png" alt="">Odyssey: Way Home</span><span>${two(d.getHours())}:${two(d.getMinutes())}</span>`;
    st.appendChild(bar);
    const util = document.getElementById('util');
    if (util && !document.getElementById('sjHist')) {
      const h = document.createElement('button'); h.className = 'ub'; h.id = 'sjHist'; h.type = 'button';
      h.setAttribute('aria-label', 'Bet history (Spinjoy platform)'); util.prepend(h);
    }
    const w = document.querySelector('#sWin small'); if (w) w.textContent = 'TOTAL WIN';
    const ind = document.createElement('div'); ind.id = 'ind4';
    const cur = 0;  // current destination (demo: the first stop)
    ind.innerHTML = `<div class="ship"><img src="img/route_ship.webp" alt=""><div class="sail">${med(ITEMS[cur])}<span class="lb">${ITEMS[cur][1]}</span></div></div>` +
      // the current stop is on the sail; the row shows only the stops still ahead (no repeat)
      '<div class="route">' + ITEMS.filter((_, k) => k > cur).map(it => `<div class="i">${med(it)}<span class="lb">${it[1]}</span></div>`).join('') + '</div>';
    st.appendChild(ind);
  };
  document.addEventListener('DOMContentLoaded', add); setTimeout(add, 500);
})();



// In the fight on the phone the logo is smaller and sits in the gap between Odysseus and the Cyclops (Victor 2026-12-10).
(() => { const s = document.createElement('style'); s.textContent = '#stage.port.bonus #logo{width:240px !important;left:462px !important;top:4.2% !important}'; document.head.append(s); })();

// Accumulators instead of the ship (preview: ?hud=rings). From the Anton call 05.12: four heroes on top, each with its own ring that fills
// from that hero's wins (or a compass symbol) and triggers its own bonus, in any order; the route is the hook, and at home (Ithaca) any of
// them can come back at random. Fill levels here are only a demo.
(() => {
  if (!/[?&]hud=rings/.test(location.search)) return;
  const H = [['m_cyclops', 'CYCLOPS', '#2FA866', 72], ['m_siren', 'SIRENS', '#C83C8C', 38], ['m_scylla', 'SCYLLA', '#22B5B0', 16], ['m_ithaca', 'ITHACA', '#E8B64C', 0]];
  const css = `#ind4.rings .ship{display:none}#ind4.rings .route{left:0;top:0;width:860px}#ind4.rings .route::before{display:none}
    #ind4.rings .i{width:190px;font-size:20px}
    #ind4.rings .rg{width:176px;height:176px;border-radius:50%;padding:11px;box-sizing:border-box;box-shadow:0 8px 18px rgba(0,0,0,.55)}
    #ind4.rings .rg img{width:100%;height:100%;border:3px solid #3b2208;box-shadow:none;filter:none}
    #ind4.rings .i.home .rg img{filter:saturate(.75) brightness(.9)}
    #ind4.rings .pc{margin-top:-30px;z-index:2;font:900 19px var(--f-ui,sans-serif);color:#fff;background:rgba(20,10,30,.85);border:2px solid currentColor;border-radius:12px;padding:1px 10px}
    #ind4.rings .i span.nm{margin-top:6px}
    #stage.port #ind4.rings{top:calc(50% - 590px)}`;
  const go = () => {
    const ind = document.getElementById('ind4'); if (!ind || ind.classList.contains('rings')) return !!ind;
    const s = document.createElement('style'); s.textContent = css; document.head.append(s);
    ind.classList.add('rings');
    ind.querySelector('.route').innerHTML = H.map(([img, name, c, p], k) => `<div class="i ${k === 3 ? 'home' : ''}" style="color:${c}">
      <div class="rg" style="background:conic-gradient(${c} ${p * 3.6}deg, rgba(10,6,18,.78) 0)"><img src="img/${img}.webp" alt=""></div>
      <span class="pc">${k === 3 ? 'HOME' : p + '%'}</span><span class="nm" style="color:#f3d48a">${name}</span></div>`).join('');
    return true;
  };
  const t = setInterval(() => { if (go()) clearInterval(t); }, 200);
})();

// reel separation preview: ?sep adds the class (styles in spinjoy_layout.css)
(() => { if (/[?&]nosep/.test(location.search)) return;  // on by default since Victor chose it (2026-12-10)
  const tq = location.search.match(/[?&]tile=([\d.]+)/); if (tq) document.documentElement.style.setProperty('--tile', tq[1]);
  const t = setInterval(() => { const s = document.getElementById('stage'), R = document.getElementById('reels'); if (!s || !R) return; clearInterval(t);
    s.classList.add('sjlanes');
    const F = document.getElementById('frame');  // separators live in the frame: the game clears #reels on every spin
    for (let k = 1; k < 6; k++) { const d = document.createElement('div'); d.className = 'colsep sjsep'; d.style.cssText = `left:${4 + k * 112}px;top:4px;height:560px;pointer-events:none`; (F || R).appendChild(d); }
  }, 100); })();

// Odysseus on the phone (Victor 2026-12-11): no permanent hero in portrait, he steps in on a big win, over the dimmed board and under
// the win counter, then leaves. Preview without waiting for a big win: ?herodemo.
(() => {
  const hook = () => {
    if (typeof window.bigWin !== 'function' || window.bigWin.__hero) return !!window.bigWin;
    const orig = window.bigWin;
    const wrapped = async function (...a) {
      const st = document.getElementById('stage');
      if (!st || !st.classList.contains('port') || st.classList.contains('bonus') || typeof gsap === 'undefined') return orig.apply(this, a);
      const h = document.createElement('img'); h.src = 'img/c_odysseus.webp'; h.alt = '';
      h.style.cssText = 'position:absolute;left:-150px;bottom:110px;height:900px;z-index:49;pointer-events:none;filter:drop-shadow(0 0 30px rgba(255,200,110,.55)) drop-shadow(0 20px 30px rgba(0,0,0,.6))';
      st.appendChild(h);
      gsap.fromTo(h, { x: -520, opacity: 0 }, { x: 0, opacity: 1, duration: .7, ease: 'power3.out' });
      try { return await orig.apply(this, a); }
      finally { gsap.to(h, { x: -520, opacity: 0, duration: .5, ease: 'power2.in', onComplete: () => h.remove() }); }
    };
    wrapped.__hero = true; window.bigWin = wrapped; return true;
  };
  const t = setInterval(() => { if (hook()) clearInterval(t); }, 200);
  if (/[?&]herodemo/.test(location.search)) setTimeout(() => { try { window.bigWin((window.BET || 1) * 40); } catch (e) { console.warn(e); } }, 7000);
})();

// background candidates: ?bg=a or ?bg=b (styles in spinjoy_layout.css)
(() => { const m = location.search.match(/[?&]bg=([ab])/); if (!m) return;
  const t = setInterval(() => { const s = document.getElementById('stage'); if (s) { s.classList.add(m[1] === 'a' ? 'bgA' : 'bgB'); clearInterval(t); } }, 100); })();

// Top indicator options (Victor 2026-12-11: "now it is unclear what is happening"): ?hud=fill | cards | track. Demo fill values.
(() => {
  const m = location.search.match(/[?&]hud=(fill|cards|track)/); if (!m) return; const mode = m[1];
  const H = [['m_cyclops', 'CYCLOPS', '#F08A24', 72], ['m_siren', 'SIRENS', '#A35BE6', 38], ['m_scylla', 'SCYLLA', '#2FB36B', 16], ['m_ithaca', 'ITHACA', '#3F86F0', 0]];
  const css = {
    fill: `#ind4.fill{display:flex;justify-content:space-around;align-items:flex-start;padding:30px 20px 0;box-sizing:border-box}
      #ind4.fill .h{display:flex;flex-direction:column;align-items:center;width:190px}
      #ind4.fill .p{position:relative;width:150px;height:150px;border-radius:50%;overflow:hidden;border:4px solid #e2b35a;box-shadow:0 0 0 3px #3b2208,0 8px 18px rgba(0,0,0,.6)}
      #ind4.fill .p img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
      #ind4.fill .p .g{filter:grayscale(1) brightness(.45)}
      #ind4.fill .p .lv{position:absolute;left:0;right:0;height:3px;box-shadow:0 0 10px 3px currentColor;background:#fff;animation:sjlv 1.6s ease-in-out infinite}
      @keyframes sjlv{50%{opacity:.45}}
      #ind4.fill .chip{margin-top:-18px;z-index:2;font:900 20px var(--f-ui,sans-serif);color:#fff;background:#160b22;border:2px solid currentColor;border-radius:12px;padding:1px 12px}
      #ind4.fill .nm{margin-top:4px;font:800 18px var(--f-title,serif);letter-spacing:.08em;color:#ffe7a1;text-shadow:0 2px 4px #000}`,
    cards: `#ind4.cards{display:flex;justify-content:space-around;padding:6px 16px 0;box-sizing:border-box}
      #ind4.cards .c{position:relative;width:180px;height:250px;border-radius:14px;overflow:hidden;border:3px solid #e2b35a;box-shadow:0 0 0 3px #3b2208,0 10px 20px rgba(0,0,0,.6);background:#140a20}
      #ind4.cards .c img{width:100%;height:100%;object-fit:cover;object-position:50% 20%}
      #ind4.cards .bar{position:absolute;left:0;right:0;bottom:0;height:62px;background:linear-gradient(transparent,rgba(10,5,18,.95) 40%)}
      #ind4.cards .tr{position:absolute;left:12px;right:12px;bottom:12px;height:14px;border-radius:8px;background:rgba(255,255,255,.12);border:1.5px solid rgba(243,212,138,.6);overflow:hidden}
      #ind4.cards .tr i{display:block;height:100%;border-radius:8px;box-shadow:0 0 10px currentColor}
      #ind4.cards .nm{position:absolute;left:0;right:0;bottom:30px;text-align:center;font:800 18px var(--f-title,serif);letter-spacing:.08em;color:#ffe7a1;text-shadow:0 2px 4px #000}
      #ind4.cards .pc{position:absolute;right:8px;top:8px;font:900 18px var(--f-ui,sans-serif);color:#fff;background:rgba(20,10,30,.85);border:2px solid currentColor;border-radius:10px;padding:0 8px}`,
    track: `#ind4.track .tk{position:absolute;left:90px;right:90px;top:206px;height:10px;border-radius:6px;background:rgba(20,10,30,.8);border:2px solid rgba(243,212,138,.55)}
      #ind4.track .tk i{position:absolute;left:0;top:0;bottom:0;width:20%;border-radius:6px;background:linear-gradient(90deg,#b9822e,#ffe08a);box-shadow:0 0 12px rgba(255,200,110,.8)}
      #ind4.track .st{position:absolute;top:40px;width:200px;margin-left:-100px;display:flex;flex-direction:column;align-items:center}
      #ind4.track .st img{width:104px;height:104px;border-radius:50%;object-fit:cover;border:3px solid #e2b35a;box-shadow:0 0 0 3px #3b2208,0 6px 14px rgba(0,0,0,.6)}
      #ind4.track .st.ahead img{filter:saturate(.35) brightness(.6)}
      #ind4.track .st .nm{margin-top:6px;font:800 17px var(--f-title,serif);letter-spacing:.08em;color:#ffe7a1;background:rgba(18,9,26,.86);border:1.5px solid rgba(243,212,138,.6);border-radius:10px;padding:2px 10px 1px}
      #ind4.track .sh{position:absolute;top:148px;width:96px;margin-left:-48px;z-index:2;filter:drop-shadow(0 6px 8px rgba(0,0,0,.6))}`,
  }[mode];
  const html = {
    fill: () => H.map(([img, n, c, p], k) => `<div class="h" style="color:${c}"><div class="p"><img class="g" src="img/${img}.webp" alt=""><img src="img/${img}.webp" alt="" style="clip-path:inset(${100 - (k === 3 ? 100 : p)}% 0 0 0)">${k === 3 ? '' : `<span class="lv" style="top:${100 - p}%"></span>`}</div><span class="chip">${k === 3 ? 'HOME' : p + '%'}</span><span class="nm">${n}</span></div>`).join(''),
    cards: () => H.map(([img, n, c, p], k) => `<div class="c" style="color:${c}"><img src="img/${img}.webp" alt=""><div class="bar"></div><span class="nm">${n}</span><div class="tr"><i style="width:${k === 3 ? 100 : p}%;background:${c}"></i></div><span class="pc">${k === 3 ? 'HOME' : p + '%'}</span></div>`).join(''),
    track: () => { const X = [140, 320, 520, 720];
      return `<div class="tk"><i></i></div>` + H.map(([img, n], k) => `<div class="st ${k > 0 ? 'ahead' : ''}" style="left:${X[k]}px"><img src="img/${img}.webp" alt=""><span class="nm">${n}</span></div>`).join('') +
        `<img class="sh" src="img/route_ship.webp" alt="" style="left:232px">`; },
  }[mode];
  const t = setInterval(() => { const ind = document.getElementById('ind4'); if (!ind) return; clearInterval(t);
    const s = document.createElement('style'); s.textContent = css; document.head.append(s);
    ind.className = mode; ind.innerHTML = html(); }, 150);
})();

// Top indicator v2 (Victor 2026-12-11: cut-out characters standing on the background, fill shown as a count, no percent; maybe the
// ship moving): ?hud=heroes (heroes + 5 crystals each) | ?hud=voyage (smaller heroes, crystals, a side-view ship on the route line).
(() => {
  const m = location.search.match(/[?&]hud=(heroes|voyage)/); if (!m) return; const mode = m[1];
  const H = [['hud_cyclops', 'CYCLOPS', '#F08A24', 4], ['hud_siren', 'SIRENS', '#B06BF0', 2], ['hud_scylla', 'SCYLLA', '#2FC873', 1], ['hud_penelope', 'ITHACA', '#4A90F5', 0]];
  const big = mode === 'heroes', hh = big ? 205 : 160;
  const css = `#ind4.v2{display:flex;justify-content:space-around;align-items:flex-end;padding:0 10px;box-sizing:border-box}
    #ind4.v2 .h{position:relative;display:flex;flex-direction:column;align-items:center;width:205px}
    #ind4.v2 .h>img{height:${hh}px;max-width:205px;object-fit:contain;-webkit-mask-image:linear-gradient(#000 72%,transparent 98%);mask-image:linear-gradient(#000 72%,transparent 98%);filter:drop-shadow(0 6px 10px rgba(0,0,0,.5))}
    #ind4.v2 .h.home>img{filter:saturate(.8) drop-shadow(0 6px 10px rgba(0,0,0,.5))}
    #ind4.v2 .gems{display:flex;gap:9px;margin-top:-14px;z-index:2}
    #ind4.v2 .gm{width:17px;height:17px;transform:rotate(45deg);border:2px solid #e9c46a;background:rgba(16,8,26,.85);box-shadow:0 2px 4px rgba(0,0,0,.6)}
    #ind4.v2 .gm.on{background:linear-gradient(135deg,#fff 0%,var(--c) 38%,#140a1e 120%);box-shadow:0 0 10px 2px var(--c),0 2px 4px rgba(0,0,0,.6)}
    #ind4.v2 .gm.last{animation:sjgm 1.4s ease-in-out infinite}
    @keyframes sjgm{50%{box-shadow:0 0 18px 6px var(--c)}}
    #ind4.v2 .nm{margin-top:9px;font:800 17px var(--f-title,serif);letter-spacing:.08em;color:#ffe7a1;background:rgba(18,9,26,.86);border:1.5px solid rgba(243,212,138,.6);border-radius:10px;padding:2px 10px 1px}
    #ind4.voyage{padding-bottom:84px}
    #ind4.voyage .tk{position:absolute;left:100px;right:100px;bottom:22px;height:8px;border-radius:5px;background:rgba(16,8,26,.8);border:2px solid rgba(243,212,138,.55)}
    #ind4.voyage .tk i{position:absolute;left:0;top:0;bottom:0;width:22%;border-radius:5px;background:linear-gradient(90deg,#b9822e,#ffe08a);box-shadow:0 0 10px rgba(255,200,110,.8)}
    #ind4.voyage .sh{position:absolute;bottom:6px;left:calc(100px + 22% - 55px);width:110px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.6));animation:sjbob 2.4s ease-in-out infinite}
    @keyframes sjbob{50%{transform:translateY(-3px) rotate(-1deg)}}`;
  const t = setInterval(() => { const ind = document.getElementById('ind4'); if (!ind) return; clearInterval(t);
    const s = document.createElement('style'); s.textContent = css; document.head.append(s);
    ind.className = 'v2 ' + mode;
    ind.innerHTML = H.map(([img, n, c, k], i) => `<div class="h ${i === 3 ? 'home' : ''}" style="--c:${c}"><img src="img/${img}.webp" alt=""><div class="gems">${
      [0, 1, 2, 3, 4].map(j => `<i class="gm ${j < k ? 'on' : ''} ${j === k - 1 ? 'last' : ''}"></i>`).join('')}</div><span class="nm">${n}</span></div>`).join('') +
      (mode === 'voyage' ? '<div class="tk"><i></i></div><img class="sh" src="img/hud_ship.webp" alt="">' : '');
  }, 150);
})();

// Heroes built into the board frame (Victor 2026-12-15: the top row should fit the environment or the board frame). A gold-framed panel
// sits on top of the board, one compartment per hero, the cut-out hero breaks out over the top edge, five crystals show the meter.
// Default now; the older options stay reachable with ?hud=ship|heroes|voyage|fill|cards|track|rings.
(() => {
  const q = location.search.match(/[?&]hud=([a-z]+)/); if (q && q[1] !== 'frame') return;
  const H = [['hud3_cyclops', 'CYCLOPS', '#F08A24', 4, 'amber'], ['hud3_siren', 'SIRENS', '#B06BF0', 2, 'violet'], ['hud3_scylla', 'SCYLLA', '#2FC873', 1, 'emerald'], ['hud3_penelope', 'ITHACA', '#4A90F5', 0, 'sapphire']];
  const css = `#ind4{display:none !important}
    #sjhead{position:absolute;left:0;width:680px;bottom:100%;margin-bottom:10px;height:150px;border-radius:16px 16px 10px 10px;
      background:linear-gradient(180deg,rgba(14,8,34,.55),rgba(16,7,28,.92));box-shadow:0 0 0 2px rgba(242,197,92,.9),0 0 0 5px rgba(59,34,8,.9),0 10px 20px rgba(0,0,0,.5);
      display:grid;grid-template-columns:repeat(4,1fr);pointer-events:none;z-index:6}
    #sjhead .c{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:10px}
    #sjhead .c+.c::before{content:"";position:absolute;left:-1px;top:14px;bottom:14px;width:2px;background:linear-gradient(transparent,rgba(242,197,92,.85),transparent)}
    #sjhead .c>img{position:absolute;bottom:40px;left:50%;transform:translateX(-50%);height:168px;max-width:160px;object-fit:contain;object-position:50% 100%;
      -webkit-mask-image:linear-gradient(#000 80%,transparent 99%);mask-image:linear-gradient(#000 80%,transparent 99%);filter:drop-shadow(0 6px 10px rgba(0,0,0,.55))}
    #sjhead .c::after{content:"";position:absolute;left:12px;right:12px;bottom:6px;height:70px;border-radius:50%;background:radial-gradient(closest-side,var(--c),transparent);opacity:.28}
    #sjhead .gems{position:relative;z-index:2;display:flex;gap:2px;margin-bottom:-2px}
    #sjhead .gm{width:25px;height:25px;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.7))}
    #sjhead .gm.last{animation:sjgm3 1.6s ease-in-out infinite} @keyframes sjgm3{50%{filter:drop-shadow(0 0 7px var(--c)) brightness(1.25)}}
    #sjhead .nm{position:relative;z-index:2;margin-top:2px;width:116px;height:32px;line-height:32px;padding:0;text-align:center;background:url(img/gem2_plate.webp) center/100% 100% no-repeat;
      font:800 12px var(--f-title,serif);letter-spacing:.12em;color:#ffe7a1;text-shadow:0 1px 2px #000}
    #stage:not(.port) #sjhead{height:122px} #stage:not(.port) #sjhead .c>img{height:128px;max-width:150px;bottom:36px}
    #stage.bonus #sjhead{display:none}`;
  const t = setInterval(() => { const F = document.getElementById('frame'); if (!F) return; clearInterval(t);
    const s = document.createElement('style'); s.textContent = css; document.head.append(s);
    const d = document.createElement('div'); d.id = 'sjhead';
    d.innerHTML = H.map(([img, n, c, k, g]) => `<div class="c" style="--c:${c}"><img src="img/${img}.webp" alt=""><div class="gems">${
      [0, 1, 2, 3, 4].map(j => `<img class="gm ${j === k - 1 ? 'last' : ''}" src="img/gem2_${j < k ? g : 'empty'}.webp" alt="">`).join('')}</div><span class="nm">${n}</span></div>`).join('');
    F.appendChild(d); }, 150);
})();


// Animated logo (Victor 2026-12-15: the ship should float on the water, the sail move, ODYSSEY glint). Overlay on #logo, the image is
// untouched: a shine sweep masked by the logo, and a copy of the medallion (sea, ship, sail) under a slow water displacement. ?logo=still
// turns it off. A proper animator version would split the ship and sail into their own layers.
(() => {
  // Victor 2026-12-16: no shine and no water inside the logo (the ship distorted), the logo only floats; ?logo=fx brings the old effect back
  if (!/[?&]logo=fx/.test(location.search)) { const s = document.createElement('style');
    s.textContent = '#stage:not(.bonus) #logo{animation:sjlogofloat 6s ease-in-out infinite} @keyframes sjlogofloat{0%,100%{translate:0 0}50%{translate:0 -7px}}';
    document.head.append(s); return; }
  const POLY = '27.5% 34.2%, 28.2% 29.4%, 29.4% 24.9%, 31.0% 20.6%, 33.0% 16.8%, 35.3% 13.3%, 37.9% 10.5%, 40.7% 8.2%, 43.7% 6.5%, 46.8% 5.5%, 50.0% 5.1%, 53.2% 5.5%, 56.3% 6.5%, 59.3% 8.2%, 62.1% 10.5%, 64.7% 13.3%, 67.0% 16.8%, 69.0% 20.6%, 70.6% 24.9%, 71.8% 29.4%, 72.5% 34.2%, 72.5% 39.6%, 27.5% 39.6%';
  const css = `.sjlogofx{position:absolute;pointer-events:none;z-index:9}
    .sjlogofx .wave{position:absolute;inset:0;background-size:100% 100%;clip-path:polygon(${POLY});filter:url(#sjwave);animation:sjbobl 5.5s ease-in-out infinite}
    @keyframes sjbobl{50%{transform:translateY(-0.6%) rotate(-.25deg)}}
    .sjlogofx .shine{position:absolute;inset:0;-webkit-mask-size:100% 100%;mask-size:100% 100%;mix-blend-mode:screen;
      background:linear-gradient(105deg,transparent 42%,rgba(255,244,205,.0) 44%,rgba(255,244,205,.85) 50%,rgba(255,244,205,0) 56%,transparent 58%);
      background-size:320% 100%;background-repeat:no-repeat;animation:sjshine 4.2s ease-in-out infinite}
    @keyframes sjshine{0%{background-position:120% 0}55%,100%{background-position:-20% 0}}`;
  const svg = `<svg width="0" height="0" style="position:absolute"><filter id="sjwave" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency="0.010 0.045" numOctaves="2" seed="4" result="n">
      <animate attributeName="baseFrequency" dur="7s" values="0.010 0.045;0.013 0.052;0.010 0.045" repeatCount="indefinite"/></feTurbulence>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
  let fx = null;
  const sync = () => {
    const L = document.getElementById('logo'); if (!L || !L.complete) return;
    if (!fx) {
      const s = document.createElement('style'); s.textContent = css; document.head.append(s);
      document.body.insertAdjacentHTML('beforeend', svg);
      fx = document.createElement('div'); fx.className = 'sjlogofx'; fx.innerHTML = '<div class="wave"></div><div class="shine"></div>';
      L.parentElement.insertBefore(fx, L.nextSibling);
    }
    const cs = getComputedStyle(L), src = L.currentSrc || L.src;
    for (const k of ['left', 'top', 'width', 'height', 'transform', 'transformOrigin', 'opacity', 'display']) fx.style[k] = cs[k];
    fx.style.zIndex = (parseInt(cs.zIndex) || 8) + 1;
    fx.firstChild.style.backgroundImage = `url("${src}")`;
    fx.lastChild.style.webkitMaskImage = fx.lastChild.style.maskImage = `url("${src}")`;
  };
  setInterval(sync, 400);
})();


// Clean quiet-sunset background with separate corner decor that moves (Victor 2026-12-15: banners and leaves with micro-animation,
// a different prop instead of the amphora with the scroll): ?bg=c, prop ?decor=amphora (default) | brazier | none.
(() => {
  if (!/[?&]bg=c/.test(location.search)) return;
  const prop = (location.search.match(/[?&]decor=(amphora|brazier|none)/) || [, 'amphora'])[1];
  const css = `#stage.bgC #bgSea{background-image:url(img/bg_alt_c_desktop.webp)!important;background-position:center!important}
    #stage.bgC #bgVid{display:none!important}
    #sjdecor{position:absolute;inset:0;pointer-events:none;overflow:hidden}
    #sjdecor img{position:absolute;filter:drop-shadow(0 8px 12px rgba(0,0,0,.45))}
    #sjdecor .ban{top:-1%;width:5.6%;transform-origin:50% 0;animation:sjban 5.2s ease-in-out infinite}
    #sjdecor .ban.l{left:1.2%} #sjdecor .ban.r{right:1.2%;animation-delay:-2.4s;animation-duration:5.8s}
    @keyframes sjban{0%,100%{transform:rotate(.6deg) skewX(-1.2deg)}50%{transform:rotate(-.7deg) skewX(1.4deg)}}
    #sjdecor .br{top:-2%;width:16%;animation:sjleaf 3.6s ease-in-out infinite}
    #sjdecor .br.l{left:-1%;transform-origin:0 0}
    #sjdecor .brw{position:absolute;top:0;right:0;width:100%;height:100%;transform:scaleX(-1)}
    #sjdecor .brw .br.r{left:-1%;transform-origin:0 0;animation-delay:-1.3s;animation-duration:4.1s}
    @keyframes sjleaf{0%,100%{transform:rotate(0deg)}35%{transform:rotate(1.8deg)}70%{transform:rotate(-1.2deg)}}
    #sjdecor .prop{left:.5%;bottom:-1%;height:31%}
    #sjdecor .prop.fire{animation:sjfire .9s ease-in-out infinite alternate}
    @keyframes sjfire{to{filter:drop-shadow(0 0 22px rgba(255,150,60,.75)) brightness(1.08)}}
    #stage.port #sjdecor .ban, #stage.port #sjdecor .prop{display:none}
    #stage.port #sjdecor .br{width:34%}`;
  const t = setInterval(() => { const st = document.getElementById('stage'), bg = document.getElementById('bgSea'); if (!st || !bg) return; clearInterval(t);
    const s = document.createElement('style'); s.textContent = css; document.head.append(s); st.classList.add('bgC');
    const d = document.createElement('div'); d.id = 'sjdecor';
    d.innerHTML = '<img class="ban l" src="img/decor_banner_l.webp" alt=""><img class="ban r" src="img/decor_banner_r.webp" alt="">' +
      '<img class="br l" src="img/decor_branch_l.webp" alt=""><div class="brw"><img class="br r" src="img/decor_branch_l.webp" alt=""></div>' +
      (prop === 'none' ? '' : `<img class="prop ${prop === 'brazier' ? 'fire' : ''}" src="img/decor_${prop}.webp" alt="">`);
    bg.appendChild(d); }, 150);
})();

// One voyage (Victor 2026-12-17: «чтобы можно было за одну игру пройти все уровни»): the islands come in route order, Cyclops -> Sirens ->
// Scylla -> Ithaca; a bonus goes to the current island, a won fight (boss defeated) moves the route on, after Ithaca (the finale) the
// voyage starts again. ?boss= only picks the island the voyage starts from (previews). Every fight module asks window.sjIsland() when the
// bonus starts. The fight scene per island: location plate, the boss's name in the HP bar.
(() => {
  const I = ['cyclops', 'sirens', 'scylla', 'ithaca']; let i = Math.max(0, I.indexOf((location.search.match(/[?&]boss=(sirens|scylla|ithaca)/) || [, 'cyclops'])[1]));
  window.sjIsland = () => I[i]; window.sjAdvanceIsland = () => { i = (i + 1) % I.length; return I[i]; };
  const NAME = { sirens: 'SIRENS', scylla: 'SCYLLA', ithaca: 'ANTINOUS' };
  const t = setInterval(() => { const st = document.getElementById('stage'), cave = document.getElementById('bgCave'), n = document.querySelector('#hpbar b');
    if (!st || !cave || !n) return; clearInterval(t); const name0 = n.textContent;
    const apply = () => { const k = I[i]; cave.style.setProperty('background', `url(img/bg_sq_${k === 'cyclops' ? 'cave' : k}.webp) center/cover no-repeat`, 'important');
      n.textContent = NAME[k] || name0; document.getElementById('boss').alt = NAME[k] || name0; };
    apply(); new MutationObserver(() => { if (st.classList.contains('bonus')) apply(); }).observe(st, { attributes: true, attributeFilter: ['class'] }); }, 150);
})();


// Desktop background v4 (Victor 2026-12-15): one generated scene (sunset terrace, amphora in place, red banners, olive branches) split
// into layers by the same model: a plate without banners and branches, plus the banners and branches as separate cut-outs that sway.
// Default on desktop; ?bg=a|b|c pick the older candidates. The image is 16:9 like the desktop stage, so % positions map directly.
(() => {
  if (/[?&]bg=(a|b|c)/.test(location.search)) return;
  const css = `#stage:not(.port) #bgSea{background-image:url(img/bg_d_plate.webp)!important;background-position:center!important;background-size:cover!important}
    #stage:not(.port) #bgVid{display:none!important} #stage.port #sjbgd{display:none}
    #sjbgd{position:absolute;inset:0;pointer-events:none} #sjbgd img{position:absolute}
    #sjbgd .ban{transform-origin:50% 0;animation:sjban2 5.4s ease-in-out infinite} #sjbgd .ban.r{animation-delay:-2.2s;animation-duration:6s}
    @keyframes sjban2{0%,100%{transform:skewX(-1.6deg) scaleY(1)}50%{transform:skewX(1.8deg) scaleY(1.01)}}
    #sjbgd .br.l{transform-origin:0 0;animation:sjbr2 3.8s ease-in-out infinite} #sjbgd .br.r{transform-origin:100% 0;animation:sjbr2 4.3s ease-in-out -1.4s infinite}
    @keyframes sjbr2{0%,100%{transform:rotate(0)}35%{transform:rotate(2deg)}70%{transform:rotate(-1.4deg)}}`;
  const t = setInterval(() => { const bg = document.getElementById('bgSea'); if (!bg) return; clearInterval(t);
    const s = document.createElement('style'); s.textContent = css; document.head.append(s);
    const d = document.createElement('div'); d.id = 'sjbgd';
    d.innerHTML = '<img class="ban l" src="img/bg_d_banners_l.webp" style="left:0.0%;top:0.13%;width:5.51%;height:41.53%" alt="">' +
      '<img class="ban r" src="img/bg_d_banners_r.webp" style="left:94.57%;top:0.0%;width:5.43%;height:41.53%" alt="">' +
      '<img class="br l" src="img/bg_d_branches_l.webp" style="left:5.51%;top:0%;width:12.2%;height:21.69%" alt="">' +
      '<img class="br r" src="img/bg_d_branches_r.webp" style="left:87.13%;top:0%;width:7.14%;height:21.43%" alt="">';
    if (!/[?&]bgl=0/.test(location.search)) {  // living background v3 (Victor 2026-12-16): hi-res plate (x2) without the fire, banners and branches,
      // the fire, banners and branches drawn over it as cut-out videos with alpha (one Wan loop, 24 fps); Safari HEVC alpha, others VP9 alpha
      s.textContent += '#stage:not(.port) #bgSea:has(#sjbgd.live){background-image:url(img/bg_d_live.webp)!important}'
        + ' #sjbgd video.bgl{position:absolute;object-fit:fill;pointer-events:none}'
        + ' #sjbgd video.bgl::-webkit-media-controls,#sjbgd video.bgl::-webkit-media-controls-start-playback-button{display:none!important;-webkit-appearance:none}';
      const apple = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg|Android/.test(navigator.userAgent);
      d.insertAdjacentHTML('beforeend', '<video class="bgl" data-k="tl" muted loop playsinline preload="auto" style="left:0.0%;top:0.0%;width:20.2009%;height:47.619%"></video><video class="bgl" data-k="tr" muted loop playsinline preload="auto" style="left:79.7991%;top:0.0%;width:20.2009%;height:47.619%"></video><video class="bgl" data-k="fire" muted loop playsinline preload="auto" style="left:0.0%;top:37.037%;width:41.0714%;height:55.0265%"></video>');
      d.querySelectorAll('video.bgl').forEach(v => { v.muted = true; v.src = `img/bgl3_${v.dataset.k}.${apple ? 'mov' : 'webm'}`;
        const go = () => v.play().catch(() => {}); go(); addEventListener('pointerdown', go, { once: true }); });
      // until the videos run the static banners and branches stay; they go when the first frame of every clip is on screen
      let ready = 0; d.querySelectorAll('video.bgl').forEach(v => v.addEventListener('playing', () => { if (++ready === 3) d.classList.add('live'); }, { once: true }));
      s.textContent += ' #sjbgd.live .ban,#sjbgd.live .br{display:none} #sjbgd video.bgl{opacity:0} #sjbgd.live video.bgl{opacity:1}';
    }
    bg.appendChild(d); }, 150);
})();

// Simplified Cyclops cave (Victor 2026-12-15, candidates): ?cave=a|b swaps the fight location plate for an edit of the game's cave with the
// clutter removed and the same light (warm fire left, cool moon right), so the heroes on their anchors stay lit the same way.
(() => {
  // Victor 2026-12-15 late: variant A is the default; ?cave=b shows B, ?cave=old the game's original cave
  const m = location.search.match(/[?&]cave=(a|b)/), k = m && m[1]; if (!k || /[?&]boss=/.test(location.search)) return;
  const s = document.createElement('style'); s.textContent = `#bgCave{background-image:url(img/fight_cave_${k}.webp)!important}`; document.head.append(s);
})();

// Mobile background from the same scene as desktop (Victor 2026-12-15 late): portrait recomposition of the desktop scene, split into a plate
// plus banners and olive branches that sway like on desktop. The box keeps the image aspect (the portrait stage only gets taller), so the
// layer % positions stay locked to the plate. ?bg=a|b|c keep the older candidates.
(() => {
  if (/[?&]bg=(a|b|c)/.test(location.search)) return;
  const sq = !/[?&]bg=old/.test(location.search);  // square master (PSD) by default
  const css = `#stage.port #bgSea{background-image:url(img/${sq ? 'bg_sq_base' : 'bg_m_plate'}.webp)!important;background-position:${sq ? 'center' : 'center bottom'}!important;background-size:cover!important}
    #stage.port #bgVid{display:none!important} #stage:not(.port) #sjbgm{display:none} ${sq ? '#sjbgm{display:none!important}' : ''}
    #sjbgm{position:absolute;left:50%;bottom:0;height:100%;aspect-ratio:756/1344;transform:translateX(-50%);pointer-events:none} #sjbgm img{position:absolute}
    #sjbgm .ban{transform-origin:50% 0;animation:sjban2 5.4s ease-in-out infinite} #sjbgm .ban.r{animation-delay:-2.2s;animation-duration:6s}
    #sjbgm .br.l{transform-origin:0 0;animation:sjbr2 3.8s ease-in-out infinite} #sjbgm .br.r{transform-origin:100% 0;animation:sjbr2 4.3s ease-in-out -1.4s infinite}`;
  const t = setInterval(() => { const bg = document.getElementById('bgSea'); if (!bg) return; clearInterval(t);
    const s = document.createElement('style'); s.textContent = css; document.head.append(s);
    const d = document.createElement('div'); d.id = 'sjbgm';
    d.innerHTML = '<img class="ban l" src="img/bg_m_banners_l.webp" style="left:0.0%;top:0.0%;width:11.11%;height:34.45%" alt="">' +
      '<img class="ban r" src="img/bg_m_banners_r.webp" style="left:88.49%;top:0.0%;width:11.51%;height:34.52%" alt="">' +
      '<img class="br l" src="img/bg_m_branches_l.webp" style="left:9.92%;top:0.0%;width:26.19%;height:15.92%" alt="">' +
      '<img class="br r" src="img/bg_m_branches_r.webp" style="left:74.21%;top:0.0%;width:15.87%;height:16.67%" alt="">';
    bg.appendChild(d); }, 150);
})();

// One Odysseus everywhere (Victor 2026-12-15: "главный экран — это наша эталонная стилистика"). The fight used another render
// (c_odysseus_r and the clips made from it: darker, cooler). Graded copies through one LUT measured from that render to the main-screen
// master (concept/hero_grade/hero_grade.cube): same colours, no new generation. ?grade=off shows the old files.
(() => {
  if (/[?&]grade=off/.test(location.search)) return;
  try {
    if (typeof CLIPS !== 'undefined') {
      if (CLIPS.heroShoot) CLIPS.heroShoot.url = 'img/v_hero_shoot_g.mp4';
      const I = CLIPS.heroIdle;
      // Victor 2026-12-16: idle from the hi-res master (straight bowstring, clean key, more room, uniform 30 fps); ?idle=old for the previous clip
      if (I && !/[?&]idle=old/.test(location.search)) {
        I.url = 'img/v_hero_idle2.mp4';
        fetch('img/v_hero_idle2.json').then(r => r.json()).then(m => { I.size = m.size; I.anchor = m.anchor_ground_px; I.msf = m.master_scale_in_frame; I.metaOk = true;
          if (I.v && I.v.getAttribute('src')) { I.v.src = clipUrl(I); I.v.load(); } }).catch(() => {});
      } else if (I) { I.url = 'img/v_hero_idle_g.mp4'; if (I.v && I.v.getAttribute('src')) { I.v.src = clipUrl(I); I.v.load(); } }
    }
  } catch (e) { console.warn('hero grade', e); }
  const swap = el => { if (el && /c_odysseus_r\.webp$/.test(el.getAttribute('src') || '')) el.src = 'img/c_odysseus_rg.webp'; };
  const hero = document.getElementById('hero');
  if (hero) { swap(hero); new MutationObserver(() => swap(hero)).observe(hero, { attributes: true, attributeFilter: ['src'] }); }
})();

// Square masters as in Anton's PSD (Victor 2026-12-15: one background for desktop and mobile). Every scene is one square picture, the
// screen shows its centre with background-size cover. Desktop main screen: the square's centre band IS the approved desktop scene, so it
// keeps the flag and branch layers on their plate. Default now; ?bg=old shows the previous files. Fight location: ?loc=cave|sirens|scylla|ithaca
(() => {
  const q = location.search; if (/[?&]bg=old/.test(q)) return;
  const loc = (q.match(/[?&]loc=(cave|sirens|scylla|ithaca)/) || [, 'cave'])[1];
  const s = document.createElement('style');
  s.textContent = `#stage.port #bgSea{background:url(img/bg_sq_base.webp) center/cover no-repeat!important}
    #stage.port #sjbgm{display:none!important}
    #bgCave{background:url(img/bg_sq_${loc}.webp) center/cover no-repeat!important}`;
  document.head.append(s);
})();

// Bonus UI state (proposal, Victor 2026-12-15): in free spins the player cannot spin, so the spin button becomes a counter medallion
// (FREE SPINS + number, taken from the game's own #fsBadge), autoplay and turbo step aside.
(() => {
  const t = setInterval(() => {
    const spin = document.getElementById('spin'), badge = document.getElementById('fsBadge'); if (!spin || !badge) return; clearInterval(t);
    const c = document.createElement('span'); c.id = 'sjfs'; c.innerHTML = '<b></b><i>FREE SPINS</i>'; spin.append(c);  // number in the centre, label under it (Victor 2026-12-15)
    const upd = () => { const m = (badge.textContent || '').match(/(\d+)/); c.querySelector('b').textContent = m ? m[1] : ''; };
    upd(); new MutationObserver(upd).observe(badge, { childList: true, characterData: true, subtree: true });
  }, 200);
})();

// Proposals (Victor 2026-12-15): ?spin=a|b customised spin button (compass inside), ?frame=a|b thin customised board frame.
(() => {
  // Victor 2026-12-15: B approved for both (default now); ?spin=a|off, ?frame=a|off for comparison
  const q = location.search; let sp = (q.match(/[?&]spin=(a|b|off)/) || [, 'b'])[1], fr = (q.match(/[?&]frame=(a|b|off)/) || [, 'a'])[1]; let css = '';
  if (sp === 'off') sp = null; if (fr === 'off') fr = null;
  if (sp) css += `#stage#stage:not(.bonus) #spin{background-image:url(img/sj_spin_${sp}.png)!important}`;
  if (fr) {  // a layer on the stage that follows the board's on-screen box (the board's own children would cover a pseudo-element)
    css += `#sjframe{position:absolute;pointer-events:none;z-index:7;background:url(img/sj_frame_${fr}.png) center/100% 100% no-repeat}`;
    const t = setInterval(() => { const st = document.getElementById('stage'), f = document.getElementById('frame'); if (!st || !f) return;
      let o = document.getElementById('sjframe'); if (!o) { o = document.createElement('div'); o.id = 'sjframe'; st.append(o); }
      const sr = st.getBoundingClientRect(), k = sr.width / st.offsetWidth, r = f.getBoundingClientRect(), p = r.width / k * .02178;   // the frame image's inner edge lands exactly on the reels' edge at any board size (Victor 2026-12-16: equal gaps left and right)
      Object.assign(o.style, { left: ((r.left - sr.left) / k - p) + 'px', top: ((r.top - sr.top) / k - p) + 'px', width: (r.width / k + 2 * p) + 'px', height: (r.height / k + 2 * p) + 'px' });
    }, 500);
  }
  if (css) { const s = document.createElement('style'); s.textContent = css; document.body.append(s); }
})();

// Boss preview in its own location (Victor 2026-12-15: "органично вписалось в локации"): ?loc=sirens|scylla|ithaca puts that boss
// candidate in place of the Cyclops (still image, the Cyclops clips are hidden) and names him on the health bar.
(() => {
  const loc = (location.search.match(/[?&]loc=(sirens|scylla|ithaca)/) || [])[1]; if (!loc) return;
  const name = { sirens: 'SIREN', scylla: 'SCYLLA', ithaca: 'ANTINOUS' }[loc];
  const s = document.createElement('style'); s.textContent = '#bossClip{display:none!important}'; document.head.append(s);
  const t = setInterval(() => { const bo = document.getElementById('boss'), nm = document.querySelector('#hpbar b'); if (!bo || !nm) return;
    if (!/boss_/.test(bo.getAttribute('src') || '')) bo.src = `img/boss_${loc}.webp`; nm.textContent = name;
    document.getElementById('stage').classList.add('sjhuman'); }, 300);  // human-size boss: same height as Odysseus
})();

// Contact shadows (Victor 2026-12-15): a soft dark patch right under the feet of Odysseus and the boss, as its own layer (in the Spine
// build: a separate slot under the character, anchored at the feet point), not a filter on the figure. Plus the location class for tints.
(() => {
  const loc = (location.search.match(/[?&](?:loc|boss)=(cave|sirens|scylla|ithaca)/) || [, 'cave'])[1];
  const t = setInterval(() => {
    const st = document.getElementById('stage'), he = document.getElementById('hero'), bo = document.getElementById('boss'); if (!st || !he || !bo) return;
    st.classList.add('sjloc-' + loc);
    const sr = st.getBoundingClientRect(), k = sr.width / st.offsetWidth;
    for (const [id, el, fx] of [['sjshH', he, .5], ['sjshB', bo, .5]]) {
      let s = document.getElementById(id); if (!s) { s = document.createElement('div'); s.id = id; s.className = 'sjsh'; st.append(s); }
      const r = el.getBoundingClientRect(), w = r.width / k * .78, x = (r.left - sr.left) / k + r.width / k * fx - w / 2, y = (r.bottom - sr.top) / k - r.height / k * .035;
      Object.assign(s.style, { left: x + 'px', top: (y - w * .07) + 'px', width: w + 'px', height: (w * .14) + 'px' });
    }
  }, 400);
})();

// Hero header proposals (Victor 2026-12-15 night): new characters, less weight on the top row (focus stays on the board), smaller crystals,
// labels lifted. ?hdr=a (quiet: no panel) | b (medallions) | c (arches) | d (current layout, muted; default).
(() => {
  const v = (location.search.match(/[?&]hdr=(p1b|p1c|p1d|p3c|[abcdefg]|p[123])/) || [, 'p3c'])[1]   // Victor 2026-12-15: header 1 (p3c) is the default, icon = { e: 'arch', f: 'medal', g: 'gem' }[v];
  const t = setInterval(() => { const h = document.getElementById('sjhead'); if (!h) return; clearInterval(t);
    h.classList.add('hdr-' + v);
    h.querySelectorAll('.c>img').forEach(im => { const s = im.getAttribute('src') || '';
      for (const k of ['cyclops', 'siren', 'scylla', 'penelope']) if (s.includes('hud3_' + k)) im.src = icon ? `img/hdr_${icon}_${k}.webp` : (k === 'penelope' ? s : `img/hud4_${k}.webp`); });
  }, 200);
})();

// High symbol sets v22 preview inside the board (Victor 2026-12-15): ?hi=1 square, 2 octagon gem, 3 medallion, 4 arch.
(() => {
  const n = (location.search.match(/[?&]hi=([1-9A-HIJKLMNOPQR-WXYZ])/) || [])[1]; if (!n) return;
  const map = { s_eye: 'cyclops', s_siren: 'siren', s_horse: 'scylla', s_odysseus: 'penelope', x_mult: 'compass_a' };
  const fix = img => { const s = img.getAttribute('src') || ''; const m = s.match(/img\/(s_eye|s_siren|s_horse|s_odysseus|x_mult)\.webp/); if (m && 'RT'.includes(n) && !['s_eye', 's_siren'].includes(m[1])) return; if (m && (m[1] !== 'x_mult' || '56789EFIJKLMNOPQSUVWXYZ'.includes(n))) img.src = `img/hi${n}_${m[1] === 'x_mult' && '56789EFIKLMNOPQSUVWXYZ'.includes(n) ? 'compass' : map[m[1]]}.webp`; };
  const scan = () => document.querySelectorAll('.cell img').forEach(fix);
  const t = setInterval(() => { const r = document.getElementById('reels'); if (!r) return; clearInterval(t); scan();
    new MutationObserver(scan).observe(r, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] }); }, 200);
})();

// Header names ON the board frame (Victor 2026-12-15: "поверх рамки… частью становилась этой рамки"). The board frame is a stage layer
// (#sjframe, z 7) above the board and its header, so the name plates are drawn on their own stage layer above it, centred on the frame's
// top line under their hero column. Only for the header variants that dock onto the board (p3c, p1d).
(() => {
  if (/[?&]hdr=/.test(location.search) && !/[?&]hdr=(p3c|p1d)/.test(location.search)) return;   // p3c is the default
  const t = setInterval(() => { const st = document.getElementById('stage'), f = document.getElementById('frame'), h = document.getElementById('sjhead');
    if (!st || !f || !h || !h.querySelector('.nm')) return;
    let L = document.getElementById('sjnames');
    if (!L) { L = document.createElement('div'); L.id = 'sjnames'; st.append(L);
      h.querySelectorAll('.nm').forEach(n => { const c = document.createElement('span'); c.className = 'nm2'; c.textContent = n.textContent; L.append(c); }); }
    L.style.display = st.classList.contains('bonus') ? 'none' : '';
    const sr = st.getBoundingClientRect(), k = sr.width / st.offsetWidth, fr = f.getBoundingClientRect();
    h.querySelectorAll('.c').forEach((c, i) => { const r = c.getBoundingClientRect(), p = L.children[i]; if (!p) return;
      p.style.left = ((r.left + r.width / 2 - sr.left) / k) + 'px'; p.style.top = ((fr.top - sr.top) / k - 3.5 * fr.width / k / 653) + 'px'; });   // plate bottom = middle of the frame's top band
  }, 300);
})();

// Low symbol alternatives v46 (Victor 2026-12-16: "предложи какие-то варианты для low… может быть в камнях"): ?lo=G gems, ?lo=M marble.
(() => {
  const n = (location.search.match(/[?&]lo=([ABCDGHJKMPQRSTUVWX])/) || [])[1]; if (!n) return;
  const fix = img => { const s = img.getAttribute('src') || ''; const m = s.match(/img\/(l_trident|l_coin|l_wreath|l_winds|l_ring|l_goblet)\.webp/); if (m) img.src = `img/l_${n}_${m[1]}.webp`; };
  const scan = () => document.querySelectorAll('.cell img').forEach(fix);
  const t = setInterval(() => { const r = document.getElementById('reels'); if (!r) return; clearInterval(t); scan();
    new MutationObserver(scan).observe(r, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] }); }, 200);
})();

// FX v2 (Victor 2026-12-16): effects are OUR OWN frame-by-frame sprites ("спрайты анимации… покадрово… не надо программно анимировать"):
// img/fx/seq_<win|twinkle|poof|halo|shine>.webp, 16 frames in a row, generated as 4x4 sheets (concept/gen_fxseq_v58.py), the game only
// steps through the frames (CSS steps(16)) at a point, tinted to the hero colour by a hue shift. ?fx=1. The high symbols use their three
// pipeline layers (hl<set>_<slot>_*): idle light and breathing, on a win the hero steps forward over the frame.
(() => {
  if (!/[?&]fx=1/.test(location.search)) return;
  const SET = (location.search.match(/[?&]hi=([A-Z0-9])/) || [, 'F'])[1];
  const ORDER = ['cyclops', 'siren', 'scylla', 'penelope'];
  const HUE = { cyclops: 0, siren: 245, scylla: 100, penelope: 185, compass: -35 };   // from the gold of the sprites
  const COL = { cyclops: '#ffbe45', siren: '#c98bff', scylla: '#55e695', penelope: '#7fb0ff', compass: '#ff6a55' };
  const css = `
    .cell .sjl{position:absolute;pointer-events:none;overflow:hidden;transform-origin:50% 50%}
    .cell .sjl img{position:absolute;inset:0;width:100%!important;height:100%!important;filter:none!important;transform:none!important;object-fit:fill}
    .cell .sjl .p{animation:sjglow 4.8s ease-in-out infinite;transform-origin:50% 45%}
    .cell .sjl .h{animation:sjbreath 3.6s ease-in-out infinite;transform-origin:50% 100%}
    @keyframes sjglow{0%,100%{filter:brightness(1) saturate(1);transform:scale(1)}50%{filter:brightness(1.14) saturate(1.08);transform:scale(1.03)}}
    @keyframes sjbreath{0%,100%{transform:scale(1) translateY(0)}50%{transform:scale(1.016) translateY(-.5%)}}
    .cell.sjhas .spr{display:none!important}
    .sjfx{position:absolute;pointer-events:none;z-index:45;transform:translate(-50%,-50%);background-repeat:no-repeat;mix-blend-mode:screen;
      background-size:calc(var(--w) * 16) var(--w);width:var(--w);height:var(--w);animation:sjfxp var(--d) steps(16) forwards;
      -webkit-mask:radial-gradient(closest-side,#000 72%,transparent);mask:radial-gradient(closest-side,#000 72%,transparent)}
    .sjfx.full{-webkit-mask:none;mask:none}
    .sjfx.hole{-webkit-mask:radial-gradient(closest-side,transparent 20%,#000 36%);mask:radial-gradient(closest-side,transparent 20%,#000 36%)}
    @keyframes sjfxp{from{background-position:0 0}to{background-position:calc(var(--w) * -16) 0}}
    .sjfx.r2{background-size:calc(var(--w) * 8) calc(var(--w) * 2);animation:sjfxr2 var(--d) steps(1,end) forwards}
    @keyframes sjfxr2{${Array.from({ length: 17 }, (_, i) => `${(i * 100 / 16).toFixed(3)}%{background-position:calc(var(--w) * -${i % 8}) calc(var(--w) * -${Math.floor(Math.min(i, 15) / 8)})}`).join('')}}
    #stage:not(.bonus) #buy::after,#stage:not(.bonus) #boost::after{display:block!important;content:"";position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;border-radius:inherit;
      background:linear-gradient(110deg,transparent 38%,rgba(255,245,215,.0) 43%,rgba(255,245,215,.65) 50%,rgba(255,245,215,0) 57%,transparent 62%);
      background-size:320% 100%;background-repeat:no-repeat;animation:sjsweep 4.2s ease-in-out infinite}
    #stage:not(.bonus) #boost::after{animation-delay:1.4s}
    #stage:not(.bonus) #spin::after{display:block!important;content:"";position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen;
      -webkit-mask:url(img/sj_spin.png) center/contain no-repeat;mask:url(img/sj_spin.png) center/contain no-repeat;
      background:linear-gradient(120deg,transparent 38%,rgba(255,240,200,.0) 43%,rgba(255,240,200,.7) 50%,rgba(255,240,200,0) 57%,transparent 62%);
      background-size:320% 100%;background-repeat:no-repeat;animation:sjsweep 3.6s ease-in-out infinite;animation-delay:.7s}
    @keyframes sjsweep{0%,62%{background-position:130% 0}100%{background-position:-30% 0}}
    #reels.sjblur{filter:url(#sjvblur)}
    .sjgem{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;z-index:60;pointer-events:none;filter:drop-shadow(0 0 10px var(--c)) drop-shadow(0 0 3px #fff)}
    #sjhead .c>img{transition:filter .5s}`;
  const svg = '<svg width="0" height="0" style="position:absolute"><filter id="sjvblur"><feGaussianBlur stdDeviation="0 5"/></filter></svg>';
  const stage = () => document.getElementById('stage');
  const k = () => stage().getBoundingClientRect().width / SW();
  // play one frame sprite: name, stage x/y (centre), size in stage px, duration s, hue shift, parent and z
  const fx = (name, x, y, size, dur = .7, hue = 0, parent = stage(), z) => {
    const d = document.createElement('div'); d.className = 'sjfx';
    d.style.cssText = `left:${x}px;top:${y}px;--w:${Math.round(size)}px;--d:${dur}s;background-image:url(img/fx/seq_${name}.webp);` +
      (hue ? `filter:hue-rotate(${hue}deg) saturate(1.5);` : '') + (z !== undefined ? `z-index:${z};` : '');
    parent.append(d); setTimeout(() => d.remove(), dur * 1000 + 60); return d;
  };
  const cellSize = el => el.getBoundingClientRect().width / k();

  const layer = (cell) => {
    const img = cell.querySelector(':scope>img'); if (!img) return;
    const m = (img.getAttribute('src') || '').match(new RegExp(`img/hi${SET}_(\\w+)\\.webp`));
    let L = cell.querySelector('.sjl');
    if (!m) { if (L) { L.remove(); img.style.opacity = ''; cell.classList.remove('sjhas'); } return; }
    if (L && L.dataset.s === m[1]) return; if (L) L.remove();
    L = document.createElement('div'); L.className = 'sjl'; L.dataset.s = m[1];
    L.innerHTML = ['plate', 'hero', 'ft'].map((n, i) => `<img class="${'phf'[i]}" src="img/hl${SET}_${m[1]}_${n}.webp" alt="">`).join('');
    L.style.left = img.offsetLeft + 'px'; L.style.top = img.offsetTop + 'px'; L.style.width = img.offsetWidth + 'px'; L.style.height = img.offsetHeight + 'px';
    L.style.transform = getComputedStyle(img).transform; L.querySelector('.p').style.animationDelay = L.querySelector('.h').style.animationDelay = `-${(Math.random() * 4).toFixed(2)}s`;
    cell.append(L); img.style.opacity = '0'; cell.classList.add('sjhas');
  };

  const queue = [];
  const flyGem = (fromEl, hero) => {
    const head = document.getElementById('sjhead'); if (!head) return;
    const col = head.querySelectorAll('.c')[ORDER.indexOf(hero)]; if (!col) return;
    const gems = [...col.querySelectorAll('.gm')]; const full = gems.find(g => !/gem2_empty/.test(g.getAttribute('src')));
    const tgt = gems.find(g => /gem2_empty/.test(g.getAttribute('src'))) || gems[gems.length - 1];
    const gsrc = full ? full.getAttribute('src') : tgt.getAttribute('src');
    const a = stageXY(fromEl), b = stageXY(tgt);
    const g = document.createElement('img'); g.className = 'sjgem'; g.src = gsrc; g.style.setProperty('--c', COL[hero]);
    g.style.left = a.x + 'px'; g.style.top = a.y + 'px'; stage().append(g);
    fx('twinkle', a.x, a.y, 150, .5, HUE[hero]);
    gsap.timeline({ onComplete: () => g.remove() })
      .fromTo(g, { scale: .3, opacity: 0 }, { scale: 1.4, opacity: 1, duration: .2, ease: 'back.out(3)' })
      .to(g, { left: b.x, duration: .65, ease: 'power1.inOut' }, '>')
      .to(g, { keyframes: [{ top: Math.min(a.y, b.y) - 130, duration: .28, ease: 'power2.out' }, { top: b.y, duration: .37, ease: 'power2.in' }] }, '<')
      .to(g, { scale: .75, duration: .65 }, '<')
      .add(() => {
        tgt.src = gsrc; tgt.classList.add('last');
        fx('twinkle', b.x, b.y, 170, .6, HUE[hero]);
        const hi = col.querySelector(':scope>img');
        fx('halo', col.offsetWidth / 2, col.offsetHeight - 40 - hi.offsetHeight * .45, hi.offsetHeight * 1.25, 1.1, HUE[hero], col, 0);
        hi.style.position = 'absolute'; hi.style.zIndex = 1;
        hi.style.filter = `drop-shadow(0 0 12px ${COL[hero]}) brightness(1.22)`; setTimeout(() => { hi.style.filter = ''; }, 900);
        if (gems.every(x => !/gem2_empty/.test(x.getAttribute('src')))) {
          setTimeout(() => { const sr = stage().getBoundingClientRect(), r = hi.getBoundingClientRect(), kk = sr.width / SW();   // the full-meter burst flew to the corner when the rect was empty
            if (r.width > 4) fx('win', (r.left + r.width / 2 - sr.left) / kk, (r.top + r.height / 2 - sr.top) / kk, 420, 1, HUE[hero]); flash(.2, .5);
            setTimeout(() => gems.forEach(x => { x.src = x.getAttribute('src').replace(/gem2_\w+\.webp/, 'gem2_empty.webp'); x.classList.remove('last'); }), 800); }, 300);
        }
      });
  };

  const t = setInterval(() => {
    if (typeof window.playSprite !== 'function' || !document.getElementById('reels')) return; clearInterval(t);
    const s = document.createElement('style'); s.textContent = css; document.head.append(s); document.body.insertAdjacentHTML('beforeend', svg);
    const reels = document.getElementById('reels');
    const scan = () => reels.querySelectorAll('.cell').forEach(layer);
    new MutationObserver(scan).observe(reels, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] }); scan();

    const origPlay = window.playSprite;
    window.playSprite = (el, ...rest) => {
      const L = el.querySelector('.sjl'); if (!L) return origPlay(el, ...rest);
      const hero = L.dataset.s, p = stageXY(el), cs = cellSize(el);
      if (hero !== 'compass' && !queue.some(q => q.hero === hero)) queue.push({ el, hero });
      fx('win', p.x, p.y, cs * 2.6, .9, HUE[hero]);
      L.style.overflow = 'visible';
      return new Promise(res => gsap.timeline({ onComplete: () => { L.style.overflow = ''; res(); } })
        .to(L.querySelector('.p'), { filter: 'brightness(1.6) saturate(1.2)', duration: .15 }, 0)
        .fromTo(L.querySelector('.h'), { scale: 1, y: 0 }, { scale: 1.15, y: '-6%', duration: .3, ease: 'back.out(2.2)' }, 0)
        .to(L, { scale: 1.07, duration: .3, ease: 'back.out(2)' }, 0)
        .to([L, L.querySelector('.h')], { scale: 1, y: 0, duration: .25, ease: 'power2.inOut' }, .7)
        .set([L.querySelector('.p'), L.querySelector('.h')], { clearProps: 'filter,transform' }, .95));
    };
    const origSparks = window.sparks;   // the per-cell burst on removal becomes our dust sprite
    window.sparks = (x, y, n = 24, color) => {
      if (n <= 8 && !color) { const c = reels.querySelector('.cell'); const d = fx('poof', x, y, (c ? cellSize(c) : 112) * 1.35, .7); d.style.opacity = .85; return; }
      return origSparks(x, y, n, color);
    };
    const origShip = window.placeShip;
    window.placeShip = (...a) => { const r = origShip(...a); queue.splice(0).forEach((q, i) => setTimeout(() => flyGem(q.el, q.hero), i * 180)); return r; };
    const origDrop = window.dropIn;
    window.dropIn = (...a) => { reels.classList.add('sjblur'); setTimeout(() => reels.classList.remove('sjblur'), 260); return origDrop(...a); };

    // idle glints: a star twinkles on a random high tile corner, and now and then on a button
    setInterval(() => { if (document.hidden || stage().classList.contains('bonus')) return;
      const cells = [...reels.querySelectorAll('.cell.sjhas')]; if (!cells.length) return;
      const c = cells[Math.floor(Math.random() * cells.length)], p = stageXY(c), cs = cellSize(c), q = .36 * cs;
      fx('twinkle', p.x + (Math.random() < .5 ? -q : q), p.y + (Math.random() < .5 ? -q : q), cs * .9, .8); }, 950);
    setInterval(() => { if (document.hidden || stage().classList.contains('bonus')) return;
      const btn = document.getElementById(['buy', 'boost', 'spin'][Math.floor(Math.random() * 3)]); if (!btn || !btn.offsetWidth) return;
      const p = stageXY(btn), w = btn.getBoundingClientRect().width / k(), h = btn.getBoundingClientRect().height / k();
      fx('twinkle', p.x + (Math.random() - .5) * w * .8, p.y - h * .32, Math.min(w, h) * .9, .8); }, 2600);
  }, 150);
})();

// Super Win scene (Victor 2026-12-16: "композиции сгенерить… через Nano… декомпозицию… по отдельности проанимировать… Win, Super Win").
// One generated composition (concept/gen_superwin_v59.py) split by Nano Banana 3 into rays, emblem, title, coins (split_superwin_v59.py),
// layers in img/sw/; frame sprites from img/fx (win burst, coins burst, twinkle, shine). Replaces the big win overlay with ?fx=1.
(() => {
  if (!/[?&]fx=1/.test(location.search)) return;
  const css = `#sjsw{position:absolute;inset:0;z-index:80;pointer-events:none;display:none}
    #sjsw .dim{position:absolute;inset:0;background:radial-gradient(circle at 50% 46%,rgba(60,30,6,.6),rgba(0,0,0,.88))}
    #sjsw .box{position:absolute;left:50%;top:46%}
    #sjsw .box>img,#sjsw .box>.sh{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:100%!important;max-width:none!important;margin:0!important;transform-origin:50% 50%!important}
    #sjsw .rays{animation:sjswrot 16s linear infinite;mix-blend-mode:screen}
    #sjswv{position:absolute;z-index:81;pointer-events:none;transform-origin:50% 50%;object-fit:contain;mix-blend-mode:screen;
      -webkit-mask:radial-gradient(closest-side,#000 var(--m0,64%),rgba(0,0,0,.5) calc((var(--m0,64%) + 100%) / 2),transparent 100%);mask:radial-gradient(closest-side,#000 var(--m0,64%),rgba(0,0,0,.5) calc((var(--m0,64%) + 100%) / 2),transparent 100%)}
    #sjswb{position:absolute;z-index:81;pointer-events:none;background:#000;-webkit-mask:var(--bk) center/100% 100% no-repeat;mask:var(--bk) center/100% 100% no-repeat}
    #sjswn{z-index:84!important}
    #sjsw.fin .rays,#sjsw.fin .coins{display:none} 
    #sjsw .coins{mix-blend-mode:screen;animation:sjswfloat 3s ease-in-out infinite}
    @keyframes sjswrot{to{rotate:360deg}} @keyframes sjswfloat{50%{translate:0 -1.5%}}
    #sjsw .sh{-webkit-mask:url(img/sw/title.webp) 0 0/100% 100% no-repeat;mask:url(img/sw/title.webp) 0 0/100% 100% no-repeat;mix-blend-mode:screen;
      background:url(img/fx/seq_shine.webp) 0 0/calc(var(--w) * 16) var(--w) no-repeat;opacity:0}
    #sjsw .sh.go{opacity:1;animation:sjfxp .7s steps(16) forwards}
    #sjsw .num,#sjswn{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;font-family:Cinzel,serif;font-weight:900;letter-spacing:.02em;
      background:linear-gradient(#fff6d0,#ffd36a 45%,#c77d1c 70%,#ffe39a);-webkit-background-clip:text;background-clip:text;color:transparent;
      filter:drop-shadow(0 3px 0 #5a1a08) drop-shadow(0 0 14px rgba(255,190,80,.7))}`;
  const stage = () => document.getElementById('stage');
  const LITE = /[?&]lite=1/.test(location.search) || (!/[?&]lite=0/.test(location.search) && (matchMedia('(pointer:coarse)').matches || /iPhone|iPad|Android/.test(navigator.userAgent)));
  if (LITE) { const st = document.createElement('style'); st.textContent = '#stage.sjswon #sjsw .rays,#stage.sjswon #sjsw .coins{mix-blend-mode:normal;animation:none}' +
    '#stage.sjswon #sjswn{filter:drop-shadow(0 3px 0 #5a1a08)}#stage.sjswon .sjcg,#stage.sjswon .sjbeam,#stage.sjswon .sjnum{animation-play-state:paused!important;visibility:hidden}'; document.head.append(st); }
  const fx = (name, x, y, size, dur = .7, parent = stage(), z = 81) => {
    const d = document.createElement('div'); d.className = 'sjfx';
    d.style.cssText = `left:${x}px;top:${y}px;--w:${Math.round(size)}px;--d:${dur}s;background-image:url(img/fx/seq_${name}.webp);z-index:${z}`;
    parent.append(d); setTimeout(() => d.remove(), dur * 1000 + 60); return d;
  };
  let root;
  const build = () => {
    const s = document.createElement('style'); s.textContent = css; document.head.append(s);
    root = document.createElement('div'); root.id = 'sjsw';
    root.innerHTML = '<div class="dim"></div><div class="box"><img class="rays" src="img/sw/rays.webp"><img class="coins" src="img/sw/coins.webp">' +
      '<img class="emblem" src="img/sw/emblem.webp"><video class="emv" muted playsinline loop preload="auto" src="img/fin/finale.mp4"></video><img class="title" src="img/sw/title.webp"><div class="sh"></div></div><div class="num">0.00</div>';
    stage().append(root);
  };
  window.sjSuperWin = (total, dir = 'sw') => new Promise(res => {
    if (!root) build();
    // the same scene grammar for the finale (dir 'fin': Odysseus and Penelope, HOME AT LAST); rays and coins are shared
    // finale (Victor 2026-12-17, variant 2): a living scene, Wan clip of the chosen picture (the veil flows, light pours from the door),
    // shown with screen blend so its black falls away; the clip carries the lettering, so no separate title or shine
    // Victor 2026-12-17: Super Win in the finale's glossy semi-3D style ("Супервин… второй вариант"); both scenes are living Wan clips.
    // The clip sits straight on the stage with screen blend (its black disappears over the game; inside #sjsw it showed as a square)
    const CLIP = { sw: 'img/sw/superwin.mp4', fin: 'img/fin/finale.mp4' }[dir], fin = !!CLIP, em = root.querySelector('img.emblem, img.em0'), ti = root.querySelector('.title'), shd = root.querySelector('.sh');
    let vd = document.getElementById('sjswv'); if (!vd) { vd = root.querySelector('.emv'); vd.id = 'sjswv'; stage().append(vd); }
    if (fin && !vd.src.endsWith(CLIP)) vd.src = CLIP;
    root.classList.toggle('fin', fin); em.className = fin ? 'em0' : 'emblem'; vd.className = fin ? 'emv emblem' : 'emv';
    em.style.display = fin ? 'none' : ''; vd.style.display = fin ? '' : 'none'; ti.style.visibility = shd.style.visibility = fin ? 'hidden' : '';
    if (fin) { try { vd.currentTime = 0; vd.play().catch(() => {}); } catch (e) {} } else { try { vd.pause(); } catch (e) {} }
    if (!fin) { em.src = `img/${dir}/emblem.webp`; ti.src = `img/${dir}/title.webp`; shd.style.webkitMaskImage = shd.style.maskImage = `url(img/${dir}/title.webp)`; }
    const W = SW(), H = SH(), port = stage().classList.contains('port'), size = port ? Math.min(W * .98, H * .6) : Math.min(W * .5, H * .86);
    const box = root.querySelector('.box'), num = root.querySelector('.num') || document.getElementById('sjswn'), sh = root.querySelector('.sh'), cy = H * .46;
    Object.assign(box.style, { width: size + 'px', height: size + 'px', marginLeft: -size / 2 + 'px', marginTop: -size / 2 + 'px' });
    const vclip = document.getElementById('sjswv'), vs = size / .62; if (vclip) Object.assign(vclip.style, { left: W / 2 - vs / 2 + 'px', top: H * .46 - vs / 2 + 'px', width: vs + 'px', height: vs + 'px', opacity: 1 });
    let back = document.getElementById('sjswb'); if (!back) { back = document.createElement('div'); back.id = 'sjswb'; stage().insertBefore(back, vclip); }
    // the backing is the emblem's own silhouette (a round one showed its edge and the rays seemed cut there)
    back.style.setProperty('--bk', `url(img/${dir}/back.png)`); if (vclip) vclip.style.setProperty('--m0', dir === 'fin' ? '80%' : '64%');
    Object.assign(back.style, { display: vclip && vclip.style.display !== 'none' ? '' : 'none', left: W / 2 - size / 2 + 'px', top: H * .46 - size / 2 + 'px', width: size + 'px', height: size + 'px', opacity: 1 });
    // the amount on top of everything (inside #sjsw it sat under the clip and the coins)
    if (num.parentElement !== stage()) { num.id = 'sjswn'; stage().append(num); } num.style.display = ''; num.style.opacity = 1;
    sh.style.setProperty('--w', size + 'px');
    num.style.top = (cy + size * (port ? .5 : .43)) + 'px'; num.style.fontSize = Math.round(size * (port ? .11 : .13)) + 'px'; num.textContent = '0.00';
    root.style.display = 'block'; try { SND.play('win', .9); SND.play('orb', .8); } catch (e) {}
    const q = s => root.querySelector(s) || stage().querySelector(':scope > ' + s), cx = W / 2;
    // phones (Victor 2026-12-17, iPhone: "Супервин залагивает… с рывками"): no twinkles, no title shine, every other coin wave from a sheet
    // in two rows (4096 wide; the 8192 strip is past the iOS texture limit), the board's FX paused under the scene
    if (LITE) stage().classList.add('sjswon');
    const glints = LITE ? 0 : setInterval(() => { const a = Math.random() * Math.PI * 2, r = size * (.3 + Math.random() * .25);
      fx('twinkle', cx + Math.cos(a) * r, cy + Math.sin(a) * r, size * .22, .8); }, 220);
    const shines = LITE ? 0 : setInterval(() => { sh.classList.remove('go'); void sh.offsetWidth; sh.classList.add('go'); }, 1300);
    // coin rain (Victor 2026-12-16: "много сыпаться монеток… залетать за края из центра"; "монетки… увеличиваются очень плохого
    // качества"): separate sharp coins (img/fx/coin_spin.webp, 8 spin frames of 256 px) fly out from behind the medallion past the screen
    // edges, growing and spinning frame by frame.
    if (!document.getElementById('sjcoincss')) { const st = document.createElement('style'); st.id = 'sjcoincss';
      st.textContent = '.sjcoin{position:absolute;left:0;top:0;pointer-events:none;z-index:82;background:url(img/fx/coin_spin.webp) 0 0/800% 100% no-repeat;' +
        'animation:sjspin var(--sp) steps(8) infinite;filter:drop-shadow(0 6px 10px rgba(0,0,0,.45))} @keyframes sjspin{to{background-position:-800% 0}}' +
        '.sjcoin.r{animation-direction:reverse}'; document.head.append(st); }
    // Victor 2026-12-17: the flat particle coins "перспективу не меняют… те… пиксельные… были намного лучше… апскейл": back to the
    // frame-by-frame coin rain (coins tumbling towards the camera), the v58 sheet upscaled x2 (512 px cells), waves from the centre
    // ?swcoins=clip (Victor 2026-12-17, a look only: «вот эти видосы… только на супер вине… V106… Land… Давай посмотрим»): the Wan coin
    // explosion clip, cut and x1.6 (img/bw/coins_sw_*.mp4), over the stage with screen blend instead of the coin rain waves
    const CLIPC = /[?&]swcoins=clip/.test(location.search);
    if (CLIPC) setTimeout(() => { const v = document.createElement('video'); v.src = `img/bw/coins_sw_${port ? 'port' : 'land'}.mp4`; v.muted = true; v.playsInline = true;
      Object.assign(v.style, { position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px', objectFit: 'cover', mixBlendMode: 'screen', zIndex: 82, pointerEvents: 'none' });
      stage().append(v); v.play().catch(() => {}); gsap.to(v, { opacity: 0, duration: .35, delay: 2.05, onComplete: () => v.remove() }); }, 550);
    const coinsFx = () => { if (CLIPC) return; if (root.classList.contains('fin') && (coinsFx.n = (coinsFx.n || 0) + 1) % 2) return; if (LITE && (coinsFx.k = (coinsFx.k || 0) + 1) % 2 === 0) return; const big = Math.max(W, H), d = fx(LITE ? 'coinrain2r' : 'coinrain2', cx + (Math.random() - .5) * size * .1, cy + (Math.random() - .5) * size * .1, big * (1.05 + Math.random() * .2), 1.25, stage(), 82);
      d.classList.add('hole'); if (LITE) d.classList.add('r2'); if (Math.random() < .5) d.style.transform = 'translate(-50%,-50%) scaleX(-1)'; };   // keep the centring (it was lost: waves drifted to the lower right)
    gsap.timeline({ onComplete: () => { clearInterval(glints); clearInterval(shines); stage().classList.remove('sjswon'); root.style.display = 'none'; const v = document.getElementById('sjswv'), bk = document.getElementById('sjswb'); if (bk) bk.style.display = 'none'; num.style.display = 'none'; if (v) { v.style.display = 'none'; try { v.pause(); } catch (e) {} } res(); } })
      .fromTo(q('.dim'), { opacity: 0 }, { opacity: 1, duration: .3 }, 0)
      .add(() => fx('win', cx, cy, size * 1.4, .9), .05)
      .fromTo(q('.rays'), { scale: .2, opacity: 0 }, { scale: 1.08, opacity: .95, duration: .7, ease: 'power2.out' }, .05)
      .fromTo(q('.emblem'), { scale: .2, opacity: 0 }, { scale: 1, opacity: 1, duration: .55, ease: 'back.out(1.7)' }, .15)
      .fromTo(q('.title'), { y: -size * .35, scale: 1.7, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .5, ease: 'back.out(2.2)' }, .45)
      .add(() => { flash(.35, .4); coinsFx(); }, .6)
      .fromTo(q('.coins'), { scale: .6, opacity: 0 }, { scale: 1, opacity: 1, duration: .6, ease: 'power2.out' }, .7)
      .fromTo(num, { scale: .5, opacity: 0 }, { scale: 1, opacity: 1, duration: .35, ease: 'back.out(2)' }, .75)
      .add(() => countTo(num, 0, total, 2.4), .8)
      .add(coinsFx, 1.0).add(coinsFx, 1.45).add(coinsFx, 1.9).add(coinsFx, 2.35).add(coinsFx, 2.8)   // the last wave ends with the scene (later ones flew over the game)
      .to(q('.title'), { scale: 1.06, duration: .18, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 3.3)
      .to(root, { opacity: 0, duration: .45 }, 4.6).to(['#sjswv', '#sjswb', '#sjswn'], { opacity: 0, duration: .45 }, 4.6)
      .set(root, { opacity: 1 }, 5.1);
  });
  const t = setInterval(() => { if (typeof window.bigWin !== 'function' || !stage()) return; clearInterval(t);
    window.bigWin = (total) => window.sjSuperWin(total, window.sjFinale || /[?&]finale=1/.test(location.search) ? 'fin' : 'sw'); }, 200);
  // Finale (Victor 2026-12-17: "после победы с антиноем должна появиться наша принцесса… Одиссей с принцессой… в обнимочку… финальный куш"):
  // the bonus on Ithaca ended with Antinous beaten -> the total win comes on the HOME AT LAST scene. ?finale=1 forces it on any island (preview).
  const eb = setInterval(() => { if (typeof window.endBonus !== 'function') return; clearInterval(eb); const orig = window.endBonus;
    window.endBonus = async (...a) => { window.sjFinale = /[?&]finale=1/.test(location.search) || ((window.sjIsland ? sjIsland() === 'ithaca' : /[?&]boss=ithaca/.test(location.search)) && S.blind);
      try { return await orig(...a); } finally { window.sjFinale = false; } }; }, 200);
})();

// Cover, through-transition, bonus approach, battle plaque (Victor 2026-12-16, night build: "соберешь все вместе… чистая анимация…
// бесшовно"). ?fx=1.
// Cover: img/tr/cover_{land,port}.webp (Seedream 5.5 key art, Odysseus vs all; desktop = approved B, logo on top, loader raised).
// Transition: a live silk sail (img/tr/sail.webm, Wan 3.0 clip keyed to alpha) rises over the screen on a wine backdrop, the screen
// changes under it, it rises away; same for TAP TO PLAY and for the bonus. Bonus approach: the galley from the stern towards the island
// (img/tr/approach.webp, slow push-in), the island plaque in the Super Win style (img/tr/pl_<boss>.webp), sea spray frames.
// Battle intro: the unified BATTLE plaque (img/tr/battle.webp) with the live text inside.
(() => {
  if (!/[?&]fx=1/.test(location.search)) return;
  const BOSS = (location.search.match(/[?&]boss=(\w+)/) || [, 'cyclops'])[1];
  const PL = { cyclops: 'pl_cyclops', sirens: 'pl_sirens', scylla: 'pl_scylla', ithaca: 'pl_ithaca' }[BOSS] || 'pl_cyclops';
  const PLnow = () => 'pl_' + (window.sjIsland ? sjIsland() : BOSS);   // the island of this bonus (one voyage)
  const css = `#sjtr{position:fixed;inset:0;z-index:300;pointer-events:none;overflow:hidden}
    #sjtr .back{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,#7a1420,#3a0710 70%,#1c0308);opacity:0}
    #sjtr .sail{position:absolute;left:50%;top:50%;visibility:hidden;will-change:transform;filter:drop-shadow(0 30px 40px rgba(0,0,0,.55))}
    #sjtr .fl{position:absolute;left:50%;top:50%;object-fit:cover;opacity:0;max-width:none}
    #sjtr .fpass{position:absolute;left:50%;top:50%;max-width:none;visibility:hidden}
    #sjisl{position:absolute;inset:0;display:none;background:#0d1a26;overflow:hidden}
    #sjisl .ap{position:absolute;left:50%;top:50%;max-width:none;will-change:transform;transform-origin:52% 42%}
    #sjisl .pl{position:absolute;left:50%;max-width:none;will-change:transform;filter:drop-shadow(0 10px 18px rgba(0,0,0,.5))}
    #sjisl .sjfx2{position:absolute;pointer-events:none;transform:translate(-50%,-100%);background-repeat:no-repeat;
      background-size:calc(var(--w) * 16) var(--w);width:var(--w);height:var(--w);animation:sjfxp var(--d) steps(16) forwards}
    #ovIntro .rays{display:none}
    #ovIntro .ovbox{background:url(img/tr/battle4.webp) center top/100% 100% no-repeat;width:min(560px,76%);aspect-ratio:1484/1442;padding:0!important;box-sizing:border-box}   /* v94: taller field (Victor) */
    #ovIntro .sjpan{position:absolute;left:13%;right:13%;top:36%;height:32%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
    #ovIntro .sjpan .ovt{display:none!important}   /* Victor: the island name is already on the island plaque */

    #ovIntro .sjpan .ovs{font-size:44px!important;margin:0!important;line-height:1.05;background:linear-gradient(180deg,#fffbe6 0%,#ffe48a 40%,#f0b636 70%,#c98a1c 100%)!important;-webkit-background-clip:text!important;background-clip:text!important;-webkit-text-fill-color:transparent!important;color:#ffd66b!important;text-shadow:none!important;filter:drop-shadow(0 2px 0 #4a0d06) drop-shadow(0 0 12px rgba(255,200,90,.55))}   /* gold, never dark (Victor) */
    #ovIntro .sjpan .ovp{font-size:19px!important;max-width:100%!important;margin:14px 0 0!important;line-height:1.35;color:#f6e7c8!important}
    #ovIntro #goFs{position:absolute;left:50%;top:66.5%;margin:0!important;transform:translateX(-50%) scale(1.25);transform-origin:50% 0}
    #stage.port #ovIntro .ovbox{width:96%}
    #stage.port #ovIntro .ovbox{width:86%}   /* the portrait stage is scaled ~0.5: everything inside is set about twice as large */
    #stage.port #ovIntro .sjpan{left:12%;right:12%;top:36%;height:32%}
    #stage.port #ovIntro .sjpan .ovs{font-size:58px!important}
    #stage.port #ovIntro .sjpan .ovp{font-size:30px!important;margin-top:16px!important}
    #stage.port #ovIntro #goFs{top:66%;transform:translateX(-50%) scale(1.8);transform-origin:50% 0}
    #ldBg{object-fit:cover}
    #ldBg:not([src*="img/tr/cover_"]),#ldBlur:not([src*="img/tr/cover_"]){visibility:hidden!important}`;   /* no flash of the old cover before the new one is set (Victor 2026-12-17: «старая обложка появляется, потом новая») */
  let root, sail, back, isl; const AP_OLD = /[?&]ap=old/.test(location.search);
  const vw = () => innerWidth, vh = () => innerHeight, port = () => vh() > vw();
  const build = () => {
    if (root) return; const s = document.createElement('style'); s.textContent = css; document.head.append(s);
    root = document.createElement('div'); root.id = 'sjtr';
    // approach v91 (Victor 2026-12-17): Odysseus with his crew at the prow sailing through the storm to an unknown island; desktop = Wan clip
    // (img/tr/approach_land.mp4, colour held to the approved frame), mobile = its own still (img/tr/approach_port.webp); one scene for every
    // location, the v88 plaques in the Super Win style on top (img/tr/pl2_<boss>.webp). ?ap=old = the previous scene and plaques
    root.innerHTML = AP_OLD ? `<div class="back"></div><div id="sjisl"><img class="ap" src="img/tr/approach.webp"><img class="pl" src="img/tr/${PL}.webp"></div>` :
      `<div class="back"></div><div id="sjisl">${port() ? '<video class="ap" src="img/tr/approach_port.mp4" poster="img/tr/approach_port.webp" muted playsinline preload="auto"></video>' : '<video class="ap" src="img/tr/approach_land.mp4" poster="img/tr/approach_land.webp" muted playsinline preload="auto"></video>'}` +
      `<img class="pl" src="img/tr/${PL.replace('pl_', 'pl2_')}.webp"></div>` +
      '<video class="sail" src="img/tr/sail.webm" muted loop playsinline preload="none"></video>' +
      // sail v86 (Victor 2026-12-17: "1,5 секунды максимум… слева с угла нижнего к правому верхнему… парус"): in = Wan sweep up from the
      // lower left (~0.75 s), held on the sharp still it ends on, out = a second Wan clip, swept away to the upper right (~0.75 s)
      '<video class="fl fin" src="img/tr/flag_in.webm" muted playsinline preload="none"></video><img class="fl ffull" src="img/tr/flag_full.webp" alt="">' +
      '<video class="fl fout" src="img/tr/flag_out.webm" muted playsinline preload="none"></video>' +
      // sail pass v87 (Victor 2026-12-17: "слева направо… не задерживался на середине"): one Wan clip, lower left -> upper right, the
      // scene is swapped on the frame where the sail covers the whole screen (img/tr/sail_pass.json swap_t); ?sail=v86 = in/hold/out
      `<video class="fpass" src="img/tr/sail_pass.${navigator.vendor === 'Apple Computer, Inc.' ? 'mov' : 'webm'}" muted playsinline preload="auto"></video>`;
    document.body.append(root); sail = root.querySelector('.sail'); back = root.querySelector('.back'); isl = root.querySelector('#sjisl');
    gsap.set(sail, { y: innerHeight * 2, visibility: 'visible' });   // parked below the screen until the first transition
  };
  const panel = () => { const box = document.querySelector('#ovIntro .ovbox'); if (!box || box.querySelector('.sjpan')) return;
    const p = document.createElement('div'); p.className = 'sjpan'; box.querySelectorAll('.ovt,.ovs,.ovp').forEach(x => p.append(x)); box.prepend(p); };
  const lay = () => {
    const W = vw(), H = vh(), s = Math.max(W, H) * 1.45; Object.assign(sail.style, { width: s + 'px', height: s + 'px', marginLeft: -s / 2 + 'px', marginTop: -s / 2 + 'px' });
    const sw2 = Math.max(W, H * 16 / 9) * 1.3, sh2 = sw2 * 9 / 16; Object.assign(root.querySelector('.fpass').style, { width: sw2 + 'px', height: sh2 + 'px', marginLeft: -sw2 / 2 + 'px', marginTop: -sh2 / 2 + 'px' });
    const f = Math.max(W, H) * 1.04; root.querySelectorAll('.fl').forEach(el => Object.assign(el.style, { width: f + 'px', height: f + 'px', marginLeft: -f / 2 + 'px', marginTop: -f / 2 + 'px' }));
    const ap = isl.querySelector('.ap'), [aw, ah, ax] = AP_OLD ? [1248, 832, port() ? .4 : .5] : ap.tagName === 'VIDEO' ? (port() ? [720, 1280, .5] : [1280, 720, .5]) : [1080, 1920, .5], k = Math.max(W / aw, H / ah);
    Object.assign(ap.style, { width: aw * k + 'px', height: ah * k + 'px', marginLeft: -aw * k * ax + 'px', marginTop: -ah * k / 2 + 'px' });
    const pl = isl.querySelector('.pl'), pw = AP_OLD ? Math.min(W * .9, H * 1.1, 820) : port() ? Math.min(W * .82, 380) : Math.min(W * .36, H * .7, 520);
    Object.assign(pl.style, { width: pw + 'px', marginLeft: -pw / 2 + 'px', top: H * (port() ? .06 : .03) + 'px' });
  };

  const FLAG = !/[?&]flag=old/.test(location.search), q = c => root.querySelector(c);
  const playClip = (v, onEnd) => { if (v.currentTime > .01) v.currentTime = 0; v.style.visibility = 'visible'; v.style.opacity = 1; const go = () => v.play().catch(() => onEnd());
    v.onended = onEnd; if (v.readyState >= 2) go(); else v.addEventListener('canplay', go, { once: true }); setTimeout(onEnd, 4000); };
  const flagCover = () => new Promise(r => { build(); lay(); let done = false; try { SND.play('sail', .9); } catch (e) {}
    gsap.fromTo(back, { opacity: 0 }, { opacity: 1, duration: .3, delay: .4 });   // v86: the sweep takes ~0.75 s
    playClip(q('.fin'), () => { if (done) return; done = true; q('.ffull').style.opacity = 1; q('.fin').style.opacity = 0; q('.fin').style.visibility = 'hidden'; r(); }); });
  const flagUncover = () => new Promise(r => { let done = false, shown = false; const o = q('.fout');
    gsap.to(back, { opacity: 0, duration: .3, delay: .05 });
    const swap = () => { if (shown) return; shown = true; q('.ffull').style.opacity = 0; };
    if (o.requestVideoFrameCallback) o.requestVideoFrameCallback(swap); else o.addEventListener('playing', swap, { once: true });
    playClip(o, () => { if (done) return; done = true; swap(); o.style.opacity = 0; o.style.visibility = 'hidden'; try { o.pause(); } catch (e) {}
      setTimeout(() => { try { o.currentTime = 0; q('.fin').currentTime = 0; } catch (e) {} }, 250); r(); }); });   // rewound now, so the next pass starts at once
  // the sail rises from below and covers the screen (a wine backdrop fades in behind it so no edge ever shows the swap)
  const sailCover = () => new Promise(r => { build(); lay(); try { sail.currentTime = Math.random() * 2; sail.play(); } catch (e) {} try { SND.play('sail', .9); } catch (e) {}
    gsap.fromTo(back, { opacity: 0 }, { opacity: 1, duration: .45, delay: .15 });
    gsap.fromTo(sail, { y: vh() * 1.3, rotation: -4, scaleY: .9 }, { y: 0, rotation: 0, scaleY: 1, duration: .62, ease: 'power3.out', onComplete: r }); });
  const sailUncover = () => new Promise(r => { gsap.to(back, { opacity: 0, duration: .4, delay: .15 });
    gsap.to(sail, { y: -vh() * 1.5, rotation: 3, scaleY: .92, duration: .68, ease: 'power2.in', onComplete: () => { try { sail.pause(); } catch (e) {} gsap.set(sail, { y: vh() * 2 }); r(); } }); });
  const SWAP_T = .983, V86 = /[?&]sail=v86/.test(location.search);
  let passEnd = null;
  const passCover = () => new Promise(r => { build(); lay(); const v = q('.fpass'); let done = false; try { SND.play('sail', .9); } catch (e) {}
    const fin = () => { if (done) return; done = true; r(); };
    passEnd = new Promise(e => { v.onended = () => { v.style.visibility = 'hidden'; setTimeout(() => { try { v.currentTime = 0; } catch (x) {} }, 250); e(); }; setTimeout(e, 3500); });
    const tick = () => { if (done) return; if (v.currentTime >= SWAP_T || v.ended) fin(); else requestAnimationFrame(tick); };
    const go = () => { v.style.visibility = 'visible'; v.play().then(tick).catch(fin); };
    if (v.currentTime > .01) v.currentTime = 0; if (v.readyState >= 2) go(); else v.addEventListener('canplay', go, { once: true }); setTimeout(fin, 3000); });
  const passUncover = () => passEnd || Promise.resolve();
  const cover = () => !FLAG ? sailCover() : V86 ? flagCover() : passCover(), uncover = () => !FLAG ? sailUncover() : V86 ? flagUncover() : passUncover();
  window.sjCover = cover; window.sjUncover = uncover;
  const spray = () => { if (port() || !AP_OLD) return;   // the v91 scene has its own spray const W = vw(), H = vh(), w = Math.min(W, H) * (.2 + Math.random() * .12), d = document.createElement('div'); d.className = 'sjfx2';
    d.style.cssText = `left:${W * (.8 + Math.random() * .16)}px;top:${H * (.62 + Math.random() * .16)}px;--w:${w}px;--d:.9s;background-image:url(img/fx/seq_spray.webp)`;
    isl.append(d); setTimeout(() => d.remove(), 950); };
  const approach = () => new Promise(r => {
    isl.style.display = 'block'; const ap = isl.querySelector('.ap'), pl = isl.querySelector('.pl'); const sp = setInterval(spray, 420); spray();
    if (ap.tagName === 'VIDEO' && ap.paused) { try { ap.play().catch(() => {}); } catch (e) {} }
    gsap.timeline({ onComplete: () => { clearInterval(sp); r(); } })
      .fromTo(ap, { scale: 1.0, y: 0 }, { scale: ap.tagName === 'VIDEO' ? 1.08 : 1.14, duration: 3.2, ease: 'sine.inOut' }, 0)   // v92: the clip is a loop, the island comes closer by this push-in
      .to(ap, { y: ap.tagName === 'VIDEO' ? 0 : '-0.8%', rotation: ap.tagName === 'VIDEO' ? 0 : .35, duration: .8, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0)
      .fromTo(pl, { y: -vh() * .2, scale: 1.2, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .6, ease: 'back.out(1.8)' }, AP_OLD ? .55 : .05)
      .to(pl, { scale: 1.04, duration: .25, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 1.5)
      .add(() => {}, 3.2);
  });
  const t = setInterval(() => { if (typeof window.sailTo !== 'function') return; clearInterval(t);
    window.sailTo = async (setup) => { build(); lay(); { const pi = isl && isl.querySelector('.pl'); if (pi) pi.src = `img/tr/${AP_OLD ? PLnow() : PLnow().replace('pl_', 'pl2_')}.webp`; } await cover(); gsap.set(isl.querySelector('.pl'), { opacity: 0 }); isl.style.display = 'block';
      { const v = isl.querySelector('video.ap'); if (v) { try { v.currentTime = 0; v.play().catch(() => {}); } catch (e) {} } }   // Victor: alive already while the sail leaves
      await uncover(); await approach();   // the plaque was visible under the sail, then faded in again
      // Victor 2026-12-17: "слишком мельтешит этот флаг": the sail only takes the game to the island; from the island straight into the battle
      setup(); await new Promise(r => setTimeout(r, 150)); await new Promise(r => gsap.to(isl, { opacity: 0, duration: .6, ease: 'sine.inOut', onComplete: r }));
      isl.style.display = 'none'; isl.style.opacity = 1; };
  }, 200);
  // loading cover: our key art, logo on top, loader raised; TAP → sail
  const fitLogo = () => { const L = document.getElementById('loading'), lg = document.getElementById('ldLogo'), bg = document.getElementById('ldBg'); if (!L || !lg || !bg) return;
    const W = vw(), H = vh(), im = port() ? LD.port : LD.land, k = Math.max(W / im.w, H / im.h), bw = im.w * k, bh = im.h * k;
    Object.assign(bg.style, { left: (W - bw) / 2 + 'px', top: (H - bh) * .5 + 'px', width: bw + 'px', height: bh + 'px' });   // desktop: crop mostly the sky, keep the feet
    const lw = port() ? Math.min(W * .6, 400) : Math.min(W * .3, H * .5, 600); Object.assign(lg.style, { width: lw + 'px', top: (port() ? H * .03 : H * .03) + 'px' });
    const tr = document.getElementById('ldTrack'), tw = Math.min(W * (port() ? .7 : .42), 620);
    // the gold bar from the first loading screen (Victor 2026-12-17): frame img/tr/ldbar.webp, its inner track = the game's #ldTrack
    const kb = tw / 878, ty = H * (port() ? .9 : .885);
    if (tr) Object.assign(tr.style, { left: (W - tw) / 2 + 'px', width: tw + 'px', top: ty + 'px', height: 22 * kb + 'px' });
    let fr = document.getElementById('sjldbar'); if (!fr) { fr = document.createElement('img'); fr.id = 'sjldbar'; fr.src = 'img/tr/ldbar.webp'; fr.alt = ''; L.append(fr);
      const st = document.createElement('style'); st.textContent = '#sjldbar{position:absolute;z-index:3;pointer-events:none;opacity:0;transition:opacity .6s}#loading.on #sjldbar{opacity:1}'; document.head.append(st); }
    Object.assign(fr.style, { left: (W - tw) / 2 - 68 * kb + 'px', top: ty - 26 * kb + 'px', width: 1013 * kb + 'px', height: 83 * kb + 'px' });
    const tx = document.getElementById('ldTxt'); if (tx && tr) { const f2 = Math.round(Math.max(12, Math.min(19, W * .032, H * .022))); tx.style.fontSize = f2 + 'px'; tx.style.top = (ty - 12 * kb - f2 * 1.25) + 'px'; } };
  addEventListener('resize', () => setTimeout(fitLogo, 30));
  const c = setInterval(() => { const L = document.getElementById('loading'); if (!L || typeof LD === 'undefined') return; clearInterval(c);
    Object.assign(LD.land, { w: 2048, h: 1152, src: 'img/tr/cover_land.webp', t: [460, 915, 1076, 933], logo: 0 });
    Object.assign(LD.port, { w: 1344, h: 2048, src: 'img/tr/cover_port.webp', t: [270, 1868, 1074, 1896], logo: .02 });
    build(); panel(); try { layLoad(); } catch (e) {} fitLogo(); addEventListener('resize', () => setTimeout(fitLogo, 0)); setTimeout(fitLogo, 600); setTimeout(fitLogo, 1500);
    let go = false;
    L.addEventListener('click', async (e) => { if (go || !L.classList.contains('ready')) return; e.stopImmediatePropagation(); go = true;
      // the game's own tap handler fades #loading and removes it in its tween's onComplete; that tween is killed here (the sail covers the
      // screen), so the cover is removed here too, or it stays on top, invisible, and takes every tap (Victor 2026-12-17: "интерфейс… не кликабельный")
      await cover(); L.click(); gsap.killTweensOf(L); L.style.opacity = 0; L.style.pointerEvents = 'none'; await new Promise(r => setTimeout(r, 250)); await uncover(); L.remove(); }, true);
  }, 30);
})();


// Fight v7 (Victor 2026-12-17: "персонажи зеркалятся постоянно… прыгает, дергается… по одной сетке ростом… идеально"; it replaces the
// night v6 module). One rule for every character and every clip:
//  - one grid: each fighter stands with its feet on one ground line and has a set figure height (Cyclops the tallest, the rest equal);
//    clips are placed by their own figure height and ground point, so a clip never changes the size or the place of the fighter;
//  - no CSS mirroring: every file is drawn the way the fighter faces in the fight by the shader (u flip), the still is frame 0 of the idle
//    loop already turned (img/v7s_*.webp, concept/v7_stills.py);
//  - two layers per fighter (Victor 2026-12-17: "резкие переключения… стыковка некорректная… все плавно"): every change of picture fades in
//    on the free layer over the old one (action 200 ms, back to the loop 140 ms), only on a frame that is really on screen
//    (requestVideoFrameCallback), and a layer is sized by the clip whose frame it holds; the idle loop runs on two copies of itself
//    that take over from each other at the end, so the loop has no seam. The still is frame 0 of the loop.
// ?v7=0 turns it off.
(() => {
  const q = location.search;
  if (/[?&]v7=0/.test(q) || typeof CLIPS === 'undefined') return;
  const HERO = { cyclops: 'cyclops', sirens: 'siren', scylla: 'scylla', ithaca: 'antinous' };
  const isle = () => window.sjIsland ? sjIsland() : (q.match(/[?&]boss=(sirens|scylla|ithaca)/) || [, 'cyclops'])[1];
  let BK = isle(), BH = HERO[BK];
  // the grid (stage px): ground point and figure height (crown to sole), desktop 1600x900 and phone 900xPH
  const GRID = {
    get land() { return { hero: { x: 210, y: 888, h: 780 }, boss: { x: { siren: 1330, cyclops: 1290 }[BH] || 1350, y: 888, h: BH === 'cyclops' ? 842 : 780 } }; },
    get port() { return { hero: { x: 180, y: 842, h: 650 }, boss: { x: { siren: 690, cyclops: 730 }[BH] || 715, y: 842, h: BH === 'cyclops' ? 702 : 650 } }; } };
  const OLD_SHOOT = { url: 'img/v_hero_shoot_g', size: [766, 914], anchor: [284.9, 905.5], fig: .56787 * 1449, flip: false };
  const OLD_ATTACK = { url: 'img/v_boss_attack', size: [764, 958], anchor: [479.7, 905.6], fig: .54496 * 1474, flip: false };
  const v7attack = /[?&]cattack=old/.test(q) ? null : 'v7_cyclops_attack';  // the redone Cyclops attack, when its file is there
  const SIDES = {
    hero: { sp: document.getElementById('hero'), cv: '#heroClip', still: 'odysseus', flip: true, loop: 'v_hero_idle2',
            acts: { heroShoot: /[?&]shoot=old/.test(q) ? OLD_SHOOT : 'v7_odysseus_shoot', heroHit: 'v6_odysseus_hit', heroWin: 'v6_odysseus_victory' } },
    get boss() { return { sp: document.getElementById('boss'), cv: '#bossClip', still: BH, flip: BH === 'cyclops', loop: `v6_${BH}_idle`,
            acts: { bossAttack: BH === 'cyclops' ? (v7attack || OLD_ATTACK) : `v6_${BH}_attack`, bossHit: `v6_${BH}_hit`, bossBlind: `v6_${BH}_defeat` } }; } };
  const FALLBACK = { get bossAttack() { return BH === 'cyclops' ? OLD_ATTACK : null; }, heroShoot: OLD_SHOOT };  // until the redone Cyclops attack is there, the game's clip
  // the clip codec as the game picks it (AV1 / HEVC / H.264)
  const VCX = (() => { const v = document.createElement('video'); try { if (v.canPlayType('video/mp4; codecs="av01.0.08M.08"')) return 'av1'; if (v.canPlayType('video/mp4; codecs="hvc1.1.6.L120.90"')) return 'hevc'; } catch (e) {} return 'h264'; })();
  const FS = 'precision mediump float;varying vec2 uv;uniform sampler2D t;uniform float g;uniform float cf;uniform float fl;void main(){vec2 u=vec2(fl>.5?1.-uv.x:uv.x,uv.y);vec3 c=texture2D(t,vec2(u.x,u.y*cf)).rgb;float a=texture2D(t,vec2(u.x*.5,cf+u.y*(1.-cf))).r;a=clamp((a-.02)/.96,0.,1.);gl_FragColor=vec4(min(c*g,vec3(a)),a);}';
  const mkGL = cv => { const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true }); if (!gl) return null;
    const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2((p.x+1.)*.5,(1.-p.y)*.5);gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
    gl.u = { g: gl.getUniformLocation(pr, 'g'), cf: gl.getUniformLocation(pr, 'cf'), fl: gl.getUniformLocation(pr, 'fl') }; return gl; };
  const vid = () => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('playsinline', '');
    document.getElementById('vids').appendChild(v);
    // which frame the screen really shows: the time of the last presented frame, and a flag for a new one (requestVideoFrameCallback)
    v._mt = -1; v._nf = false; v._rv = !!v.requestVideoFrameCallback;
    if (v._rv) { const cb = (now, md) => { v._mt = md.mediaTime; v._nf = true; v.requestVideoFrameCallback(cb); }; v.requestVideoFrameCallback(cb); }
    v.addEventListener('seeked', () => { v._ready0 = v.currentTime < 0.02 && v.paused; });
    return v; };
  // a clip: video(s) + geometry (size, ground anchor, figure height in clip px, flip relative to the file)
  const clip = (spec, sideFlip, fallback, nv = 1) => { const c = { vs: [...Array(nv)].map(vid), cur: 0, spec };
    c.v = c.vs[0];
    if (typeof spec === 'string') fetch(`img/${spec}.json`).then(r => r.ok ? r.json() : null).then(m => { if (!m) { if (fallback) Object.assign(c, fallback, { ok: true }); return; }
      Object.assign(c, { size: m.size, anchor: m.anchor_ground_px, fig: m.master_scale_in_frame * m.masterH, flip: sideFlip, url: `img/${spec}`, release: m.release_t, impact: m.impact_t, ok: true }); })
      .catch(() => { if (fallback) Object.assign(c, fallback, { ok: true }); });
    else Object.assign(c, spec, { ok: true });
    return c; };
  // load and park every video at frame 0, decoded, so a start shows its first frame at once
  const park = v => { try { v.pause(); if (v.currentTime > 0.001 || !v._ready0) { v._ready0 = false; v.currentTime = 0; } } catch (e) {} };
  // start a video: it is no longer parked, and only frames presented from now on count
  const run = v => { v._ready0 = false; v._nf = false; v._mt = -1; return v.play(); };
  const load = c => { if (!c.ok) { if (!c.wait) c.wait = setTimeout(() => { c.wait = 0; load(c); }, 80); return; } c.vs.forEach(v => { if (!v.getAttribute('src')) { v.src = `${c.url}.${VCX}.mp4`; v.load(); v.addEventListener('loadeddata', () => park(v), { once: true }); } }); };
  // phone: the fighters stand in the zone between the top bar and the board, so their ground and height follow the board's top edge
  // (measured on the tall phone: board top 646, ground 842, figure 650; Victor 2026-12-17 on a shorter phone: «персонажи… вниз слишком»)
  let gridAt = 0, gridC = null;
  const grid = () => { if (!PORT) return GRID.land; const now = performance.now(); if (gridC && now - gridAt < 250) return gridC;
    const fr = document.getElementById('frame'), st = document.getElementById('stage'); let top = 646;
    if (fr && st) { const r = fr.getBoundingClientRect(), s = st.getBoundingClientRect(); if (s.width) top = (r.top - s.top) * SW() / s.width; }
    const k = Math.max(.6, Math.min(1.2, (top - 40) / 606)), G = GRID.port;
    gridC = { hero: { x: G.hero.x, y: top + 196 * k, h: G.hero.h * k }, boss: { x: G.boss.x, y: top + 196 * k, h: G.boss.h * k } }; gridAt = now; return gridC; };
  // put an element so that a picture of size (w,h) with ground point (ax,ay) and figure height fig stands on the grid
  const put = (el, g, w, h, ax, ay, fig) => { const k = g.h / fig, s = el.style;
    s.setProperty('left', (g.x - ax * k) + 'px', 'important'); s.setProperty('top', (g.y - ay * k) + 'px', 'important');
    s.setProperty('width', (w * k) + 'px', 'important'); s.setProperty('height', (h * k) + 'px', 'important');
    s.setProperty('bottom', 'auto', 'important'); s.setProperty('right', 'auto', 'important'); };
  const unput = el => ['left', 'top', 'width', 'height', 'bottom', 'right'].forEach(p => el.style.removeProperty(p));
  const stillMeta = {};
  // each fighter has two layers (canvases). A new picture (an action, the loop again) always comes on the free layer, on top, and fades in
  // over the old one; the old layer is let go only when the fade is over. A layer is placed by the clip whose frame is in it, never by
  // the next clip, so no frame is ever stretched into another clip's box.
  const side = key => { const S0 = SIDES[key], sp = S0.sp; if (!sp) return null;
    const mk = id => { const cv = document.createElement('canvas'); cv.id = id; cv.className = 'clip fv7'; cv.style.cssText = 'position:absolute;opacity:0;pointer-events:none;transition:none';
      sp.parentNode.insertBefore(cv, sp.nextSibling); const L = { cv, gl: mkGL(cv), src: null, buf: null, a: 0, fade: null }; return L; };
    const o = { key, sp, L: [mk(key + 'V7a'), mk(key + 'V7b')], top: 0, gen: 0, loop: clip(S0.loop, S0.flip, null, 2), acts: {}, cur: null, held: false, on: false };
    Object.entries(S0.acts).forEach(([n, spec]) => { o.acts[n] = clip(spec, S0.flip, FALLBACK[n]); });
    fetch(`img/v7s_${S0.still}.json`).then(r => r.json()).then(m => { stillMeta[key] = m; }).catch(() => {});
    return o; };
  // the boss's own titles on the fight plaques, set for the island of each bonus (the game's own texts are the Cyclops')
  const TXALL = { sirens: ['SIRENS ROCKS', 'Every win is an arrow into the Siren. Silence her and every win after that is doubled.', 'SIREN SILENCED'],
    scylla: ['SCYLLA STRAIT', 'Every win is an arrow into Scylla. Defeat her and every win after that is doubled.', 'SCYLLA DEFEATED'],
    ithaca: ['ITHACA', 'Every win is an arrow into Antinous. Defeat him and every win after that is doubled.', 'ANTINOUS DEFEATED'] };
  const qs = sel => document.querySelector(sel), TX0 = ['#ovIntro .ovt', '#ovIntro .ovp', '#ovBlind .ovt'].map(sel => qs(sel) ? qs(sel).textContent : '');
  const setTexts = () => { const T = TXALL[BK] || TX0; ['#ovIntro .ovt', '#ovIntro .ovp', '#ovBlind .ovt'].forEach((sel, n) => { if (qs(sel) && T[n]) qs(sel).textContent = T[n]; }); };
  const F = { hero: side('hero'), boss: side('boss') };
  const setIsland = () => { const k = isle(); if (k === BK && F.boss.still === BH) return; BK = k; BH = HERO[k]; const o = F.boss, S0 = SIDES.boss;
    [o.loop, ...Object.values(o.acts)].forEach(c => c.vs.forEach(v => { try { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); } catch (e) {} }));
    o.L.forEach(L => { L.src = null; L.buf = null; L.a = 0; L.fade = null; L.cv.style.opacity = 0; });
    o.loop = clip(S0.loop, S0.flip, null, 2); o.acts = {}; Object.entries(S0.acts).forEach(([n, spec]) => { o.acts[n] = clip(spec, S0.flip, FALLBACK[n]); });
    o.still = BH; delete stillMeta.boss; fetch(`img/v7s_${BH}.json`).then(r => r.json()).then(m => { stillMeta.boss = m; }).catch(() => {}); };
  F.boss.still = BH;
  if (!F.hero || !F.boss) return;
  const FADE = { in: 200, back: 140, cut: 300 };   // loop -> action, action -> loop (same pose), action -> action
  const ease = x => x * x * (3 - 2 * x);
  // the video a source draws from (the loop alternates two copies of itself)
  const vOf = s => s.vs[s.cur];
  const draw = (L, c, v) => { const gl = L.gl; if (!gl || v.readyState < 2 || !v.videoWidth) return false;
    if (L.cv.width !== c.size[0] || L.cv.height !== c.size[1]) { L.cv.width = c.size[0]; L.cv.height = c.size[1]; gl.viewport(0, 0, c.size[0], c.size[1]); }
    gl.uniform1f(gl.u.g, PORT ? 1.1 : 1); gl.uniform1f(gl.u.cf, c.size[1] / v.videoHeight); gl.uniform1f(gl.u.fl, c.flip ? 1 : 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); L.buf = c; return true; };
  const place = (f, L) => { const c = L.buf; if (!c) return; const ax = c.flip ? c.size[0] - c.anchor[0] : c.anchor[0];
    put(L.cv, grid()[f.key], c.size[0], c.size[1], ax, c.anchor[1], c.fig); };
  // the sprite is never seen in the fight (the clips are), but the game aims at it: the eye of the boss, the chest and the bow of Odysseus
  // are shares of the sprite's box (eyePt .45/.1, chestPt .52/.3, bowPt .82/.24, made for tight-cropped figures). So the sprite's box is the
  // figure's own box on the grid, not the still's canvas with its empty margins (Victor 2026-12-17: effects "не в тех местах появляются")
  const placeStill = f => { const m = stillMeta[f.key]; if (!m) return; const b = m.bbox || [0, 0, m.size[0], m.size[1]];
    put(f.sp, grid()[f.key], b[2] - b[0], b[3] - b[1], m.anchor[0] - b[0], m.anchor[1] - b[1], m.fig); };
  // a fresh frame from the start of the clip is on screen (not a frame left from before the seek)
  const freshStart = v => v._rv ? (v._nf && v._mt >= 0 && v._mt < 0.25) : (!v.paused && v.currentTime > 0.01 && v.currentTime < 0.25);
  // show source s on the free layer: it is drawn there as soon as its first fresh frame is out, then fades in on top
  const EV = window.__fv7ev = []; const ev = (f, w, x) => { if (EV.length < 4000) EV.push([performance.now() | 0, f.key, w, x]); };
  // drop every layer older than L (its fade is over or it was cut short)
  const drop = (f, L) => { for (const O of f.L) if (O !== L && (O.gen || 0) < (L.gen || 0)) {
    if (O.src && O.src !== L.src) { if (O.src === f.loop) { f.loop.vs.forEach(park); f.loop.swap = null; } else park(O.src.v); }
    O.src = null; O.a = 0; O.wait = false; O.fade = null; O.cv.style.opacity = 0; } };
  const show = (f, s, ms) => { const T = f.L[f.top]; ev(f, 'show', s.spec);
    if (T.wait && T.a === 0 && T.src) { if (T.src === f.loop && s !== f.loop) { f.loop.vs.forEach(park); f.loop.swap = null; } T.src = s; T.ms = ms; T.inplace = false; return; }  // the top one is not on screen yet: it takes the new picture
    for (const X of f.L) if (X.fade) { X.fade = null; X.a = 1; drop(f, X); }   // a fade still running is finished now: one layer must be free
    const L = f.L[1 - f.top], O = T;
    if (L.src && L.src !== s && L.a > 0) drop(f, T);
    L.src = s; L.wait = true; L.ms = ms; L.inplace = false; L.fade = null; L.a = 0; L.cv.style.opacity = 0; L.gen = ++f.gen;
    if (O.cv.nextSibling !== L.cv) O.cv.parentNode.insertBefore(L.cv, O.cv.nextSibling);
    f.top = 1 - f.top; };
  const startLoop = (f, ms) => { if (f.cur || f.held) return; ev(f, 'loop', ms); const s = f.loop, v = vOf(s), w = s.vs[1 - s.cur];
    // the copy parked at frame 0 starts; the other one parks
    const go = w._ready0 && !(v._ready0) ? 1 - s.cur : s.cur; s.cur = go; s.swap = null;
    const a = s.vs[go], b = s.vs[1 - go]; park(b); if (!a._ready0) { try { a.currentTime = 0; } catch (e) {} }
    run(a).catch(() => {}); show(f, s, ms); };
  let inFight = false, route = false;
  ['heroShoot', 'heroHit', 'heroWin', 'bossAttack', 'bossHit', 'bossBlind'].forEach(n => { const C = CLIPS[n] || (CLIPS[n] = {}); C.keep = true; C.cv = n.startsWith('hero') ? '#heroClip' : '#bossClip';
    if (C.v) { C.v.removeAttribute('src'); try { C.v.load(); } catch (e) {} } });  // the game must not load or play its own copies
  const tick = () => { requestAnimationFrame(tick); if (!inFight) return; const now = performance.now();
    for (const f of [F.hero, F.boss]) {
      const cs = getComputedStyle(f.sp), op = +cs.opacity, fi = cs.filter;
      const tf = `translate(${gsap.getProperty(f.sp, 'x')}px,${gsap.getProperty(f.sp, 'y')}px)`;   // only the moves (entries, shakes, recoils), never the sprite's breathing scale
      placeStill(f);
      // the loop: when a copy comes to its end, the other copy (parked at frame 0) takes over on its first fresh frame
      const s = f.loop;
      if (s.ok && f.L.some(L => L.src === s)) { const v = vOf(s), w = s.vs[1 - s.cur];
        if (!s.swap && v.duration && v.currentTime >= v.duration - 2.2 / 24 && w._ready0) { run(w).catch(() => {}); s.swap = w; }
        if (s.swap && freshStart(s.swap)) { s.cur = s.vs.indexOf(s.swap); s.swap = null; park(v); }
        const va = vOf(s);   // (after a take-over the active copy is the new one: the old one stays parked at frame 0)
        if (!s.swap && va.paused && !va.ended && !va._ready0 && f.on && !f.cur) va.play().catch(() => {});
        if (va.ended && !s.swap) { ev(f, 'loop-ended', s.cur); startLoop(f, 0); } }
      let any = false;
      for (const L of f.L) {
        if (L.src) { const v = vOf(L.src);
          if (L.wait) { if (freshStart(v)) { draw(L, L.src, v); v._nf = false; L.wait = false; if (L.inplace) { L.inplace = false; L.a = 1; } else L.fade = { t0: now, ms: L.ms }; } }
          else if (!v._rv || v._nf) { draw(L, L.src, v); v._nf = false; } }
        if (L.fade) { const x = L.fade.ms ? Math.min(1, (now - L.fade.t0) / L.fade.ms) : 1; L.a = ease(x);
          if (x >= 1) { L.fade = null; drop(f, L); } }   // the fade is over: the old layer goes
        place(f, L);
        L.cv.style.transform = tf; L.cv.style.filter = fi === 'none' ? '' : fi; L.cv.style.zIndex = cs.zIndex;
        L.cv.style.opacity = L.buf ? op * L.a : 0; if (L.buf && L.a > 0) any = true; }
      if (any) f.sp.style.visibility = 'hidden';
      // the action: cues on its own clock, the end hands over to the loop (or holds the last frame of a defeat)
      if (f.cur) { const a = f.cur, v = a.c.v;
        while (a.cues.length && v.currentTime >= a.cues[0].t) a.cues.shift().fn();
        if (!v.paused && v._mt >= 0 && (v.ended || (v.duration && v.currentTime >= v.duration - 0.03))) endAct(f);
        else if (v.ended && performance.now() - a.t0 > 400) endAct(f); }
    } };
  requestAnimationFrame(tick);
  const endAct = f => { const a = f.cur; if (!a) return; f.cur = null; ev(f, 'end', a.n); const C = CLIPS[a.n]; if (C) { C.busy = false; C.stop = null; }
    a.cues.splice(0).forEach(c => c.fn());
    const nx = f.queue; f.queue = null;
    if (a.hold) f.held = true; else if (!nx) startLoop(f, FADE.back);
    a.res(true); (a.more || []).forEach(r => r(true));
    if (nx) play(nx.n, nx.rate, nx.cues).then(nx.res); };
  const play = (n, rate = 1, cues = []) => { const f = n.startsWith('hero') ? F.hero : F.boss, c = f.acts[n];
    if (!c || !c.ok || f.held || (n === 'bossBlind' && f.cur && f.cur.n === n)) { cues.forEach(x => x.fn()); return Promise.resolve(false); }
    // the same action again while it runs (a second win while Odysseus still shoots): never restart it from the middle. If its cue is still
    // ahead, the new cue rides on it (a second arrow right after the first); else it plays once more right after, from the end pose
    if (f.cur && f.cur.n === n) { const a = f.cur, ct = a.c.v.currentTime, sc = cues.slice().sort((x, y) => x.t - y.t);
      if (!sc.length || sc[0].t > ct + 0.05) { sc.forEach((x, i) => a.cues.push({ t: x.t + 0.14 * (a.extra = (a.extra || 0) + 1), fn: x.fn })); a.cues.sort((x, y) => x.t - y.t);
        return new Promise(r => (a.more = a.more || []).push(r)); }
      if (f.queue) { f.queue.cues.push(...sc.map(x => ({ t: x.t + 0.14, fn: x.fn }))); return new Promise(r => { const q = f.queue, r0 = q.res; q.res = v => { r0(v); r(v); }; }); }
      return new Promise(r => { f.queue = { n, rate, cues: sc, res: r }; }); }
    load(c); let ms = FADE.in; ev(f, 'play', n);
    // the same clip is still on screen at its last frame (it just ended, the loop has not come in yet): it starts again in place
    const V = f.L.find(L => L.buf === c && L.a > 0.5 && !L.fade);
    if (V && !f.cur) { const W = f.L.find(L => L !== V);
      if (W.src && W.a === 0) { if (W.src === f.loop) { f.loop.vs.forEach(park); f.loop.swap = null; } W.src = null; W.wait = false; W.cv.style.opacity = 0; }
      if (W.a === 0) { f.top = f.L.indexOf(V); V.inplace = true; V.gen = ++f.gen; }
    }
    if (f.cur) { const a = f.cur; f.cur = null; const C0 = CLIPS[a.n]; if (C0) { C0.busy = false; C0.stop = null; } a.cues.splice(0).forEach(x => x.fn()); a.res(false); ms = FADE.cut; }
    const C = CLIPS[n];
    if (C) { C.busy = true; C.stop = n === 'bossBlind' ? () => {} : () => { const a = f.cur; if (!a || a.n !== n) return; f.cur = null; a.cues.splice(0); C.busy = false; C.stop = null; a.res(false);
      setTimeout(() => { if (!f.cur && !f.held && inFight) startLoop(f, FADE.cut); }, 60); }; }   // the game cuts it for the defeat: that one comes next
    return new Promise(res => { f.cur = { n, c, cues: cues.slice().sort((a, b) => a.t - b.t), res, hold: n === 'bossBlind', t0: performance.now() };
      const v = c.v; v.loop = false; v.playbackRate = rate; if (!v._ready0) { try { v.currentTime = 0; } catch (e) {} }
      // WebKit may refuse a second playing video without a fresh touch (NotAllowedError): the loop under it is paused and the action
      // asked again once; if it is still refused it goes on at the next touch (Victor 2026-12-17: on the phone the clips must play)
      const go = (again) => run(v).then(() => { const V2 = f.L[f.top]; if (V2.inplace && V2.buf === c) { V2.src = c; V2.wait = true; } else show(f, c, ms); })
        .catch(e => { if (!again && e && e.name === 'NotAllowedError') { ev(f, 'play-retry', n); f.loop.vs.forEach(x => { try { x.pause(); } catch (q) {} });
          return new Promise(r => setTimeout(r, 30)).then(() => go(true)); } throw e; });
      go(false).catch(e => { ev(f, 'play-failed', n + ' ' + (e && e.message)); const a = f.cur; if (!a || a.c !== c) return; f.cur = null; if (C) C.busy = false; a.cues.forEach(x => x.fn()); res(false); startLoop(f, FADE.back); }); }); };
  const pc = window.playClip;
  window.playClip = (name, sp, rate = 1, cues = []) => {
    if (!route || !/^(heroShoot|heroHit|heroWin|bossAttack|bossHit|bossBlind)$/.test(name)) return pc(name, sp, rate, cues);
    const c = (name.startsWith('hero') ? F.hero : F.boss).acts[name];
    if (name === 'heroShoot' && c && c.release) cues = cues.map(x => ({ t: x.t === 2.7 ? c.release : x.t, fn: x.fn }));  // the arrow leaves at the new clip's own release
    if (name === 'bossAttack') { const it = c && c.impact ? c.impact : 2.35;  // the blow lands at the clip's own impact moment
      cues = cues.map(x => ({ t: x.t === 2.35 ? it : x.t, fn: x.fn })).concat([{ t: it, fn: () => { if (!F.hero.cur) play('heroHit', 1.25); } }]); }
    return play(name, rate, cues); };
  // fight on from the bonus scene swap; the sprites take the v7 stills while the fight runs and give everything back afterwards
  const heroStill = () => { F.hero.sp.src = 'img/v7s_odysseus.webp'; };
  new MutationObserver(() => { if (route && !/v7s_odysseus/.test(F.hero.sp.getAttribute('src') || '')) heroStill(); }).observe(F.hero.sp, { attributes: true, attributeFilter: ['src'] });
  const breath = (on) => [F.hero.sp, F.boss.sp].forEach(sp => gsap.getTweensOf(sp).forEach(t => { if (t.vars && 'scaleY' in t.vars) { t.paused(!on); if (!on) gsap.set(sp, { scaleX: 1, scaleY: 1 }); } }));
  const start = () => { if (inFight) return; inFight = true; route = true; setIsland(); setTexts(); gridC = null; breath(false); heroStill(); F.boss.sp.src = `img/v7s_${BH}.webp`;
    F.hero.sp.style.visibility = F.boss.sp.style.visibility = 'hidden';
    for (const f of [F.hero, F.boss]) { f.held = false; f.cur = null; f.on = true; f.L.forEach(L => { L.src = null; L.buf = null; L.a = 0; L.fade = null; });
      load(f.loop); Object.values(f.acts).forEach(load);
      const go = () => { if (!inFight) return; if (f.loop.ok && f.loop.vs[0].readyState >= 2) startLoop(f, 0); else setTimeout(go, 80); }; go(); } };  // still = loop frame 0: no fade
  const stop = () => { if (!inFight) return; inFight = false; route = false; breath(true);
    if (F.boss.held && window.sjAdvanceIsland) sjAdvanceIsland();   // boss defeated: the next bonus goes to the next island
    for (const f of [F.hero, F.boss]) { f.on = false; f.cur = null; f.queue = null; f.held = false; f.loop.vs.forEach(park); Object.values(f.acts).forEach(c => park(c.v));
      f.L.forEach(L => { L.src = null; L.buf = null; L.a = 0; L.fade = null; L.cv.style.opacity = 0; }); f.sp.style.visibility = ''; unput(f.sp); } };
  const eb = window.endBonus;
  // the stage class 'bonus' is the fight: on with the scene swap, off when the game leaves it (then everything goes back at once)
  const st = document.getElementById('stage');
  new MutationObserver(() => { if (st.classList.contains('bonus')) start(); else stop(); }).observe(st, { attributes: true, attributeFilter: ['class'] });
  window.endBonus = async (...a) => { if (route && F.hero.acts.heroWin.ok) await play('heroWin', 1.15);
    route = false;   // the game's exit animations run on the sprites; the canvases keep following them until the fight ends
    return eb(...a); };
  window.__fv7 = F;   // for the stitch check (ops/tools/fight_stitch.mjs)
})();

// Board FX v3 (Victor 2026-12-17: "орба уже нет, надо переименовать… циферки… должно… эпично, красиво… по вертикали… клетки… загораются…
// кристаллики на персонажей накапливаются… засвечивается… градиентом каждый персонаж"). ?fx=1. Code only on top of the game's own events:
// findWins (a winning tumble step), popText (its amount), #multBadge (the multiplier), the header gems (the meters).
(() => {
  if (!/[?&]fx=1/.test(location.search)) return;
  const css = `
    .sjbeam{position:absolute;top:12px;pointer-events:none;z-index:6;mix-blend-mode:screen;transform-origin:50% 50%;
      background:linear-gradient(180deg,transparent,rgba(255,214,120,.0) 4%,rgba(255,214,120,.55) 30%,rgba(255,240,200,.75) 50%,rgba(255,214,120,.55) 70%,rgba(255,214,120,0) 96%,transparent);
      box-shadow:0 0 30px rgba(255,200,90,.35)}
    .sjcg{position:absolute;left:0;top:0;pointer-events:none;border-radius:18%;
      background:radial-gradient(closest-side,rgba(255,236,170,.95),rgba(255,190,70,.55) 55%,rgba(255,160,40,0));box-shadow:0 0 0 3px rgba(255,220,130,.9),0 0 22px 6px rgba(255,190,80,.75)}
    .sjpop{position:absolute;pointer-events:none;z-index:46;white-space:nowrap;font-family:Cinzel,serif;font-weight:900;letter-spacing:.02em;
      background:linear-gradient(#fffbe6,#ffe08a 38%,#e9a02b 62%,#fff1b8);-webkit-background-clip:text;background-clip:text;color:transparent;
      filter:drop-shadow(0 3px 0 #5a1a08) drop-shadow(0 0 10px rgba(255,190,80,.85)) drop-shadow(0 0 24px rgba(255,150,40,.45))}
    #multBadge{color:transparent!important;text-shadow:none!important;font-family:Cinzel,serif!important;font-weight:900!important;font-size:34px!important;
      background:linear-gradient(#fffbe6,#ffe08a 38%,#e9a02b 62%,#fff1b8);-webkit-background-clip:text;background-clip:text;
      filter:drop-shadow(0 3px 0 #5a1a08) drop-shadow(0 0 14px rgba(255,190,80,.9))}
    #sjhead .c .sjglow{position:absolute;left:4px;right:4px;bottom:0;height:calc(30% + var(--lv,0) * 95%);pointer-events:none;z-index:2;border-radius:12px 12px 8px 8px;
      opacity:0;mix-blend-mode:screen;
      background:linear-gradient(0deg,var(--c) 0%,color-mix(in srgb,var(--c) 60%,transparent) 45%,transparent 100%)}
    #sjhead .c .sjglow::after{content:"";position:absolute;left:0;right:0;top:0;height:18px;background:radial-gradient(50% 100% at 50% 100%,rgba(255,255,255,.85),transparent);opacity:calc(var(--lv,0) * 1.2)}
    #sjhead .c.up .sjglow{animation:sjup 1.4s ease-out} @keyframes sjup{0%{opacity:0}14%{opacity:1;filter:brightness(1.8)}100%{opacity:0;filter:brightness(1)}}
    #sjhead .c.up>img{animation:sjupi 1.4s ease-out} @keyframes sjupi{14%{filter:drop-shadow(0 0 16px var(--c)) brightness(1.3)}100%{filter:none}}
    .sjmult{position:absolute;pointer-events:none;z-index:48;white-space:nowrap;font-family:Cinzel,serif;font-weight:900;
      background:linear-gradient(#fffbe6,#ffe08a 38%,#e9a02b 62%,#fff1b8);-webkit-background-clip:text;background-clip:text;color:transparent;
      filter:drop-shadow(0 4px 0 #5a1a08) drop-shadow(0 0 18px rgba(255,190,80,.95)) drop-shadow(0 0 40px rgba(255,140,30,.6))}
    #stage.port #multBadge{font-size:46px!important}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  const stage = () => document.getElementById('stage');
  const fx = (name, x, y, size, dur = .7, z = 47) => { const d = document.createElement('div'); d.className = 'sjfx';
    d.style.cssText = `left:${x}px;top:${y}px;--w:${Math.round(size)}px;--d:${dur}s;background-image:url(img/fx/seq_${name}.webp);z-index:${z}`;
    stage().append(d); setTimeout(() => d.remove(), dur * 1000 + 60); return d; };

  // 1. a winning step: every winning cell lights up, a beam of light runs down each column that has winners
  const light = (b, wins) => { try {
    const fr = document.getElementById('frame'), reels = document.getElementById('reels'); if (!fr || !reels) return;
    const ks = new Set(wins.map(w => w.k)), cols = new Map();
    b.forEach((col, c) => col.forEach(s => { if (!ks.has(s.k) || !s.el) return; const x = gsap.getProperty(s.el, 'x'), y = gsap.getProperty(s.el, 'y'), w = s.el.offsetWidth || 112;
      cols.set(c, x + w / 2);
      const g = document.createElement('div'); g.className = 'sjcg'; Object.assign(g.style, { width: w + 'px', height: w + 'px' }); reels.insertBefore(g, reels.firstChild);
      gsap.set(g, { x, y }); gsap.timeline({ onComplete: () => g.remove() }).fromTo(g, { opacity: 0, scale: .6 }, { opacity: 1, scale: 1.04, duration: .22, ease: 'back.out(2)' })
        .to(g, { opacity: .55, scale: .98, duration: .3, yoyo: true, repeat: 1, ease: 'sine.inOut' }).to(g, { opacity: 0, duration: .25 }); }));
    const W = (reels.querySelector('.cell') || {}).offsetWidth || 112;
    [...cols.entries()].forEach(([c, cx], i) => { const m = document.createElement('div'); m.className = 'sjbeam';
      Object.assign(m.style, { left: reels.offsetLeft + cx - W * .55 + 'px', width: W * 1.1 + 'px', height: reels.offsetHeight + 'px' }); fr.append(m);
      gsap.timeline({ delay: i * .05, onComplete: () => m.remove() }).fromTo(m, { scaleY: 0, opacity: 0 }, { scaleY: 1, opacity: 1, duration: .28, ease: 'power2.out' })
        .to(m, { opacity: .35, duration: .35 }).to(m, { opacity: 0, scaleX: .4, duration: .35, ease: 'power2.in' }); });
  } catch (e) {} };
  // 2. the amount of a step: a big glossy gold number that punches in, grows with the win, and floats away
  const pop = (txt, x, y) => { const v = parseFloat(String(txt).replace(/[^\d.]/g, '')) || 0, bet = (typeof BET === 'number' && BET) || 1, r = v / bet;
    const fs = Math.round(Math.min(110, 46 + Math.sqrt(r) * 9) * (stage().classList.contains('port') ? 1.45 : 1)), p = document.createElement('div'); p.className = 'sjpop'; p.textContent = txt;
    p.style.cssText = `left:${x}px;top:${y}px;font-size:${fs}px`; stage().append(p);
    fx(r >= 5 ? 'win' : 'twinkle', x, y, fs * (r >= 5 ? 4.2 : 3), .8);
    gsap.timeline({ onComplete: () => p.remove() })
      .fromTo(p, { xPercent: -50, yPercent: -50, scale: .2, rotation: -8, opacity: 0 }, { scale: 1.18, rotation: 0, opacity: 1, duration: .32, ease: 'back.out(3)' })
      .to(p, { scale: 1, duration: .18, ease: 'sine.out' }).to(p, { y: '-=26', duration: .7, ease: 'sine.inOut' })
      .to(p, { y: '-=50', opacity: 0, scale: .85, duration: .45, ease: 'power1.in' }); };
  // 3. the multiplier symbol is the compass now, not the owl orb
  const rename = root => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) if (/owl orb/i.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/OWL ORBS?/g, 'COMPASS').replace(/Owl Orbs?/g, 'Compass').replace(/orbs/g, 'compasses'); };
  // 4. the header meters: each hero glows in his colour as his crystals fill, and pulses when full
  const meters = () => document.querySelectorAll('#sjhead .c').forEach(c => { if (!c.querySelector('.sjglow')) { const g = document.createElement('div'); g.className = 'sjglow'; c.prepend(g); }
    const gm = [...c.querySelectorAll('.gm')], n = gm.filter(x => !/gem2_empty/.test(x.getAttribute('src') || '')).length;
    const lv = n / Math.max(1, gm.length), was = +c.dataset.lv || 0; c.dataset.lv = lv;
    c.style.setProperty('--lv', lv.toFixed(2)); c.classList.toggle('full', gm.length > 0 && n === gm.length);
    if (lv > was) { c.classList.remove('up'); void c.offsetWidth; c.classList.add('up'); } });

  const t = setInterval(() => {
    if (typeof window.findWins !== 'function' || typeof window.popText !== 'function' || !document.getElementById('sjhead')) return; clearInterval(t);
    const fw = window.findWins; window.findWins = b => { const r = fw(b); if (r && r.length) light(b, r); return r; };
    const pt = window.popText; window.popText = (txt, x, y, cls = '') => cls ? pt(txt, x, y, cls) : pop(txt, x, y);
    const mb = document.getElementById('multBadge'); let lastM = '';
    if (mb) new MutationObserver(() => { if (/OWL/.test(mb.textContent)) { mb.textContent = mb.textContent.replace(/OWL ORBS?/, 'COMPASS'); return; }
      const m = (mb.textContent.match(/×\s*(\d+)/) || [])[1]; if (!m || mb.textContent === lastM) return; lastM = mb.textContent; setTimeout(() => { lastM = ''; }, 1500);
      const rf = document.getElementById('reels').getBoundingClientRect(), sr = stage().getBoundingClientRect(), kk = sr.width / SW();
      const cx = (rf.left + rf.width / 2 - sr.left) / kk, cy = (rf.top + rf.height / 2 - sr.top) / kk, br = mb.getBoundingClientRect();
      const bx = (br.left + br.width / 2 - sr.left) / kk, by = (br.top + br.height / 2 - sr.top) / kk, port = stage().classList.contains('port');
      const d = document.createElement('div'); d.className = 'sjmult'; d.textContent = '×' + m; d.style.cssText = `left:${cx}px;top:${cy}px;font-size:${port ? 230 : 190}px`; stage().append(d);
      fx('win', cx, cy, port ? 900 : 720, .9); try { flash(.4, .5); } catch (e) {}
      gsap.timeline({ onComplete: () => { d.remove(); fx('twinkle', bx, by, 260, .6); } })
        .fromTo(d, { xPercent: -50, yPercent: -50, scale: .1, rotation: -12, opacity: 0 }, { scale: 1.25, rotation: 0, opacity: 1, duration: .38, ease: 'back.out(2.6)' })
        .to(d, { scale: 1, duration: .15 }).to(d, { left: bx, top: by, scale: .22, opacity: .6, duration: .32, ease: 'power2.in' }); })
      .observe(mb, { childList: true, characterData: true, subtree: true });
    rename(document.body); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) rename(n); }))).observe(document.body, { childList: true, subtree: true });
    meters(); new MutationObserver(meters).observe(document.getElementById('sjhead'), { subtree: true, attributes: true, attributeFilter: ['src'] });
  }, 200);
})();

// Game logo v82 (Victor 2026-12-17: "логотип… в нашем стиле, как… Супервин… давай попробуем первый"): glossy semi-3D redraw (Seedream),
// background removed, the original Spinjoy Games badge back in the medallion. ?lg=3 shows candidate 3, ?lg=old the previous logo.
(() => {
  const v = (location.search.match(/[?&]lg=(1|3|old)/) || [, '1'])[1]; if (v === 'old') return;
  const src = `img/logo_v82_${v}.webp`;
  const swap = () => ['logo', 'ldLogo'].forEach(id => { const el = document.getElementById(id); if (el && !el.getAttribute('src').endsWith(src)) el.src = src; });
  // the loading logo stays hidden until it is the new one (no flash of the old logo on the cover)
  const st = document.createElement('style'); st.textContent = `#ldLogo:not([src*="logo_v82_"]){visibility:hidden!important}`; document.head.append(st);
  swap(); const t = setInterval(swap, 300); setTimeout(() => clearInterval(t), 8000);
})();


// BATTLE entry v93 (Victor 2026-12-17: "меч в меч вставляется, появляется плашка… декомпозицию через нано-банану… вертикальное… как луч…
// сверху вниз… как будто располовинивает… не целиком весь экран"). Layers from Nano Banana 3 (img/tr/battle3.webp flat plaque,
// bt_sword.webp, mirrored for the second) and a gpt-image light beam (bt_beam.webp): the beam cuts down through the plaque's place, the
// two swords fly in from the lower corners and cross behind the title with a flash, the plaque pops in front, then the spins, text, button.
(() => {
  if (!/[?&]fx=1/.test(location.search)) return;
  const st = document.createElement('style'); st.textContent = `#ovIntro .btfx{position:absolute;pointer-events:none;max-width:none;will-change:transform,opacity}
    #ovIntro .btbeam{mix-blend-mode:screen;transform-origin:50% 0}
    #ovIntro .btflash{border-radius:50%;background:radial-gradient(closest-side,rgba(255,250,225,1),rgba(255,214,120,.75) 35%,rgba(255,170,60,0) 72%);mix-blend-mode:screen}
    #ovIntro .ovbox{position:relative;z-index:2}`; document.head.append(st);
  let busy = false;
  const play = ov => {
    const box = ov.querySelector('.ovbox'); if (!box || busy) return; busy = true; setTimeout(() => busy = false, 1500);
    // Victor 2026-12-17: on mobile one word fell onto a third line; the same rule, said shorter (two lines)
    const ovp = box.querySelector('.ovp'), SHORT = [[/Polyphemus/, 'Every win is an arrow. Blind Polyphemus and every later win is doubled.'],
      [/Siren/, 'Every win is an arrow. Silence the Siren and every later win is doubled.'], [/Scylla/, 'Every win is an arrow. Defeat Scylla and every later win is doubled.'],
      [/Antinous/, 'Every win is an arrow. Defeat Antinous and every later win is doubled.']];
    if (ovp) { const m = SHORT.find(([re]) => re.test(ovp.textContent)); if (m && ovp.textContent !== m[1]) ovp.textContent = m[1]; }
    ov.querySelectorAll('.btfx').forEach(x => x.remove()); gsap.set(box, { clearProps: 'transform' });
    const O = ov.getBoundingClientRect(), B = box.getBoundingClientRect(), k = O.width / ov.offsetWidth || 1;   // the stage may be scaled
    const bx = (B.left - O.left) / k, by = (B.top - O.top) / k, bw = B.width / k, bh = B.height / k, cx = bx + bw / 2, cy = by + bh * .13;
    const mk = (cls, src) => { const el = document.createElement(src ? 'img' : 'div'); el.className = 'btfx ' + cls; if (src) el.src = src; ov.insertBefore(el, box); return el; };
    const beam = mk('btbeam', 'img/tr/bt_beam.webp'), bmH = bh * 1.9, bmW = bmH * 353 / 1510;
    Object.assign(beam.style, { left: cx - bmW / 2 + 'px', top: by + bh / 2 - bmH / 2 + 'px', width: bmW + 'px', height: bmH + 'px' });
    const sw = bw * .66, sh = sw * 770 / 753, s1 = mk('', 'img/tr/bt_sword.webp'), s2 = mk('', 'img/tr/bt_sword_l.webp');   // its own mirrored file: a scaleX flip got lost in the clash tweens
    [s1, s2].forEach(el => Object.assign(el.style, { left: cx - sw / 2 + 'px', top: cy - sh / 2 + 'px', width: sw + 'px', height: sh + 'px' }));
    const fl = mk('btflash'), fs = bw * .55; Object.assign(fl.style, { left: cx - fs / 2 + 'px', top: cy - fs / 2 + 'px', width: fs + 'px', height: fs + 'px' });
    gsap.killTweensOf(box);   // the text keeps the game's own fade-in (a second one made it blink)
    gsap.timeline({ onComplete: () => { busy = false; } })
      .set(box, { opacity: 0, scale: .55 })
      .fromTo(beam, { scaleY: 0, opacity: 1 }, { scaleY: 1, duration: .32, ease: 'power2.in' }, 0)
      .to(beam, { opacity: .8, scaleX: 1.5, duration: .6, ease: 'power1.out' }, .55)
      .add(() => gsap.to(beam, { opacity: .45, scaleX: 1.15, duration: 1.1, yoyo: true, repeat: -1, ease: 'sine.inOut' }), 1.15)   // Victor: glows in a loop until FIGHT
      .fromTo(s1, { x: -bw * .75, y: bh * .75, rotation: -12, opacity: 0 }, { x: 0, y: 0, rotation: 0, opacity: 1, duration: .38, ease: 'power3.in' }, .12)
      .fromTo(s2, { x: bw * .75, y: bh * .75, rotation: 12, opacity: 0 }, { x: 0, y: 0, rotation: 0, opacity: 1, duration: .38, ease: 'power3.in' }, .12)
      .add(() => { try { SND.play('fight_title', 1); } catch (e) {} }, .48)
      .fromTo(fl, { scale: .2, opacity: 1 }, { scale: 2.4, opacity: 0, duration: .55, ease: 'power2.out' }, .48)
      .to([s1, s2], { scale: 1.06, duration: .08, yoyo: true, repeat: 1, ease: 'power1.inOut' }, .48)
      .to(box, { opacity: 1, scale: 1, duration: .5, ease: 'back.out(1.7)' }, .56);
  };
  const t = setInterval(() => { const ov = document.getElementById('ovIntro'); if (!ov) return; clearInterval(t);
    let was = ov.classList.contains('vis');   // only the moment it appears (later class changes re-ran it and the text blinked)
    const off = () => ov.querySelectorAll('.btfx').forEach(x => { gsap.killTweensOf(x); gsap.to(x, { opacity: 0, duration: .25, onComplete: () => x.remove() }); });
    ov.addEventListener('click', ev => { if (ev.target.closest('#goFs')) off(); }, true);
    new MutationObserver(() => { const now = ov.classList.contains('vis'); if (now && !was) play(ov); if (!now && was) off(); was = now; }).observe(ov, { attributes: true, attributeFilter: ['class'] }); }, 200);
})();

// Big Win: the vase v98 (Victor 2026-12-17: "вазу… разбивается… рассыпаются монетки… вау"; then "криво… двигается… вниз… через
// прозрачность… размазано по краям… дешево… декомпозицию… с помощью нано-бананы 3… кусками анимировать, чтобы… качественно…
// Где… Big Win… я не вижу"). Decomposed, no video: the approved amphora (vase v95 #1), the same amphora with glowing cracks (one Nano
// Banana 3 edit, the same framing), its separate shards and the BIG WIN title in the Super Win style (gpt-image, transparent; layers in
// img/bw/, concept/gen_vase_layers_v98.py, build_bw_v98.py). v99 ("тряска… не очень красивая… издалека… приближается… взрывается…
// циферки под Big Win… сразу… свечение посередине… не круче, чем Super Win"): the amphora flies in from far away, heating up on the way,
// and bursts right in front of us; the shards fly out past the screen edges, the sharp coin waves of the Super Win pour out, BIG WIN and the
// amount count up. On an ordinary win from 5x to 15x the bet (from 15x the Super Win scene). ?vase=demo plays it 7 s after loading.
(() => {
  if (!/[?&]fx=1/.test(location.search)) return;
  const LITE = matchMedia('(pointer:coarse)').matches || /iPhone|iPad|Android/.test(navigator.userAgent);
  const st = document.createElement('style'); st.textContent = `#sjbw{position:absolute;inset:0;z-index:70;pointer-events:none;display:none;overflow:hidden}
    #sjbw>*{position:absolute;max-width:none;transform-origin:50% 50%}
    #sjbw .dim{inset:0;background:radial-gradient(circle at 50% 46%,rgba(70,34,6,.55),rgba(0,0,0,.82))}
    #sjbw .glow{border-radius:50%;background:radial-gradient(closest-side,rgba(255,214,120,.95),rgba(255,170,40,.45) 45%,rgba(255,140,20,0))}
    #sjbw .flash{inset:0;background:radial-gradient(circle at 50% 46%,#fffbe8,rgba(255,220,130,.85) 35%,rgba(255,190,80,0) 75%);opacity:0}
    #sjbw .rays{mix-blend-mode:screen;opacity:0}
    #sjbw .sh{-webkit-mask:url(img/bw/title.webp) 0 0/100% 100% no-repeat;mask:url(img/bw/title.webp) 0 0/100% 100% no-repeat;mix-blend-mode:screen;
      background:url(img/fx/seq_shine.webp) 0 0/calc(var(--w) * 16) var(--w) no-repeat;opacity:0}
    #sjbw .sh.go{opacity:1;animation:sjfxp .7s steps(16) forwards}
    #sjbw .amt{left:50%;white-space:nowrap;font-family:Cinzel,serif;font-weight:900;letter-spacing:.02em;transform:translateX(-50%);
      background:linear-gradient(#fff6d0,#ffd36a 45%,#c77d1c 70%,#ffe39a);-webkit-background-clip:text;background-clip:text;color:transparent;
      filter:drop-shadow(0 3px 0 #5a1a08) drop-shadow(0 0 3px rgba(20,6,0,.95)) drop-shadow(0 0 12px rgba(0,0,0,.85))}`; /* the amount readable over the coin clip */ document.head.append(st);
  let root, J, busy = false;
  // Crisp coins (Victor 2026-12-17: the coin rain sheet "размываются… грязно"; the laurel coin "были лучше"): each coin is its own element,
  // the laurel coin spin sheet x2 (img/bw/coin8.webp, 8 frames of 512, concept/build_coin_v105.py) - sharp at any size. A burst: the coins
  // shoot out of a point towards the camera (growing), arc and fall past the bottom, spinning.
  // v107 (Victor: "спрайт сразу сгенерить… покадрово соединить… парочку спрайтов монет… в разных ракурсах… динамика"): two generated
  // frame-by-frame sheets of one bright laurel coin tumbling in 3D (flip end over end / tumble on a diagonal axis), 12 frames of 448 in 6x2
  // (img/bw/coin_flip.webp, coin_tumble.webp; concept/gen_coin_sprite_v107.py, build_coin_sprite_v107.py); each coin a random sheet, phase,
  // speed and turn, so the axes differ.
  { const kf = Array.from({ length: 13 }, (_, i) => `${(i * 100 / 12).toFixed(3)}%{background-position:${(i % 12 % 6) * 20}% ${Math.floor(i % 12 / 6) * 100}%}`).join('');
    const c = document.createElement('style'); c.textContent = `#sjbw .c8{background:0 0/600% 200% no-repeat;animation:sjc12 var(--sp) steps(1,end) infinite;animation-delay:var(--dl)}
      #sjbw .c8.f{background-image:url(img/bw/coin_flip.webp)}#sjbw .c8.t{background-image:url(img/bw/coin_tumble.webp)}@keyframes sjc12{${kf}}`; document.head.append(c);
    ['flip', 'tumble'].forEach(n => { const i = new Image(); i.src = `img/bw/coin_${n}.webp`; }); }
  // v108 (Victor 2026-12-17: the coins by code "очень топорно… не похоже на… Wan… зависают… нету motion blur"): the coin explosion is a
  // Wan clip (laurel coins bursting at the camera on black, concept/coin_burst_video_v106.py), 1280x720 / 720x1280, shown with screen blend
  // over the whole stage; BIG WIN plays it all, WIN only its first 1.5 s
  // #sjbw must not be its own stacking context or the screen blend sees nothing under it and the clip's black covers the game: the layer has
  // no z-index of its own, its children sit at 70 on the stage; fading is done on the children (opacity on the layer would isolate it again)
  { const c = document.createElement('style'); c.textContent = '#sjbw{z-index:auto!important}#sjbw>*{z-index:70!important}#sjbw .cv{object-fit:cover;mix-blend-mode:screen;pointer-events:none}'; document.head.append(c); }
  const RAIN = { name: LITE ? 'coinrain2r' : 'coinrain2', r2: LITE };
  const cvid = {};
  const getV = port => { const k = port ? 'port' : 'land'; if (!cvid[k]) { const v = document.createElement('video'); v.src = `img/bw/coins_${k}.mp4`; v.muted = true; v.playsInline = true;
    v.preload = 'auto'; v.className = 'cv'; cvid[k] = v; } return cvid[k]; };
  setTimeout(() => { const st = document.getElementById('stage'); if (st) getV(st.classList.contains('port')); }, 1500);
  // full stage (BIG WIN), or a smaller cloud around a point with soft edges (WIN, the lowest grade)
  const playCoins = (par, before, stg, until, at) => { const v = getV(stg.classList.contains('port'));
    if (at) { const w = at[2], h = w * (stg.classList.contains('port') ? 16 / 9 : 9 / 16); Object.assign(v.style, { left: at[0] - w / 2 + 'px', top: at[1] - h / 2 + 'px', width: w + 'px', height: h + 'px', opacity: .9, display: 'block',
      webkitMaskImage: 'radial-gradient(closest-side,#000 45%,transparent)', maskImage: 'radial-gradient(closest-side,#000 45%,transparent)' }); }
    else Object.assign(v.style, { left: 0, top: 0, width: stg.offsetWidth + 'px', height: stg.offsetHeight + 'px', opacity: 1, display: 'block', webkitMaskImage: 'none', maskImage: 'none' });
    par.insertBefore(v, before || null);
    try { v.currentTime = 0; v.play().catch(() => {}); } catch (e) {} gsap.to(v, { opacity: 0, duration: .35, delay: Math.max(0, until - .35) }); };
  const burst = (par, before, cx, cy, n, z0, sx, sy, H0, T = 0) => { for (let k = 0; k < n; k++) setTimeout(() => { if (!par.isConnected) return;
    const c = document.createElement('div'), z = z0 * (.7 + Math.random() * .6); c.className = 'c8 ' + (Math.random() < .5 ? 'f' : 't');
    Object.assign(c.style, { left: cx - z / 2 + 'px', top: cy - z / 2 + 'px', width: z + 'px', height: z + 'px' });
    c.style.setProperty('--sp', (.5 + Math.random() * .45) + 's'); c.style.setProperty('--dl', -Math.random() + 's'); par.insertBefore(c, before || null);
    // an explosion as in the Wan clip (Victor: "разлет… как в Wan… динамики"): every direction at once; the near coins fly straight at the
    // camera - accelerating, growing huge and leaving past the screen edges; the far ones shoot out fast, slow down and fade
    const a = Math.random() * Math.PI * 2, near = Math.random() < .5, r0 = Math.random() * 360, dir = (Math.random() - .5) * 120;
    if (near) { const dur = .75 + Math.random() * .5, D = Math.hypot(sx, sy) * (1 + Math.random() * .5);
      gsap.fromTo(c, { x: 0, y: 0, scale: .5, rotation: r0 }, { x: Math.cos(a) * D, y: Math.sin(a) * D, scale: 3.6 + Math.random() * 2, rotation: r0 + dir, duration: dur, ease: 'power2.in' });
      setTimeout(() => c.remove(), dur * 1000 + 60); }
    else { const dur = 1.1 + Math.random() * .6, D = Math.hypot(sx, sy) * (.35 + Math.random() * .55);
      gsap.fromTo(c, { x: 0, y: 0, scale: .5, rotation: r0, opacity: 1 }, { x: Math.cos(a) * D, y: Math.sin(a) * D * .8 + sy * .2, scale: 1.1 + Math.random() * .7, rotation: r0 + dir, duration: dur, ease: 'expo.out' });
      gsap.to(c, { opacity: 0, duration: dur * .3, delay: dur * .7 }); setTimeout(() => c.remove(), dur * 1000 + 60); }
  }, Math.random() * T * 1000); };
  fetch('img/bw/bw.json').then(r => r.json()).then(j => { J = j; j.pieces.forEach(p => { const i = new Image(); i.src = 'img/bw/' + p.f; }); }).catch(() => {});
  ['vase', 'crack', 'title'].forEach(n => { const i = new Image(); i.src = `img/bw/${n}.webp`; });
  const play = (win) => new Promise(res => { if (busy) return res(); 
    const stg = document.getElementById('stage'), reels = document.getElementById('reels') || document.getElementById('frame'); if (!stg || !reels || !J) return res(); busy = true;
    if (root) root.remove(); root = document.createElement('div'); root.id = 'sjbw'; stg.append(root);
    const W = stg.offsetWidth, H = stg.offsetHeight, S0 = stg.getBoundingClientRect(), k = S0.width / W || 1, R = reels.getBoundingClientRect();
    const cx = (R.left + R.width / 2 - S0.left) / k, cy = (R.top + R.height / 2 - S0.top) / k;
    const vh = Math.min(R.height / k * .86, H * .5), vw = vh * 683 / 1200, big = Math.max(W, H);
    const el = (tag, cls, css) => { const e = document.createElement(tag); e.className = cls; Object.assign(e.style, css); root.append(e); return e; };
    const box = (w, h, x = cx, y = cy) => ({ left: x - w / 2 + 'px', top: y - h / 2 + 'px', width: w + 'px', height: h + 'px' });
    const dim = el('div', 'dim', {}), glow = el('div', 'glow', box(vh * 1.25, vh * 1.25)), rays = el('img', 'rays', box(vh * 1.9, vh * 1.9)); rays.src = 'img/sw/rays.webp';
    const vase = el('img', 'vase', box(vw, vh)); vase.src = 'img/bw/vase.webp';
    const crack = el('img', 'crack', { ...box(vw, vh), opacity: 0 }); crack.src = 'img/bw/crack.webp';
    // shards start where they are in the exploded layout, scaled to the amphora, and fly out along their own direction past the edges
    const [bx0, by0, bx1, by1] = J.box, lc = [(bx0 + bx1) / 2, (by0 + by1) / 2], s0 = vh * .95 / (by1 - by0);
    const shards = J.pieces.map(p => { const dx = (p.cx - lc[0]) * s0, dy = (p.cy - lc[1]) * s0, i = el('img', 'sh', { ...box(p.w * s0, p.h * s0, cx + dx, cy + dy), opacity: 0 });
      i.src = 'img/bw/' + p.f; const a = Math.atan2(dy, dx || .01); return { i, a }; });
    const flash = el('div', 'flash', {});
    const tw = Math.min(W * .8, vh * 1.25), th = tw * 459 / 1473, ty = cy - vh * .12;   // plate v102: the SUPER WIN plate itself with the word changed (Nano Banana 3)
    const title = el('img', 'title', { ...box(tw, th, cx, ty), opacity: 0 }); title.src = 'img/bw/title.webp';
    const sh = el('div', 'sh', box(tw, th, cx, ty)); sh.style.setProperty('--w', tw + 'px');
    const fs = Math.round(Math.min(tw * .17, 96)), amt = el('div', 'amt', { top: ty + th * .56 + 'px', fontSize: fs + 'px', opacity: 0 }); amt.textContent = '0.00';
    const twk = () => { if (LITE || !root) return; const a = Math.random() * Math.PI * 2, r = tw * (.25 + Math.random() * .3), d = document.createElement('div');
      d.className = 'sjfx'; d.style.cssText = `left:${cx + Math.cos(a) * r}px;top:${ty + Math.sin(a) * r * .55}px;--w:${Math.round(tw * .2)}px;--d:.8s;background-image:url(img/fx/seq_twinkle.webp);z-index:6`;
      root.append(d); setTimeout(() => d.remove(), 860); };
    root.style.display = 'block';
    // the coin rain of the Super Win (Victor: «эталон… Супервин… такие же разлеты… разные по насыщенности, по массе»): BIG WIN 3 waves, WIN 1, SUPER WIN 6
    const rain = (par, before, x, y, w) => { const d = document.createElement('div'); d.className = 'sjfx hole' + (RAIN.r2 ? ' r2' : '');
      d.style.cssText = `left:${x}px;top:${y}px;--w:${Math.round(w)}px;--d:1.25s;background-image:url(img/fx/seq_${RAIN.name}.webp)`; if (Math.random() < .5) d.style.transform = 'translate(-50%,-50%) scaleX(-1)';
      par.insertBefore(d, before); setTimeout(() => d.remove(), 1320); };
    const coins = (i) => rain(root, title, cx, cy, big * (1.05 + i * .12)); const coinsOld = (i) => burst(root, title, cx, cy, [LITE ? 32 : 64, LITE ? 16 : 34, LITE ? 0 : 24][i], vh * .19, W * .5, H * .5, H, [.12, .3, .3][i]);
    const B = .85;   // the burst (Victor: «подлетало быстрее, взрывалось… в том темпе»)
    try { SND.play('orb', .8); } catch (e) {}
    const tl = gsap.timeline({ onComplete: () => { root.style.display = 'none'; root.remove(); root = null; busy = false; res(); } })
      .fromTo(dim, { opacity: 0 }, { opacity: 1, duration: .25 }, 0)
      // the approach: from far away (small, high, turned) straight at us, faster and faster, heating up on the way
      .fromTo([vase, crack], { scale: .1, y: -vh * .32, rotation: -16 }, { scale: 1.22, y: 0, rotation: 4, duration: B, ease: 'power2.in' }, 0)
      .fromTo(vase, { opacity: 0 }, { opacity: 1, duration: .18 }, 0)
      .fromTo(glow, { scale: .08, opacity: 0, y: -vh * .32 }, { scale: 1.05, opacity: .6, y: 0, duration: B, ease: 'power2.in' }, 0)   // the glow travels with the amphora, never bigger than it
      .to(crack, { opacity: 1, duration: .55, ease: 'power1.in' }, B - .6)
      .add(() => { try { SND.play('blind', .7); } catch (e) {} }, B - .05)
      // the burst
      .set([vase, crack], { opacity: 0 }, B).to(glow, { scale: 2.4, opacity: 0, duration: .6, ease: 'power2.out' }, B)
      .fromTo(flash, { opacity: 1 }, { opacity: 0, duration: .55, ease: 'power2.out', immediateRender: false }, B)
      .add(() => { try { SND.play('coins', 1); SND.play('win', .9); } catch (e) {} coins(0); }, B).add(() => coins(1), B + .4).add(() => { if (!LITE) coins(2); }, B + .85)
      .fromTo(rays, { scale: .4, opacity: 0, rotation: 0 }, { scale: 1, opacity: .85, rotation: 40, duration: 2.6, ease: 'power1.out' }, B)
      .fromTo(title, { scale: 1.9, opacity: 0 }, { scale: 1, opacity: 1, duration: .45, ease: 'back.out(2)' }, B + .08)
      .fromTo(amt, { scale: 1.6, opacity: 0 }, { scale: 1, opacity: 1, duration: .45, ease: 'back.out(2)' }, B + .08)
      .add(() => countTo(amt, 0, win, 1.6), B + .1)
      // the light in the middle stays and breathes behind the title; the shine runs over the letters, twinkles around (as in the Super Win, lighter)
      .fromTo(glow, { scale: 1.1, opacity: 0 }, { scale: 1.6, opacity: .55, duration: .5, immediateRender: false }, B + .45)
      .to(glow, { scale: 1.75, opacity: .4, duration: .9, yoyo: true, repeat: 1, ease: 'sine.inOut' }, B + .95)
      .add(() => { sh.classList.remove('go'); void sh.offsetWidth; sh.classList.add('go'); }, B + .6).add(() => { sh.classList.remove('go'); void sh.offsetWidth; sh.classList.add('go'); }, B + 1.9)
      .add(twk, B + .5).add(twk, B + .8).add(twk, B + 1.1).add(twk, B + 1.5).add(twk, B + 1.9).add(twk, B + 2.3)
      .to(title, { scale: 1.05, duration: .18, yoyo: true, repeat: 1, ease: 'sine.inOut' }, B + 1.8)
      .add(() => gsap.to([...root.children], { opacity: 0, duration: .4 }), B + 2.9).add(() => {}, B + 3.35);
    shards.forEach(({ i, a }, n) => { const d = big * (.6 + Math.random() * .25);   // fast start, then a readable drift out of the screen
      tl.set(i, { opacity: 1 }, B).to(i, { x: Math.cos(a) * d, y: Math.sin(a) * d + big * .1, rotation: (Math.random() - .5) * 360, scale: 1.3, duration: 1.7 + Math.random() * .4, ease: 'power3.out' }, B); });
  });
  window.sjVase = play;
  // WIN, the lowest grade (Victor 2026-12-17: "отличие… супер вина и биг вина и просто вина… по грейдам… визуально"): from 2x to 5x the
  // bet a short plain plate (sea-teal, no laurels; img/bw/win.webp, concept/gen_win_title_v101.py) over the board with the amount and one
  // coin burst, no dimming, it does not hold the game. BIG WIN 5-15x (the vase, red plate with laurels), SUPER WIN from 15x (the medallion).
  { const i = new Image(); i.src = 'img/bw/win.webp'; }
  let wroot = null;
  const playWin = (win) => { const stg = document.getElementById('stage'), reels = document.getElementById('reels') || document.getElementById('frame'); if (!stg || !reels || root) return;
    if (wroot) wroot.remove(); const r = wroot = document.createElement('div'); r.id = 'sjbw'; r.style.cssText = 'display:block;background:none'; stg.append(r);
    const W = stg.offsetWidth, S0 = stg.getBoundingClientRect(), k = S0.width / W || 1, R = reels.getBoundingClientRect();
    const cx = (R.left + R.width / 2 - S0.left) / k, cy = (R.top + R.height / 2 - S0.top) / k, tw = Math.min(R.width / k * .58, 440), th = tw * 542 / 1327;   // plate v103
    const pl = document.createElement('img'); pl.src = 'img/bw/win.webp'; Object.assign(pl.style, { left: cx - tw / 2 + 'px', top: cy - th * .75 + 'px', width: tw + 'px', height: th + 'px' }); r.append(pl);
    const amt = document.createElement('div'); amt.className = 'amt'; Object.assign(amt.style, { top: cy + th * .3 + 'px', fontSize: Math.round(tw * .15) + 'px' }); amt.textContent = '0.00'; r.append(amt);
    // Victor 2026-12-17: "плашка появляется… слабо… парочку монеток… высыпалось": a warm flash behind the plate and a handful of spinning
    // coins bursting up out of it and falling down over the board
    const gl = document.createElement('div'); Object.assign(gl.style, { left: cx - tw * .75 + 'px', top: cy - th * .25 - tw * .75 + 'px', width: tw * 1.5 + 'px', height: tw * 1.5 + 'px', borderRadius: '50%',
      background: 'radial-gradient(closest-side,rgba(255,226,150,.9),rgba(255,180,60,.35) 50%,rgba(255,150,30,0))', opacity: 0 }); r.prepend(gl);
    try { SND.play('win', .7); SND.play('coins', .6); } catch (e) {}
    const H0 = stg.offsetHeight;
    gsap.timeline({ onComplete: () => { r.remove(); if (wroot === r) wroot = null; } })
      .fromTo(gl, { scale: .3, opacity: 0 }, { scale: 1, opacity: 1, duration: .25, ease: 'power2.out' }, 0).to(gl, { opacity: .35, scale: 1.15, duration: .8 }, .25)
      .add(() => { const d = document.createElement('div'); d.className = 'sjfx hole' + (RAIN.r2 ? ' r2' : ''); d.style.cssText = `left:${cx}px;top:${cy - th * .25}px;--w:${Math.round(R.width / k * 1.25)}px;--d:1.25s;background-image:url(img/fx/seq_${RAIN.name}.webp)`; r.insertBefore(d, pl); setTimeout(() => d.remove(), 1320); }, .04)
      .add(() => 0 && burst(r, pl, cx, cy - th * .25, LITE ? 16 : 30, tw * .19, tw * .8, th * 2.4, H0, .12), .06)
      .fromTo(pl, { scale: 1.7, opacity: 0 }, { scale: 1, opacity: 1, duration: .35, ease: 'back.out(2.2)' }, 0)
      .fromTo(amt, { scale: .5, opacity: 0 }, { scale: 1, opacity: 1, duration: .3, ease: 'back.out(2)' }, .1)
      .add(() => countTo(amt, 0, win, .7), .12)
      .to(pl, { scale: 1.05, duration: .15, yoyo: true, repeat: 1, ease: 'sine.inOut' }, .9)
      .add(() => gsap.to([...r.children], { opacity: 0, duration: .3 }), 1.8).add(() => {}, 2.15); };
  window.sjWin = playWin;
  const t = setInterval(() => { if (typeof window.tumbleLoop !== 'function') return; clearInterval(t); const orig = window.tumbleLoop;
    window.tumbleLoop = async (...a) => { const w = await orig(...a);
      try { if (!S.inBonus && w >= 5 * BET && w < 15 * BET) await play(w); else if (!S.inBonus && w >= 2 * BET && w < 5 * BET) playWin(w); } catch (e) { console.warn(e); } return w; }; }, 200);
  if (/[?&]vase=demo/.test(location.search)) setTimeout(() => play((window.BET || 1) * 8.4), 7000);
  if (/[?&]win=demo/.test(location.search)) setTimeout(() => playWin((window.BET || 1) * 3.2), 7000);
})();





// Buy and boost windows v106 (Victor 2026-12-17: «шапки… хорошо выглядят… вырезать зеленую… кнопку… текста… иконки… самую нижнюю часть…
// плюс-минус… циферка… кнопка… X… тоже вырезать. Все остальное остается… эффекты… остаются… пишем… нашим шрифтом… шрифт и текст может
// поменяться… какие… механики они придумают»). The window is the approved concept v104 itself (img/buy3/plate_*.webp: title banner with
// its lettering, card frames, rays, glowing coins, Odysseus; concept/clean_buy_v106.py). On it, separate layers at the concept's own
// places (img/buy2/, concept/split_buy_v105.py): the emblems, the green buttons, the bet bar, the close button; and the live words in the
// game's fonts: card titles Cinzel (--f-title), texts, prices and the bet Inter (--f-ui). Coordinates are the concept's pixels (1024 wide).
// BUY: the game's offers (100x, 200x, its hidden #mBuy buttons). BOOST: Double Chance is the game's boost toggle; Triple Chance is the
// template's second card (not in the maths yet: shown, not clickable). Static: appears with a short fade.
(() => {
  const st = () => document.getElementById('stage');
  const W = {
    buy: { plate: 'plate_buy', y0: 40, h: 1340, x: [918, 118], bet: [512, 1273, 640],
      cards: [{ cx: 322, em: 'em_ship', ey: 645, ty: 770, dy: 832, by: 1020 }, { cx: 707, em: 'em_bow', ey: 645, ty: 770, dy: 832, by: 1020 }] },
    boost: { plate: 'plate_boost', y0: 30, h: 1400, x: [917, 108], bet: [512, 1328, 665],
      cards: [{ cx: 328, em: 'em_compass', ey: 700, ty: 832, dy: 915, by: 1105 }, { cx: 700, em: 'em_bolt', ey: 700, ty: 832, dy: 915, by: 1105 }] } };
  const css = `#sjBuy{position:absolute;inset:0;z-index:95;display:none;background:rgba(5,3,8,.82)}
    #sjBuy.on{display:block}
    #sjBuy .g{position:absolute;left:0;top:0;width:1024px;transform-origin:0 0}
    #sjBuy .g>*{position:absolute}
    #sjBuy .em{width:250px;transform:translate(-50%,-50%);pointer-events:none}
    #sjBuy h4{width:290px;margin:0;white-space:nowrap;transform:translate(-50%,-50%);text-align:center;font:900 var(--hs,40px)/1.05 var(--f-title);letter-spacing:.02em;
      background:linear-gradient(180deg,#fff7d6 10%,#ffd76c 50%,#d8952c 85%);-webkit-background-clip:text;background-clip:text;color:transparent;
      filter:drop-shadow(0 2px 0 #5c0e06) drop-shadow(0 4px 6px rgba(0,0,0,.5))}
    #sjBuy p{width:280px;margin:0;transform:translateX(-50%);text-align:center;font:600 25px/1.32 var(--f-ui);color:#fbeedd;text-shadow:0 2px 4px rgba(0,0,0,.65)}
    #sjBuy .bt{width:240px;height:96px;transform:translate(-50%,-50%);background:url(img/buy2/button.webp) center/100% 100% no-repeat;display:grid;place-items:center;
      font:800 44px var(--f-ui);color:#fff;text-shadow:0 2px 0 #1e5a08,0 0 8px rgba(0,0,0,.35);cursor:pointer}
    #sjBuy .bt:active{filter:brightness(1.15)}
    #sjBuy .dis .bt,#sjBuy .bt.dis{filter:grayscale(1) brightness(.75);pointer-events:none}
    #sjBuy .bt.on{filter:drop-shadow(0 0 18px rgba(140,255,120,.95))}
    #sjBuy .bt.soon{pointer-events:none}
    #sjBuy .bet{transform:translate(-50%,-50%);background:url(img/buy2/bet.webp) center/100% 100% no-repeat}
    #sjBuy .bet span{position:absolute;left:30%;right:30%;top:50%;transform:translateY(-50%);text-align:center;font:800 56px/1 var(--f-ui);color:#5a1206}
    #sjBuy .bet i{position:absolute;top:0;bottom:0;width:24%;cursor:pointer}#sjBuy .bet i.m{left:0}#sjBuy .bet i.p{right:0}
    #sjBuy .x{width:126px;height:126px;transform:translate(-50%,-50%);background:url(img/buy2/close.webp) center/100% 100% no-repeat;cursor:pointer}`;
  const s = document.createElement('style'); s.textContent = css; document.head.append(s);
  let root = null, mode = 'buy', boostToggle = null;
  const close = () => { if (root) root.classList.remove('on'); };
  const texts = () => mode === 'buy'
    ? [{ k: 1, h: 'FREE SPINS', p: 'Sail to the island.<br>8 free spins.<br>Every win is an arrow.', pr: fmt(100 * BET), cls: S.bal < 100 * BET ? 'dis' : '' },
       { k: 2, h: 'SUPER FREE SPINS', p: '8 free spins.<br>The boss starts at<br>half health.', pr: fmt(200 * BET), cls: S.bal < 200 * BET ? 'dis' : '' }]
    : [{ k: 'b2', h: 'DOUBLE<br>CHANCE', p: S.boost ? 'On now.<br>Tap again<br>to turn it off.' : 'Twice the chance<br>to sail into<br>the fight.', pr: S.boost ? 'ON' : fmt(1.25 * BET), cls: S.boost ? 'on' : '' },
       { k: 'b3', h: 'TRIPLE<br>CHANCE', p: 'Three times the chance<br>to sail into<br>the fight.', pr: fmt(1.5 * BET), cls: 'soon' }];
  const build = () => { const P = st().classList.contains('port'), SWd = P ? 900 : 1600, SH = st().offsetHeight || 900, w = W[mode], T = texts();
    if (!root) { root = document.createElement('div'); root.id = 'sjBuy'; st().append(root);
      root.addEventListener('click', e => { if (e.target === root || e.target.closest('.x')) close(); }); }
    const y = v => v - w.y0;
    let h = `<img src="img/buy3/${w.plate}.webp" style="left:0;top:0;width:1024px;height:${w.h}px" alt="">`;
    w.cards.forEach((c, i) => { const t = T[i]; if (!/<br>/.test(t.h) && t.h.length > 12) { const m = t.h.indexOf(' ', t.h.length / 2 - 2); t.h = t.h.slice(0, m) + '<br>' + t.h.slice(m + 1); }   // a long title goes on two lines
      const hs = /<br>/.test(t.h) ? 36 : Math.min(38, 420 / t.h.length);
      h += `<img class="em" src="img/buy2/${c.em}.webp" style="left:${c.cx}px;top:${y(c.ey)}px" alt="">
        <h4 style="left:${c.cx}px;top:${y(c.ty)}px;--hs:${hs}px">${t.h}</h4><p style="left:${c.cx}px;top:${y(c.dy)}px">${t.p}</p>
        <div class="bt ${t.cls}" data-k="${t.k}" style="left:${c.cx}px;top:${y(c.by)}px">${t.pr}</div>`; });
    h += `<div class="bet" style="left:${w.bet[0]}px;top:${y(w.bet[1])}px;width:${w.bet[2]}px;height:${w.bet[2] / 4.09}px"><span class="betv2">${fmtB(BET)}</span><i class="m"></i><i class="p"></i></div>
      <div class="x" style="left:${w.x[0]}px;top:${y(w.x[1])}px"></div>`;
    root.innerHTML = `<div class="g">${h}</div>`;
    const k = Math.min(SWd / 1024 * (P ? 1.1 : 1), SH / w.h * .98), g = root.querySelector('.g');
    g.style.transform = `translate(${SWd / 2 - 512 * k}px,${SH / 2 - w.h * k / 2}px) scale(${k})`;
    root.querySelector('.bet .m').onclick = () => { setBet(-1); build(); }; root.querySelector('.bet .p').onclick = () => { setBet(1); build(); };
    root.querySelectorAll('.bt:not(.soon)').forEach(b => b.onclick = () => pick(b.dataset.k)); };
  const pick = (k) => { if (mode === 'buy') { const b = document.querySelector(`#mBuy .bbuy[data-opt="${k}"]`); close(); if (b) b.click(); return; }
    if (boostToggle) boostToggle(); close(); };
  const open = (m) => { if (S.busy) return; mode = m; build(); root.classList.add('on'); SND.play('click', .6);
    gsap.fromTo(root.querySelector('.g'), { opacity: 0 }, { opacity: 1, duration: .25 }); };
  const t = setInterval(() => { const buy = document.getElementById('buy'), boost = document.getElementById('boost');
    if (!buy || !boost || typeof setBet !== 'function' || !boost.onclick) return; clearInterval(t);
    boostToggle = boost.onclick; buy.onclick = () => open('buy'); boost.onclick = () => open('boost');
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); }); }, 200);
})();
