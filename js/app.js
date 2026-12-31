/* ============================================================
   Seven Wishes — App Orchestrator, Chapters, & Keepsake Export
   ============================================================ */

(function () {
  const STORAGE_KEY = "seven_wishes_completed_v1";

  const CHAPTERS = [
    {
      num: 1,
      gameKey: "heartsCatcher",
      proposalKey: "runawayRose",
      gameTitle: "Catch the Falling Hearts",
      gameTag: "Arcade Catcher",
      instruction: "Glide your heart-bowl gently to catch 7 glowing hearts — dodge the sleepy storm clouds!",
      proposalName: "Blooming Rose & Runaway No",
      vowTitle: "Reason To Smile",
      vowText: "Always being the gentle reason behind your favorite smile.",
    },
    {
      num: 2,
      gameKey: "memoryMatch",
      proposalKey: "waxLetter",
      gameTitle: "Match the Six Symbols",
      gameTag: "Memory Flip",
      instruction: "Flip the gilded cards to pair all 6 romantic symbols and break open a sealed letter.",
      proposalName: "3D Wax-Seal Love Letter",
      vowTitle: "Every Season Ahead",
      vowText: "Choosing you in every quiet day and turning every season warm.",
    },
    {
      num: 3,
      gameKey: "constellation",
      proposalKey: "velvetRingBox",
      gameTitle: "Weave the Heart Constellation",
      gameTag: "Starlight Draw",
      instruction: "Tap or trace the glowing stars in order (1 → 8) to draw a heart across the night sky.",
      proposalName: "3D Velvet Ring Box",
      vowTitle: "Under The Stars",
      vowText: "Unhurried stargazing nights, soft music, and hands intertwined.",
    },
    {
      num: 4,
      gameKey: "wordCipher",
      proposalKey: "heartbeatSync",
      gameTitle: "Unscramble the Secret Words",
      gameTag: "Word Cipher",
      instruction: "Tap the floating letter tiles to solve 3 gentle clues hiding my heart’s secret.",
      proposalName: "Hold-to-Sync Heartbeat",
      vowTitle: "One Shared Rhythm",
      vowText: "Standing close enough that even silence feels like a song.",
    },
    {
      num: 5,
      gameKey: "scratchTicket",
      proposalKey: "goldenTicket",
      gameTitle: "Scratch the Golden Foil",
      gameTag: "Scratch Card",
      instruction: "Rub gently across the rose-gold metallic foil with your finger or cursor to uncover a secret invite.",
      proposalName: "Golden Adventure Ticket",
      vowTitle: "Midnight Adventures",
      vowText: "Late-night desserts, sunset drives, and a thousand silly photos.",
    },
    {
      num: 6,
      gameKey: "crystalChimes",
      proposalKey: "bottleScroll",
      gameTitle: "Repeat the Crystal Melody",
      gameTag: "Musical Chimes",
      instruction: "Watch and listen to the glowing crystal petals, then replay the 3 short melodies back.",
      proposalName: "Message-in-a-Bottle Scroll",
      vowTitle: "Growing Old Together",
      vowText: "Laughing at the same jokes and building a home out of memories.",
    },
    {
      num: 7,
      gameKey: "wishLanterns",
      proposalKey: "ringSliderFinale",
      gameTitle: "Release the Wish Lanterns",
      gameTag: "Lantern Hunt",
      instruction: "Tap each floating lantern to send all 7 wishes skyward, ending with the radiant rose lantern.",
      proposalName: "Slide-the-Ring Finale",
      vowTitle: "Today & Always",
      vowText: "No names needed — just choosing each other in every lifetime.",
    },
  ];

  // State
  let completed = loadProgress();
  let currentIdx = 0; // 0..6
  let cleanupGame = null;
  let cleanupProposal = null;

  // DOM
  const views = {
    hero: document.getElementById("view-hero"),
    game: document.getElementById("view-game"),
    proposal: document.getElementById("view-proposal"),
    finale: document.getElementById("view-finale"),
  };
  const progressBar = document.getElementById("progress-hearts");
  const chapterLabel = document.getElementById("stage-chapter-label");
  const stageTitle = document.getElementById("stage-title");
  const stageInstruction = document.getElementById("stage-instruction");
  const stageHud = document.getElementById("stage-hud");
  const gameMount = document.getElementById("game-mount");
  const proposalMount = document.getElementById("proposal-mount");
  const chaptersModal = document.getElementById("chapters-modal");
  const chaptersGrid = document.getElementById("chapters-grid");
  const vowsList = document.getElementById("vows-list");
  const finaleDate = document.getElementById("finale-date");
  const toastEl = document.getElementById("toast");

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((n) => n >= 1 && n <= 7) : [];
    } catch {
      return [];
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    } catch {
      /* ignore storage errors */
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function unmountActiveGame() {
    if (typeof cleanupGame === "function") {
      cleanupGame();
      cleanupGame = null;
    }
  }

  function unmountActiveProposal() {
    if (typeof cleanupProposal === "function") {
      cleanupProposal();
      cleanupProposal = null;
    }
  }

  function switchView(name) {
    Object.entries(views).forEach(([k, el]) => {
      el.classList.toggle("active", k === name);
    });
    if (name !== "game") unmountActiveGame();
    if (name !== "proposal") {
      unmountActiveProposal();
      window.BackdropFX.setShootingStars(false);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderProgressBar() {
    progressBar.innerHTML = "";
    CHAPTERS.forEach((ch, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      const isDone = completed.includes(ch.num);
      const isActive = views.game.classList.contains("active") || views.proposal.classList.contains("active");
      dot.className = `progress-dot${isDone ? " done" : ""}${isActive && idx === currentIdx ? " active" : ""}`;
      dot.textContent = isDone ? "♥" : String(ch.num);
      dot.title = `Chapter ${ch.num}: ${ch.gameTitle}`;
      dot.setAttribute("aria-label", `Chapter ${ch.num}`);
      dot.addEventListener("click", () => {
        window.SoundFX.tap();
        startChapter(idx);
      });
      progressBar.appendChild(dot);
    });
  }

  function renderChaptersModal() {
    chaptersGrid.innerHTML = "";
    CHAPTERS.forEach((ch, idx) => {
      const isDone = completed.includes(ch.num);
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = `chapter-tile${isDone ? " done" : ""}`;
      tile.innerHTML = `
        <div class="chapter-tile-top">
          <span>Chapter ${ch.num} • ${ch.gameTag}</span>
          <span>${isDone ? "♥ Accepted" : "Play →"}</span>
        </div>
        <strong>${ch.gameTitle}</strong>
        <span>Unlocks: ${ch.proposalName}</span>
      `;
      tile.addEventListener("click", () => {
        window.SoundFX.tap();
        closeModal();
        startChapter(idx);
      });
      chaptersGrid.appendChild(tile);
    });
  }

  function openModal() {
    renderChaptersModal();
    chaptersModal.classList.add("open");
    chaptersModal.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    chaptersModal.classList.remove("open");
    chaptersModal.setAttribute("aria-hidden", "true");
  }

  function startChapter(idx) {
    unmountActiveGame();
    currentIdx = Math.max(0, Math.min(CHAPTERS.length - 1, idx));
    const ch = CHAPTERS[currentIdx];

    chapterLabel.textContent = `Chapter ${ch.num} of 7 • ${ch.gameTag}`;
    stageTitle.textContent = ch.gameTitle;
    stageInstruction.textContent = ch.instruction;
    stageHud.innerHTML = "";
    gameMount.innerHTML = "";

    switchView("game");
    renderProgressBar();

    const gameFn = window.MiniGames[ch.gameKey];
    cleanupGame = gameFn(gameMount, stageHud, () => {
      openProposal(currentIdx);
    });
  }

  function openProposal(idx) {
    unmountActiveGame();
    unmountActiveProposal();
    currentIdx = idx;
    const ch = CHAPTERS[idx];
    proposalMount.innerHTML = "";

    switchView("proposal");
    renderProgressBar();

    const propFn = window.Proposals[ch.proposalKey];
    const maybeCleanup = propFn(proposalMount, ch, () => {
      if (!completed.includes(ch.num)) {
        completed.push(ch.num);
        saveProgress();
      }
      renderProgressBar();

      if (idx + 1 < CHAPTERS.length) {
        startChapter(idx + 1);
      } else {
        openFinale();
      }
    });
    if (typeof maybeCleanup === "function") cleanupProposal = maybeCleanup;
  }

  function openFinale() {
    vowsList.innerHTML = CHAPTERS.map(
      (ch) => `
      <div class="vow-item">
        <div class="vow-num">${ch.num}</div>
        <div class="vow-text">
          <strong>${ch.vowTitle}</strong>
          <span>${ch.vowText}</span>
        </div>
      </div>`
    ).join("");

    const dateStr = new Date().toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    finaleDate.textContent = `Sealed under the stars • ${dateStr}`;

    switchView("finale");
    renderProgressBar();
    window.SoundFX.acceptYes();
    window.BackdropFX.fireworksShow(6200);
    window.BackdropFX.confettiRain(85);
  }

  /* --- Downloadable PNG Keepsake Generator --- */
  function downloadKeepsake() {
    const W = 1200;
    const H = 1520;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // Deep velvet romantic gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#190820");
    bg.addColorStop(0.5, "#361238");
    bg.addColorStop(1, "#18081e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle soft glowing halo
    const glow = ctx.createRadialGradient(W / 2, 260, 20, W / 2, 260, 520);
    glow.addColorStop(0, "rgba(255, 143, 163, 0.28)");
    glow.addColorStop(1, "rgba(255, 143, 163, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Stars
    for (let i = 0; i < 85; i++) {
      ctx.fillStyle = `rgba(255, 236, 220, ${0.2 + Math.random() * 0.6})`;
      ctx.beginPath();
      ctx.arc(Math.random() * W, Math.random() * H, 1 + Math.random() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ornate rose-gold border
    ctx.strokeStyle = "rgba(249, 219, 184, 0.55)";
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.strokeStyle = "rgba(255, 158, 181, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(64, 64, W - 128, H - 128);

    // Header
    ctx.fillStyle = "#f9dbb8";
    ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✦  SEVEN WISHES • KEEPSAKE  ✦", W / 2, 138);

    ctx.fillStyle = "#fff4f7";
    ctx.font = "700 72px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText("Seven Games, Seven Yeses", W / 2, 230);

    ctx.fillStyle = "#ff9eb5";
    ctx.font = "italic 40px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText("No names needed — just two hearts smiling together", W / 2, 286);

    // Divider line
    ctx.strokeStyle = "rgba(249, 219, 184, 0.35)";
    ctx.beginPath();
    ctx.moveTo(220, 332);
    ctx.lineTo(W - 220, 332);
    ctx.stroke();

    // 7 Vows
    let y = 415;
    CHAPTERS.forEach((ch) => {
      ctx.fillStyle = "rgba(255, 224, 234, 0.08)";
      ctx.fillRect(116, y - 48, W - 232, 110);
      ctx.strokeStyle = "rgba(249, 219, 184, 0.22)";
      ctx.strokeRect(116, y - 48, W - 232, 110);

      // Heart badge
      ctx.fillStyle = "#ff7fa0";
      ctx.beginPath();
      ctx.arc(176, y + 6, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "700 22px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(ch.num), 176, y + 14);

      ctx.textAlign = "left";
      ctx.fillStyle = "#ffe8c6";
      ctx.font = "700 30px 'Cormorant Garamond', Georgia, serif";
      ctx.fillText(ch.vowTitle, 228, y - 2);
      ctx.fillStyle = "rgba(255, 235, 240, 0.85)";
      ctx.font = "400 23px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(ch.vowText, 228, y + 34);

      y += 134;
    });

    // Footer
    const dateStr = new Date().toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    ctx.textAlign = "center";
    ctx.fillStyle = "#ff9eb5";
    ctx.font = "italic 34px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText(`Sealed under the stars • ${dateStr}`, W / 2, 1396);
    ctx.fillStyle = "rgba(249, 219, 184, 0.7)";
    ctx.font = "600 18px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("7 / 7 HEARTS UNLOCKED  ♥", W / 2, 1442);

    const link = document.createElement("a");
    link.download = "seven-wishes-keepsake.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    window.SoundFX.match();
    showToast("Keepsake card saved! 💖");
  }

  /* --- Global Controls --- */
  document.addEventListener("pointerdown", () => window.SoundFX.unlock(), { once: true });

  document.getElementById("btn-start").addEventListener("click", () => {
    window.SoundFX.tap();
    const firstOpen = CHAPTERS.findIndex((c) => !completed.includes(c.num));
    startChapter(firstOpen === -1 ? 0 : firstOpen);
  });

  document.getElementById("btn-home").addEventListener("click", () => {
    window.SoundFX.tap();
    switchView("hero");
    renderProgressBar();
  });

  document.getElementById("btn-hero-chapters").addEventListener("click", () => {
    window.SoundFX.tap();
    openModal();
  });
  document.getElementById("btn-chapters").addEventListener("click", () => {
    window.SoundFX.tap();
    openModal();
  });
  document.getElementById("btn-peek-chapters").addEventListener("click", () => {
    window.SoundFX.tap();
    openModal();
  });
  document.getElementById("btn-close-modal").addEventListener("click", closeModal);
  chaptersModal.addEventListener("click", (e) => {
    if (e.target === chaptersModal) closeModal();
  });

  document.getElementById("btn-restart-game").addEventListener("click", () => {
    window.SoundFX.tap();
    startChapter(currentIdx);
  });

  document.getElementById("btn-sound").addEventListener("click", (e) => {
    const isMuted = window.SoundFX.toggleMute();
    e.currentTarget.classList.toggle("muted", isMuted);
    showToast(isMuted ? "Sound muted" : "Chimes enabled ♪");
  });

  document.getElementById("btn-reset-progress").addEventListener("click", () => {
    completed = [];
    saveProgress();
    renderProgressBar();
    renderChaptersModal();
    showToast("Fresh start ready ✨");
  });

  document.getElementById("btn-open-finale").addEventListener("click", () => {
    closeModal();
    openFinale();
  });

  document.getElementById("btn-download-keepsake").addEventListener("click", downloadKeepsake);

  document.getElementById("btn-fireworks-more").addEventListener("click", () => {
    window.BackdropFX.fireworksShow(4500);
    window.BackdropFX.confettiRain(50);
  });

  document.getElementById("btn-replay-all").addEventListener("click", () => {
    window.SoundFX.tap();
    startChapter(0);
  });

  // Initial paint
  renderProgressBar();
})();
