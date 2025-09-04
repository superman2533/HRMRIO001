// Simple Mario-like runner + quiz (TH)
(() => {
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // Elements
  const loginScreen = $('#login-screen');
  const gameScreen = $('#game-screen');
  const loginForm = $('#login-form');
  const usernameInput = $('#username');
  const minutesInput = $('#minutes');
  const difficultySelect = $('#difficulty');
  const hudUser = $('#hud-user');
  const hudTime = $('#hud-time');
  const hudScore = $('#hud-score');
  const btnLogout = $('#logout');
  const btnSound = $('#sound-toggle');
  const canvas = $('#game');
  const ctx = canvas.getContext('2d');

  const quizModal = $('#quiz-modal');
  const quizQ = $('#quiz-question');
  const quizOpts = $('#quiz-options');
  const quizFeedback = $('#quiz-feedback');
  const quizNext = $('#quiz-next');

  const overModal = $('#over-modal');
  const overUser = $('#over-user');
  const overScore = $('#over-score');
  const btnRestart = $('#restart');
  const lbList = document.querySelector('#leaderboard-list');
  const overLbList = document.querySelector('#over-leaderboard-list');

  // Game state
  const state = {
    user: null,
    durationSec: 180,
    difficulty: 'normal',
    timeLeft: 0,
    score: 0,
    running: false,
    paused: false,
    lastTime: 0,
    // physics
    speed: 240,
    gravity: 1500,
    jumpV: 600,
    groundY: canvas.height - 60,
    soundOn: true,
  };

  // Questions: Chinese history (TH)
  const QUESTIONS = [
    {
      q: 'ราชวงศ์แรกของจีนตามตำนานคือราชวงศ์ใด?',
      a: ['ซาง', 'โจว', 'เซี่ย', 'ฉิน'],
      c: 2,
      info: 'ราชวงศ์เซี่ยถือว่าเป็นราชวงศ์แรกตามตำนาน ก่อนซางและโจว.'
    },
    {
      q: 'จักรพรรดิฉินสื่อหวงมีผลงานสำคัญใด?',
      a: ['เริ่มกำแพงเมืองจีน', 'คิดกระดาษ', 'เส้นทางสายไหม', 'เข็มทิศ'],
      c: 0,
      info: 'ฉินสื่อหวงเริ่มเชื่อมแนวกำแพงเดิม หลอมประเทศและมาตรฐาน.'
    },
    {
      q: 'ราชวงศ์ฮั่นมีความเกี่ยวข้องกับสิ่งใดมากที่สุด?',
      a: ['พุทธศาสนาในจีน', 'ลัทธิเต๋าเริ่มต้น', 'เส้นทางสายไหมรุ่งเรือง', 'ตัวพิมพ์ไม้'],
      c: 2,
      info: 'สมัยฮั่นค้าขายทางสายไหมเฟื่องฟู เชื่อมจีน-เอเชียตะวันตก.'
    },
    {
      q: 'ผู้คิดประดิษฐ์กระดาษในจีนคือใคร?',
      a: ['ไจ่หลุน', 'ซือหม่าเชียน', 'คงจื่อ', 'หลี่ไป๋'],
      c: 0,
      info: 'ไจ่หลุน แห่งราชสำนักฮั่น พัฒนากระดาษจากเส้นใยพืช.'
    },
    {
      q: 'ลัทธิขงจื๊อมีอิทธิพลมากในยุคราชวงศ์ใด?',
      a: ['ซ่ง', 'ถัง', 'หยวน', 'หมิง'],
      c: 1,
      info: 'สมัยถังและซ่ง ขงจื๊อ-นีโอขงจื๊อพัฒนาและใช้สอบจอหงวน.'
    },
    {
      q: 'ระบบสอบเข้าราชการ “จอหงวน” เริ่มชัดในราชวงศ์?',
      a: ['ฮั่น', 'สุย/ถัง', 'หยวน', 'ชิง'],
      c: 1,
      info: 'เริ่มจากสุยและพัฒนาเข้มแข็งในสมัยถัง.'
    },
    {
      q: 'ราชวงศ์หยวนก่อตั้งโดยชนชาติใด?',
      a: ['แมนจู', 'มองโกล', 'ซยงหนู', 'ทังกุต'],
      c: 1,
      info: 'กุบไลข่านแห่งมองโกลสถาปนาราชวงศ์หยวน.'
    },
    {
      q: 'ราชวงศ์หมิงมีการเดินเรือสำรวจสำคัญโดยใคร?',
      a: ['เจิ้งเหอ', 'หานซิน', 'หยางเจียน', 'หวูเจ๋อเทียน'],
      c: 0,
      info: 'แม่ทัพเรือเจิ้งเหอนำเรือสมบัติไปเอเชียตะวันออกเฉียงใต้-แอฟริกา.'
    },
    {
      q: 'ราชวงศ์สุดท้ายของจีนคือราชวงศ์ใด?',
      a: ['ชิง', 'หมิง', 'ซ่ง', 'ฮั่น'],
      c: 0,
      info: 'ราชวงศ์ชิงสิ้นสุดในปี 1912 เมื่อสาธารณรัฐจีนก่อตั้ง.'
    },
    {
      q: 'หนังสือพงศาวดาร “บันทึกจารีตประเพณี” เขียนโดยใคร?',
      a: ['ซือหม่าเชียน', 'คงจื่อ', 'หลี่ซือ', 'เมิ่งจื่อ'],
      c: 0,
      info: 'ซือหม่าเชียน เขียน “บันทึกจารึกนักประวัติศาสตร์” (Shiji) ที่สำคัญมาก.'
    },
  ];

  // Utility
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const rand = (min, max) => Math.random() * (max - min) + min;

  // Entities
  const player = {
    x: 120,
    y: 0,
    w: 36,
    h: 48,
    vx: 0,
    vy: 0,
    onGround: false,
    color: '#ffdd66',
    anim: 0,
    frame: 0,
  };
  const world = {
    scrollX: 0,
    blocks: [], // question blocks
    nextSpawn: 0,
    clouds: [],
    hillsFar: [],
    hillsNear: [],
  };

  // WebAudio simple synth
  class Sound {
    constructor() {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.ctx = null; }
    }
    beep({type='sine', freq=440, dur=0.15, gain=0.08, attack=0.005, release=0.06}){
      if (!this.ctx || !state.soundOn) return;
      const t0 = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type; osc.frequency.value = freq;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(gain, t0 + attack);
      g.gain.linearRampToValueAtTime(0.0001, t0 + attack + dur + release);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + attack + dur + release + 0.02);
    }
    jump(){ this.beep({type:'triangle', freq:520, dur:0.08, gain:0.06}); }
    correct(){ this.beep({type:'square', freq:660, dur:0.08, gain:0.07}); setTimeout(()=>this.beep({type:'square', freq:880, dur:0.08, gain:0.06}),60); }
    wrong(){ this.beep({type:'sawtooth', freq:180, dur:0.18, gain:0.08}); }
    block(){ this.beep({type:'sine', freq:420, dur:0.05, gain:0.05}); }
    over(){ this.beep({type:'triangle', freq:330, dur:0.12, gain:0.06}); setTimeout(()=>this.beep({type:'triangle', freq:262, dur:0.16, gain:0.06}),120); }
  }
  const S = new Sound();

  function resetWorld() {
    state.score = 0;
    hudScore.textContent = '0';
    world.scrollX = 0;
    world.blocks = [];
    world.nextSpawn = 0;
    world.clouds = makeClouds();
    world.hillsFar = makeHills(6, canvas.height - 170, '#6aa8ff22');
    world.hillsNear = makeHills(5, canvas.height - 120, '#3e7abf44');
    player.x = 120; player.y = state.groundY - player.h; player.vx = 0; player.vy = 0; player.onGround = true;
    player.anim = 0; player.frame = 0;
  }

  function difficultyFactor() {
    switch (state.difficulty) {
      case 'easy': return 0.85;
      case 'hard': return 1.25;
      default: return 1.0;
    }
  }

  // Spawning blocks (question points)
  function maybeSpawnBlock(dt) {
    world.nextSpawn -= dt;
    if (world.nextSpawn <= 0) {
      const gap = rand(2.2, 3.6) / difficultyFactor();
      world.nextSpawn = gap;
      const size = 36;
      const y = Math.random() < 0.5 ? state.groundY - size : state.groundY - size - rand(60, 120);
      world.blocks.push({ x: canvas.width + 40 + rand(0, 120), y, w: size, h: size, asked: false, idx: Math.floor(Math.random() * QUESTIONS.length) });
    }
  }

  // Collision AABB
  function isCollide(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // Rendering
  function drawBackground() {
    // clouds
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (const c of world.clouds) {
      const x = (c.x - world.scrollX * 0.1) % (canvas.width + 200);
      drawCloud(x, c.y, c.s);
    }
    // distant hills
    for (const h of world.hillsFar) drawHill((h.x - world.scrollX*0.2) % (canvas.width+300), h.y, h.w, h.h, h.color);
    // near hills
    for (const h of world.hillsNear) drawHill((h.x - world.scrollX*0.35) % (canvas.width+300), h.y, h.w, h.h, h.color);
    // ground
    ctx.fillStyle = '#66b85a';
    ctx.fillRect(0, state.groundY + 20, canvas.width, canvas.height - state.groundY - 20);
    ctx.fillStyle = '#4a7a3f';
    ctx.fillRect(0, state.groundY, canvas.width, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < canvas.width; i += 40) ctx.fillRect(i + (-(world.scrollX * 0.3) % 40), state.groundY - 8, 20, 6);
  }

  // Simple sprite frames using offscreen canvas
  const SPRITES = { player: [], block: null };
  function makePlayerFrame(k=0){
    const w=36,h=48; const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d');
    g.fillStyle='#00000022'; g.fillRect(2,h-2,w-4,2);
    g.fillStyle='#ffdd66'; g.fillRect(6,8,w-12,h-12);
    g.fillStyle='#d45c5c'; g.fillRect(8,10,w-16,6);
    g.fillStyle='#2b2b2b'; g.fillRect(w-14,20,4,4);
    g.fillStyle='#3b2f2f';
    if (k===0){ g.fillRect(10,h-14,6,12); g.fillRect(w-16,h-10,6,10);} else if(k===1){ g.fillRect(10,h-10,6,10); g.fillRect(w-16,h-14,6,12);} else { g.fillRect(10,h-12,6,12); g.fillRect(w-16,h-12,6,12);} 
    return c;
  }
  function makeBlockSprite(){
    const s=36; const c=document.createElement('canvas'); c.width=s; c.height=s; const g=c.getContext('2d');
    const grad=g.createLinearGradient(0,0,0,s); grad.addColorStop(0,'#ffce6a'); grad.addColorStop(1,'#d19a38');
    g.fillStyle=grad; g.fillRect(0,0,s,s);
    g.strokeStyle='#00000033'; g.strokeRect(0.5,0.5,s-1,s-1);
    g.fillStyle='#2b2b2b'; g.font='bold 20px system-ui'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('?', s/2, s/2);
    return c;
  }
  function ensureSprites(){ if (!SPRITES.player.length){ SPRITES.player=[makePlayerFrame(0), makePlayerFrame(1), makePlayerFrame(2)]; } if (!SPRITES.block){ SPRITES.block=makeBlockSprite(); } }

  function drawPlayer() {
    ensureSprites();
    const frame = player.onGround ? (player.frame%2) : 2;
    ctx.drawImage(SPRITES.player[frame], player.x, player.y);
  }

  function drawBlocks() {
    ensureSprites();
    for (const b of world.blocks) {
      ctx.globalAlpha = b.asked ? 0.7 : 1;
      ctx.drawImage(SPRITES.block, b.x, b.y);
      ctx.globalAlpha = 1;
    }
  }

  // Parallax helpers
  function makeClouds(){ const arr=[]; for(let i=0;i<6;i++){ arr.push({x: Math.random()*1200, y: 40+Math.random()*120, s: 0.6+Math.random()*0.8}); } return arr; }
  function drawCloud(x,y,s){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.beginPath(); ctx.arc(0,10,18,0,Math.PI*2); ctx.arc(18,6,14,0,Math.PI*2); ctx.arc(36,12,20,0,Math.PI*2); ctx.arc(20,16,22,0,Math.PI*2); ctx.fill(); ctx.restore(); }
  function makeHills(n, baseY, color){ const arr=[]; for(let i=0;i<n;i++){ arr.push({x: i*260+Math.random()*120, y: baseY, w: 220+Math.random()*100, h: 80+Math.random()*40, color}); } return arr; }
  function drawHill(x,y,w,h,color){ ctx.fillStyle=color; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x+w*0.5, y-h, x+w, y); ctx.lineTo(x+w, y+200); ctx.lineTo(x, y+200); ctx.closePath(); ctx.fill(); }

  // Quiz handling
  let currentBlock = null;
  function openQuiz(idx) {
    const q = QUESTIONS[idx];
    quizQ.textContent = q.q;
    quizOpts.innerHTML = '';
    quizFeedback.textContent = '';
    quizNext.disabled = true;
    q.a.forEach((text, i) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = text;
      btn.addEventListener('click', () => {
        $$('button.option-btn').forEach(b => b.disabled = true);
        if (i === q.c) {
          btn.classList.add('correct');
          quizFeedback.textContent = 'ถูกต้อง! ' + (q.info || '');
          state.score += 10;
          hudScore.textContent = String(state.score);
          S.correct();
        } else {
          btn.classList.add('wrong');
          // mark the correct one
          quizOpts.children[q.c].classList.add('correct');
          quizFeedback.textContent = 'ยังไม่ใช่คำตอบที่ถูกต้อง: ' + (q.info || '');
          S.wrong();
        }
        quizNext.disabled = false;
      });
      quizOpts.appendChild(btn);
    });
    quizModal.classList.remove('hidden');
    state.paused = true;
  }

  quizNext.addEventListener('click', () => {
    quizModal.classList.add('hidden');
    state.paused = false;
    if (currentBlock) currentBlock.asked = true;
    currentBlock = null;
  });

  // Game over
  function gameOver() {
    state.running = false;
    overUser.textContent = state.user || '-';
    overScore.textContent = String(state.score);
    updateLeaderboard(state.user, state.score);
    renderLeaderboards(state.user);
    S.over();
    overModal.classList.remove('hidden');
  }
  btnRestart.addEventListener('click', () => {
    overModal.classList.add('hidden');
    startRun();
  });

  // Main loop
  function step(ts) {
    if (!state.running) return;
    const t = ts / 1000;
    const dt = Math.min(0.033, t - (state.lastTime || t));
    state.lastTime = t;

    // countdown
    if (!state.paused) {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        hudTime.textContent = '00:00';
        return gameOver();
      }
    }
    const mm = Math.floor(state.timeLeft / 60);
    const ss = Math.floor(state.timeLeft % 60);
    hudTime.textContent = `${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;

    // update
    if (!state.paused) {
      const spd = state.speed * difficultyFactor();
      world.scrollX += spd * dt;
      maybeSpawnBlock(dt);
      // move blocks to left
      for (const b of world.blocks) b.x -= spd * dt;
      // clean off-screen
      world.blocks = world.blocks.filter(b => b.x + b.w > -50);

      // gravity
      player.vy += state.gravity * dt;
      player.y += player.vy * dt;
      if (player.y + player.h >= state.groundY) {
        player.y = state.groundY - player.h;
        player.vy = 0; player.onGround = true;
      } else {
        player.onGround = false;
      }

      // animation
      player.anim += dt * (player.onGround ? 10 : 4);
      if (player.anim > 1){ player.anim = 0; player.frame = (player.frame+1)%2; }

      // collisions with blocks
      for (const b of world.blocks) {
        if (!b.asked && isCollide(player, b)) {
          currentBlock = b;
          S.block();
          openQuiz(b.idx);
          break;
        }
      }
    }

    // draw
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackground();
    drawBlocks();
    drawPlayer();

    requestAnimationFrame(step);
  }

  function startRun() {
    resetWorld();
    state.timeLeft = state.durationSec;
    state.running = true;
    state.paused = false;
    state.lastTime = 0;
    requestAnimationFrame(step);
  }

  // Controls
  const keys = new Set();
  function jump() {
    if (player.onGround) {
      player.vy = -state.jumpV;
      player.onGround = false;
      S.jump();
    }
  }
  window.addEventListener('keydown', (e) => {
    const k = e.key;
    if (['ArrowUp','Up','Space','Spacebar',' ','w','W'].includes(k)) { e.preventDefault(); jump(); }
  }, { passive: false });
  // Also support click/touch
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); jump(); }, { passive: false });
  const btnJump = document.querySelector('#btn-jump');
  if (btnJump) btnJump.addEventListener('click', () => jump());

  // Login & session
  function showGame() {
    loginScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    hudUser.textContent = state.user;
    startRun();
  }

  function logout() {
    localStorage.removeItem('quizUser');
    localStorage.removeItem('quizLast');
    state.user = null;
    state.score = 0;
    gameScreen.classList.add('hidden');
    overModal.classList.add('hidden');
    quizModal.classList.add('hidden');
    loginScreen.classList.remove('hidden');
    usernameInput.focus();
  }

  btnLogout.addEventListener('click', logout);
  if (btnSound) {
    btnSound.addEventListener('click', () => {
      state.soundOn = !state.soundOn;
      btnSound.setAttribute('aria-pressed', String(state.soundOn));
      btnSound.textContent = 'เสียง: ' + (state.soundOn ? 'เปิด' : 'ปิด');
      if (state.soundOn && S.ctx && S.ctx.state === 'suspended') { S.ctx.resume?.(); }
    });
  }

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = usernameInput.value.trim();
    const mins = Number(minutesInput.value || 3);
    const diff = difficultySelect.value;
    if (!user || !Number.isFinite(mins) || mins <= 0) return;
    state.user = user;
    state.durationSec = Math.floor(mins * 60);
    state.difficulty = diff;
    localStorage.setItem('quizUser', JSON.stringify({ user, mins, diff }));
    localStorage.setItem('quizLast', String(Date.now()));
    showGame();
  });

  // Restore session if exists
  try {
    const saved = JSON.parse(localStorage.getItem('quizUser') || 'null');
    if (saved && saved.user) {
      usernameInput.value = saved.user;
      minutesInput.value = saved.mins ?? 3;
      difficultySelect.value = saved.diff ?? 'normal';
    }
  } catch {}

  // Accessibility: focus on username by default
  setTimeout(() => usernameInput?.focus(), 0);

  // Leaderboard storage (best score per user)
  function readLB(){ try { return JSON.parse(localStorage.getItem('quizLeaderboard')||'{}'); } catch { return {}; } }
  function writeLB(obj){ localStorage.setItem('quizLeaderboard', JSON.stringify(obj)); }
  function updateLeaderboard(user, score){ if (!user) return; const lb = readLB(); const best = lb[user]; if (best == null || score > best) lb[user] = score; writeLB(lb); }
  function topEntries(){ const lb = readLB(); return Object.entries(lb).sort((a,b)=>b[1]-a[1]).slice(0,10); }
  function renderLeaderboards(me){
    const entries = topEntries();
    function fill(listEl){
      if (!listEl) return;
      listEl.innerHTML = '';
      entries.forEach(([u,s]) => { const li = document.createElement('li'); li.className='lb-item'+(u===me?' me':''); li.textContent = `${u}`; const score = document.createElement('span'); score.textContent = String(s); li.appendChild(score); listEl.appendChild(li); });
      if (entries.length===0){ const li=document.createElement('li'); li.className='lb-item'; li.textContent='ยังไม่มีข้อมูล'; listEl.appendChild(li); }
    }
    fill(lbList); fill(overLbList);
  }
  renderLeaderboards(usernameInput.value.trim());
  if (btnSound) {
    btnSound.setAttribute('aria-pressed', String(state.soundOn));
    btnSound.textContent = 'เสียง: ' + (state.soundOn ? 'เปิด' : 'ปิด');
  }
})();
