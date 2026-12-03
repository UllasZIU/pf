/* Recreation Center — single arcade card (compact trigger → expand / play) */
(function () {
  'use strict';

  const META = {
    snake: { title: 'Snake', tag: 'arcade.snake()', hint: 'Nokia 1200: Use 2, 4, 6, 8 (or D-pad / Arrows / WASD) to slither. Call / End to restart.' },
    flappy: { title: 'Flappy Bird', tag: 'arcade.flappy()', hint: 'A = jump / flap. B = restart. Space or tap the screen also flaps.' },
    puzzle: { title: 'Sliding Puzzle', tag: 'arcade.puzzle()', hint: 'Click a tile next to the empty space to slide it.' },
    sudoku: { title: 'Sudoku', tag: 'arcade.sudoku()', hint: 'Compact Cyber Sudoku: Tap any cell and enter 1–9 with keypad or keyboard. Avoid row/col/box duplicates.' },
    guess: { title: 'Hangman', tag: 'arcade.hangman()', hint: 'Guess letters. 6 wrong guesses and the stickman is done.' },
    tictactoe: { title: 'Tic-Tac-Toe', tag: 'arcade.ttt()', hint: 'You are X. Beat the computer (O).' }
  };

  let activeGame = null;
  let cleanup = null;

  const arcadeCard = document.getElementById('arcade-card');
  const compactTrigger = document.getElementById('arcade-compact-trigger');
  const expandedView = document.getElementById('arcade-expanded-view');
  const collapseBtn = document.getElementById('arcade-collapse-btn');
  const picker = document.getElementById('recreation-picker');
  const stage = document.getElementById('game-stage');
  const stageBody = document.getElementById('game-stage-body');
  const stageTitle = document.getElementById('game-stage-title');
  const stageTag = document.getElementById('game-stage-tag');
  const stageHint = document.getElementById('game-stage-hint');
  const stageStatus = document.getElementById('game-stage-status');
  const backBtn = document.getElementById('game-back-btn');
  const restartBtn = document.getElementById('game-restart-btn');

  if (!stage || !stageBody) return;

  function setStatus(msg) {
    if (stageStatus) stageStatus.textContent = msg || '';
  }

  function stopGame() {
    if (typeof cleanup === 'function') {
      cleanup();
      cleanup = null;
    }
    stageBody.innerHTML = '';
    setStatus('');
  }

  function expandArcade(initialGame) {
    if (arcadeCard) arcadeCard.classList.add('is-expanded');
    if (compactTrigger) {
      compactTrigger.hidden = true;
      compactTrigger.setAttribute('aria-expanded', 'true');
    }
    if (expandedView) expandedView.hidden = false;

    if (initialGame && META[initialGame]) {
      openGame(initialGame);
    } else {
      showPicker();
    }
  }

  function collapseArcade() {
    stopGame();
    activeGame = null;
    if (expandedView) expandedView.hidden = true;
    if (compactTrigger) {
      compactTrigger.hidden = false;
      compactTrigger.setAttribute('aria-expanded', 'false');
    }
    if (arcadeCard) arcadeCard.classList.remove('is-expanded');
  }

  function showPicker() {
    stopGame();
    activeGame = null;
    if (stage) stage.hidden = true;
    if (picker) picker.hidden = false;
    if (stageTitle) stageTitle.textContent = 'Select a Mini-Game';
    if (stageTag) stageTag.innerHTML = '<i class="fas fa-gamepad"></i> ARCADE.SELECT()';
    if (stageHint) stageHint.textContent = 'Pick a mini-game to play inside this arcade card.';
    if (backBtn) backBtn.style.display = 'none';
    if (restartBtn) restartBtn.style.display = 'none';
  }

  function openGame(key) {
    if (!META[key]) return;
    stopGame();
    activeGame = key;
    if (picker) picker.hidden = true;
    if (stage) stage.hidden = false;
    if (stageTitle) stageTitle.textContent = META[key].title;
    if (stageTag) stageTag.innerHTML = `<i class="fas fa-gamepad"></i> ${META[key].tag}`;
    if (stageHint) stageHint.textContent = META[key].hint;
    if (backBtn) backBtn.style.display = 'inline-flex';
    if (restartBtn) restartBtn.style.display = 'inline-flex';
    const starters = {
      snake: startSnake,
      flappy: startFlappy,
      puzzle: startPuzzle,
      sudoku: startSudoku,
      guess: startGuess,
      tictactoe: startTicTacToe
    };
    cleanup = starters[key](stageBody, setStatus) || null;
  }

  if (compactTrigger) {
    compactTrigger.addEventListener('click', (e) => {
      const quickChip = e.target.closest('[data-quick-game]');
      if (quickChip) {
        e.stopPropagation();
        expandArcade(quickChip.getAttribute('data-quick-game'));
      } else {
        expandArcade();
      }
    });

    compactTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        expandArcade();
      }
    });
  }

  if (collapseBtn) {
    collapseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      collapseArcade();
    });
  }

  if (picker) {
    picker.querySelectorAll('[data-game]').forEach((btn) => {
      btn.addEventListener('click', () => openGame(btn.getAttribute('data-game')));
    });
  }

  if (backBtn) backBtn.addEventListener('click', showPicker);
  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      if (activeGame) openGame(activeGame);
    });
  }

  function startSnake(root, status) {
    root.innerHTML = [
      '<div class="nokia-phone">',
      '  <div class="nokia-fascia">',
      '    <div class="nokia-speaker-notch"><div class="nokia-speaker-slit"></div></div>',
      '    <div class="nokia-bezel">',
      '      <div class="nokia-brand">NOKIA</div>',
      '      <div class="nokia-screen-wrap">',
      '        <canvas id="snake-canvas" width="220" height="176" tabindex="0"></canvas>',
      '      </div>',
      '    </div>',
      '    <div class="nokia-controls">',
      '      <div class="nokia-nav-deck">',
      '        <div class="nokia-side-col">',
      '          <button type="button" class="nokia-softkey" id="nokia-soft-l" aria-label="Menu"></button>',
      '          <button type="button" class="nokia-call-btn" id="nokia-call" aria-label="Call / Start"><i class="fas fa-phone"></i></button>',
      '        </div>',
      '        <div class="nokia-dpad">',
      '          <button type="button" class="nokia-dpad-btn up" data-dir="up" aria-label="Up">▲</button>',
      '          <button type="button" class="nokia-dpad-btn left" data-dir="left" aria-label="Left">◀</button>',
      '          <button type="button" class="nokia-dpad-btn center" id="nokia-center-btn" aria-label="Select"></button>',
      '          <button type="button" class="nokia-dpad-btn right" data-dir="right" aria-label="Right">▶</button>',
      '          <button type="button" class="nokia-dpad-btn down" data-dir="down" aria-label="Down">▼</button>',
      '        </div>',
      '        <div class="nokia-side-col">',
      '          <button type="button" class="nokia-softkey" id="nokia-soft-r" aria-label="Back"></button>',
      '          <button type="button" class="nokia-end-btn" id="nokia-end" aria-label="End / Restart"><i class="fas fa-phone-slash"></i></button>',
      '        </div>',
      '      </div>',
      '      <div class="nokia-keypad">',
      '        <div class="nokia-key-row">',
      '          <button type="button" class="nokia-key" data-key="1"><span class="nokia-key-num">1</span><span class="nokia-key-sub">. , _</span></button>',
      '          <button type="button" class="nokia-key dir-key" data-dir="up" data-key="2"><span class="nokia-key-num">2</span><span class="nokia-key-sub">abc <span class="dir-arrow">▲</span></span></button>',
      '          <button type="button" class="nokia-key" data-key="3"><span class="nokia-key-sub">def</span><span class="nokia-key-num">3</span></button>',
      '        </div>',
      '        <div class="nokia-key-row">',
      '          <button type="button" class="nokia-key dir-key" data-dir="left" data-key="4"><span class="nokia-key-num">4</span><span class="nokia-key-sub"><span class="dir-arrow">◀</span> ghi</span></button>',
      '          <button type="button" class="nokia-key" data-action="center" data-key="5"><span class="nokia-key-num">5</span><span class="nokia-key-sub">jkl</span></button>',
      '          <button type="button" class="nokia-key dir-key" data-dir="right" data-key="6"><span class="nokia-key-sub">mno <span class="dir-arrow">▶</span></span><span class="nokia-key-num">6</span></button>',
      '        </div>',
      '        <div class="nokia-key-row">',
      '          <button type="button" class="nokia-key" data-key="7"><span class="nokia-key-num">7</span><span class="nokia-key-sub">pqrs</span></button>',
      '          <button type="button" class="nokia-key dir-key" data-dir="down" data-key="8"><span class="nokia-key-num">8</span><span class="nokia-key-sub">tuv <span class="dir-arrow">▼</span></span></button>',
      '          <button type="button" class="nokia-key" data-key="9"><span class="nokia-key-sub">wxyz</span><span class="nokia-key-num">9</span></button>',
      '        </div>',
      '        <div class="nokia-key-row">',
      '          <button type="button" class="nokia-key" data-key="*"><span class="nokia-key-num">*</span><span class="nokia-key-sub">+</span></button>',
      '          <button type="button" class="nokia-key" data-key="0"><span class="nokia-key-num">0</span><span class="nokia-key-sub">␣</span></button>',
      '          <button type="button" class="nokia-key" data-key="#"><span class="nokia-key-sub">⇧</span><span class="nokia-key-num">#</span></button>',
      '        </div>',
      '      </div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('');
    const canvas = root.querySelector('#snake-canvas');
    const ctx = canvas.getContext('2d');
    const callBtn = root.querySelector('#nokia-call');
    const endBtn = root.querySelector('#nokia-end');
    const centerBtn = root.querySelector('#nokia-center-btn');

    const cell = 8;
    const cols = 24;
    const rows = 16;
    const offsetX = 14;
    const offsetY = 24;

    let highScore = parseInt(localStorage.getItem('nokia_snake_hi') || '0', 10);
    let snake = [];
    let dir = { x: 1, y: 0 };
    let pending = { x: 1, y: 0 };
    let food = null;
    let score = 0;
    let gameState = 'ready';
    let timer = null;

    function getSpeed(s) {
      // Starts slow (200ms) and smoothly accelerates with every point eaten
      return Math.max(48, Math.round(200 * Math.pow(0.952, s)));
    }

    function setSpeedTimer() {
      if (timer) clearInterval(timer);
      timer = setInterval(tick, getSpeed(score));
    }

    function resetGame() {
      snake = [{ x: 7, y: 8 }, { x: 6, y: 8 }, { x: 5, y: 8 }, { x: 4, y: 8 }];
      dir = { x: 1, y: 0 };
      pending = { x: 1, y: 0 };
      score = 0;
      food = spawnFood();
      gameState = 'running';
      setSpeedTimer();
      status('Snake slithering! Speed: Lv ' + (score + 1) + '. Use 2, 4, 6, 8, D-pad or WASD.');
    }

    function spawnFood() {
      let p;
      do {
        p = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) };
      } while (snake.some((s) => s.x === p.x && s.y === p.y));
      return p;
    }

    function setDir(nx, ny) {
      if (gameState === 'ready' || gameState === 'gameover') {
        resetGame();
        return;
      }
      if (gameState !== 'running') return;
      if (nx === -dir.x && ny === -dir.y) return;
      pending = { x: nx, y: ny };
    }

    function flashKey(selector) {
      const el = root.querySelector(selector);
      if (el) {
        el.classList.add('pressed');
        setTimeout(() => el.classList.remove('pressed'), 120);
      }
    }

    function drawPixelInsect(cx, cy) {
      ctx.fillStyle = '#15220a';
      ctx.fillRect(cx + 2, cy + 2, 4, 4);
      ctx.fillRect(cx, cy, 2, 2);
      ctx.fillRect(cx + 6, cy, 2, 2);
      ctx.fillRect(cx, cy + 6, 2, 2);
      ctx.fillRect(cx + 6, cy + 6, 2, 2);
    }

    function draw() {
      ctx.fillStyle = '#9ab62b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(20, 33, 10, 0.06)';
      for (let y = 0; y < canvas.height; y += 2) {
        ctx.fillRect(0, y, canvas.width, 1);
      }

      const ink = '#15220a';
      ctx.fillStyle = ink;
      ctx.strokeStyle = ink;

      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('SCORE:' + score, 14, 15);
      ctx.textAlign = 'right';
      ctx.fillText('HI:' + Math.max(score, highScore), canvas.width - 14, 15);

      const boxW = cols * cell;
      const boxH = rows * cell;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(offsetX - 1.5, offsetY - 1.5, boxW + 3, boxH + 3);

      if (gameState === 'ready') {
        ctx.textAlign = 'center';
        ctx.font = 'bold 13px "Courier New", monospace';
        ctx.fillText('NOKIA 1200', canvas.width / 2, offsetY + 35);
        ctx.font = 'bold 11px "Courier New", monospace';
        ctx.fillText('SNAKE', canvas.width / 2, offsetY + 54);
        ctx.font = '9px "Courier New", monospace';
        ctx.fillText('Press 2,4,6,8, D-Pad', canvas.width / 2, offsetY + 78);
        ctx.fillText('or 📞 to Slither', canvas.width / 2, offsetY + 94);
        return;
      }

      if (food) {
        const fx = offsetX + food.x * cell;
        const fy = offsetY + food.y * cell;
        drawPixelInsect(fx, fy);
      }

      snake.forEach((s, idx) => {
        const sx = offsetX + s.x * cell;
        const sy = offsetY + s.y * cell;
        ctx.fillStyle = ink;
        ctx.fillRect(sx, sy, cell - 1, cell - 1);

        if (idx === 0) {
          ctx.fillStyle = '#9ab62b';
          if (dir.x === 1) {
            ctx.fillRect(sx + 5, sy + 1, 1.5, 1.5);
            ctx.fillRect(sx + 5, sy + 4, 1.5, 1.5);
          } else if (dir.x === -1) {
            ctx.fillRect(sx + 1, sy + 1, 1.5, 1.5);
            ctx.fillRect(sx + 1, sy + 4, 1.5, 1.5);
          } else if (dir.y === -1) {
            ctx.fillRect(sx + 1, sy + 1, 1.5, 1.5);
            ctx.fillRect(sx + 4, sy + 1, 1.5, 1.5);
          } else {
            ctx.fillRect(sx + 1, sy + 5, 1.5, 1.5);
            ctx.fillRect(sx + 4, sy + 5, 1.5, 1.5);
          }
        }
      });

      if (gameState === 'gameover') {
        ctx.fillStyle = 'rgba(154, 182, 43, 0.92)';
        ctx.fillRect(offsetX + 15, offsetY + 25, boxW - 30, 68);
        ctx.strokeStyle = ink;
        ctx.strokeRect(offsetX + 15, offsetY + 25, boxW - 30, 68);

        ctx.fillStyle = ink;
        ctx.textAlign = 'center';
        ctx.font = 'bold 12px "Courier New", monospace';
        ctx.fillText('GAME OVER', canvas.width / 2, offsetY + 45);
        ctx.font = '10px "Courier New", monospace';
        ctx.fillText('SCORE: ' + score + ' (HI: ' + highScore + ')', canvas.width / 2, offsetY + 60);
        ctx.font = '9px "Courier New", monospace';
        ctx.fillText('Press 📞 or 5 to Retry', canvas.width / 2, offsetY + 78);
      }
    }

    function tick() {
      if (gameState !== 'running') return;
      dir = pending;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

      if (
        head.x < 0 ||
        head.y < 0 ||
        head.x >= cols ||
        head.y >= rows ||
        snake.some((s) => s.x === head.x && s.y === head.y)
      ) {
        gameState = 'gameover';
        if (timer) { clearInterval(timer); timer = null; }
        if (score > highScore) {
          highScore = score;
          try { localStorage.setItem('nokia_snake_hi', String(highScore)); } catch (_) {}
        }
        status('Game over! Score ' + score + '. Press Call / 5 / Space to retry.');
        draw();
        return;
      }

      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score += 1;
        if (score > highScore) {
          highScore = score;
          try { localStorage.setItem('nokia_snake_hi', String(highScore)); } catch (_) {}
        }
        food = spawnFood();
        setSpeedTimer(); // Accelerate smoothly with every point!
        status('Tasty! Speed: Lv ' + (score + 1) + ' (' + getSpeed(score) + 'ms)');
      } else {
        snake.pop();
      }
      draw();
    }

    function onKey(e) {
      const code = e.code;
      const key = e.key;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }

      if (code === 'ArrowUp' || code === 'KeyW' || key === '2' || code === 'Numpad2') {
        flashKey('[data-key="2"]');
        flashKey('.nokia-dpad-btn.up');
        setDir(0, -1);
      } else if (code === 'ArrowDown' || code === 'KeyS' || key === '8' || code === 'Numpad8') {
        flashKey('[data-key="8"]');
        flashKey('.nokia-dpad-btn.down');
        setDir(0, 1);
      } else if (code === 'ArrowLeft' || code === 'KeyA' || key === '4' || code === 'Numpad4') {
        flashKey('[data-key="4"]');
        flashKey('.nokia-dpad-btn.left');
        setDir(-1, 0);
      } else if (code === 'ArrowRight' || code === 'KeyD' || key === '6' || code === 'Numpad6') {
        flashKey('[data-key="6"]');
        flashKey('.nokia-dpad-btn.right');
        setDir(1, 0);
      } else if (key === '5' || code === 'Numpad5' || code === 'Enter' || code === 'Space') {
        flashKey('[data-key="5"]');
        flashKey('#nokia-center-btn');
        if (gameState !== 'running') resetGame();
      } else if (key === 'r' || key === 'R' || code === 'Escape') {
        flashKey('#nokia-end');
        resetGame();
      }
    }

    root.querySelectorAll('[data-dir]').forEach((btn) => {
      const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
      const d = dirs[btn.getAttribute('data-dir')];
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        setDir(d[0], d[1]);
      });
    });

    root.querySelectorAll('.nokia-key[data-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.getAttribute('data-key');
        if (k === '5') {
          if (gameState !== 'running') resetGame();
        }
      });
    });

    if (callBtn) {
      callBtn.addEventListener('click', () => {
        flashKey('#nokia-call');
        if (gameState !== 'running') resetGame();
      });
    }

    if (endBtn) {
      endBtn.addEventListener('click', () => {
        flashKey('#nokia-end');
        resetGame();
      });
    }

    if (centerBtn) {
      centerBtn.addEventListener('click', () => {
        flashKey('#nokia-center-btn');
        if (gameState !== 'running') resetGame();
      });
    }

    canvas.addEventListener('click', () => {
      if (gameState !== 'running') resetGame();
    });

    document.addEventListener('keydown', onKey);
    draw();
    status('Nokia 1200 Snake: Press 2, 4, 6, 8, D-Pad, or Call 📞 to slither!');

    return () => {
      if (timer) clearInterval(timer);
      document.removeEventListener('keydown', onKey);
    };
  }

  function startFlappy(root, status) {
    root.innerHTML = [
      '<div class="gameboy">',
      '<div class="gameboy-brand">Nintendo <span>GAME BOY</span></div>',
      '<div class="gameboy-screen"><canvas id="flappy-canvas" width="280" height="360"></canvas></div>',
      '<div class="gameboy-controls">',
      '<div class="gb-dpad" aria-hidden="true">',
      '<div class="gb-dpad-cross"></div>',
      '<div class="gb-dpad-nub"></div>',
      '</div>',
      '<div class="gb-actions">',
      '<div class="gb-action-wrap">',
      '<button type="button" class="gb-action b" id="flappy-restart" aria-label="Restart"></button>',
      '<span class="gb-label">B · Restart</span>',
      '</div>',
      '<div class="gb-action-wrap">',
      '<button type="button" class="gb-action a" id="flappy-jump" aria-label="Jump"></button>',
      '<span class="gb-label">A · Jump</span>',
      '</div>',
      '</div>',
      '</div>',
      '<div class="gameboy-stripes" aria-hidden="true"><span></span><span></span><span></span></div>',
      '</div>'
    ].join('');

    const canvas = root.querySelector('#flappy-canvas');
    const ctx = canvas.getContext('2d');
    const jumpBtn = root.querySelector('#flappy-jump');
    const restartBtn = root.querySelector('#flappy-restart');

    const W = canvas.width;
    const H = canvas.height;
    const birdX = 68;
    const birdR = 14;
    const gravity = 0.38;
    const jumpPower = -6.4;
    const pipeW = 46;
    const gap = 118;

    let birdY = H * 0.42;
    let vy = 0;
    let pipes = [];
    let frame = 0;
    let score = 0;
    let best = 0;
    let running = false;
    let started = false;
    let gameOver = false;
    let reqId = null;
    let wingPhase = 0;

    function resetGame() {
      birdY = H * 0.42;
      vy = 0;
      pipes = [];
      frame = 0;
      score = 0;
      running = false;
      started = false;
      gameOver = false;
      wingPhase = 0;
      status('Press A to jump. Press B to restart.');
      draw();
    }

    function startRun() {
      if (gameOver) return;
      if (!started) {
        started = true;
        running = true;
        status('Flying! A = jump · B = restart');
        reqId = requestAnimationFrame(loop);
      }
    }

    function flap(e) {
      if (e) e.preventDefault();
      if (gameOver) return;
      startRun();
      if (!running) return;
      vy = jumpPower;
      wingPhase = 1;
    }

    function restart(e) {
      if (e) e.preventDefault();
      best = Math.max(best, score);
      if (reqId) cancelAnimationFrame(reqId);
      reqId = null;
      resetGame();
    }

    function onKey(e) {
      if (e.code === 'Space' || e.key === ' ' || e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'KeyA') {
        flap(e);
      } else if (e.code === 'KeyB' || e.code === 'KeyR') {
        restart(e);
      }
    }

    function drawCloud(x, y, s) {
      ctx.beginPath();
      ctx.arc(x, y, 14 * s, 0, Math.PI * 2);
      ctx.arc(x + 16 * s, y - 4 * s, 18 * s, 0, Math.PI * 2);
      ctx.arc(x + 32 * s, y, 13 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawSky() {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#6ec6f0');
      g.addColorStop(0.55, '#b7e6f8');
      g.addColorStop(0.55, '#7cc24a');
      g.addColorStop(1, '#4f9a32');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      drawCloud(40, 48, 1);
      drawCloud(170, 78, 0.75);
      drawCloud(230, 36, 0.55);

      ctx.fillStyle = '#5a8f2e';
      ctx.fillRect(0, H - 34, W, 34);
      ctx.fillStyle = '#3f6b1f';
      for (let x = -((frame * 2) % 18); x < W; x += 18) {
        ctx.fillRect(x, H - 34, 9, 6);
      }
      ctx.fillStyle = '#c2a36b';
      ctx.fillRect(0, H - 28, W, 28);
      ctx.fillStyle = '#a8864f';
      for (let x = -((frame * 2) % 12); x < W; x += 12) {
        ctx.fillRect(x, H - 22, 6, 16);
      }
    }

    function drawPipe(p) {
      const body = ctx.createLinearGradient(p.x, 0, p.x + pipeW, 0);
      body.addColorStop(0, '#2f8f3a');
      body.addColorStop(0.35, '#4caf50');
      body.addColorStop(0.7, '#3d9b45');
      body.addColorStop(1, '#246b2c');
      ctx.fillStyle = body;
      ctx.fillRect(p.x, 0, pipeW, p.top);
      ctx.fillRect(p.x, p.bottom, pipeW, H - p.bottom - 28);
      ctx.fillStyle = '#57c15f';
      ctx.fillRect(p.x - 4, p.top - 22, pipeW + 8, 22);
      ctx.fillRect(p.x - 4, p.bottom, pipeW + 8, 22);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x - 4, p.top - 22, pipeW + 8, 22);
      ctx.strokeRect(p.x - 4, p.bottom, pipeW + 8, 22);
    }

    function drawBird(x, y) {
      const tilt = Math.max(-0.55, Math.min(0.7, vy * 0.08));
      const wing = Math.sin(frame * 0.45 + wingPhase) * 0.55;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);

      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.ellipse(2, 16, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e8a317';
      ctx.beginPath();
      ctx.moveTo(-16, -2);
      ctx.quadraticCurveTo(-24, -8, -28, -2);
      ctx.quadraticCurveTo(-24, 4, -16, 4);
      ctx.closePath();
      ctx.fill();

      const bodyGrad = ctx.createRadialGradient(-2, -2, 2, 0, 0, 16);
      bodyGrad.addColorStop(0, '#ffe27a');
      bodyGrad.addColorStop(0.45, '#f5c542');
      bodyGrad.addColorStop(1, '#d4921a');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 15, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff6d6';
      ctx.beginPath();
      ctx.ellipse(2, 4, 9, 7, 0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(-2, 0);
      ctx.rotate(-0.35 + wing);
      const wingGrad = ctx.createLinearGradient(0, -10, 0, 8);
      wingGrad.addColorStop(0, '#fff1b8');
      wingGrad.addColorStop(0.5, '#f0b429');
      wingGrad.addColorStop(1, '#c97810');
      ctx.fillStyle = wingGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#f0b429';
      ctx.beginPath();
      ctx.arc(10, -4, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ff8a3d';
      ctx.beginPath();
      ctx.moveTo(17, -5);
      ctx.lineTo(27, -2);
      ctx.lineTo(17, 1);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(12, -6, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.arc(13, -6, 1.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function drawHud() {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(8, 8, 86, 28);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('Score ' + score, 16, 27);

      if (!started && !gameOver) {
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fillRect(40, H * 0.38, W - 80, 54);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Press A to start', W / 2, H * 0.38 + 24);
        ctx.font = '12px sans-serif';
        ctx.fillText('B restarts anytime', W / 2, H * 0.38 + 42);
        ctx.textAlign = 'left';
      }

      if (gameOver) {
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(36, H * 0.32, W - 72, 78);
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText('Game Over', W / 2, H * 0.32 + 28);
        ctx.font = '13px sans-serif';
        ctx.fillText('Score ' + score + ' · Best ' + best, W / 2, H * 0.32 + 48);
        ctx.fillText('Press B to restart', W / 2, H * 0.32 + 66);
        ctx.textAlign = 'left';
      }
    }

    function draw() {
      drawSky();
      for (const p of pipes) drawPipe(p);
      drawBird(birdX, birdY);
      drawHud();
    }

    function hitGround() {
      return birdY + birdR > H - 28 || birdY - birdR < 0;
    }

    function endGame() {
      if (gameOver) return;
      running = false;
      gameOver = true;
      best = Math.max(best, score);
      status('Crashed! Score ' + score + '. Press B to restart.');
      draw();
    }

    function loop() {
      if (!running) return;
      frame++;
      vy += gravity;
      birdY += vy;
      if (wingPhase > 0) wingPhase *= 0.9;

      if (frame % 95 === 0) {
        const topH = Math.floor(Math.random() * (H - gap - 110)) + 40;
        pipes.push({ x: W + 10, top: topH, bottom: topH + gap, scored: false });
      }

      for (let i = pipes.length - 1; i >= 0; i--) {
        const p = pipes[i];
        p.x -= 2.15;

        if (!p.scored && p.x + pipeW < birdX) {
          p.scored = true;
          score++;
        }

        const hitX = birdX + birdR - 2 > p.x && birdX - birdR + 2 < p.x + pipeW;
        const hitY = birdY - birdR + 2 < p.top || birdY + birdR - 2 > p.bottom;
        if (hitX && hitY) {
          endGame();
          return;
        }
        if (p.x < -60) pipes.splice(i, 1);
      }

      if (hitGround()) {
        endGame();
        return;
      }

      draw();
      reqId = requestAnimationFrame(loop);
    }

    jumpBtn.addEventListener('click', flap);
    restartBtn.addEventListener('click', restart);
    canvas.addEventListener('pointerdown', flap);
    document.addEventListener('keydown', onKey);

    resetGame();

    return () => {
      running = false;
      if (reqId) cancelAnimationFrame(reqId);
      jumpBtn.removeEventListener('click', flap);
      restartBtn.removeEventListener('click', restart);
      canvas.removeEventListener('pointerdown', flap);
      document.removeEventListener('keydown', onKey);
    };
  }

  function startPuzzle(root, status) {
    let tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    for (let i = 0; i < 80; i++) {
      const emptyIdx = tiles.indexOf(0);
      const er = Math.floor(emptyIdx / 3);
      const ec = emptyIdx % 3;
      const neighbors = [];
      if (er > 0) neighbors.push(emptyIdx - 3);
      if (er < 2) neighbors.push(emptyIdx + 3);
      if (ec > 0) neighbors.push(emptyIdx - 1);
      if (ec < 2) neighbors.push(emptyIdx + 1);
      const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
      [tiles[emptyIdx], tiles[pick]] = [tiles[pick], tiles[emptyIdx]];
    }

    root.innerHTML = '<div class="puzzle-board" id="pboard"></div>';
    const board = root.querySelector('#pboard');

    function render() {
      board.innerHTML = '';
      tiles.forEach((val, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'puzzle-tile' + (val === 0 ? ' empty' : '');
        btn.textContent = val === 0 ? '' : val;
        btn.addEventListener('click', () => move(idx));
        board.appendChild(btn);
      });
    }

    function move(idx) {
      const emptyIdx = tiles.indexOf(0);
      const r1 = Math.floor(idx / 3);
      const c1 = idx % 3;
      const r2 = Math.floor(emptyIdx / 3);
      const c2 = emptyIdx % 3;
      const isNeighbor = Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
      if (!isNeighbor) return;
      [tiles[idx], tiles[emptyIdx]] = [tiles[emptyIdx], tiles[idx]];
      render();
      const win = tiles.slice(0, 8).every((v, i) => v === i + 1) && tiles[8] === 0;
      if (win) status('Solved! Great job!');
    }

    render();
    status('Rearrange 1 through 8 in order.');
    return () => {};
  }
  function startSudoku(root, status) {
    const PUZZLES = [
      {
        diff: 'Cyber Easy',
        init: [5,3,0,0,7,0,0,0,0,6,0,0,1,9,5,0,0,0,0,9,8,0,0,0,0,6,0,8,0,0,0,6,0,0,0,3,4,0,0,8,0,3,0,0,1,7,0,0,0,2,0,0,0,6,0,6,0,0,0,0,2,8,0,0,0,0,4,1,9,0,0,5,0,0,0,0,8,0,0,7,9],
        sol:  [5,3,4,6,7,8,9,1,2,6,7,2,1,9,5,3,4,8,1,9,8,3,4,2,5,6,7,8,5,9,7,6,1,4,2,3,4,2,6,8,5,3,7,9,1,7,1,3,9,2,4,8,5,6,9,6,1,5,3,7,2,8,4,2,8,7,4,1,9,6,3,5,3,4,5,2,8,6,1,7,9]
      },
      {
        diff: 'Cyber Medium',
        init: [0,0,0,2,6,0,7,0,1,6,8,0,0,7,0,0,9,0,1,9,0,0,0,4,5,0,0,8,2,0,1,0,0,0,4,0,0,0,4,6,0,2,9,0,0,0,5,0,0,0,3,0,2,8,0,0,9,3,0,0,0,7,4,0,4,0,0,5,0,0,3,6,7,0,3,0,1,8,0,0,0],
        sol:  [4,3,5,2,6,9,7,8,1,6,8,2,5,7,1,4,9,3,1,9,7,8,3,4,5,6,2,8,2,6,1,9,5,3,4,7,3,7,4,6,8,2,9,1,5,9,5,1,7,4,3,6,2,8,5,1,9,3,2,6,8,7,4,2,4,8,9,5,7,1,3,6,7,6,3,4,1,8,2,5,9]
      }
    ];

    let pIdx = 0;
    let puzzle = PUZZLES[pIdx].init.slice();
    let solution = PUZZLES[pIdx].sol.slice();
    let user = puzzle.slice();
    let sel = 0;

    root.innerHTML = [
      '<div class="sudoku-container">',
      '  <div class="sudoku-top-bar"><span class="sudoku-badge" id="s-diff">Cyber Easy</span><span id="s-info">Tap cell to select</span></div>',
      '  <div class="sudoku-board-card"><div class="sudoku-grid" id="sboard"></div></div>',
      '  <div class="sudoku-keypad" id="s-numpad">',
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" class="sudoku-num-btn" data-num="${n}">${n}</button>`).join(''),
      '  </div>',
      '  <div class="sudoku-actions">',
      '    <button type="button" class="sudoku-action-btn" id="s-erase"><i class="fas fa-backspace"></i> Erase</button>',
      '    <button type="button" class="sudoku-action-btn" id="s-hint"><i class="fas fa-lightbulb"></i> Hint</button>',
      '    <button type="button" class="sudoku-action-btn" id="s-new"><i class="fas fa-sync-alt"></i> New Game</button>',
      '  </div>',
      '</div>'
    ].join('');

    const board = root.querySelector('#sboard');
    const diffBadge = root.querySelector('#s-diff');

    function hasConflict(idx, val) {
      const r = Math.floor(idx / 9), c = idx % 9;
      const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
      for (let i = 0; i < 9; i++) {
        const rIdx = r * 9 + i, cIdx = i * 9 + c;
        if (rIdx !== idx && user[rIdx] === val) return true;
        if (cIdx !== idx && user[cIdx] === val) return true;
      }
      for (let dr = 0; dr < 3; dr++) {
        for (let dc = 0; dc < 3; dc++) {
          const bIdx = (br + dr) * 9 + (bc + dc);
          if (bIdx !== idx && user[bIdx] === val) return true;
        }
      }
      return false;
    }

    function renderBoard() {
      board.innerHTML = '';
      diffBadge.textContent = PUZZLES[pIdx].diff;
      const selVal = user[sel];
      const sR = Math.floor(sel / 9), sC = sel % 9;
      const sBR = Math.floor(sR / 3), sBC = Math.floor(sC / 3);

      for (let idx = 0; idx < 81; idx++) {
        const val = user[idx], isFixed = puzzle[idx] !== 0;
        const r = Math.floor(idx / 9), c = idx % 9;
        const bR = Math.floor(r / 3), bC = Math.floor(c / 3);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sudoku-cell';
        if (isFixed) btn.classList.add('fixed');
        if (idx === sel) btn.classList.add('selected');
        else if (r === sR || c === sC || (bR === sBR && bC === sBC)) btn.classList.add('related');
        if (val && selVal && val === selVal && idx !== sel) btn.classList.add('same-number');
        if (val && !isFixed && hasConflict(idx, val)) btn.classList.add('invalid');

        btn.textContent = val ? String(val) : '';
        btn.addEventListener('click', () => { sel = idx; renderBoard(); });
        board.appendChild(btn);
      }
    }

    function setNumber(num) {
      if (puzzle[sel] !== 0) return;
      user[sel] = num;
      renderBoard();
      const complete = !user.some((v) => v === 0) && !user.some((v, i) => hasConflict(i, v));
      if (complete) status('🎉 Brilliant! Sudoku Solved!');
      else if (hasConflict(sel, num) && num !== 0) status('⚠️ Number conflict in row, column, or 3×3 box.');
      else status('Keep going! Empty cells: ' + user.filter((v) => v === 0).length);
    }

    function onKeyDown(e) {
      const k = e.key;
      if (k >= '1' && k <= '9') setNumber(parseInt(k, 10));
      else if (k === 'Backspace' || k === 'Delete' || k === '0') setNumber(0);
      else if (k === 'ArrowUp' || k === 'KeyW') { e.preventDefault(); sel = (sel - 9 + 81) % 81; renderBoard(); }
      else if (k === 'ArrowDown' || k === 'KeyS') { e.preventDefault(); sel = (sel + 9) % 81; renderBoard(); }
      else if (k === 'ArrowLeft' || k === 'KeyA') { e.preventDefault(); sel = (sel - 1 + 81) % 81; renderBoard(); }
      else if (k === 'ArrowRight' || k === 'KeyD') { e.preventDefault(); sel = (sel + 1) % 81; renderBoard(); }
    }

    root.querySelectorAll('.sudoku-num-btn').forEach((btn) => {
      btn.addEventListener('click', () => setNumber(parseInt(btn.getAttribute('data-num'), 10)));
    });
    root.querySelector('#s-erase').addEventListener('click', () => setNumber(0));
    root.querySelector('#s-hint').addEventListener('click', () => {
      if (puzzle[sel] === 0) {
        user[sel] = solution[sel];
        renderBoard();
        status('💡 Hint applied.');
      }
    });
    root.querySelector('#s-new').addEventListener('click', () => {
      pIdx = (pIdx + 1) % PUZZLES.length;
      puzzle = PUZZLES[pIdx].init.slice();
      solution = PUZZLES[pIdx].sol.slice();
      user = puzzle.slice();
      sel = 0;
      renderBoard();
      status('Loaded ' + PUZZLES[pIdx].diff);
    });

    document.addEventListener('keydown', onKeyDown);
    renderBoard();
    status('Modern Sudoku: Tap any cell and use keypad or keys 1–9.');

    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }

  function startGuess(root, status) {
    const WORDS = [
      'PYTHON', 'CANVAS', 'ARCADE', 'HANGMAN', 'PIXEL', 'ROUTER', 'BINARY',
      'CIPHER', 'NEURAL', 'MATRIX', 'SCRIPT', 'GALAXY', 'ROBOT', 'SENSOR',
      'QUANTUM', 'KERNEL', 'SOCKET', 'VECTOR', 'ORBIT', 'LASER'
    ];
    const word = WORDS[Math.floor(Math.random() * WORDS.length)];
    const maxWrong = 6;
    let wrong = 0;
    let guessed = new Set();
    let over = false;

    root.innerHTML = [
      '<div class="hangman-panel">',
      '<canvas id="hang-canvas" width="220" height="200" aria-label="Gallows"></canvas>',
      '<div class="word-meta"><span id="hang-lives">Lives: 6</span><span id="hang-wrong">Wrong: 0</span></div>',
      '<div class="word-mask" id="hang-mask"></div>',
      '<div class="hangman-keys" id="hang-keys"></div>',
      '</div>'
    ].join('');

    const canvas = root.querySelector('#hang-canvas');
    const ctx = canvas.getContext('2d');
    const maskEl = root.querySelector('#hang-mask');
    const keysEl = root.querySelector('#hang-keys');
    const livesEl = root.querySelector('#hang-lives');
    const wrongEl = root.querySelector('#hang-wrong');

    function drawGallows() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(30, 180); ctx.lineTo(190, 180);
      ctx.moveTo(60, 180); ctx.lineTo(60, 20);
      ctx.lineTo(140, 20); ctx.lineTo(140, 40);
      ctx.stroke();

      ctx.strokeStyle = '#00f0ff';
      ctx.fillStyle = '#00f0ff';
      if (wrong >= 1) {
        ctx.beginPath();
        ctx.arc(140, 55, 14, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (wrong >= 2) {
        ctx.beginPath();
        ctx.moveTo(140, 69); ctx.lineTo(140, 120);
        ctx.stroke();
      }
      if (wrong >= 3) {
        ctx.beginPath();
        ctx.moveTo(140, 80); ctx.lineTo(115, 105);
        ctx.stroke();
      }
      if (wrong >= 4) {
        ctx.beginPath();
        ctx.moveTo(140, 80); ctx.lineTo(165, 105);
        ctx.stroke();
      }
      if (wrong >= 5) {
        ctx.beginPath();
        ctx.moveTo(140, 120); ctx.lineTo(120, 155);
        ctx.stroke();
      }
      if (wrong >= 6) {
        ctx.beginPath();
        ctx.moveTo(140, 120); ctx.lineTo(160, 155);
        ctx.stroke();
      }
    }

    function renderMask() {
      maskEl.innerHTML = '';
      word.split('').forEach((ch) => {
        const slot = document.createElement('div');
        slot.className = 'word-slot' + (guessed.has(ch) ? ' revealed' : '');
        slot.textContent = guessed.has(ch) ? ch : '';
        maskEl.appendChild(slot);
      });
    }

    function updateMeta() {
      livesEl.textContent = 'Lives: ' + (maxWrong - wrong);
      wrongEl.textContent = 'Wrong: ' + wrong;
    }

    function endGame(won) {
      over = true;
      keysEl.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      if (won) {
        status('You saved the stickman! Word was ' + word + '.');
      } else {
        status('Game over. The word was ' + word + '.');
        word.split('').forEach((ch) => guessed.add(ch));
        renderMask();
      }
    }

    function guessLetter(letter, btn) {
      if (over || guessed.has(letter)) return;
      guessed.add(letter);
      if (btn) {
        btn.disabled = true;
        btn.classList.add(word.includes(letter) ? 'correct' : 'miss');
      }
      if (word.includes(letter)) {
        renderMask();
        if (word.split('').every((ch) => guessed.has(ch))) endGame(true);
        else status('Nice — "' + letter + '" is in the word.');
      } else {
        wrong += 1;
        updateMeta();
        drawGallows();
        if (wrong >= maxWrong) endGame(false);
        else status('Nope — "' + letter + '" is not in the word.');
      }
    }

    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((letter) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hang-key';
      btn.textContent = letter;
      btn.addEventListener('click', () => guessLetter(letter, btn));
      keysEl.appendChild(btn);
    });

    function onKey(e) {
      if (over) return;
      const letter = (e.key || '').toUpperCase();
      if (!/^[A-Z]$/.test(letter)) return;
      e.preventDefault();
      const btn = Array.from(keysEl.querySelectorAll('button')).find((b) => b.textContent === letter);
      guessLetter(letter, btn);
    }

    document.addEventListener('keydown', onKey);
    drawGallows();
    renderMask();
    updateMeta();
    status('Guess a letter. 6 wrong guesses and it\'s over.');
    return () => {
      document.removeEventListener('keydown', onKey);
    };
  }

  function startTicTacToe(root, status) {
    let board = Array(9).fill(null);
    let locked = false;
    root.innerHTML = '<div class="ttt-board" id="tboard"></div>';
    const boardEl = root.querySelector('#tboard');

    const wins = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];

    function checkWinner(b) {
      for (const [x,y,z] of wins) {
        if (b[x] && b[x] === b[y] && b[x] === b[z]) return b[x];
      }
      return b.every(Boolean) ? 'draw' : null;
    }

    function render() {
      boardEl.innerHTML = '';
      board.forEach((cell, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ttt-cell' + (cell ? ' ' + cell.toLowerCase() : '');
        btn.textContent = cell || '';
        btn.addEventListener('click', () => userMove(idx));
        boardEl.appendChild(btn);
      });
    }

    function computerMove() {
      const avail = board.map((v, i) => v === null ? i : null).filter((v) => v !== null);
      if (avail.length === 0) return;
      for (const idx of avail) {
        const copy = board.slice();
        copy[idx] = 'O';
        if (checkWinner(copy) === 'O') {
          board[idx] = 'O';
          return;
        }
      }
      for (const idx of avail) {
        const copy = board.slice();
        copy[idx] = 'X';
        if (checkWinner(copy) === 'X') {
          board[idx] = 'O';
          return;
        }
      }
      if (avail.includes(4)) {
        board[4] = 'O';
        return;
      }
      const pick = avail[Math.floor(Math.random() * avail.length)];
      board[pick] = 'O';
    }

    function userMove(idx) {
      if (locked || board[idx]) return;
      board[idx] = 'X';
      render();
      let res = checkWinner(board);
      if (res) {
        finish(res);
        return;
      }
      locked = true;
      status('Computer thinking...');
      setTimeout(() => {
        computerMove();
        render();
        res = checkWinner(board);
        if (res) {
          finish(res);
        } else {
          locked = false;
          status('Your turn (X).');
        }
      }, 300);
    }

    function finish(res) {
      locked = true;
      if (res === 'X') status('You win! Excellent moves!');
      else if (res === 'O') status('Computer wins! Try again!');
      else status("It's a draw!");
    }

    render();
    status('Your turn (X).');
    return () => {};
  }
})();
