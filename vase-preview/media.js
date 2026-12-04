const sharedUrl = path => new URL('shared/' + path, location.href).href;
// VideoClip: AI animation as video with transparency, drawn in PixiJS v8.
// kind 'packed': H.264 with premultiplied colour on top and alpha below; a small shader recombines them (plays everywhere).
// kind 'alpha' : WebM VP9 alpha / HEVC alpha, drawn as a plain sprite.
// Files are fetched as blobs (works where media URLs are restricted), the first frame is decoded before show().
const VideoClip = (() => {
  const VERT = `in vec2 aPosition; in vec2 aUV; out vec2 vUV;
    uniform mat3 uProjectionMatrix; uniform mat3 uWorldTransformMatrix; uniform mat3 uTransformMatrix;
    void main() { mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
      gl_Position = vec4((mvp * vec3(aPosition, 1.0)).xy, 0.0, 1.0); vUV = aUV; }`;
  const FRAG = `in vec2 vUV; uniform sampler2D uTexture; out vec4 finalColor;
    void main() { vec3 c = texture(uTexture, vec2(vUV.x, vUV.y * 0.5)).rgb;
      float a = texture(uTexture, vec2(vUV.x, 0.5 + vUV.y * 0.5)).r;
      a = clamp((a - 0.02) / 0.96, 0.0, 1.0); finalColor = vec4(min(c, vec3(a)), a); }`;
  let program = null;
  function pickFormat(files) {
    const v = document.createElement('video');
    if (files.packed) return 'packed';
    if (files.hevc && v.canPlayType('video/mp4; codecs="hvc1"')) return 'hevc';
    return 'webm';
  }
  class Clip {
    constructor(base, meta, fmt) { this.base = base; this.meta = meta; this.fmt = fmt || pickFormat(meta.files); this.view = null; }
    async load() {
      const url = this.base + this.meta.files[this.fmt];
      const blob = await fetch(url).then(r => { if (!r.ok) throw new Error('video ' + r.status + ' ' + url); return r.blob(); });
      const v = this.video = document.createElement('video');
      v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.crossOrigin = 'anonymous';
      const tryLoad = src => new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error('decode ' + url)); v.src = src; v.load(); });
      // blob first (independent of media URL rules), the plain relative URL as fallback
      this.objectUrl = URL.createObjectURL(blob);
      try { await tryLoad(this.objectUrl); } catch { await tryLoad(url); }
      this.source = new PIXI.VideoSource({ resource: v, autoPlay: false, autoLoad: true, updateFPS: 0 });
      const tex = new PIXI.Texture({ source: this.source });
      const [W, H] = this.meta.size;
      if (this.fmt === 'packed') {
        program = program || PIXI.GlProgram.from({ vertex: VERT, fragment: FRAG });
        const geometry = new PIXI.Geometry({ attributes: { aPosition: [0, 0, W, 0, W, H, 0, H], aUV: [0, 0, 1, 0, 1, 1, 0, 1] }, indexBuffer: [0, 1, 2, 0, 2, 3] });
        this.view = new PIXI.Mesh({ geometry, shader: new PIXI.Shader({ glProgram: program, resources: { uTexture: tex.source } }) });
      } else {
        this.view = new PIXI.Sprite(tex);
      }
      // ground anchor -> local origin, like the Spine exports (root = ground point)
      const [gx, gy] = this.meta.anchor_ground_px; const s = 1 / this.meta.master_scale_in_frame;
      this.view.scale.set(s); this.view.position.set(-gx * s, -gy * s);
      this.c = new PIXI.Container(); this.c.addChild(this.view);
      return this;
    }
    bounds() { const [gx, gy] = this.meta.anchor_ground_px, s = 1 / this.meta.master_scale_in_frame, [W, H] = this.meta.size;
      return { x0: -gx * s, x1: (W - gx) * s, h: gy * s }; }
    frameReady() {
      const v = this.video;
      if (!v.requestVideoFrameCallback) return new Promise(resolve => setTimeout(resolve, 50));
      return new Promise(resolve => {
        const frame = v.requestVideoFrameCallback(() => { clearTimeout(fallback); resolve(); });
        const fallback = setTimeout(() => { v.cancelVideoFrameCallback?.(frame); resolve(); }, 300);
      });
    }
    async play(loop = false) {
      const v = this.video; v.loop = loop; v.currentTime = 0;
      const ended = new Promise(res => { v.onended = res; });
      await v.play().catch(() => {}); await this.frameReady();
      return { ended };   // wrapped: an async function would otherwise wait for 'ended' itself
    }
    stop() { this.video.pause(); }
    dispose() { this.stop(); this.video.removeAttribute('src'); this.video.load(); if (this.objectUrl) URL.revokeObjectURL(this.objectUrl); this.source?.destroy(); }
    tick() { if (this.source && !this.video.paused) this.source.update(); }
  }
  return { Clip, pickFormat };
})();


// ---------------- sound (same engine and files as the B version: Web Audio, music crossfades, starts on TAP TO PLAY) ----------------
const crumb = () => {};
const SND = (() => {
  // only sounds that exist; the rest (reveal, fight_title, club_swing, smash, hero_hurt, arrow, click, m_win) are not made yet and play() skips them
  const LIST = ['amb_sea','spin','land','win','harp','pop','ship','orb','scatter','bonus_hit','sail','roar',
                'bow_draw','arrow_hit','cyclops_hurt','blind','bigwin','tier','coins'];
  const MUSIC = ['m_base','m_bonus'];
  let ctx = null, master = null, sfxBus = null, musBus = null, muted = false, cur = null; const buf = {}, loops = {};
  try { muted = localStorage.getItem('odyMute') === '1'; } catch(e){}
  function load(n){ return fetch(sharedUrl('snd/' + (n === 'm_base' ? 'm_base_b' : n) + '.mp3')).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => ctx.decodeAudioData(a)).then(b => { buf[n] = b; if (n === 'amb_sea' && ambWant) ambience(true); }).catch(() => {}); }
  let tag = null;
  function silentTag(){ if (tag) return; try {
      const n = 4410, b = new ArrayBuffer(44 + n*2), d = new DataView(b), w = (o, t) => [...t].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0)));
      w(0,'RIFF'); d.setUint32(4, 36 + n*2, true); w(8,'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
      d.setUint32(24, 44100, true); d.setUint32(28, 88200, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36,'data'); d.setUint32(40, n*2, true);
      tag = new Audio(URL.createObjectURL(new Blob([b], {type:'audio/wav'}))); tag.loop = true; tag.setAttribute('playsinline', ''); tag.volume = .01;
      tag.play().then(() => crumb('tag ok')).catch(e => { crumb('tag ' + e.name); tag = null; }); } catch(e){ tag = null; } }
  function unlock(e){
    if (e && e.type === 'pointerdown' && e.pointerType !== 'mouse') return; // a touch counts as a gesture only on release
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch(err){}
    silentTag();
    if (ctx) { if (ctx.state !== 'running') ctx.resume().then(() => crumb('ctx ' + ctx.state)); if (!ctx._kicked){ try { const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0); ctx._kicked = ctx.state === 'running'; } catch(e){} } return; }
    init(); if (!ctx) return; if (ctx.state !== 'running') ctx.resume().then(() => crumb('ctx ' + ctx.state));
  }
  // the context is made at page load (it waits suspended) so every sound is decoded during the loading screen;
  // the first tap only resumes it, so the music starts the moment TAP TO PLAY is pressed
  let ready = Promise.resolve();
  function init(){ if (ctx) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ctx = new AC(); } catch(e){ return; } crumb('ctx new ' + ctx.state);
    master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = .9; sfxBus.connect(master); musBus = ctx.createGain(); musBus.gain.value = .55; musBus.connect(master); applyBus();
    ready = load('m_base'); LIST.forEach(load); MUSIC.forEach(n => n === 'm_base' || load(n)); }
  // sea ambience: a quiet loop under the music on the main screen (on the music bus, so the music switch mutes it too)
  let amb = null, ambWant = false;
  function ambience(on){ ambWant = on; if (!ctx) return; const t = ctx.currentTime;
    if (on && !amb && buf.amb_sea){ const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buf.amb_sea; src.loop = true;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.42, t + 2.5); src.connect(g).connect(musBus); src.start(); amb = {src, g}; }
    if (!on && amb){ const a = amb; amb = null; a.g.gain.cancelScheduledValues(t); a.g.gain.setValueAtTime(a.g.gain.value, t); a.g.gain.linearRampToValueAtTime(0, t + 1.2); setTimeout(() => { try { a.src.stop(); } catch(e){} }, 1400); } }
  function start(){ init(); if (!ctx) return; if (ctx.state !== 'running') ctx.resume();
    const go = () => { if (!cur) music(S.mode === 'bonus' ? 'm_bonus' : 'm_base', .6); if (S.mode !== 'bonus') ambience(true); }; buf.m_base ? go() : ready.then(go); }
  function play(n, vol=1, rate=1){ if (!ctx || !buf[n]) return null;
    const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buf[n]; src.playbackRate.value = rate * (1 + (Math.random()-.5)*.04);
    g.gain.value = vol; src.connect(g).connect(sfxBus); src.start(); return src; }
  function loop(n, on, vol=.6){ if (!ctx) return; if (on && !loops[n] && buf[n]){ const s = play(n, vol); if (s){ s.loop = true; loops[n] = s; } }
    if (!on && loops[n]){ try { loops[n].stop(); } catch(e){} delete loops[n]; } }
  function music(n, fade=1.2){ if (!ctx) return; if (cur && cur.n === n) return;
    const t = ctx.currentTime;
    if (cur){ const o = cur; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(o.g.gain.value, t); o.g.gain.linearRampToValueAtTime(0, t + fade); setTimeout(() => { try { o.src.stop(); } catch(e){} }, fade*1000 + 100); cur = null; }
    if (!n || !buf[n]) return;
    const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buf[n]; src.loop = n !== 'm_win';
    if (n === 'm_base'){ src.loopStart = 3; src.loopEnd = buf[n].duration; } // the file opens on the clean start of the tune; the loop seam sits at its end and wraps to 0:03
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + fade); src.connect(g).connect(musBus); src.start(); cur = {n, src, g}; }
  let musOn = true, sfxOn = true;
  try { musOn = localStorage.getItem('odyMus') !== '0'; sfxOn = localStorage.getItem('odySfx') !== '0'; } catch(e){}
  function applyBus(){ if (musBus) musBus.gain.value = musOn ? .55 : 0; if (sfxBus) sfxBus.gain.value = sfxOn ? .9 : 0; }
  function setMusic(on){ musOn = on; try { localStorage.setItem('odyMus', on ? '1' : '0'); } catch(e){} applyBus(); }
  function setSfx(on){ sfxOn = on; try { localStorage.setItem('odySfx', on ? '1' : '0'); } catch(e){} applyBus(); }
  function setMute(m){ muted = m; try { localStorage.setItem('odyMute', m ? '1' : '0'); } catch(e){} if (master) master.gain.value = m ? 0 : 1; }
  ['pointerdown','pointerup','touchend','click','keydown'].forEach(ev => addEventListener(ev, unlock, {passive:true, capture:true}));
  setTimeout(init, 0);
  return { ambience, start, get ready(){ return ready; }, get state(){ return ctx ? ctx.state : 'none'; }, get loaded(){ return Object.keys(buf).length; }, play, loop, music, setMute, setMusic, setSfx, get muted(){ return muted; }, get musOn(){ return musOn; }, get sfxOn(){ return sfxOn; } };
})();
