/* ============================================================
   Romantic Ambient Canvas + Interactive Sparkles + Fireworks
   ============================================================ */

(function () {
  const bgCanvas = document.getElementById("bg-canvas");
  const fxCanvas = document.getElementById("fx-canvas");
  const bgCtx = bgCanvas.getContext("2d");
  const fxCtx = fxCanvas.getContext("2d");

  let W = window.innerWidth;
  let H = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    bgCanvas.width = Math.floor(W * dpr);
    bgCanvas.height = Math.floor(H * dpr);
    fxCanvas.width = Math.floor(W * dpr);
    fxCanvas.height = Math.floor(H * dpr);
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  /* --- Background Stars --- */
  const stars = Array.from({ length: 110 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 0.6 + Math.random() * 1.9,
    phase: Math.random() * Math.PI * 2,
    speed: 0.008 + Math.random() * 0.022,
    hue: Math.random() > 0.35 ? "#ffe6ee" : "#ffe8b6",
  }));

  /* --- Floating Rose Petals --- */
  const petals = Array.from({ length: 22 }, () => makePetal(true));

  function makePetal(randomY = false) {
    return {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : -24 - Math.random() * 80,
      size: 6 + Math.random() * 8,
      speedY: 0.35 + Math.random() * 0.55,
      driftX: -0.25 + Math.random() * 0.5,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.025,
      swayPhase: Math.random() * Math.PI * 2,
      alpha: 0.22 + Math.random() * 0.38,
      color: Math.random() > 0.4 ? "#ff9eb5" : "#ffd6df",
    };
  }

  /* --- Shooting Stars --- */
  const shooters = [];
  let shootingMode = false;

  function spawnShooter() {
    shooters.push({
      x: Math.random() * W * 0.75,
      y: Math.random() * H * 0.35,
      vx: 7 + Math.random() * 6,
      vy: 3.2 + Math.random() * 2.5,
      life: 1,
      len: 90 + Math.random() * 80,
    });
  }

  /* --- Foreground Particles (Sparkles, Hearts, Fireworks) --- */
  const fxParticles = [];
  const fireworks = [];

  function drawHeartShape(ctx, x, y, size) {
    ctx.beginPath();
    ctx.moveTo(x, y + size * 0.25);
    ctx.bezierCurveTo(x, y - size * 0.3, x - size * 0.65, y - size * 0.3, x - size * 0.65, y + size * 0.2);
    ctx.bezierCurveTo(x - size * 0.65, y + size * 0.65, x, y + size * 0.95, x, y + size * 1.15);
    ctx.bezierCurveTo(x, y + size * 0.95, x + size * 0.65, y + size * 0.65, x + size * 0.65, y + size * 0.2);
    ctx.bezierCurveTo(x + size * 0.65, y - size * 0.3, x, y - size * 0.3, x, y + size * 0.25);
    ctx.closePath();
  }

  function addSparkleTrail(x, y) {
    if (fxParticles.length > 260) return;
    fxParticles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 1.1,
      vy: -0.4 - Math.random() * 0.9,
      size: 2.2 + Math.random() * 3.2,
      life: 1,
      decay: 0.032 + Math.random() * 0.02,
      color: Math.random() > 0.5 ? "#ffe5c4" : "#ff9eb5",
      kind: "dot",
    });
  }

  let lastTrail = 0;
  window.addEventListener("pointermove", (e) => {
    const now = performance.now();
    if (now - lastTrail > 28) {
      lastTrail = now;
      addSparkleTrail(e.clientX, e.clientY);
    }
  }, { passive: true });

  /* --- Public Effects API --- */
  window.BackdropFX = {
    burstHearts(x = W / 2, y = H / 2, count = 28) {
      const palette = ["#ff8fa3", "#ffb3c6", "#ffe5d9", "#f9dbb8", "#ff5d8f", "#d8b4fe"];
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 2.6 + Math.random() * 5.8;
        fxParticles.push({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 2.4,
          gravity: 0.11,
          size: 6 + Math.random() * 7,
          life: 1,
          decay: 0.012 + Math.random() * 0.01,
          color: palette[i % palette.length],
          kind: Math.random() > 0.32 ? "heart" : "dot",
        });
      }
    },
    confettiRain(count = 70) {
      const palette = ["#ff8fa3", "#ffd6df", "#f9dbb8", "#cfb3ff", "#ff5d8f", "#fff5e1"];
      for (let i = 0; i < count; i++) {
        fxParticles.push({
          x: Math.random() * W,
          y: -15 - Math.random() * 200,
          vx: (Math.random() - 0.5) * 2.8,
          vy: 2.2 + Math.random() * 3.4,
          gravity: 0.04,
          size: 5 + Math.random() * 6,
          life: 1,
          decay: 0.005 + Math.random() * 0.004,
          color: palette[i % palette.length],
          kind: Math.random() > 0.45 ? "heart" : "petal",
          rot: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.12,
        });
      }
    },
    setShootingStars(enabled) {
      shootingMode = enabled;
      if (enabled) {
        spawnShooter();
        setTimeout(spawnShooter, 550);
      }
    },
    launchFirework(targetX, targetY) {
      const tx = targetX ?? (W * 0.15 + Math.random() * W * 0.7);
      const ty = targetY ?? (H * 0.14 + Math.random() * H * 0.36);
      const hues = ["#ff8fa3", "#f9dbb8", "#cfb3ff", "#ffe5e1", "#ff6b93", "#ffd166"];
      const color = hues[Math.floor(Math.random() * hues.length)];
      fireworks.push({
        x: tx + (Math.random() - 0.5) * 80,
        y: H + 10,
        tx,
        ty,
        color,
        progress: 0,
        speed: 0.022 + Math.random() * 0.012,
      });
    },
    fireworksShow(durationMs = 6000) {
      const start = performance.now();
      const timer = setInterval(() => {
        if (performance.now() - start > durationMs) {
          clearInterval(timer);
          return;
        }
        this.launchFirework();
      }, 480);
      this.launchFirework(W * 0.3, H * 0.25);
      this.launchFirework(W * 0.7, H * 0.22);
    },
  };

  /* --- Main Animation Loop --- */
  let frame = 0;
  function tick() {
    frame++;
    bgCtx.clearRect(0, 0, W, H);
    fxCtx.clearRect(0, 0, W, H);

    // Draw twinkling stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.phase += s.speed;
      const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
      bgCtx.globalAlpha = alpha;
      bgCtx.fillStyle = s.hue;
      bgCtx.beginPath();
      bgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      bgCtx.fill();
    }

    // Occasional shooting star
    if (shootingMode && frame % 95 === 0) spawnShooter();
    else if (!shootingMode && frame % 460 === 0 && Math.random() > 0.35) spawnShooter();

    for (let i = shooters.length - 1; i >= 0; i--) {
      const sh = shooters[i];
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.life -= 0.018;
      if (sh.life <= 0) {
        shooters.splice(i, 1);
        continue;
      }
      const grad = bgCtx.createLinearGradient(sh.x, sh.y, sh.x - sh.len, sh.y - sh.len * 0.45);
      grad.addColorStop(0, `rgba(255, 240, 224, ${sh.life})`);
      grad.addColorStop(1, "rgba(255, 190, 210, 0)");
      bgCtx.globalAlpha = 1;
      bgCtx.strokeStyle = grad;
      bgCtx.lineWidth = 2;
      bgCtx.beginPath();
      bgCtx.moveTo(sh.x, sh.y);
      bgCtx.lineTo(sh.x - sh.len, sh.y - sh.len * 0.45);
      bgCtx.stroke();
    }

    // Draw drifting rose petals
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.y += p.speedY;
      p.swayPhase += 0.018;
      p.x += p.driftX + Math.sin(p.swayPhase) * 0.42;
      p.angle += p.spin;
      if (p.y > H + 30) petals[i] = makePetal(false);

      bgCtx.save();
      bgCtx.translate(p.x, p.y);
      bgCtx.rotate(p.angle);
      bgCtx.globalAlpha = p.alpha;
      bgCtx.fillStyle = p.color;
      bgCtx.beginPath();
      bgCtx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
      bgCtx.fill();
      bgCtx.restore();
    }
    bgCtx.globalAlpha = 1;

    // Fireworks rockets
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const fw = fireworks[i];
      fw.progress += fw.speed;
      const cx = fw.x + (fw.tx - fw.x) * fw.progress;
      const cy = fw.y + (fw.ty - fw.y) * (1 - Math.pow(1 - fw.progress, 2));

      fxCtx.fillStyle = fw.color;
      fxCtx.globalAlpha = 0.9;
      fxCtx.beginPath();
      fxCtx.arc(cx, cy, 3, 0, Math.PI * 2);
      fxCtx.fill();

      if (fw.progress >= 1) {
        if (window.SoundFX) window.SoundFX.firework();
        for (let j = 0; j < 42; j++) {
          const ang = (Math.PI * 2 * j) / 42 + Math.random() * 0.14;
          const spd = 1.6 + Math.random() * 4.5;
          fxParticles.push({
            x: fw.tx,
            y: fw.ty,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            gravity: 0.055,
            size: 2.5 + Math.random() * 2.8,
            life: 1,
            decay: 0.014 + Math.random() * 0.008,
            color: j % 4 === 0 ? "#fff9e6" : fw.color,
            kind: j % 7 === 0 ? "heart" : "dot",
          });
        }
        fireworks.splice(i, 1);
      }
    }

    // Foreground particles
    for (let i = fxParticles.length - 1; i >= 0; i--) {
      const p = fxParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.gravity) p.vy += p.gravity;
      p.life -= p.decay;
      if (p.life <= 0) {
        fxParticles.splice(i, 1);
        continue;
      }

      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.life);
      fxCtx.fillStyle = p.color;

      if (p.kind === "heart") {
        drawHeartShape(fxCtx, p.x, p.y, p.size * 0.9);
        fxCtx.fill();
      } else if (p.kind === "petal") {
        p.rot = (p.rot || 0) + (p.spin || 0.05);
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.beginPath();
        fxCtx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        fxCtx.fill();
      } else {
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.restore();
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();
