/* ============================================================
   Seven Distinct Mini-Games (No Names Mentioned)
   Each game exposes mount(container, hudEl, onWin) -> cleanup()
   ============================================================ */

(function () {
  function drawMiniHeart(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.25);
    ctx.bezierCurveTo(x, y - s * 0.35, x - s * 0.7, y - s * 0.35, x - s * 0.7, y + s * 0.2);
    ctx.bezierCurveTo(x - s * 0.7, y + s * 0.7, x, y + s * 1.05, x, y + s * 1.25);
    ctx.bezierCurveTo(x, y + s * 1.05, x + s * 0.7, y + s * 0.7, x + s * 0.7, y + s * 0.2);
    ctx.bezierCurveTo(x + s * 0.7, y - s * 0.35, x, y - s * 0.35, x, y + s * 0.25);
    ctx.closePath();
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ------------------------------------------------------------
     GAME 1: Catch the Falling Hearts (Canvas Arcade Catcher)
     ------------------------------------------------------------ */
  function heartsCatcher(container, hud, onWin) {
    const wrap = document.createElement("div");
    wrap.className = "catcher-wrap";
    const canvas = document.createElement("canvas");
    canvas.className = "catcher-canvas";
    wrap.appendChild(canvas);
    container.appendChild(wrap);

    const ctx = canvas.getContext("2d");
    const target = 7;
    let score = 0;
    let won = false;
    let rafId = 0;
    let spawnTimer = 0;
    let cw = 640;
    let ch = 380;

    const basket = { x: 320, w: 96, h: 24 };
    const items = [];
    const pops = [];

    function resize() {
      const rect = wrap.getBoundingClientRect();
      cw = Math.max(220, rect.width);
      ch = Math.max(220, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      basket.w = Math.min(104, Math.max(66, cw * 0.22));
      basket.x = Math.min(Math.max(basket.x, basket.w / 2 + 8), cw - basket.w / 2 - 8);
    }
    resize();

    function updateHud(msg) {
      hud.innerHTML = msg || `💖 Hearts caught: <span>${score} / ${target}</span>`;
    }
    updateHud();

    function setPointer(clientX) {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      basket.x = Math.min(Math.max(x, basket.w / 2 + 8), cw - basket.w / 2 - 8);
    }

    const onMove = (e) => setPointer(e.clientX);
    const onTouch = (e) => {
      if (e.touches[0]) setPointer(e.touches[0].clientX);
    };
    const onKey = (e) => {
      if (e.key === "ArrowLeft") basket.x = Math.max(basket.w / 2 + 8, basket.x - 36);
      if (e.key === "ArrowRight") basket.x = Math.min(cw - basket.w / 2 - 8, basket.x + 36);
    };

    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", resize);

    function spawnItem() {
      const isBad = Math.random() < 0.24;
      items.push({
        x: 34 + Math.random() * (cw - 68),
        y: -26,
        vy: isBad ? 2.5 + Math.random() * 1.4 : 2.1 + Math.random() * 1.6,
        size: isBad ? 18 : 16 + Math.random() * 5,
        bad: isBad,
        sway: Math.random() * Math.PI * 2,
      });
    }

    function loop() {
      ctx.clearRect(0, 0, cw, ch);
      spawnTimer++;
      if (spawnTimer > 38 && !won) {
        spawnTimer = 0;
        spawnItem();
      }

      // Draw soft guide line
      ctx.strokeStyle = "rgba(255, 200, 220, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, ch - 46);
      ctx.lineTo(cw, ch - 46);
      ctx.stroke();

      // Update & draw falling items
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.sway += 0.04;
        it.y += it.vy;
        it.x += Math.sin(it.sway) * 0.65;

        if (it.bad) {
          ctx.save();
          ctx.fillStyle = "rgba(120, 108, 150, 0.85)";
          ctx.beginPath();
          ctx.arc(it.x - 8, it.y, 10, 0, Math.PI * 2);
          ctx.arc(it.x + 2, it.y - 6, 12, 0, Math.PI * 2);
          ctx.arc(it.x + 12, it.y, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.save();
          const grad = ctx.createRadialGradient(it.x - 4, it.y - 2, 2, it.x, it.y + 4, it.size * 1.4);
          grad.addColorStop(0, "#fff0f3");
          grad.addColorStop(0.55, "#ff85a2");
          grad.addColorStop(1, "#d93b6b");
          ctx.shadowColor = "rgba(255, 130, 165, 0.8)";
          ctx.shadowBlur = 16;
          ctx.fillStyle = grad;
          drawMiniHeart(ctx, it.x, it.y - 6, it.size);
          ctx.fill();
          ctx.restore();
        }

        // Collision with golden catcher bowl
        const catchY = ch - 46;
        if (
          !won &&
          it.y >= catchY - 12 &&
          it.y <= catchY + 24 &&
          Math.abs(it.x - basket.x) <= basket.w / 2 + 12
        ) {
          if (it.bad) {
            score = Math.max(0, score - 1);
            window.SoundFX.oops();
            pops.push({ x: it.x, y: catchY - 10, txt: "-1", color: "#cfc2e8", life: 1 });
          } else {
            score++;
            window.SoundFX.catchHeart();
            pops.push({ x: it.x, y: catchY - 10, txt: "+1 ♥", color: "#ffe5c4", life: 1 });
          }
          updateHud();
          items.splice(i, 1);

          if (score >= target) {
            won = true;
            window.SoundFX.winGame();
            const r = canvas.getBoundingClientRect();
            window.BackdropFX.burstHearts(r.left + basket.x, r.top + catchY, 32);
            updateHud("✨ All 7 hearts caught!");
            setTimeout(onWin, 850);
          }
          continue;
        }

        if (it.y > ch + 40) items.splice(i, 1);
      }

      // Draw catcher tray
      const by = ch - 46;
      ctx.save();
      const bGrad = ctx.createLinearGradient(basket.x - basket.w / 2, by, basket.x + basket.w / 2, by + 22);
      bGrad.addColorStop(0, "#ffe8cc");
      bGrad.addColorStop(0.5, "#f5b096");
      bGrad.addColorStop(1, "#ff85a2");
      ctx.shadowColor = "rgba(249, 219, 184, 0.7)";
      ctx.shadowBlur = 18;
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.moveTo(basket.x - basket.w / 2, by);
      ctx.lineTo(basket.x + basket.w / 2, by);
      ctx.quadraticCurveTo(basket.x + basket.w / 2 - 6, by + 26, basket.x, by + 28);
      ctx.quadraticCurveTo(basket.x - basket.w / 2 + 6, by + 26, basket.x - basket.w / 2, by);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.globalAlpha = 0.75;
      ctx.fillRect(basket.x - basket.w / 2 + 8, by + 2, basket.w - 16, 3);
      ctx.restore();

      // Floating +1 pop texts
      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i];
        p.y -= 1.2;
        p.life -= 0.028;
        if (p.life <= 0) {
          pops.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.font = "700 18px 'Plus Jakarta Sans', sans-serif";
        ctx.fillStyle = p.color;
        ctx.textAlign = "center";
        ctx.fillText(p.txt, p.x, p.y);
        ctx.restore();
      }

      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("touchmove", onTouch);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", resize);
    };
  }

  /* ------------------------------------------------------------
     GAME 2: Memory Match of Romantic Symbols (3D Card Flip)
     ------------------------------------------------------------ */
  function memoryMatch(container, hud, onWin) {
    const symbols = [
      {
        id: "rose",
        label: "Rose",
        svg: `<svg viewBox="0 0 48 48"><circle cx="24" cy="18" r="10" fill="#e64572"/><circle cx="24" cy="18" r="6" fill="#ff9eb5"/><circle cx="24" cy="18" r="2.5" fill="#fff0f3"/><path d="M24 28v14M24 35c-5-2-9-1-9 3 4 1 7 0 9-3zm0 2c5-2 9-1 9 3-4 1-7 0-9-3z" stroke="#3a7d5c" stroke-width="2.6" stroke-linecap="round" fill="#52a47a"/></svg>`,
      },
      {
        id: "moon",
        label: "Moon",
        svg: `<svg viewBox="0 0 48 48"><path d="M30 8a15 15 0 1010 25 12 12 0 01-10-25z" fill="#e9a95c"/><circle cx="34" cy="14" r="2" fill="#e9a95c"/><circle cx="38" cy="21" r="1.4" fill="#d97b9b"/></svg>`,
      },
      {
        id: "ring",
        label: "Ring",
        svg: `<svg viewBox="0 0 48 48"><circle cx="24" cy="28" r="11" stroke="#d9944a" stroke-width="4" fill="none"/><polygon points="24,8 30,14 24,20 18,14" fill="#ff9eb5" stroke="#c84b73" stroke-width="1.5"/></svg>`,
      },
      {
        id: "star",
        label: "Star",
        svg: `<svg viewBox="0 0 48 48"><path d="M24 6l4.8 11.4L41 18.6l-9.2 8 2.8 12-10.6-6.5L13.4 38.6l2.8-12-9.2-8 12.2-1.2z" fill="#f4b15f"/></svg>`,
      },
      {
        id: "letter",
        label: "Note",
        svg: `<svg viewBox="0 0 48 48"><rect x="7" y="12" width="34" height="24" rx="4" fill="#ffd9e3" stroke="#b52b57" stroke-width="2.4"/><path d="M8 14l16 12 16-12" stroke="#b52b57" stroke-width="2.4" fill="none" stroke-linejoin="round"/><circle cx="24" cy="25" r="3.6" fill="#e64572"/></svg>`,
      },
      {
        id: "spark",
        label: "Heart",
        svg: `<svg viewBox="0 0 48 48"><path d="M24 40S8 29.8 6 19.6C4.4 11.8 10.6 7 16.8 9.2 20 10.3 22.4 13 24 15.6c1.6-2.6 4-5.3 7.2-6.4C37.4 7 43.6 11.8 42 19.6 40 29.8 24 40 24 40z" fill="#e64572"/></svg>`,
      },
    ];

    const deck = shuffle([...symbols, ...symbols]);
    const grid = document.createElement("div");
    grid.className = "memory-grid";
    container.appendChild(grid);

    let first = null;
    let second = null;
    let lock = false;
    let pairs = 0;
    let moves = 0;

    function updateHud() {
      hud.innerHTML = `✨ Pairs: ${pairs} / 6 &nbsp;•&nbsp; Flips: ${moves}`;
    }
    updateHud();

    deck.forEach((sym) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "mem-card";
      card.dataset.id = sym.id;
      card.innerHTML = `
        <div class="mem-face mem-back">✦</div>
        <div class="mem-face mem-front">
          ${sym.svg}
          <span class="mem-label">${sym.label}</span>
        </div>
      `;

      card.addEventListener("click", () => {
        if (lock || card.classList.contains("flipped") || card.classList.contains("matched")) return;
        window.SoundFX.flip();
        card.classList.add("flipped");

        if (!first) {
          first = card;
          return;
        }

        second = card;
        moves++;
        lock = true;
        updateHud();

        if (first.dataset.id === second.dataset.id) {
          first.classList.add("matched");
          second.classList.add("matched");
          pairs++;
          window.SoundFX.match();
          const rect = second.getBoundingClientRect();
          window.BackdropFX.burstHearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 12);
          first = null;
          second = null;
          lock = false;
          updateHud();

          if (pairs === 6) {
            window.SoundFX.winGame();
            hud.innerHTML = "💌 Every symbol found its match!";
            setTimeout(onWin, 850);
          }
        } else {
          setTimeout(() => {
            first.classList.remove("flipped");
            second.classList.remove("flipped");
            first = null;
            second = null;
            lock = false;
          }, 700);
        }
      });

      grid.appendChild(card);
    });

    return () => {};
  }

  /* ------------------------------------------------------------
     GAME 3: Starlight Constellation Connector (Heart Shape)
     ------------------------------------------------------------ */
  function constellation(container, hud, onWin) {
    const wrap = document.createElement("div");
    wrap.className = "constellation-wrap";
    const canvas = document.createElement("canvas");
    canvas.className = "constellation-canvas";
    wrap.appendChild(canvas);
    container.appendChild(wrap);

    const ctx = canvas.getContext("2d");
    let cw = 640;
    let ch = 390;

    // Heart constellation normalized coords (1 -> 7 closes cleanly)
    const starLayout = [
      { nx: 0.50, ny: 0.34 }, // 1 center dip
      { nx: 0.34, ny: 0.19 }, // 2 left arch
      { nx: 0.19, ny: 0.36 }, // 3 left outer
      { nx: 0.32, ny: 0.62 }, // 4 left taper
      { nx: 0.50, ny: 0.82 }, // 5 bottom tip
      { nx: 0.68, ny: 0.62 }, // 6 right taper
      { nx: 0.81, ny: 0.36 }, // 7 right outer
      { nx: 0.66, ny: 0.19 }, // 8 right arch (back to 1 on win)
    ];

    let stars = [];
    const bgDots = Array.from({ length: 60 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.4,
      p: Math.random() * Math.PI * 2,
    }));

    let nextIdx = 0;
    let won = false;
    let rafId = 0;
    let pulseT = 0;
    let pointer = null;

    function resize() {
      const rect = wrap.getBoundingClientRect();
      cw = Math.max(220, rect.width);
      ch = Math.max(220, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = starLayout.map((s) => ({
        x: s.nx * cw,
        y: s.ny * ch,
      }));
    }
    resize();

    function updateHud() {
      if (won) hud.innerHTML = "🌟 Your heart constellation is shining!";
      else hud.innerHTML = `✨ Tap star <strong>#${nextIdx + 1}</strong> (${nextIdx} / ${stars.length})`;
    }
    updateHud();

    function trySelect(clientX, clientY) {
      if (won) return;
      const rect = canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      pointer = { x: px, y: py };

      const target = stars[nextIdx];
      const dist = Math.hypot(px - target.x, py - target.y);
      const hitRadius = Math.max(30, Math.min(44, Math.min(cw, ch) * 0.12));
      if (dist <= hitRadius) {
        window.SoundFX.star(nextIdx);
        window.BackdropFX.burstHearts(rect.left + target.x, rect.top + target.y, 8);
        nextIdx++;
        updateHud();

        if (nextIdx >= stars.length) {
          won = true;
          updateHud();
          window.SoundFX.winGame();
          window.BackdropFX.burstHearts(rect.left + cw / 2, rect.top + ch / 2, 34);
          setTimeout(onWin, 1000);
        }
      }
    }

    const onDown = (e) => trySelect(e.clientX, e.clientY);
    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      if (e.buttons > 0) trySelect(e.clientX, e.clientY);
    };
    const onTouchMove = (e) => {
      if (e.touches[0]) trySelect(e.touches[0].clientX, e.touches[0].clientY);
    };

    wrap.addEventListener("pointerdown", onDown);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("resize", resize);

    function draw() {
      pulseT += 0.05;
      ctx.clearRect(0, 0, cw, ch);

      // Tiny background stars
      bgDots.forEach((d) => {
        d.p += 0.02;
        ctx.globalAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(d.p));
        ctx.fillStyle = "#ffeef4";
        ctx.beginPath();
        ctx.arc(d.x * cw, d.y * ch, d.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Subtle dashed preview of heart shape
      ctx.save();
      ctx.setLineDash([5, 9]);
      ctx.strokeStyle = "rgba(255, 204, 224, 0.14)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      stars.forEach((s, i) => (i === 0 ? ctx.moveTo(s.x, s.y) : ctx.lineTo(s.x, s.y)));
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // Connected glowing lines
      if (nextIdx > 1) {
        ctx.save();
        ctx.strokeStyle = won ? "#ffe5b4" : "#ff9eb5";
        ctx.shadowColor = won ? "#ffd591" : "#ff7aa0";
        ctx.shadowBlur = won ? 22 : 12;
        ctx.lineWidth = won ? 3.5 : 2.6;
        ctx.beginPath();
        for (let i = 0; i < nextIdx; i++) {
          if (i === 0) ctx.moveTo(stars[i].x, stars[i].y);
          else ctx.lineTo(stars[i].x, stars[i].y);
        }
        if (won) ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // Live elastic guide thread while drawing
      if (!won && nextIdx > 0 && pointer) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 220, 232, 0.35)";
        ctx.setLineDash([4, 6]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(stars[nextIdx - 1].x, stars[nextIdx - 1].y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.stroke();
        ctx.restore();
      }

      // Fill softly when completed
      if (won) {
        ctx.save();
        const fillG = ctx.createRadialGradient(cw / 2, ch * 0.45, 10, cw / 2, ch * 0.45, cw * 0.35);
        fillG.addColorStop(0, "rgba(255, 143, 163, 0.32)");
        fillG.addColorStop(1, "rgba(255, 143, 163, 0)");
        ctx.fillStyle = fillG;
        ctx.beginPath();
        stars.forEach((s, i) => (i === 0 ? ctx.moveTo(s.x, s.y) : ctx.lineTo(s.x, s.y)));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Stars + labels
      stars.forEach((s, i) => {
        const done = i < nextIdx;
        const isNext = i === nextIdx && !won;
        const r = done ? 9 : isNext ? 11 + Math.sin(pulseT * 1.4) * 2.5 : 7.5;

        if (isNext) {
          ctx.save();
          ctx.strokeStyle = "rgba(249, 219, 184, 0.65)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(s.x, s.y, r + 9 + Math.sin(pulseT) * 3, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.shadowColor = done || isNext ? "#ffd6e0" : "rgba(200,180,255,0.5)";
        ctx.shadowBlur = done || isNext ? 20 : 8;
        ctx.fillStyle = done ? "#ffe8c2" : isNext ? "#fff" : "rgba(218, 200, 255, 0.65)";
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (!done) {
          ctx.save();
          ctx.fillStyle = isNext ? "#2b0c2e" : "#221036";
          ctx.font = "700 11px 'Plus Jakarta Sans', sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(String(i + 1), s.x, s.y + 0.5);
          ctx.restore();
        }
      });

      rafId = requestAnimationFrame(draw);
    }

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      wrap.removeEventListener("pointerdown", onDown);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", resize);
    };
  }

  /* ------------------------------------------------------------
     GAME 4: Secret Phrase Unscramble (3 Romantic Words)
     ------------------------------------------------------------ */
  function wordCipher(container, hud, onWin) {
    const puzzles = [
      { word: "SMILE", clue: "The very first thing about you that stole my peace…" },
      { word: "MAGIC", clue: "What ordinary moments quietly turn into around you…" },
      { word: "HEART", clue: "The one thing I’m happily handing over right now…" },
    ];

    let step = 0;
    let placed = []; // array of bank indices
    let scrambled = [];
    let busy = false;

    const wrap = document.createElement("div");
    wrap.className = "cipher-wrap";
    wrap.innerHTML = `
      <div class="cipher-steps"></div>
      <div class="cipher-clue"></div>
      <div class="cipher-slots"></div>
      <div class="cipher-bank"></div>
      <div class="cipher-controls">
        <button type="button" class="btn-link" data-act="hint">✦ Give me a hint</button>
        <button type="button" class="btn-link" data-act="clear">↻ Clear</button>
      </div>
    `;
    container.appendChild(wrap);

    const stepsEl = wrap.querySelector(".cipher-steps");
    const clueEl = wrap.querySelector(".cipher-clue");
    const slotsEl = wrap.querySelector(".cipher-slots");
    const bankEl = wrap.querySelector(".cipher-bank");

    function loadWord() {
      const target = puzzles[step].word;
      let letters = shuffle(target.split(""));
      if (letters.join("") === target) letters = shuffle(letters);
      scrambled = letters;
      placed = [];
      render();
    }

    function render() {
      const target = puzzles[step].word;
      hud.innerHTML = `🗝️ Secret word ${step + 1} / ${puzzles.length}`;
      stepsEl.innerHTML = puzzles
        .map(
          (_, i) =>
            `<span class="cipher-step-pill ${i < step ? "done" : i === step ? "active" : ""}">Word ${i + 1}</span>`
        )
        .join("");

      clueEl.textContent = `“${puzzles[step].clue}”`;

      slotsEl.innerHTML = "";
      for (let i = 0; i < target.length; i++) {
        const slot = document.createElement("button");
        slot.type = "button";
        slot.className = "cipher-slot";
        const bankIdx = placed[i];
        if (bankIdx !== undefined) {
          slot.textContent = scrambled[bankIdx];
          slot.classList.add("filled");
          slot.addEventListener("click", () => {
            if (busy) return;
            window.SoundFX.tap();
            placed.splice(i, 1);
            render();
          });
        }
        slotsEl.appendChild(slot);
      }

      bankEl.innerHTML = "";
      scrambled.forEach((ch, idx) => {
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "cipher-tile";
        tile.textContent = ch;
        tile.disabled = placed.includes(idx);
        tile.addEventListener("click", () => {
          if (busy || placed.includes(idx)) return;
          window.SoundFX.flip();
          placed.push(idx);
          render();
          checkAnswer();
        });
        bankEl.appendChild(tile);
      });
    }

    function checkAnswer() {
      const target = puzzles[step].word;
      if (placed.length < target.length) return;
      const attempt = placed.map((bi) => scrambled[bi]).join("");
      if (attempt === target) {
        busy = true;
        slotsEl.querySelectorAll(".cipher-slot").forEach((el) => el.classList.add("correct"));
        window.SoundFX.match();
        const r = slotsEl.getBoundingClientRect();
        window.BackdropFX.burstHearts(r.left + r.width / 2, r.top + r.height / 2, 16);

        setTimeout(() => {
          step++;
          busy = false;
          if (step >= puzzles.length) {
            window.SoundFX.winGame();
            hud.innerHTML = "💖 Every secret word unlocked!";
            onWin();
          } else {
            loadWord();
          }
        }, 720);
      } else {
        busy = true;
        window.SoundFX.oops();
        slotsEl.classList.add("cipher-shake");
        setTimeout(() => {
          slotsEl.classList.remove("cipher-shake");
          placed = [];
          busy = false;
          render();
        }, 520);
      }
    }

    wrap.querySelector('[data-act="hint"]').addEventListener("click", () => {
      if (busy) return;
      const target = puzzles[step].word;
      const nextPos = placed.findIndex((bi, i) => scrambled[bi] !== target[i]);
      const fixPos = nextPos === -1 ? placed.length : nextPos;
      if (fixPos >= target.length) return;
      placed = placed.slice(0, fixPos);
      const wanted = target[fixPos];
      const matchIdx = scrambled.findIndex((ch, i) => ch === wanted && !placed.includes(i));
      if (matchIdx !== -1) {
        window.SoundFX.tap();
        placed.push(matchIdx);
        render();
        checkAnswer();
      }
    });

    wrap.querySelector('[data-act="clear"]').addEventListener("click", () => {
      if (busy) return;
      window.SoundFX.tap();
      placed = [];
      render();
    });

    loadWord();
    return () => {};
  }

  /* ------------------------------------------------------------
     GAME 5: Scratch-Off Golden Ticket (Canvas Eraser Foil)
     ------------------------------------------------------------ */
  function scratchTicket(container, hud, onWin) {
    const wrap = document.createElement("div");
    wrap.className = "scratch-wrap";
    wrap.innerHTML = `
      <div class="scratch-card">
        <div class="scratch-secret">
          <span class="scratch-secret-kicker">✦ Golden Invitation Unlocked ✦</span>
          <div class="scratch-secret-title">A Midnight Adventure With Me</div>
          <div class="scratch-secret-sub">Dessert, laughter, &amp; endless conversation</div>
        </div>
        <canvas class="scratch-canvas"></canvas>
      </div>
      <div class="scratch-meter"><div class="scratch-meter-fill"></div></div>
      <button type="button" class="btn-link" data-act="reveal">Too curious? Reveal softly ✨</button>
    `;
    container.appendChild(wrap);

    const card = wrap.querySelector(".scratch-card");
    const canvas = wrap.querySelector(".scratch-canvas");
    const meterFill = wrap.querySelector(".scratch-meter-fill");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    let scratching = false;
    let hasScratched = false;
    let won = false;
    let lastCheck = 0;

    function paintFoil() {
      const rect = card.getBoundingClientRect();
      const cw = Math.max(220, rect.width);
      const ch = Math.max(170, rect.height);
      canvas.width = cw;
      canvas.height = ch;

      const grad = ctx.createLinearGradient(0, 0, cw, ch);
      grad.addColorStop(0, "#d79f8b");
      grad.addColorStop(0.28, "#f9e3c6");
      grad.addColorStop(0.54, "#c97d8e");
      grad.addColorStop(0.78, "#f6d8b8");
      grad.addColorStop(1, "#b86b7f");
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, ch);

      // Subtle foil shimmer sparkles
      for (let i = 0; i < 65; i++) {
        ctx.fillStyle = `rgba(255, 255, 255, ${0.14 + Math.random() * 0.28})`;
        ctx.beginPath();
        ctx.arc(Math.random() * cw, Math.random() * ch, 1 + Math.random() * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = "rgba(110, 40, 62, 0.35)";
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 6]);
      ctx.strokeRect(12, 12, cw - 24, ch - 24);
      ctx.setLineDash([]);

      const titleSize = Math.max(17, Math.min(24, cw * 0.052));
      ctx.fillStyle = "#5c1b33";
      ctx.font = `700 ${titleSize}px 'Cormorant Garamond', Georgia, serif`;
      ctx.textAlign = "center";
      ctx.fillText("✨ Rub Gently To Reveal ✨", cw / 2, ch / 2 - 4);
      ctx.font = `500 ${Math.max(11, Math.min(13, cw * 0.03))}px 'Plus Jakarta Sans', sans-serif`;
      ctx.fillText("Something sweet is hiding underneath", cw / 2, ch / 2 + 20);
    }

    const onResize = () => {
      if (!won && !hasScratched) paintFoil();
    };
    window.addEventListener("resize", onResize);
    requestAnimationFrame(paintFoil);

    function updateHud(pct) {
      hud.innerHTML = `🎟️ Revealed: ${Math.min(100, Math.round(pct))}%`;
    }
    updateHud(0);

    function finishReveal() {
      if (won) return;
      won = true;
      canvas.style.opacity = "0";
      meterFill.style.width = "100%";
      updateHud(100);
      window.SoundFX.winGame();
      const r = card.getBoundingClientRect();
      window.BackdropFX.burstHearts(r.left + r.width / 2, r.top + r.height / 2, 28);
      setTimeout(onWin, 1000);
    }

    function scratchAt(clientX, clientY) {
      if (won) return;
      hasScratched = true;
      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * canvas.width;
      const y = ((clientY - rect.top) / rect.height) * canvas.height;
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, 28, 0, Math.PI * 2);
      ctx.fill();

      const now = performance.now();
      if (now - lastCheck > 140) {
        lastCheck = now;
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let cleared = 0;
        const total = img.length / 4;
        for (let i = 3; i < img.length; i += 32) {
          if (img[i] < 120) cleared++;
        }
        const pct = Math.min(100, (cleared / (total / 8)) * 100);
        meterFill.style.width = `${Math.min(100, (pct / 46) * 100)}%`;
        updateHud((pct / 46) * 100);
        if (pct >= 46) finishReveal();
      }
    }

    const onDown = (e) => {
      scratching = true;
      window.SoundFX.tap();
      scratchAt(e.clientX, e.clientY);
    };
    const onUp = () => {
      scratching = false;
    };
    const onMove = (e) => {
      if (scratching) scratchAt(e.clientX, e.clientY);
    };

    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointermove", onMove);

    wrap.querySelector('[data-act="reveal"]').addEventListener("click", finishReveal);

    return () => {
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointermove", onMove);
    };
  }

  /* ------------------------------------------------------------
     GAME 6: Musical Crystal Petals (Simon Says Melody)
     ------------------------------------------------------------ */
  function crystalChimes(container, hud, onWin) {
    const petalsMeta = [
      { label: "Rose", icon: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7-4.5-9.2-8.7C1 8.6 3 4.8 6.8 4.4c2-.2 3.8 1 5.2 2.8 1.4-1.8 3.2-3 5.2-2.8 3.8.4 5.8 4.2 4 7.9C19 16.5 12 21 12 21z"/></svg>` },
      { label: "Gold", icon: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.6 6.2L21 9l-5 4.3 1.5 6.5L12 16.3 6.5 19.8 8 13.3 3 9l6.4-.8z"/></svg>` },
      { label: "Violet", icon: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 3a8 8 0 100 18 6.5 6.5 0 010-18z"/></svg>` },
      { label: "Pearl", icon: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L14.5 9.5 22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/></svg>` },
    ];

    const wrap = document.createElement("div");
    wrap.className = "chimes-wrap";
    wrap.innerHTML = `
      <div class="chimes-status">Listen to the little melody…</div>
      <div class="chimes-grid"></div>
      <button type="button" class="btn-link" data-act="replay">♪ Replay melody</button>
    `;
    container.appendChild(wrap);

    const statusEl = wrap.querySelector(".chimes-status");
    const gridEl = wrap.querySelector(".chimes-grid");
    const buttons = [];

    petalsMeta.forEach((p, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chime-petal";
      btn.dataset.idx = String(idx);
      btn.innerHTML = `${p.icon}<span>${p.label}</span>`;
      gridEl.appendChild(btn);
      buttons.push(btn);
    });

    const rounds = [2, 3, 4];
    let roundIdx = 0;
    let sequence = [];
    let userPos = 0;
    let playing = true;
    let alive = true;
    const timers = [];

    function later(fn, ms) {
      const t = setTimeout(() => alive && fn(), ms);
      timers.push(t);
    }

    function flash(idx, ms = 380) {
      const b = buttons[idx];
      if (!b) return;
      b.classList.add("lit");
      window.SoundFX.chime(idx);
      later(() => b.classList.remove("lit"), ms);
    }

    function updateHud() {
      hud.innerHTML = `🎵 Melody ${roundIdx + 1} / ${rounds.length}`;
    }

    function playSequence() {
      playing = true;
      userPos = 0;
      statusEl.textContent = "Listen softly…";
      sequence.forEach((note, i) => {
        later(() => flash(note, 400), 420 + i * 620);
      });
      later(() => {
        playing = false;
        statusEl.textContent = "Your turn — repeat the chime ✨";
      }, 420 + sequence.length * 620);
    }

    function startRound() {
      updateHud();
      const len = rounds[roundIdx];
      sequence = Array.from({ length: len }, () => Math.floor(Math.random() * 4));
      later(playSequence, 450);
    }

    buttons.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        if (playing) return;
        flash(idx, 260);
        if (idx === sequence[userPos]) {
          userPos++;
          if (userPos >= sequence.length) {
            playing = true;
            roundIdx++;
            if (roundIdx >= rounds.length) {
              statusEl.textContent = "Perfect harmony 💖";
              window.SoundFX.winGame();
              const r = gridEl.getBoundingClientRect();
              window.BackdropFX.burstHearts(r.left + r.width / 2, r.top + r.height / 2, 30);
              later(onWin, 850);
            } else {
              statusEl.textContent = "Lovely! Next melody…";
              window.SoundFX.match();
              later(startRound, 800);
            }
          }
        } else {
          playing = true;
          window.SoundFX.oops();
          statusEl.textContent = "Almost! Let’s hear it again…";
          later(playSequence, 900);
        }
      });
    });

    wrap.querySelector('[data-act="replay"]').addEventListener("click", () => {
      if (!playing) playSequence();
    });

    startRound();

    return () => {
      alive = false;
      timers.forEach(clearTimeout);
    };
  }

  /* ------------------------------------------------------------
     GAME 7: Floating Wish Lanterns (Grand Finale Unlock)
     ------------------------------------------------------------ */
  function wishLanterns(container, hud, onWin) {
    const words = ["Kindness", "Laughter", "Warmth", "Magic", "Dreams", "Trust", "Forever"];
    const wrap = document.createElement("div");
    wrap.className = "lantern-wrap";
    wrap.innerHTML = `<div class="lantern-moon"></div><div class="lantern-water"></div>`;
    container.appendChild(wrap);

    let popped = 0;
    let alive = true;
    const total = words.length;
    const lanterns = [];

    function updateHud() {
      hud.innerHTML =
        popped < total - 1
          ? `🏮 Wish lanterns lit: ${popped} / ${total}`
          : popped === total - 1
          ? `💗 Tap the glowing rose lantern!`
          : `✨ Every wish is floating in the sky!`;
    }
    updateHud();

    const cols = [0.1, 0.25, 0.4, 0.55, 0.7, 0.82, 0.48];
    words.forEach((word, i) => {
      const isLast = i === total - 1;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `wish-lantern${isLast ? " key-lantern" : ""}`;
      btn.innerHTML = `<div class="lantern-body">${isLast ? "♥" : "✦"}</div><div class="lantern-tail"></div>`;
      btn.style.display = isLast ? "none" : "flex";

      const state = {
        el: btn,
        x: cols[i] * 100,
        y: 110 + i * 16,
        speed: 0.14 + Math.random() * 0.08,
        phase: Math.random() * Math.PI * 2,
        popped: false,
        isLast,
        word,
      };
      lanterns.push(state);
      wrap.appendChild(btn);

      btn.addEventListener("click", () => {
        if (state.popped || !alive) return;
        state.popped = true;
        popped++;
        btn.classList.add("popped");
        window.SoundFX.pop();

        const rect = btn.getBoundingClientRect();
        const wrapRect = wrap.getBoundingClientRect();
        window.BackdropFX.burstHearts(rect.left + rect.width / 2, rect.top + rect.height / 2, isLast ? 36 : 14);

        const tag = document.createElement("div");
        tag.className = "lantern-word";
        tag.textContent = word;
        tag.style.left = `${rect.left - wrapRect.left + rect.width / 2}px`;
        tag.style.top = `${rect.top - wrapRect.top}px`;
        wrap.appendChild(tag);
        setTimeout(() => tag.remove(), 1600);

        updateHud();

        if (popped === total - 1) {
          const lastL = lanterns[lanterns.length - 1];
          lastL.el.style.display = "flex";
          lastL.x = 46;
          lastL.y = 88;
        }

        if (popped >= total) {
          window.SoundFX.winGame();
          window.BackdropFX.fireworksShow(3200);
          setTimeout(() => alive && onWin(), 1050);
        }
      });
    });

    let rafId = 0;
    function tick() {
      lanterns.forEach((l) => {
        if (l.popped || l.el.style.display === "none") return;
        l.phase += 0.025;
        l.y -= l.speed;
        if (l.y < -12) l.y = 104;
        const swayX = l.x + Math.sin(l.phase) * 2.5;
        l.el.style.left = `${Math.max(3, Math.min(80, swayX))}%`;
        l.el.style.top = `${l.y}%`;
      });
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
    };
  }

  window.MiniGames = {
    heartsCatcher,
    memoryMatch,
    constellation,
    wordCipher,
    scratchTicket,
    crystalChimes,
    wishLanterns,
  };
})();
