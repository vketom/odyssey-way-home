const $ = id => document.getElementById(id)
const wait = seconds => new Promise(resolve => setTimeout(resolve, seconds * 1000))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const money = value => value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const random = n => Math.floor(Math.random() * n)
const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
const COLS = 6, ROWS = 5, FREE = 8, STEPS = 8, FRAME = 168
const BETS = [.2, .5, 1, 2, 5, 10]
const WIN_PLATES = { big: 'big_win', mega: 'mega_win', epic: 'epic_win', free: 'free_spins' }
const WIN_TITLES = { big: 'Big win', mega: 'Mega win', epic: 'Epic win', free: 'Free spins', total: 'Total win' }
const SYMBOLS = ['s_odysseus', 's_ship', 's_cyclops', 's_bow', 'l_amphora', 'l_helmet', 'l_wreath', 'l_trident', 's_owl', 'x_scatter']
const PAY = { s_odysseus: 2.5, s_ship: 1.6, s_cyclops: 1.2, s_bow: 1, l_amphora: .5, l_helmet: .4, l_wreath: .3, l_trident: .25 }
const BAG = SYMBOLS.flatMap((name, i) => Array([40,50,60,70,100,110,120,120,12,14][i]).fill(name))
const MAP = ['TROY', 'CYCLOPS', 'SIRENS', 'SCYLLA', 'ITHACA']
const S = { mode: 'base', betI: 2, balance: 1000, win: 0, fs: 0, steps: 0, busy: false, started: false, auto: false, turbo: false, boost: false }
const atlases = new Map()
const floorTextures = new Map()
const layers = {}
const tweens = []
const time = seconds => seconds * (S.turbo ? .64 : 1)
const roll = () => BAG[random(BAG.length)]
const bet = () => BETS[S.betI] * (S.boost ? 1.25 : 1)
const fmt = () => (app.screen.width / app.screen.height < .9 ? 'mobile' : 'desktop')
let app, config, root, hero, boss, baseHero, ui, board, resizeId, overlayTime, waterTime = 0, resizeAfterMotion

function tween(target, to, duration, ease = t => 1 - (1 - t) ** 3) {
  if (reduced.matches) {
    Object.assign(target, to)
    return Promise.resolve()
  }
  return new Promise(resolve => {
    const from = Object.fromEntries(Object.keys(to).map(key => [key, target[key]]))
    tweens.push({ target, from, to, duration, ease, elapsed: 0, resolve })
  })
}

function label(text, size, color = 0xffc782) {
  const value = new PIXI.Text({ text, style: { fontFamily: 'Cinzel, Georgia, serif', fontWeight: '700', fontSize: size,
    fill: color, align: 'center', stroke: { color: 0x201209, width: Math.max(1, size * .045) } } })
  value.anchor.set(.5)
  return value
}

function loadAsset(alias, src) {
  PIXI.Assets.add({ alias, src })
}

class Character {
  constructor(id) {
    this.id = id
    this.clips = new Map()
    this.view = new PIXI.Container()
  }
  clip(name) {
    if (!this.clips.has(name)) {
      const folder = sharedUrl(`chars/${this.id}/`)
      const result = (async () => {
        const response = await fetch(folder + `${name}.video.json`)
        if (!response.ok) throw Error(`Unable to load ${this.id}/${name}`)
        const clip = await new VideoClip.Clip(folder, await response.json(), 'packed').load()
        clip.c.visible = false
        this.view.addChild(clip.c)
        return clip
      })()
      this.clips.set(name, result)
      result.catch(() => this.clips.delete(name))
    }
    return this.clips.get(name)
  }
  async init() {
    this.rig = await this.clip('idle')
    await this.idle()
  }
  show(clip) {
    this.current?.stop()
    for (const child of this.view.children) child.visible = child === clip.c
    this.current = clip
  }
  async idle() {
    this.state = 'idle'
    this.show(this.rig)
    await this.rig.play(true)
  }
  async action(name, cue, delay = 0, hold = false) {
    try {
      const clip = await this.clip(name)
      this.state = name
      this.show(clip)
      const { ended } = await clip.play()
      if (cue) setTimeout(cue, delay * 1000)
      await Promise.race([ended, wait((clip.video.duration || 4) + .65)])
      if (!hold) await this.idle()
    } catch (error) {
      console.warn(error)
      cue?.()
      await this.idle()
    }
  }
  place(box) {
    const [x,y,w,h] = box
    const b = this.rig.bounds()
    const scale = Math.min(h / b.h, w * 1.25 / (b.x1 - b.x0))
    this.view.scale.set(scale)
    this.view.position.set(x + w / 2 - (b.x0 + b.x1) / 2 * scale, y + h)
  }
  async dispose() {
    const clips = await Promise.allSettled(this.clips.values())
    for (const item of clips) if (item.status === 'fulfilled') item.value.dispose()
    this.view.destroy({ children: true })
  }
}

function makeSymbol(name) {
  const sprite = new PIXI.Sprite(atlases.get(name)[0])
  sprite.anchor.set(.5)
  sprite.symbol = name
  layers.cells.addChild(sprite)
  return sprite
}

function effect(sprite, type) {
  sprite.motion = null
  sprite.texture = atlases.get(sprite.symbol)[0]
  if (type === 'idle' || type === 'land') { sprite.alpha = 1; return }
  if (type === 'inactive') { sprite.alpha = .27; return }
  if (type === 'highlight') { sprite.alpha = 1; return }
  if (reduced.matches) {
    sprite.alpha = type === 'disappear' ? 0 : 1
    if (type === 'win' || type === 'special') sprite.texture = atlases.get(sprite.symbol)[7]
    return
  }
  sprite.alpha = 1
  sprite.motion = { type, elapsed: 0 }
}

function tickSymbol(sprite, dt) {
  if (!sprite.motion) return
  const motion = sprite.motion
  motion.elapsed += dt
  if (motion.type === 'disappear' || motion.type === 'collect') {
    const p = Math.min(1, motion.elapsed / time(motion.type === 'collect' ? .26 : .28))
    sprite.alpha = motion.type === 'collect' ? 1 - .35 * p : .65 * (1 - p)
    if (p === 1) sprite.motion = null
    return
  }
  const p = Math.min(1, motion.elapsed / time(.83))
  sprite.texture = atlases.get(sprite.symbol)[Math.min(15, Math.floor(p * 16))]
  if (p === 1) sprite.motion = null
}

function tick(ticker) {
  const dt = Math.min(ticker.deltaMS / 1000, .06)
  for (let i = tweens.length - 1; i >= 0; i--) {
    const item = tweens[i]
    item.elapsed += dt
    const p = Math.min(1, item.elapsed / item.duration)
    for (const key in item.to) item.target[key] = item.from[key] + (item.to[key] - item.from[key]) * item.ease(p)
    if (p === 1) {
      tweens.splice(i, 1)
      item.resolve()
    }
  }
  for (const sprite of layers.cells.children) tickSymbol(sprite, dt)
  if (S.mode === 'base' && !reduced.matches) {
    waterTime += dt
    layers.water.children.forEach((line,i) => {
      line.alpha = .045 + .12 * (.5 + .5 * Math.sin(waterTime * 1.55 - i * .64))
      line.x = Math.sin(waterTime * 1.55 - i * .64) * 8
    })
  }
}

function setPosition(sprite, col, row) {
  const g = config[S.fmt].grid
  sprite.position.set(g.x + (col + .5) * g.cell, g.y + (row + .5) * g.cell)
  sprite.scale.set(g.cell / FRAME * .99)
}

function mapPath(group, source) {
  const { mapNodes:nodes, shipStart:start, shipEnd:end } = source
  const desktop = S.fmt === 'desktop'
  const trail = new PIXI.Graphics()
  if (desktop) {
    const arcs = [[start, [1801,787], end], [end,[1645,617], [1653,559]],
      [[1676,527],[1807,456],[1781,413]], [[1780,382],[1672,312],[1742,267]]]
    for (const [a,b,c] of arcs) {
      const dots=Math.ceil((Math.hypot(b[0]-a[0],b[1]-a[1])+Math.hypot(c[0]-b[0],c[1]-b[1]))/16)
      for (let i=1; i<dots; i++) {
        const k=i/dots,u=1-k
        const x=u*u*a[0]+2*u*k*b[0]+k*k*c[0], y=u*u*a[1]+2*u*k*b[1]+k*k*c[1]
        if (!nodes.some(([nx,ny]) => Math.abs(x-nx)<65 && Math.abs(y-(ny+26))<12)) trail.circle(x,y,2.4)
      }
    }
  } else {
    for (let i=0;i<nodes.length-1;i++) for (let j=1;j<7;j++) trail.circle(nodes[i][0]+24+j*20,nodes[i][1]+19,3)
  }
  trail.fill({ color: 0xde914e, alpha: .9 })
  group.addChild(trail)
  nodes.forEach(([x,y],i) => {
    const name = label(MAP[i], desktop ? 20 : 24)
    name.position.set(x,y+(desktop?26:40))
    group.addChild(name)
  })
  const ship = new PIXI.Sprite(PIXI.Texture.from('ship'))
  ship.anchor.set(.5)
  ship.scale.set((desktop ? 89 : 75) / ship.texture.width)
  layers.ship = ship
  group.addChild(ship)
  layers.progress = label('', desktop ? 16 : 18, 0xd4995d)
  layers.progress.position.set(nodes[1][0]+(desktop?0:69),nodes[1][1]+(desktop?54:68))
  group.addChild(layers.progress)
  updateShip()
}

function updateShip() {
  if (!layers.ship || S.mode !== 'base') return
  const { shipStart:a, shipEnd:b } = config[S.fmt]
  const p = S.steps / STEPS
  layers.ship.position.set(a[0]+(b[0]-a[0])*p, a[1]+(b[1]-a[1])*p)
  layers.progress.text = `${S.steps} / ${STEPS}`
}

function health(name, count, color) {
  const group = new PIXI.Container()
  group.addChild(new PIXI.Graphics().roundRect(-138,-37,276,74,12).fill(0x1c120c)
    .stroke({color:0xca8548,width:2}).roundRect(-132,-31,264,62,9).stroke({color:0x68442d,width:1}))
  const title = label(name,18)
  title.position.set(-36,-13)
  const value = label('',14,0xffdbb4)
  value.position.set(94,-13)
  const segments = new PIXI.Graphics()
  group.addChild(title,value,segments)
  group.set = (n, text) => {
    value.text = text
    segments.clear()
    const pitch=240/count
    for (let i=0;i<count;i++) segments.roundRect(-120+i*pitch,8,pitch-6,14,3)
      .fill(i<n?color:0x322017).stroke({color:0x9b6840,width:1})
  }
  return group
}

function relayout() {
  if (!root) return
  const W=app.screen.width,H=app.screen.height
  const old=S.fmt
  S.fmt=fmt()
  const f=config[S.fmt], [width,height]=f.size, mobile=S.fmt==='mobile'
  const dock = $('dock')
  const dockH=mobile ? Math.max(78,dock.offsetHeight) : clamp(Math.round(151*(Math.min(W/width,H/height))),81,151)
  const scale=mobile ? Math.min(W/width,(H-dockH+42)/height) : Math.min(W/width,H/height)
  const y=mobile ? 0 : Math.max(0,H-height*scale)
  root.scale.set(scale)
  root.position.set((W-width*scale)/2,y)
  dock.style.setProperty('--dock-width',`${clamp(1156*scale,580,1170)}px`)
  dock.style.setProperty('--dock-height',`${mobile?78:dockH}px`)
  dock.style.setProperty('--spin-size',`${clamp(137*scale,65,137)}px`)
  const texture=PIXI.Texture.from(`${S.mode}-${S.fmt}`)
  const floorCut = f.floorCut
  const floorBottom = H - dockH + 20
  layers.floor.visible = mobile && y + height * scale < floorBottom
  if (layers.floor.visible) {
    if (!floorTextures.has(texture)) floorTextures.set(texture, {
      scene: new PIXI.Texture({source:texture.source, frame:new PIXI.Rectangle(0,0,width,floorCut)}),
      floor: new PIXI.Texture({source:texture.source, frame:new PIXI.Rectangle(0,floorCut-1,width,height-floorCut+1)})
    })
    const parts = floorTextures.get(texture)
    layers.scene.texture = parts.scene
    layers.floor.texture = parts.floor
    const floorTop = y + (floorCut - 1) * scale
    layers.floor.position.set(root.x, floorTop)
    layers.floor.width = width * scale
    layers.floor.height = floorBottom - floorTop
  } else {
    layers.scene.texture = texture
  }
  layers.scene.width = width
  layers.scene.height = layers.floor.visible ? floorCut : height
  if (S.busy && old && old!==S.fmt) resizeAfterMotion=true
  const g=f.grid
  layers.mask.clear().rect(g.x,g.y,g.w,g.h).fill(0xffffff)
  board.forEach((col,c)=>col.forEach((s,r)=>{ if (s && !s.destroyed) setPosition(s,c,r) }))
  function atGround(box) {
    if (!mobile) return box
    const [x,top,w,h] = box
    const extension = layers.floor.visible ? (floorBottom - height*scale) / scale : 0
    const growth = Math.min(160,extension * .39)
    const feet = Math.min(top + h + extension*.8,(H - dockH + 4) / scale)
    return [x,feet - h - growth,w + growth*.26,h + growth]
  }
  if (hero) hero.place(atGround(hero===baseHero?f.baseHero:f.bow))
  if (boss) boss.place(atGround(f.cyclops))
  ui.heroHP.position.set(...f.heroHP); ui.bossHP.position.set(...f.bossHP)
  ui.heroHP.scale.set(mobile ? 1.13 : 1)
  ui.bossHP.scale.set(mobile ? 1.13 : 1)
  ui.notice.position.set(...f.info)
  ui.notice.style.fontSize=mobile?76:68
  layers.map.removeChildren().forEach(child=>child.destroy())
  layers.ship=null
  if (S.mode==='base') mapPath(layers.map,f)
  layers.water.visible=S.mode==='base' && !mobile
  if (layers.water.children.length===0) {
    for (let i=0;i<9;i++) {
      const x=7+i*15,y=550+i*34
      const line=new PIXI.Graphics().moveTo(x,y).bezierCurveTo(x+48,y-14,x+89,y+13,x+128,y-1)
        .stroke({ color:0xffc17a,width:2.5 })
      line.blendMode='add'
      layers.water.addChild(line)
    }
  }
}

function status(value) {
  ui.notice.text=value
  ui.notice.alpha=1
  clearTimeout(overlayTime)
  overlayTime=setTimeout(()=>tween(ui.notice,{alpha:0},.28),1040)
}

function refresh() {
  $('balance').textContent=money(S.balance)
  $('win').textContent=money(S.win)
  $('bet').textContent=S.mode==='bonus'?`${S.fs} / ${FREE}`:money(bet())
  $('bet-label').textContent=S.mode==='bonus'?'Free spins':'Bet'
  $('win-label').textContent=S.mode==='bonus'?'Total win':'Win'
  document.body.dataset.scene=S.mode
  $('spin').disabled=S.busy || S.mode==='bonus' || S.balance<bet()
  $('buy').disabled=S.busy || S.mode==='bonus' || S.balance<bet()*80
  for (const id of ['plus','minus','boost']) $(id).disabled=S.busy || S.mode==='bonus'
  $('minus').disabled ||= S.betI===0
  $('plus').disabled ||= S.betI===BETS.length-1
  for (const key of ['auto','turbo','boost']) $(key).setAttribute('aria-pressed',String(S[key]))
  for (const button of $('demo').querySelectorAll('button[id], [data-win]')) button.disabled=S.busy || S.mode!=='base'
  updateShip()
}

function afterAction() {
  S.busy=false
  if (resizeAfterMotion) { resizeAfterMotion=false; relayout() }
  refresh()
}

function randomBoard(force) {
  const cells=Array.from({length:COLS},()=>Array.from({length:ROWS},roll))
  if (force==='big' || force==='hit') {
    const name=force==='big'?'s_ship':'l_amphora'
    const slots=Array.from({length:30},(_,i)=>i)
    for (let i=slots.length-1;i>0;i--) { const j=random(i+1); [slots[i],slots[j]]=[slots[j],slots[i]] }
    for (let j=0;j<(force==='big'?13:9);j++) {
      const slot=slots[j]; cells[slot%6][Math.floor(slot/6)]=name
    }
  } else if (force==='miss') {
    for (let c=0;c<COLS;c++) for (let r=0;r<ROWS;r++) cells[c][r]=SYMBOLS[(c*2+r*3)%8]
  }
  return cells
}

const overshoot = t => { const x=t-1; return 1 + 2.5*x**3+1.5*x**2 }
async function drop(names, only) {
  const tasks=[],g=config[S.fmt].grid
  for (let c=0;c<COLS;c++) for (let r=0;r<ROWS;r++) {
    if (only && !only[c][r]) continue
    const old=board[c][r]
    if (old && !old.destroyed) old.destroy()
    const s=board[c][r]=makeSymbol(names[c][r])
    setPosition(s,c,r)
    const target=s.y
    s.y=g.y-(ROWS-r+.35)*g.cell
    tasks.push(wait(time(c*.042+(ROWS-r)*.025)).then(()=>tween(s,{y:target},time(.40),overshoot))
      .then(()=>{ setPosition(s,c,r); if (s.symbol==='x_scatter') effect(s,'special') }))
  }
  if (tasks.length) {
    setTimeout(()=>SND.play('land',.4),time(.29)*1000)
    await Promise.all(tasks)
  }
}

function result() {
  const hits=new Map()
  board.forEach((col,c)=>col.forEach((s,r)=>{
    if (!hits.has(s.symbol)) hits.set(s.symbol,[])
    hits.get(s.symbol).push([c,r])
  }))
  const wins=[...hits].filter(([key,positions])=>PAY[key] && positions.length>=8)
  return { hits,wins,scatters:(hits.get('x_scatter')||[]).length,
    pay:wins.reduce((sum,[key,positions])=>sum+bet()*PAY[key]*(1+(positions.length-8)*.5),0) }
}

async function cascade() {
  let prize=0,mult=1,events=0,scatters=0
  for (let step=0;step<5;step++) {
    const { hits,wins,pay,scatters:count }=result()
    scatters=Math.max(scatters,count)
    if (!wins.length) break
    events++
    const positions=wins.flatMap(entry=>entry[1])
    const winTiles=new Set(positions.map(([c,r])=>board[c][r]))
    for (const tile of layers.cells.children) effect(tile,winTiles.has(tile)?'highlight':'inactive')
    await wait(time(.21))
    for (const tile of winTiles) effect(tile,'win')
    prize+=pay
    S.win=prize*mult
    if (S.mode==='base') S.steps=Math.min(STEPS,S.steps+(S.boost?2:1))
    refresh()
    status(`+${money(pay)}`)
    SND.play('harp',.85,1+step*.1)
    await wait(time(.84))
    for (const [c,r] of hits.get('s_owl')||[]) {
      const owl=board[c][r]
      if (owl.used) continue
      owl.used=true
      mult=mult===1?2:mult+2
      effect(owl,'special')
      S.win=prize*mult
      refresh()
    }
    if (mult>1) { SND.play('orb',.8); status(`×${mult}`); await wait(time(.26)) }
    for (const tile of winTiles) effect(tile,'collect')
    await wait(time(.27))
    for (const tile of winTiles) effect(tile,'disappear')
    await wait(time(.29))
    const fresh=[]
    for (let c=0;c<COLS;c++) {
      const keep=board[c].filter(tile=>!winTiles.has(tile))
      for (const tile of board[c]) if (winTiles.has(tile)) tile.destroy()
      const missing=ROWS-keep.length
      fresh[c]=Array.from({length:ROWS},(_,r)=>r<missing)
      board[c]=Array(ROWS)
      keep.forEach((tile,i)=>{
        const row=missing+i
        board[c][row]=tile
        effect(tile,'idle')
        setPosition(tile,c,row)
      })
    }
    await drop(randomBoard(),fresh)
    await wait(time(.17))
  }
  return { prize:prize*mult, events, scatters }
}

async function spin(force) {
  if (!S.started || S.busy || S.mode!=='base' || S.balance<bet()) return
  S.busy=true; S.win=0
  S.balance-=bet()
  refresh()
  try {
    SND.play('spin',.55)
    const g=config[S.fmt].grid
    await Promise.all(board.flatMap((col,c)=>col.map((s,r)=>wait(time(c*.03+(ROWS-r)*.018)).then(()=>tween(s,{y:s.y+g.h+g.cell,alpha:.55},time(.28))))))
    await drop(randomBoard(force))
    const scored=await cascade()
    S.balance+=scored.prize
    S.win=scored.prize
    refresh()
    if (scored.scatters>=3 || S.steps>=STEPS) {
      S.busy=false
      await bonus()
      return
    }
    if (force==='big' || scored.prize>=15*bet()) await winPlate(scored.prize)
  } catch (error) {
    console.error(error)
    status('Try again')
  } finally {
    afterAction()
  }
  if (S.auto && S.mode==='base') setTimeout(()=>{ if (S.auto) spin() },time(.6)*1000)
}

async function celebrate(tier, amount) {
  const popup=$('celebration'), film=$('win-film'), badge=$('win-title'), title=$('win-text'), value=$('win-amount')
  const cash=tier!=='free'
  const name=WIN_TITLES[tier]
  popup.dataset.film=String(cash)
  popup.setAttribute('aria-label',name)
  title.textContent=name
  badge.hidden=!WIN_PLATES[tier]
  title.hidden=!badge.hidden
  if (!badge.hidden) {
    badge.src=sharedUrl(`a/plate_${WIN_PLATES[tier]}.png`)
    badge.alt=name
  }
  value.value=cash ? money(0) : `${amount} FREE SPINS`
  popup.hidden=false
  if (cash && !reduced.matches) film.play().catch(()=>{})
  try {
    if (cash) {
      let current=0
      const count={ get current(){ return current }, set current(next){ current=next; value.value=money(next) } }
      SND.loop('coins',true,.35)
      await tween(count,{current:amount},time(1.7),t=>1-(1-t)**2)
      SND.play('tier',.7)
    }
    await wait(cash ? 1.25 : 1.55)
  } finally {
    SND.loop('coins',false)
    film.pause()
    popup.hidden=true
  }
}

async function winPlate(prize, tier) {
  SND.play('bigwin',.8)
  const ratio=prize/bet()
  await Promise.all([celebrate(tier || (ratio>=60?'epic':ratio>=30?'mega':'big'),prize),hero.action('victory')])
}

async function arrow() {
  const from=hero.view,to=boss?.view
  if (!to) return
  const shot=new PIXI.Graphics().moveTo(-52,0).lineTo(10,0).stroke({color:0xffe4aa,width:4})
    .moveTo(2,-6).lineTo(12,0).lineTo(2,6).stroke({color:0xffe4aa,width:3})
  const start={x:from.x+63,y:from.y-hero.rig.bounds().h*from.scale.y*.7}
  const end={x:to.x-30,y:to.y-boss.rig.bounds().h*to.scale.y*.82}
  shot.position.set(start.x,start.y)
  shot.rotation=Math.atan2(end.y-start.y,end.x-start.x)
  layers.fx.addChild(shot)
  await tween(shot,end,.28,t=>t)
  shot.destroy()
  SND.play('arrow_hit',.75)
}

async function bonus(preview = false) {
  if (!S.started || S.busy || S.mode!=='base') return
  S.busy=true; S.auto=false
  refresh()
  const bow=new Character('odysseus_bow'), cyclops=new Character('cyclops')
  try {
    SND.play('bonus_hit',1)
    await Promise.all([bow.init(),cyclops.init(),celebrate('free',FREE)])
    const active=bow, enemy=cyclops
    S.mode='bonus'; S.fs=0; S.win=0
    baseHero.view.visible=false; baseHero.current?.stop()
    hero=active; boss=enemy
    layers.actors.addChild(hero.view,boss.view)
    SND.ambience(false); SND.music('m_bonus',.6)
    let hp=3, ody=5, total=0
    ui.heroHP.visible=ui.bossHP.visible=true
    ui.heroHP.set(ody,'100 / 100')
    ui.bossHP.set(hp,'3 / 3')
    relayout(); refresh()
    enemy.clip('club_attack').catch(()=>{})
    active.clip('shoot').catch(()=>{})
    SND.play('roar',.85)
    await enemy.action('roar')
    while (S.fs<FREE && hp>0) {
      S.fs++; S.win=0
      refresh()
      const hit = preview && S.fs === 1 || Math.random() < .58
      await drop(randomBoard(hit ? 'hit' : 'miss'))
      const scored=await cascade()
      total+=scored.prize
      S.balance+=scored.prize; S.win=total; refresh()
      if (scored.prize>0) {
        SND.play('bow_draw',.75)
        await active.action('shoot',arrow,2.25)
        hp--
        ui.bossHP.set(hp,`${hp} / 3`)
        SND.play('cyclops_hurt',.85)
        if (hp>0) await enemy.action('eye_hit')
      } else {
        await Promise.all([enemy.action('club_attack',()=>SND.play('bonus_hit',.7),1.4),wait(1.25).then(()=>active.action('hit'))])
        ody=Math.max(1,ody-1)
        ui.heroHP.set(ody,`${ody*20} / 100`)
      }
    }
    if (!hp) { SND.play('blind',.8); await enemy.action('defeat',null,0,true) }
    const ratio=total/bet()
    await celebrate(ratio>=60?'epic':ratio>=30?'mega':ratio>=15?'big':'total',total)
  } catch (error) {
    console.error(error)
    status('Bonus unavailable')
  } finally {
    if (hero===bow) layers.actors.removeChild(bow.view,cyclops.view)
    boss=null; hero=baseHero
    baseHero.view.visible=true
    baseHero.idle().catch(console.warn)
    S.mode='base'; S.steps=0
    ui.heroHP.visible=ui.bossHP.visible=false
    SND.music('m_base',.6); SND.ambience(true)
    await Promise.all([bow.dispose(),cyclops.dispose()]).catch(console.warn)
    relayout()
    afterAction()
  }
}

async function showcase() {
  if (S.mode!=='base' || S.busy) return
  S.busy=true; refresh()
  try {
    const preview=[]
    SYMBOLS.forEach((name,i)=>{
      const c=i%5,r=Math.floor(i/5)+1
      board[c][r].destroy()
      const sprite=board[c][r]=makeSymbol(name)
      setPosition(sprite,c,r)
      preview.push(sprite)
    })
    for (const sprite of layers.cells.children) if (!preview.includes(sprite)) effect(sprite,'inactive')
    SND.play('harp',.8)
    await Promise.all(preview.map((sprite,i)=>wait(.10*i).then(()=>effect(sprite,'win'))))
    await wait(.89)
  } finally {
    for (const sprite of layers.cells.children) effect(sprite,'idle')
    afterAction()
  }
}

function setupControls() {
  const demo=$('demo')
  $('menu').onclick=()=>demo.showModal()
  $('rules').onclick=()=>$('how').showModal()
  $('sound').onclick=()=>{
    SND.setMute(!SND.muted)
    $('sound').setAttribute('aria-pressed',String(SND.muted))
    $('sound').setAttribute('aria-label',SND.muted?'Unmute sound':'Mute sound')
  }
  $('sound').setAttribute('aria-pressed',String(SND.muted))
  $('minus').onclick=()=>{ S.betI=Math.max(0,S.betI-1); refresh() }
  $('plus').onclick=()=>{ S.betI=Math.min(BETS.length-1,S.betI+1); refresh() }
  $('spin').onclick=()=>spin()
  $('turbo').onclick=()=>{ S.turbo=!S.turbo; refresh() }
  $('boost').onclick=()=>{ S.boost=!S.boost; refresh() }
  $('auto').onclick=()=>{ S.auto=!S.auto && S.mode==='base'; refresh(); if (S.auto && !S.busy) spin() }
  $('buy').onclick=()=>{ if (S.busy || S.balance<bet()*80) return; S.balance-=bet()*80; bonus() }
  $('d-motion').onclick=()=>{ demo.close(); showcase() }
  $('d-big').onclick=()=>{ demo.close(); spin('big') }
  $('d-bonus').onclick=()=>{ demo.close(); bonus(true) }
  for (const button of demo.querySelectorAll('[data-win]')) button.onclick=async()=>{
    demo.close()
    if (S.busy) return
    S.busy=true; refresh()
    const tier=button.dataset.win
    try { await winPlate({big:18,mega:45,epic:90}[tier]*bet(),tier) }
    finally { afterAction() }
  }
  addEventListener('keydown',event=>{
    if (event.code==='Space' && !event.repeat && S.started && !document.querySelector('dialog[open]')
        && document.activeElement?.tagName!=='BUTTON') { event.preventDefault(); spin() }
  })
}

async function startGame() {
  const response=await fetch('layout.json?v=2')
  if (!response.ok) throw Error('Layout unavailable')
  config=await response.json()
  app=new PIXI.Application()
  await app.init({ resizeTo:$('game'), preference:'webgl', background:'#140c08', antialias:false,
    autoDensity:true, resolution: Math.min(devicePixelRatio||1,1.6) })
  $('game').appendChild(app.canvas)
  layers.floor=new PIXI.Sprite()
  root=new PIXI.Container()
  app.stage.addChild(layers.floor,root)
  layers.scene=new PIXI.Sprite()
  root.addChild(layers.scene)
  for (const key of ['water','actors','cells','map','fx']) { layers[key]=new PIXI.Container(); root.addChild(layers[key]) }
  layers.mask=new PIXI.Graphics()
  root.addChild(layers.mask)
  layers.cells.mask=layers.mask
  ui={ notice:label('',68), heroHP:health('ODYSSEUS',5,0xbb8847), bossHP:health('POLYPHEMUS',3,0xbf5838) }
  ui.notice.alpha=0
  ui.heroHP.visible=ui.bossHP.visible=false
  layers.fx.addChild(ui.notice,ui.heroHP,ui.bossHP)
  const scenes=['base-desktop','base-mobile','bonus-desktop','bonus-mobile']
  for (const key of scenes) loadAsset(key,`art/${key}.webp${key.endsWith('-mobile')?'?v=2':''}`)
  for (const key of SYMBOLS) loadAsset(key,`symbols/${key}.webp`)
  loadAsset('ship','art/ship-marker.webp')
  baseHero=hero=new Character('odysseus_spear_v5')
  await Promise.all([PIXI.Assets.load([...scenes,...SYMBOLS,'ship']),baseHero.init()])
  for (const key of SYMBOLS) {
    const atlas=PIXI.Texture.from(key)
    atlases.set(key,Array.from({length:16},(_,index)=>new PIXI.Texture({
      source:atlas.source, frame:new PIXI.Rectangle(index%4*FRAME,Math.floor(index/4)*FRAME,FRAME,FRAME)
    })))
  }
  board=Array.from({length:COLS},()=>Array.from({length:ROWS},()=>makeSymbol(roll())))
  layers.actors.addChild(hero.view)
  setupControls()
  relayout(); refresh()
  app.ticker.add(tick)
  new ResizeObserver(()=>{
    cancelAnimationFrame(resizeId)
    resizeId=requestAnimationFrame(relayout)
  }).observe($('game'))
  const start=$('start')
  start.disabled=false
  start.textContent='Tap to play'
  start.onclick=()=>{
    S.started=true
    $('load').hidden=true
    $('controls').hidden=false
    SND.start()
    relayout()
    baseHero.clip('look_at_weapon').catch(()=>{})
    setInterval(()=>{
      if (!S.busy && S.mode==='base' && !reduced.matches && baseHero.state==='idle') baseHero.action('look_at_weapon')
    },13200)
  }
}

startGame().catch(error=>{
  console.error(error)
  $('start').textContent='Reload Odyssey'
  $('start').disabled=false
  $('start').onclick=()=>location.reload()
})
