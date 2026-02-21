/* ═══════════════════════════════════════════
   PIXEL CANVAS BG
═══════════════════════════════════════════ */
const canvas = document.getElementById('pixelCanvas');
const ctx    = canvas.getContext('2d');
let W, H, particles = [];
const PIXEL = 16;

const HEART_MAP = [
  [0,1,1,1,0,0,0,0,0,1,1,1,0],
  [1,1,1,1,1,0,0,0,1,1,1,1,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1],
  [0,1,1,1,1,1,1,1,1,1,1,1,0],
  [0,0,1,1,1,1,1,1,1,1,1,0,0],
  [0,0,0,1,1,1,1,1,1,1,0,0,0],
  [0,0,0,0,1,1,1,1,1,0,0,0,0],
  [0,0,0,0,0,1,1,1,0,0,0,0,0],
  [0,0,0,0,0,0,1,0,0,0,0,0,0],
];

function drawPixelHeart(cx, cy, size, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle   = color;
  const ox = cx - (size * 13) / 2;
  const oy = cy - (size * 11) / 2;
  HEART_MAP.forEach((row, r) =>
    row.forEach((px, c) => {
      if (px) ctx.fillRect(
        Math.round(ox + c * size),
        Math.round(oy + r * size),
        size, size
      );
    })
  );
  ctx.restore();
}

function spawnParticle() {
  return {
    x:     Math.round(Math.random() * (W / PIXEL)) * PIXEL,
    y:     H + PIXEL * 5,
    speed: .3 + Math.random() * .5,
    size:  Math.random() > .5 ? 2 : 3,
    alpha: .08 + Math.random() * .22,
    drift: (Math.random() - .5) * .35,
  };
}

function resize() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}

function drawFrame() {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(210,80,120,.07)';
  const cols = Math.ceil(W/PIXEL), rows = Math.ceil(H/PIXEL);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if ((r+c)%2===0)
        ctx.fillRect(c*PIXEL+PIXEL/2-1, r*PIXEL+PIXEL/2-1, 2, 2);

  particles.forEach((p,i) => {
    drawPixelHeart(p.x, p.y, p.size, '#e06090', p.alpha);
    p.y -= p.speed; p.x += p.drift;
    if (p.y < -PIXEL*8) particles[i] = spawnParticle();
  });
  requestAnimationFrame(drawFrame);
}

resize();
window.addEventListener('resize', resize);
for (let i = 0; i < 30; i++) {
  const p = spawnParticle(); p.y = Math.random() * H; particles.push(p);
}
drawFrame();


/* ═══════════════════════════════════════════
   SCREEN MANAGER
═══════════════════════════════════════════ */
let currentScreen = 'landing';

function transitionTo(nextId, exitClass = 'exit-up', enterClass = 'enter-below') {
  const curr = document.getElementById('screen-' + currentScreen);
  const next = document.getElementById('screen-' + nextId);

  curr.classList.remove('active');
  curr.classList.add(exitClass);

  next.classList.add(enterClass);
  next.getBoundingClientRect();

  setTimeout(() => {
    next.classList.remove(enterClass);
    next.classList.add('active');
    currentScreen = nextId;
  }, 680);
}


/* ═══════════════════════════════════════════
   S1 → S2  Landing → Game
═══════════════════════════════════════════ */
function goToGame() { transitionTo('game'); }


/* ═══════════════════════════════════════════
   TIC TAC TOE
═══════════════════════════════════════════ */
const PLAYER = 'O', CPU = 'X';
let board = Array(9).fill(null);
let gameOver = false, aiThinking = false;

const WINS = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

const HEART_SVG_STR = `<svg viewBox="0 0 13 11" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">
  <rect x="1" y="0" width="3" height="1"/>
  <rect x="9" y="0" width="3" height="1"/>
  <rect x="0" y="1" width="5" height="1"/>
  <rect x="8" y="1" width="5" height="1"/>
  <rect x="0" y="2" width="13" height="1"/>
  <rect x="0" y="3" width="13" height="1"/>
  <rect x="0" y="4" width="13" height="1"/>
  <rect x="1" y="5" width="11" height="1"/>
  <rect x="2" y="6" width="9"  height="1"/>
  <rect x="3" y="7" width="7"  height="1"/>
  <rect x="4" y="8" width="5"  height="1"/>
  <rect x="5" y="9" width="3"  height="1"/>
  <rect x="6" y="10" width="1" height="1"/>
</svg>`;

function checkWinner(b) {
  for (const [a,c,d] of WINS)
    if (b[a] && b[a]===b[c] && b[a]===b[d]) return { winner:b[a], line:[a,c,d] };
  if (b.every(v=>v)) return { winner:'draw', line:[] };
  return null;
}

function minimax(b, isPlayerTurn, depth) {
  const res = checkWinner(b);
  if (res) {
    if (res.winner===PLAYER) return 10-depth;
    if (res.winner===CPU)    return -10+depth;
    return 0;
  }
  if (depth>8) return 0;
  const scores = [];
  for (let i=0;i<9;i++) {
    if (b[i]) continue;
    b[i] = isPlayerTurn ? PLAYER : CPU;
    scores.push(minimax(b, !isPlayerTurn, depth+1));
    b[i] = null;
  }
  return Math.max(...scores);
}

function cpuMove(b) {
  const empty = [];
  for (let i=0;i<9;i++) if (!b[i]) empty.push(i);

  const nonWin = empty.filter(i => {
    b[i]=CPU; const r=checkWinner(b); b[i]=null;
    return !(r && r.winner===CPU);
  });
  const pool = nonWin.length>0 ? nonWin : empty;

  let best=-Infinity, bestIdx=pool[0];
  pool.forEach(i => {
    b[i]=CPU;
    const s = minimax(b, true, 1);
    b[i]=null;
    if (s>best) { best=s; bestIdx=i; }
  });
  return bestIdx;
}

function renderCell(index) {
  const cell = document.querySelector(`.cell[data-i="${index}"]`);
  cell.innerHTML = ''; cell.classList.add('taken');
  if (board[index]===PLAYER) {
    const w=document.createElement('div');
    w.className='mark-heart'; w.innerHTML=HEART_SVG_STR;
    cell.appendChild(w);
  } else if (board[index]===CPU) {
    const s=document.createElement('span');
    s.className='mark-x'; s.textContent='x';
    cell.appendChild(s);
  }
}

function setStatus(msg, win=false) {
  const el=document.getElementById('gameStatus');
  el.textContent=msg;
  el.className='game-status'+(win?' status-win':'');
}

function handleGameResult(result) {
  gameOver=true;
  result.line.forEach(i=>
    document.querySelector(`.cell[data-i="${i}"]`).classList.add('winner')
  );
  if (result.winner===PLAYER) {
    setStatus('OH YES! You got my heart, hihi ♥', true);
    setTimeout(()=>document.getElementById('proceedBtn').classList.remove('hidden'), 1100);
  } else if (result.winner===CPU) {
    setStatus("i... won? that wasn't the plan...");
    setTimeout(()=>resetGameSilent(), 2000);
  } else {
    setStatus("it's a draw~ try again! ♥");
    setTimeout(()=>resetGameSilent(), 2000);
  }
}

function resetGameSilent() {
  board=Array(9).fill(null); gameOver=false; aiThinking=false;
  document.querySelectorAll('.cell').forEach(c=>{
    c.innerHTML=''; c.classList.remove('taken','winner');
  });
  setStatus('your turn!');
}

function playerMove(index) {
  if (gameOver||board[index]||aiThinking) return;
  board[index]=PLAYER; renderCell(index);
  const res=checkWinner(board);
  if (res) { handleGameResult(res); return; }
  setStatus('hmm, let me think... ♥'); aiThinking=true;
  setTimeout(()=>{
    const move=cpuMove(board);
    board[move]=CPU; renderCell(move);
    const res2=checkWinner(board);
    aiThinking=false;
    if (res2) { handleGameResult(res2); return; }
    setStatus('your turn!');
  }, 480);
}


/* ═══════════════════════════════════════════
   S2 → S3  Game → Eyes
═══════════════════════════════════════════ */
function goToEyes() { transitionTo('eyes'); }


/* ═══════════════════════════════════════════
   S3 → S4  Close Eyes → Dark
═══════════════════════════════════════════ */
function closeEyes() {
  const curr  = document.getElementById('screen-eyes');
  const dark  = document.getElementById('screen-dark');

  curr.classList.remove('active'); curr.classList.add('exit-up');

  dark.style.opacity='0'; dark.style.transition='opacity .8s ease';
  dark.style.pointerEvents='all'; dark.style.transform='none';
  dark.classList.add('active'); currentScreen='dark';

  requestAnimationFrame(()=> requestAnimationFrame(()=>{
    dark.style.opacity='1';
  }));

  setTimeout(()=> document.getElementById('eyelidWrap').classList.add('closed'), 900);
  setTimeout(()=> document.getElementById('openBtn').classList.remove('hidden'), 2300);
}


/* ═══════════════════════════════════════════
   S4 → S5  Dark → Bouquet
═══════════════════════════════════════════ */
function goToBouquet() {
  buildBouquet();
  const dark    = document.getElementById('screen-dark');
  const bouquet = document.getElementById('screen-bouquet');

  dark.style.transition='opacity .6s ease';
  dark.style.opacity='0'; dark.style.pointerEvents='none';
  dark.classList.remove('active');

  bouquet.classList.remove('enter-below');
  bouquet.getBoundingClientRect();
  setTimeout(()=>{
    bouquet.classList.add('active');
    bouquet.style.transform='none';
    currentScreen='bouquet';
  }, 400);
}


/* ═══════════════════════════════════════════
   BOUQUET — full pixel-art SVG
═══════════════════════════════════════════ */
const MESSAGES = [
  { num:'#1', text:'I love you, your eyes, your smell, your brain and your smile. It makes you you and an elly-ncredible person, hihi.' },
  { num:'#2', text:'I love how opinionated and knowledgeable you are. It makes me fall in love with you over and over again. "blah blah blah, proper name, place name, backstory stuff" ahh moment.' },
  { num:'#3', text:"I love how ingay you are. Your voice and real laughter are music to my ears." },
  { num:'#4', text:'I love how creative you are. I love your art. I love your makeup. I love the way you dress even with tomboy fits.' },
  { num:'#5', text:'I love how you treat people with kindness and make them feel safe sayo. I guess, it is the psych student inside you.' },
  { num:'#6', text:"I love how approaching and responsible you are that even when you're shy, you know when to step up." },
  { num:'#7', text:"I love how you talk and how effortlessly funny you are. You make me laugh even in times I am inis and sad." },
  { num:'#8', text:'I love you, Elly. I will always love you better than yesterday.' },
];

let openedHearts = new Set();

function makeHeartRects(px, py, pw, cols=13, rows=11) {
  const pp = pw / cols;
  return HEART_MAP.map((row,r)=>
    row.map((v,c)=> v ? {x:px+c*pp, y:py+r*pp, w:pp, h:pp} : null)
       .filter(Boolean)
  ).flat();
}

function buildBouquet() {
  const container = document.getElementById('bouquetWrap');
  container.innerHTML = '';
  openedHearts = new Set();

  const vw = Math.min(window.innerWidth, 520);
  const BW = Math.min(vw - 32, 360);
  const BH = Math.round(BW * 1.22);
  const P  = Math.max(2, Math.round(BW / 90));

  const cx        = BW / 2;
  const gatherY   = BH * 0.77;
  const gatherW   = BW * 0.20;
  const flareTop  = BH * 0.28;
  const flareW    = BW * 0.94;

  const tipXf = [.08,.18,.29,.39,.51,.62,.73,.84];
  const tipYf = [.31,.20,.11,.17,.15,.12,.22,.29];
  const tipXs = tipXf.map(f=>f*BW);
  const tipYs = tipYf.map(f=>f*BH);

  const HS = Math.max(12, Math.round(BW * 0.10));
  const HH = Math.round(HS * 11/13);

  const C = {
    paperMain:'#fde8ef', paperBorder:'#f0a8c0',
    wingFill:'#fceef4',  wingBorder:'#e8c0d0',
    wrapBand:'#f8f0f4',  wrapBorder:'#d8b8cc',
    stemGreen:'#90c060', leafGreen:'#78a840',
    heartOpen:  '#e03060',
    heartOpened:'#c8a0b0',
    ribbonFill:'#f5eade', ribbonBorder:'#c8a878',
  };

  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS,'svg');
  svg.setAttribute('width', BW);
  svg.setAttribute('height', BH);
  svg.setAttribute('viewBox',`0 0 ${BW} ${BH}`);
  svg.style.imageRendering='pixelated';
  svg.style.overflow='visible';

  const snap = v => Math.round(v/P)*P;

  function poly(pts, fill, stroke, sw=P) {
    const el = document.createElementNS(NS,'polygon');
    el.setAttribute('points', pts.map(([x,y])=>`${snap(x)},${snap(y)}`).join(' '));
    el.setAttribute('fill', fill);
    el.setAttribute('stroke', stroke);
    el.setAttribute('stroke-width', sw);
    el.setAttribute('stroke-linejoin','miter');
    return el;
  }

  function rect(x,y,w,h,fill,stroke,sw=P) {
    const el=document.createElementNS(NS,'rect');
    el.setAttribute('x',snap(x)); el.setAttribute('y',snap(y));
    el.setAttribute('width',snap(w)); el.setAttribute('height',snap(h));
    el.setAttribute('fill',fill);
    if(stroke){el.setAttribute('stroke',stroke);el.setAttribute('stroke-width',sw);}
    return el;
  }

  svg.appendChild(poly([
    [cx-flareW/2, flareTop],
    [cx+flareW/2, flareTop],
    [cx+gatherW/2+P*3, gatherY],
    [cx+gatherW/2, gatherY],
    [cx-gatherW/2, gatherY],
    [cx-gatherW/2-P*3, gatherY],
  ], C.paperMain, C.paperBorder));

  svg.appendChild(poly([
    [cx-flareW/2-BW*.04, flareTop+BH*.05],
    [cx-flareW/2+BW*.08, flareTop+BH*.24],
    [cx-gatherW/2-P*2, gatherY],
    [cx-gatherW/2, gatherY],
    [cx-flareW/2, flareTop],
  ], C.wingFill, C.wingBorder));

  svg.appendChild(poly([
    [cx+flareW/2+BW*.04, flareTop+BH*.05],
    [cx+flareW/2-BW*.08, flareTop+BH*.24],
    [cx+gatherW/2+P*2, gatherY],
    [cx+gatherW/2, gatherY],
    [cx+flareW/2, flareTop],
  ], C.wingFill, C.wingBorder));

  const stemG = document.createElementNS(NS,'g');
  tipXs.forEach((tx,i)=>{
    const ty = tipYs[i];
    const bx = cx + (i-3.5)*P*1.8;
    const by = gatherY - P;
    const ex = tx + HS/2;
    const ey = ty + HH;
    const steps = Math.ceil(Math.max(Math.abs(ex-bx),Math.abs(ey-by))/P)+1;
    for(let s=0;s<=steps;s++){
      const t=s/steps;
      const sx=snap(bx+(ex-bx)*t);
      const sy=snap(by+(ey-by)*t);
      stemG.appendChild(rect(sx-P,sy-P,P*2,P*2,C.stemGreen,null));
    }
    if (i%2===0 && i>0 && i<7){
      const mx=snap((bx+ex)/2), my=snap((by+ey)/2);
      const lx = i<4 ? mx-P*4 : mx+P;
      stemG.appendChild(rect(lx,my,P*4,P*2,C.leafGreen,null));
    }
  });
  svg.appendChild(stemG);

  const heartG = document.createElementNS(NS,'g');
  heartG.id='heartGroup';

  tipXs.forEach((tx,i)=>{
    const ty=tipYs[i];
    const hg=document.createElementNS(NS,'g');
    hg.id=`bouquet-heart-${i}`;
    hg.style.cursor='pointer';

    makeHeartRects(tx, ty, HS).forEach(({x,y,w,h})=>{
      const r=document.createElementNS(NS,'rect');
      r.setAttribute('x', Math.round(x));
      r.setAttribute('y', Math.round(y));
      r.setAttribute('width',  Math.ceil(w));
      r.setAttribute('height', Math.ceil(h));
      r.setAttribute('fill', C.heartOpen);
      r.setAttribute('class','heart-pixel');
      hg.appendChild(r);
    });

    const hit=document.createElementNS(NS,'rect');
    hit.setAttribute('x', tx-6); hit.setAttribute('y', ty-6);
    hit.setAttribute('width', HS+12); hit.setAttribute('height', HH+12);
    hit.setAttribute('fill','transparent');
    hg.appendChild(hit);

    hg.addEventListener('click', ()=>openHeart(i));
    hg.addEventListener('mouseenter',()=>{ hg.style.opacity='.8'; });
    hg.addEventListener('mouseleave',()=>{ hg.style.opacity='1'; });

    heartG.appendChild(hg);
  });
  svg.appendChild(heartG);

  const bandH = BH*0.07;
  svg.appendChild(rect(
    cx-gatherW/2-P, gatherY-bandH/2,
    gatherW+P*2, bandH,
    C.wrapBand, C.wrapBorder
  ));

  const bowY   = gatherY + bandH/2 + P;
  const lw     = BW*0.15;
  const lh     = BH*0.07;

  svg.appendChild(poly([
    [cx, bowY],
    [cx-lw, bowY-lh],
    [cx-lw*.6, bowY-lh*1.7],
    [cx-P*2, bowY+P*2],
  ], C.ribbonFill, C.ribbonBorder));
  svg.appendChild(poly([
    [cx, bowY],
    [cx+lw, bowY-lh],
    [cx+lw*.6, bowY-lh*1.7],
    [cx+P*2, bowY+P*2],
  ], C.ribbonFill, C.ribbonBorder));
  svg.appendChild(poly([
    [cx-P*2, bowY],
    [cx-lw*.75, bowY+lh*1.5],
    [cx-lw*.6, bowY+lh*2],
    [cx, bowY+P*3],
  ], C.ribbonFill, C.ribbonBorder));
  svg.appendChild(poly([
    [cx+P*2, bowY],
    [cx+lw*.75, bowY+lh*1.5],
    [cx+lw*.6, bowY+lh*2],
    [cx, bowY+P*3],
  ], C.ribbonFill, C.ribbonBorder));
  svg.appendChild(rect(cx-P*3, bowY-P*2, P*6, P*5, C.ribbonBorder, null));

  container.appendChild(svg);
  container._openedColor = C.heartOpened;
  container._openColor   = C.heartOpen;
}

function openHeart(idx) {
  if (!openedHearts.has(idx)) {
    openedHearts.add(idx);
    const hg = document.getElementById(`bouquet-heart-${idx}`);
    if (hg) {
      const cont = document.getElementById('bouquetWrap');
      hg.querySelectorAll('.heart-pixel').forEach(r =>
        r.setAttribute('fill', cont._openedColor)
      );
    }
    if (openedHearts.size === 8) {
      setTimeout(()=>{
        document.getElementById('allOpenedHint').classList.remove('hidden');
        document.getElementById('continueFinalBtn').classList.remove('hidden');
      }, 500);
    }
  }
  document.getElementById('modalNum').textContent = MESSAGES[idx].num;
  document.getElementById('modalMsg').textContent  = MESSAGES[idx].text;
  document.getElementById('modal').classList.remove('hidden');
}

function closeModal(e) {
  if (e && e.type==='click') {
    if (e.target!==document.getElementById('modal') &&
        !e.target.classList.contains('modal-close-btn')) return;
  }
  document.getElementById('modal').classList.add('hidden');
}


/* ═══════════════════════════════════════════
   S5 → S6  Bouquet → Vinyl  (WIPE LEFT)
═══════════════════════════════════════════ */
function goToVinyl() {
  const bouquet = document.getElementById('screen-bouquet');
  const vinyl   = document.getElementById('screen-vinyl');

  bouquet.classList.remove('active');
  bouquet.classList.add('exit-left');

  vinyl.classList.add('enter-right');
  vinyl.getBoundingClientRect();

  setTimeout(()=>{
    vinyl.classList.remove('enter-right');
    vinyl.classList.add('active');
    currentScreen = 'vinyl';
  }, 700);
}


/* ═══════════════════════════════════════════
   VINYL PLAYER
═══════════════════════════════════════════ */
let vinylPlaying = false;
let vinylContinueTimer = null;
const audio = document.getElementById('vinylAudio');

// Keep audio looping — restart if it somehow ends
audio.addEventListener('ended', () => { audio.currentTime = 0; audio.play(); });

function toggleVinyl() {
  const btn    = document.getElementById('needleBtn');
  const arm    = document.getElementById('tonearm');
  const record = document.getElementById('vinylRecord');
  const status = document.getElementById('vinylStatus');

  if (!vinylPlaying) {
    arm.classList.add('playing');
    record.classList.add('spinning');
    btn.textContent    = 'lift needle ♥';
    btn.classList.add('playing');
    status.textContent = '♪ now playing the song I dedicate to you — with love ♥';
    status.classList.add('playing-status');

    setTimeout(()=>{
      audio.play().catch(()=>{
        status.textContent = '♪ tap again to unmute ♥';
      });
    }, 800);
    vinylPlaying = true;

    // Show continue button after 3 seconds of playing
    vinylContinueTimer = setTimeout(() => {
      const continueBtn = document.getElementById('vinylContinueBtn');
      if (continueBtn) continueBtn.classList.remove('hidden');
    }, 3000);

  } else {
    arm.classList.remove('playing');
    record.classList.remove('spinning');
    audio.pause();
    btn.textContent = 'place needle ♥';
    btn.classList.remove('playing');
    status.textContent = '♪ put the needle on the record ♪';
    status.classList.remove('playing-status');
    vinylPlaying = false;

    // Hide continue button if they lift the needle
    if (vinylContinueTimer) clearTimeout(vinylContinueTimer);
    document.getElementById('vinylContinueBtn').classList.add('hidden');
  }
}


/* ═══════════════════════════════════════════
   S6 → S7  Vinyl → Lily Bouquet (WIPE LEFT)
   Audio continues playing!
═══════════════════════════════════════════ */
function goToLilies() {
  buildLilyBouquet();

  const vinyl  = document.getElementById('screen-vinyl');
  const lilies = document.getElementById('screen-lilies');

  // Wipe vinyl to the left
  vinyl.classList.remove('active');
  vinyl.classList.add('exit-left');

  // Lilies enter from the right
  lilies.classList.add('enter-right');
  lilies.getBoundingClientRect();

  setTimeout(()=>{
    lilies.classList.remove('enter-right');
    lilies.classList.add('active');
    currentScreen = 'lilies';
  }, 700);

  // Audio continues — do NOT pause or stop it
  // Start 2s timer for continue button after screen transition
  setTimeout(() => startLilyTimer(), 700);
}


/* ═══════════════════════════════════════════
   LILY BOUQUET SVG BUILDER
   Proper pixel-art stargazer lilies:
   - wide trumpet petals that curl at tips
   - long prominent stamens with anther tips
   - warm golden/orange throat center
   - veining lines on petals
═══════════════════════════════════════════ */
function buildLilyBouquet() {
  const container = document.getElementById('lilyWrap');
  container.innerHTML = '';

  const vw = Math.min(window.innerWidth, 480);
  const BW = Math.min(vw - 32, 320);
  const BH = Math.round(BW * 1.42);
  const P  = Math.max(2, Math.round(BW / 80));

  const NS  = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width',   BW);
  svg.setAttribute('height',  BH);
  svg.setAttribute('viewBox', `0 0 ${BW} ${BH}`);
  svg.style.imageRendering = 'pixelated';
  svg.style.overflow = 'visible';

  const snap = v => Math.round(v / P) * P;
  const cx   = BW / 2;

  const C = {
    stemDark:   '#3a6e18',
    stemMid:    '#5a9a2a',
    stemLight:  '#78c040',
    leafMid:    '#4a8820',
    leafLight:  '#6aaa38',
    ribbonFill: '#fceef4',
    ribbonBord: '#d4567f',
    ribbonKnot: '#c94070',
  };

  // ── helpers ──
  function blk(grp, x, y, fill) {
    const el = document.createElementNS(NS, 'rect');
    el.setAttribute('x', snap(x)); el.setAttribute('y', snap(y));
    el.setAttribute('width', P);   el.setAttribute('height', P);
    el.setAttribute('fill', fill);
    grp.appendChild(el);
  }
  function rct(grp, x, y, w, h, fill, stroke, sw) {
    const el = document.createElementNS(NS, 'rect');
    el.setAttribute('x', snap(x)); el.setAttribute('y', snap(y));
    el.setAttribute('width',  Math.max(P, snap(w)));
    el.setAttribute('height', Math.max(P, snap(h)));
    el.setAttribute('fill', fill);
    if (stroke) { el.setAttribute('stroke', stroke); el.setAttribute('stroke-width', sw || P); }
    grp.appendChild(el);
  }
  function poly(grp, pts, fill, stroke, sw) {
    const el = document.createElementNS(NS, 'polygon');
    el.setAttribute('points', pts.map(([x,y]) => `${snap(x)},${snap(y)}`).join(' '));
    el.setAttribute('fill', fill);
    if (stroke) { el.setAttribute('stroke', stroke); el.setAttribute('stroke-width', sw || P); }
    grp.appendChild(el);
  }

  // ── Flower positions ──
  // Two open blooms (left & right) + one smaller bud (center-top)
  const flowerSize     = BW * 0.48;   // open bloom diameter
  const budSize        = BW * 0.32;   // bud is smaller / less open
  const stemBase       = BH * 0.84;
  const gatherX        = cx;

  const flowers = [
    { cx: cx - BW*0.22, cy: BH*0.42, size: flowerSize, rot: -15 },  // left bloom
    { cx: cx + BW*0.04, cy: BH*0.22, size: budSize,    rot:  10 },  // center bud
    { cx: cx + BW*0.22, cy: BH*0.40, size: flowerSize, rot:  20 },  // right bloom
  ];

  // ── Layer 1: Stems ──
  const stemG = document.createElementNS(NS, 'g');
  flowers.forEach(f => {
    const startX = f.cx;
    const startY = f.cy + f.size * 0.30;
    const steps  = 44;
    for (let i = 0; i <= steps; i++) {
      const t  = i / steps;
      const sx = snap(startX + (gatherX - startX) * t);
      const sy = snap(startY + (stemBase  - startY) * t);
      blk(stemG, sx - P,  sy, C.stemDark);
      blk(stemG, sx,      sy, C.stemMid);
      blk(stemG, sx + P,  sy, C.stemLight);
    }
  });
  svg.appendChild(stemG);

  // ── Layer 2: Leaves ──
  const leafG = document.createElementNS(NS, 'g');
  function drawLeaf(lx, ly, dir, len) {
    for (let i = 0; i < len; i++) {
      const w  = Math.max(P, Math.round(P * (2.2 - i * 0.18)));
      const ox = dir === 1 ? lx + i * P : lx - i * P - w;
      const oy = ly - Math.round(i * 0.5 * P);
      rct(leafG, ox, oy, w, P * 1.3, i < 3 ? C.leafLight : C.leafMid, null);
    }
  }
  drawLeaf(cx - BW*0.22, BH*0.54,  1, 9);
  drawLeaf(cx + BW*0.16, BH*0.52, -1, 9);
  drawLeaf(cx - BW*0.10, BH*0.64,  1, 8);
  drawLeaf(cx + BW*0.06, BH*0.62, -1, 8);
  drawLeaf(cx - BW*0.02, BH*0.73,  1, 7);
  svg.appendChild(leafG);

  // ── Layer 3: Flower images ──
  // Each flower is the PNG image, rotated and sized, placed via SVG <image>
  const bloomG = document.createElementNS(NS, 'g');
  bloomG.classList.add('lily-float');

  flowers.forEach(f => {
    const imgEl = document.createElementNS(NS, 'image');
    imgEl.setAttribute('href', 'lily.png');
    imgEl.setAttribute('width',  f.size);
    imgEl.setAttribute('height', f.size);
    // position centered on f.cx, f.cy
    imgEl.setAttribute('x', f.cx - f.size / 2);
    imgEl.setAttribute('y', f.cy - f.size / 2);
    imgEl.setAttribute('transform',
      `rotate(${f.rot}, ${f.cx}, ${f.cy})`
    );
    imgEl.style.imageRendering = 'pixelated';
    bloomG.appendChild(imgEl);
  });
  svg.appendChild(bloomG);

  // ── Layer 4: Gather band ──
  const bandW = BW * 0.20;
  const bandH = P * 5;
  const bandY = stemBase - bandH * 0.5;
  rct(svg, gatherX - bandW / 2, bandY, bandW, bandH, C.ribbonFill, C.ribbonBord, P);

  // ── Layer 5: Ribbon bow ──
  const bowCX = gatherX;
  const bowCY = stemBase + P * 3;
  const lw    = BW * 0.14;
  const lh    = P * 9;

  const bowG = document.createElementNS(NS, 'g');
  // left loop
  poly(bowG, [
    [bowCX,          bowCY],
    [bowCX - lw,     bowCY - lh],
    [bowCX - lw*.5,  bowCY - lh*1.9],
    [bowCX - P*2,    bowCY + P*2],
  ], C.ribbonFill, C.ribbonBord);
  // right loop
  poly(bowG, [
    [bowCX,          bowCY],
    [bowCX + lw,     bowCY - lh],
    [bowCX + lw*.5,  bowCY - lh*1.9],
    [bowCX + P*2,    bowCY + P*2],
  ], C.ribbonFill, C.ribbonBord);
  // left tail
  poly(bowG, [
    [bowCX - P*2,    bowCY],
    [bowCX - lw*.7,  bowCY + lh*1.3],
    [bowCX - lw*.5,  bowCY + lh*1.9],
    [bowCX,          bowCY + P*4],
  ], C.ribbonFill, C.ribbonBord);
  // right tail
  poly(bowG, [
    [bowCX + P*2,    bowCY],
    [bowCX + lw*.7,  bowCY + lh*1.3],
    [bowCX + lw*.5,  bowCY + lh*1.9],
    [bowCX,          bowCY + P*4],
  ], C.ribbonFill, C.ribbonBord);
  // knot
  rct(bowG, bowCX - P*3.5, bowCY - P*2.5, P*7, P*6, C.ribbonKnot, null);
  svg.appendChild(bowG);

  container.appendChild(svg);
}


/* ═══════════════════════════════════════════
   S7 LILY — show continue button after 2s
   Called from goToLilies()
═══════════════════════════════════════════ */
function startLilyTimer() {
  setTimeout(() => {
    const btn = document.getElementById('lilyContinueBtn');
    if (btn) btn.classList.remove('hidden');
  }, 2000);
}


/* ═══════════════════════════════════════════
   S7 → S8  Lilies → Envelope  (WIPE LEFT)
═══════════════════════════════════════════ */
function goToEnvelope() {
  const lilies   = document.getElementById('screen-lilies');
  const envelope = document.getElementById('screen-envelope');

  lilies.classList.remove('active');
  lilies.classList.add('exit-left');

  envelope.classList.add('enter-right');
  envelope.getBoundingClientRect();

  setTimeout(() => {
    envelope.classList.remove('enter-right');
    envelope.classList.add('active');
    currentScreen = 'envelope';
  }, 700);
}


/* ═══════════════════════════════════════════
   ENVELOPE — open sequence
   1. Seal fades out
   2. Flap folds open
   3. Paper slides up
   4. Letter modal appears
═══════════════════════════════════════════ */
let envelopeOpened = false;

function openEnvelope() {
  if (envelopeOpened) {
    // Already opened — clicking again re-opens the letter
    openLetter();
    return;
  }
  envelopeOpened = true;

  const stage   = document.getElementById('envStage');
  const seal    = document.getElementById('envSeal');
  const flap    = document.getElementById('envFlapFront');
  const envHint = document.querySelector('.env-hint');

  // Fade out the click hint
  if (envHint) envHint.style.opacity = '0';

  // 1. Seal pops off
  seal.classList.add('hidden-seal');

  // 2. Flap rotates open (paper is already inside, just revealed)
  setTimeout(() => {
    flap.classList.add('open');
  }, 350);

  // 3. Letter modal appears after flap animation finishes
  setTimeout(() => {
    openLetter();
  }, 1200);

  // Mark opened so cursor changes and re-click goes straight to letter
  stage.classList.add('opened');
}

function openLetter() {
  const modal = document.getElementById('letterModal');
  // Reset scroll to top every time
  const body = document.getElementById('letterScrollBody');
  if (body) body.scrollTop = 0;
  modal.classList.remove('hidden');
}

function closeLetter() {
  document.getElementById('letterModal').classList.add('hidden');
  // Show "press me" hint on the paper
  const hint = document.getElementById('pressMeHint');
  if (hint) hint.classList.remove('hidden');
  // Make the paper/stage clickable again via openEnvelope redirect
  // (envelopeOpened is already true so it will call openLetter directly)
}
