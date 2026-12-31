/* ============================================================
   Seven Unique Animated Proposals (Zero Names Mentioned)
   Each proposal renders its own reveal & interactive "Yes"
   ============================================================ */

(function () {
  function showAccepted(card, chapterNum, title, note, nextLabel, onNext) {
    window.SoundFX.acceptYes();
    const r = card.getBoundingClientRect();
    window.BackdropFX.burstHearts(r.left + r.width / 2, r.top + r.height / 2, 40);
    window.BackdropFX.confettiRain(55);

    card.innerHTML = `
      <div class="accepted-banner">
        <span class="proposal-tag">Proposal ${chapterNum} of 7 • Accepted</span>
        <div class="accepted-title">${title}</div>
        <p class="accepted-note">${note}</p>
        <button type="button" class="btn btn-primary btn-glow" data-act="next">
          <span>${nextLabel}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14m-6-6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" />
          </svg>
        </button>
      </div>
    `;
    card.querySelector('[data-act="next"]').addEventListener("click", () => {
      window.SoundFX.tap();
      onNext();
    });
  }

  /* ------------------------------------------------------------
     PROPOSAL 1: Blooming Rose & Playful Runaway "No" Button
     ------------------------------------------------------------ */
  function runawayRose(container, meta, onAccept) {
    const card = document.createElement("div");
    card.className = "proposal-card glass-panel";
    card.innerHTML = `
      <span class="proposal-tag">Proposal 1 • The Blooming Rose</span>
      <svg class="rose-bloom" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <radialGradient id="roseCore" cx="50%" cy="42%" r="55%">
            <stop offset="0%" stop-color="#ffdce5"/>
            <stop offset="55%" stop-color="#ff5d8f"/>
            <stop offset="100%" stop-color="#9e1b48"/>
          </radialGradient>
        </defs>
        <path d="M60 66v44" stroke="#48916b" stroke-width="5" stroke-linecap="round"/>
        <path d="M60 88c-16-4-24 2-22 10 12 2 18-3 22-10zm0-6c16-4 24 2 22 10-12 2-18-3-22-10z" fill="#5ab082"/>
        <ellipse cx="42" cy="46" rx="22" ry="18" fill="#c93664" transform="rotate(-18 42 46)"/>
        <ellipse cx="78" cy="46" rx="22" ry="18" fill="#c93664" transform="rotate(18 78 46)"/>
        <ellipse cx="60" cy="36" rx="23" ry="20" fill="#e64572"/>
        <circle cx="60" cy="46" r="22" fill="url(#roseCore)"/>
        <path d="M49 44c5-9 18-9 22 0 3 7-5 14-12 12-6-1-8-7-4-11" stroke="#fff0f4" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="0.8"/>
      </svg>
      <h3 class="proposal-heading">Will you let me be the reason behind your <span class="script-accent">favorite smile?</span></h3>
      <p class="proposal-text">You just caught every heart falling from my sky — now there’s one tiny question waiting for your answer.</p>
      <div class="runaway-arena">
        <button type="button" class="btn btn-primary btn-glow" data-act="yes">Yes, I will 💖</button>
        <button type="button" class="btn btn-ghost btn-runaway" data-act="no">No</button>
      </div>
      <div class="no-hint"></div>
    `;
    container.appendChild(card);

    const yesBtn = card.querySelector('[data-act="yes"]');
    const noBtn = card.querySelector('[data-act="no"]');
    const hintEl = card.querySelector(".no-hint");
    const arena = card.querySelector(".runaway-arena");

    const cheekies = [
      "Oops, that button seems shy!",
      "Nice try… even the sky wants a yes.",
      "Careful, the “Yes” button is growing stronger!",
      "Maybe give your heart a second thought?",
      "Okay, I hid the “No” button’s courage.",
    ];
    let escapes = 0;

    function dodge() {
      escapes++;
      const arenaRect = arena.getBoundingClientRect();
      const btnRect = noBtn.getBoundingClientRect();
      const maxX = Math.max(24, Math.min(arenaRect.width * 0.34, (arenaRect.width - btnRect.width) * 0.52));
      const maxY = arenaRect.width < 360 ? 26 : 34;
      const tx = (Math.random() - 0.5) * 2 * maxX;
      const ty = (Math.random() - 0.5) * 2 * maxY;
      noBtn.style.transform = `translate(${tx}px, ${ty}px) scale(${Math.max(0.72, 1 - escapes * 0.05)})`;
      yesBtn.style.transform = `scale(${Math.min(1.18, 1 + escapes * 0.04)})`;
      hintEl.textContent = cheekies[Math.min(escapes - 1, cheekies.length - 1)];
      window.SoundFX.tap();
    }

    noBtn.addEventListener("pointerenter", dodge);
    noBtn.addEventListener("click", (e) => {
      e.preventDefault();
      dodge();
    });

    yesBtn.addEventListener("click", () => {
      showAccepted(
        card,
        1,
        "You Just Made My Whole Day Glow",
        "One smile from you is already enough to light up a hundred skies. Ready for Chapter 2?",
        "Continue to Chapter 2",
        onAccept
      );
    });
  }

  /* ------------------------------------------------------------
     PROPOSAL 2: 3D Wax-Seal Envelope & Typewriter Love Letter
     ------------------------------------------------------------ */
  function waxLetter(container, meta, onAccept) {
    const card = document.createElement("div");
    card.className = "proposal-card glass-panel";
    card.innerHTML = `
      <span class="proposal-tag">Proposal 2 • Sealed Love Letter</span>
      <h3 class="proposal-heading">A Letter Waiting <span class="script-accent">For You</span></h3>
      <p class="proposal-text" data-role="prompt">Tap the crimson wax seal to break it open and read what’s inside.</p>
      <div class="envelope-scene">
        <div class="envelope-box" role="button" tabindex="0" aria-label="Open sealed envelope">
          <div class="env-flap"></div>
          <div class="env-body"></div>
          <div class="wax-seal">♥</div>
        </div>
        <div class="letter-parchment">
          <div class="letter-body"></div>
          <div class="letter-sign">— Always quietly yours</div>
        </div>
      </div>
      <div class="proposal-actions" data-role="cta" style="display:none;">
        <button type="button" class="btn btn-primary btn-glow" data-act="yes">Seal It With A Yes 💌</button>
      </div>
    `;
    container.appendChild(card);

    const env = card.querySelector(".envelope-box");
    const parchment = card.querySelector(".letter-parchment");
    const bodyEl = card.querySelector(".letter-body");
    const cta = card.querySelector('[data-role="cta"]');
    const promptEl = card.querySelector('[data-role="prompt"]');

    const message =
      "Out of every quiet moment and unexpected turn, you somehow turned into my favorite match.\n\nNo names written here — just the simplest truth I know:\nWill you be my Valentine, not only for one day, but for all the gentle seasons ahead?";

    let opened = false;
    let typer = null;
    let openTimer = null;
    function openEnvelope() {
      if (opened) return;
      opened = true;
      window.SoundFX.sealBreak();
      env.classList.add("open");
      const r = env.getBoundingClientRect();
      window.BackdropFX.burstHearts(r.left + r.width / 2, r.top + r.height / 2, 22);
      promptEl.textContent = "Reading closely…";

      openTimer = setTimeout(() => {
        parchment.classList.add("visible");
        let idx = 0;
        typer = setInterval(() => {
          bodyEl.textContent += message[idx];
          idx++;
          if (idx >= message.length) {
            clearInterval(typer);
            typer = null;
            cta.style.display = "flex";
            promptEl.textContent = "Your answer seals the letter forever.";
          }
        }, 28);
      }, 480);
    }

    env.addEventListener("click", openEnvelope);
    env.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") openEnvelope();
    });

    card.querySelector('[data-act="yes"]').addEventListener("click", () => {
      showAccepted(
        card,
        2,
        "Forever Sealed With A Smile",
        "This letter now belongs to my favorite memory. Let’s see what the stars are hiding next.",
        "Continue to Chapter 3",
        onAccept
      );
    });

    return () => {
      clearTimeout(openTimer);
      clearInterval(typer);
    };
  }

  /* ------------------------------------------------------------
     PROPOSAL 3: 3D Velvet Ring Box & Shooting-Star Sky
     ------------------------------------------------------------ */
  function velvetRingBox(container, meta, onAccept) {
    window.BackdropFX.setShootingStars(true);
    const card = document.createElement("div");
    card.className = "proposal-card glass-panel";
    card.innerHTML = `
      <span class="proposal-tag">Proposal 3 • Under the Stars</span>
      <div class="ring-scene" role="button" tabindex="0" aria-label="Open velvet ring box">
        <div class="ring-rays"></div>
        <div class="ring-box">
          <div class="ring-box-lid"></div>
          <div class="ring-box-base">
            <div class="ring-cushion">
              <svg class="ring-jewel" viewBox="0 0 64 64" aria-hidden="true">
                <circle cx="32" cy="40" r="15" stroke="#f7cf92" stroke-width="5.5" fill="none"/>
                <polygon points="32,8 42,19 32,29 22,19" fill="#ffffff" stroke="#ff9eb5" stroke-width="1.6"/>
                <polygon points="32,8 37,19 32,29 27,19" fill="#ffe6f0" opacity="0.65"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
      <h3 class="proposal-heading" data-role="title">Tap the velvet box <span class="script-accent">slowly…</span></h3>
      <p class="proposal-text" data-role="desc">Every star you just connected pulled this tiny sky closer.</p>
      <div class="proposal-actions" data-role="cta" style="display:none;">
        <button type="button" class="btn btn-primary btn-glow" data-act="yes">Yes, Under the Stars ✨</button>
      </div>
    `;
    container.appendChild(card);

    const scene = card.querySelector(".ring-scene");
    const titleEl = card.querySelector('[data-role="title"]');
    const descEl = card.querySelector('[data-role="desc"]');
    const cta = card.querySelector('[data-role="cta"]');

    let opened = false;
    function openBox() {
      if (opened) return;
      opened = true;
      scene.classList.add("open");
      window.SoundFX.match();
      const r = scene.getBoundingClientRect();
      window.BackdropFX.burstHearts(r.left + r.width / 2, r.top + r.height / 2, 26);
      titleEl.innerHTML = `Will you go <span class="script-accent">stargazing</span> with me?`;
      descEl.textContent = "No crowd, no rush — just a quiet sky full of shooting stars, soft music, and your hand in mine.";
      cta.style.display = "flex";
    }

    scene.addEventListener("click", openBox);
    scene.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") openBox();
    });

    card.querySelector('[data-act="yes"]').addEventListener("click", () => {
      window.BackdropFX.setShootingStars(false);
      showAccepted(
        card,
        3,
        "It’s A Date Written In Starlight",
        "I’ll bring the warm drinks and terrible constellations — you just bring yourself.",
        "Continue to Chapter 4",
        onAccept
      );
    });
  }

  /* ------------------------------------------------------------
     PROPOSAL 4: Press-and-Hold Heartbeat Pulse Sync
     ------------------------------------------------------------ */
  function heartbeatSync(container, meta, onAccept) {
    const card = document.createElement("div");
    card.className = "proposal-card glass-panel";
    card.innerHTML = `
      <span class="proposal-tag">Proposal 4 • Heartbeat Sync</span>
      <h3 class="proposal-heading">Will you let our hearts <span class="script-accent">beat in sync?</span></h3>
      <p class="proposal-text">Press and hold the glowing heart below until our rhythm reaches 100%.</p>

      <div class="heartbeat-panel">
        <svg class="ecg-svg" viewBox="0 0 360 60" aria-hidden="true">
          <path class="ecg-path" d="M0 32 L78 32 L92 18 L104 46 L118 8 L134 52 L148 32 L212 32 L226 20 L238 42 L252 10 L266 50 L280 32 L360 32" />
          <path class="ecg-trace" d="M0 32 L78 32 L92 18 L104 46 L118 8 L134 52 L148 32 L212 32 L226 20 L238 42 L252 10 L266 50 L280 32 L360 32" />
        </svg>

        <button type="button" class="hold-heart-btn" aria-label="Press and hold to accept">
          <svg class="hold-ring-svg" viewBox="0 0 140 140">
            <defs>
              <linearGradient id="holdGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#ffe5c4"/>
                <stop offset="50%" stop-color="#ff85a2"/>
                <stop offset="100%" stop-color="#e64572"/>
              </linearGradient>
            </defs>
            <circle class="hold-ring-bg" cx="70" cy="70" r="62"/>
            <circle class="hold-ring-fg" cx="70" cy="70" r="62"/>
          </svg>
          <svg class="hold-heart-icon" viewBox="0 0 64 64">
            <path d="M32 56S10 42.3 5.5 27.9C2.6 18.6 8.2 9.5 17.5 9.1c5.8-.2 10.6 3 14.5 8 3.9-5 8.7-8.2 14.5-8 9.3.4 14.9 9.5 12 18.8C54 42.3 32 56 32 56z"/>
          </svg>
        </button>

        <div class="hold-pct">Hold to connect • 0%</div>
      </div>
    `;
    container.appendChild(card);

    const holdBtn = card.querySelector(".hold-heart-btn");
    const ringFg = card.querySelector(".hold-ring-fg");
    const pctEl = card.querySelector(".hold-pct");
    const circumference = 389.56;

    let holding = false;
    let pct = 0;
    let raf = 0;
    let beatTick = 0;
    let done = false;

    function loop() {
      if (done) return;
      if (holding) {
        pct = Math.min(100, pct + 1.15);
        beatTick++;
        if (beatTick % 34 === 0) window.SoundFX.heartbeat();
      } else {
        pct = Math.max(0, pct - 0.9);
      }

      ringFg.style.strokeDashoffset = String(circumference * (1 - pct / 100));
      pctEl.textContent = holding
        ? `Syncing heartbeats… ${Math.round(pct)}%`
        : pct > 1
        ? `Keep holding… ${Math.round(pct)}%`
        : `Hold to connect • 0%`;

      if (pct >= 100) {
        done = true;
        cancelAnimationFrame(raf);
        showAccepted(
          card,
          4,
          "Two Hearts, One Rhythm",
          "Now we’re beating in perfect time. Three more chapters of magic remain.",
          "Continue to Chapter 5",
          onAccept
        );
        return;
      }
      raf = requestAnimationFrame(loop);
    }

    const startHold = (e) => {
      e.preventDefault();
      holding = true;
      holdBtn.classList.add("holding");
      window.SoundFX.heartbeat();
    };
    const endHold = () => {
      holding = false;
      holdBtn.classList.remove("holding");
    };

    holdBtn.addEventListener("pointerdown", startHold);
    window.addEventListener("pointerup", endHold);
    window.addEventListener("pointercancel", endHold);
    raf = requestAnimationFrame(loop);

    return () => {
      done = true;
      cancelAnimationFrame(raf);
      holdBtn.removeEventListener("pointerdown", startHold);
      window.removeEventListener("pointerup", endHold);
      window.removeEventListener("pointercancel", endHold);
    };
  }

  /* ------------------------------------------------------------
     PROPOSAL 5: Claimable Golden Adventure Ticket
     ------------------------------------------------------------ */
  function goldenTicket(container, meta, onAccept) {
    const card = document.createElement("div");
    card.className = "proposal-card glass-panel";
    card.innerHTML = `
      <span class="proposal-tag">Proposal 5 • Golden Ticket</span>
      <h3 class="proposal-heading">Will you be my partner in <span class="script-accent">every adventure?</span></h3>
      <div class="date-ticket">
        <div class="ticket-row">
          <span class="ticket-badge">Admits Two • Valid Forever</span>
          <span class="ticket-badge">No. 0007</span>
        </div>
        <div class="ticket-title">Late-Night Laughs &amp; Sweet Escapes</div>
        <p style="font-size:0.9rem;line-height:1.5;color:#62233d;">
          Redeemable anytime for unhurried walks, spontaneous drives, shared playlists, and zero awkward silences.
        </p>
        <div class="ticket-perks">
          <span class="ticket-chip">🍦 Midnight Desserts</span>
          <span class="ticket-chip">🚗 Sunset Drives</span>
          <span class="ticket-chip">🎧 Shared Music</span>
          <span class="ticket-chip">📸 Silly Photos</span>
        </div>
      </div>
      <div class="proposal-actions">
        <button type="button" class="btn btn-primary btn-glow" data-act="yes">Claim This Ticket 🎟️</button>
      </div>
    `;
    container.appendChild(card);

    card.querySelector('[data-act="yes"]').addEventListener("click", () => {
      showAccepted(
        card,
        5,
        "Ticket Punched For Adventure",
        "Front-row seats reserved — no expiration date, and definitely no refunds.",
        "Continue to Chapter 6",
        onAccept
      );
    });
  }

  /* ------------------------------------------------------------
     PROPOSAL 6: Moonlit Message-in-a-Bottle Scroll
     ------------------------------------------------------------ */
  function bottleScroll(container, meta, onAccept) {
    const card = document.createElement("div");
    card.className = "proposal-card glass-panel";
    card.innerHTML = `
      <span class="proposal-tag">Proposal 6 • Message in a Bottle</span>
      <h3 class="proposal-heading">Something Drifted <span class="script-accent">Ashore For You</span></h3>
      <p class="proposal-text" data-role="prompt">Tap the corked glass bottle to unroll the promise tucked inside.</p>
      <div class="bottle-scene">
        <div class="bottle-wrap" role="button" tabindex="0" aria-label="Open message in a bottle">
          <svg width="110" height="146" viewBox="0 0 110 146">
            <rect x="44" y="8" width="22" height="16" rx="4" fill="#c98e5d" stroke="#8f5d38" stroke-width="2"/>
            <path d="M42 24h26v16c0 8 22 14 22 36v48c0 12-10 18-35 18s-35-6-35-18V76c0-22 22-28 22-36V24z" fill="rgba(182, 232, 255, 0.25)" stroke="rgba(230, 245, 255, 0.65)" stroke-width="2.5"/>
            <path d="M26 98c18-6 40 6 58 0v26c0 8-10 13-29 13s-29-5-29-13V98z" fill="rgba(255, 166, 198, 0.3)"/>
            <rect x="42" y="66" width="26" height="44" rx="5" fill="#fae5c6" transform="rotate(-12 55 88)"/>
            <path d="M36 86h38" stroke="#d94670" stroke-width="3" transform="rotate(-12 55 88)"/>
          </svg>
        </div>
        <div class="scroll-box">
          “Some people feel like home without ever trying.
          I want to laugh at our own silly jokes with you, stand by you through quiet storms,
          and still smile at you the exact same way years from now.<br/><br/>
          <strong>Will you grow old making memories with me?</strong>”
        </div>
      </div>
      <div class="proposal-actions" data-role="cta" style="display:none;">
        <button type="button" class="btn btn-primary btn-glow" data-act="yes">I’d Love To 🌊</button>
      </div>
    `;
    container.appendChild(card);

    const bottle = card.querySelector(".bottle-wrap");
    const scrollBox = card.querySelector(".scroll-box");
    const cta = card.querySelector('[data-role="cta"]');
    const promptEl = card.querySelector('[data-role="prompt"]');

    let opened = false;
    function uncork() {
      if (opened) return;
      opened = true;
      window.SoundFX.sealBreak();
      bottle.style.display = "none";
      scrollBox.classList.add("visible");
      cta.style.display = "flex";
      promptEl.textContent = "A tiny promise carried across the moonlight.";
      const r = scrollBox.getBoundingClientRect();
      window.BackdropFX.burstHearts(r.left + r.width / 2, r.top + r.height / 2, 22);
    }

    bottle.addEventListener("click", uncork);
    bottle.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") uncork();
    });

    card.querySelector('[data-act="yes"]').addEventListener("click", () => {
      showAccepted(
        card,
        6,
        "A Lifetime of Stories Awaits",
        "Now only one final lantern remains — the biggest question of all.",
        "Enter the Grand Finale",
        onAccept
      );
    });
  }

  /* ------------------------------------------------------------
     PROPOSAL 7: Slide-the-Ring Grand Fireworks Finale
     ------------------------------------------------------------ */
  function ringSliderFinale(container, meta, onAccept) {
    window.BackdropFX.fireworksShow(2800);
    const card = document.createElement("div");
    card.className = "proposal-card glass-panel";
    card.innerHTML = `
      <span class="proposal-tag">Proposal 7 of 7 • The Grand Finale</span>
      <h3 class="proposal-heading">Will you be mine —<br /><span class="script-accent">today, tomorrow &amp; always?</span></h3>
      <p class="proposal-text">
        Seven games, seven lanterns, seven pieces of one heart.
        Slide the golden ring all the way to the glowing heart to say yes.
      </p>
      <div class="ring-slider-wrap">
        <div class="ring-slider-track">
          <div class="ring-slider-fill"></div>
          <div class="ring-slider-label">Slide to say Yes</div>
          <div class="ring-slider-target">💖</div>
          <div class="ring-slider-thumb" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">💍</div>
        </div>
      </div>
    `;
    container.appendChild(card);

    const track = card.querySelector(".ring-slider-track");
    const thumb = card.querySelector(".ring-slider-thumb");
    const fill = card.querySelector(".ring-slider-fill");
    const label = card.querySelector(".ring-slider-label");

    let dragging = false;
    let done = false;

    function maxSlide() {
      const thumbW = thumb.offsetWidth || 54;
      return Math.max(60, track.getBoundingClientRect().width - thumbW - 12);
    }

    let currentRatio = 0;
    function setPos(px) {
      const m = maxSlide();
      const clamped = Math.max(0, Math.min(m, px));
      currentRatio = clamped / m;
      thumb.style.left = `${6 + clamped}px`;
      const pct = currentRatio * 100;
      fill.style.width = `${Math.min(100, pct + 10)}%`;
      thumb.setAttribute("aria-valuenow", String(Math.round(pct)));

      if (pct >= 88 && !done) {
        done = true;
        dragging = false;
        thumb.style.left = `${6 + m}px`;
        fill.style.width = "100%";
        label.textContent = "Forever Starts Now!";
        window.BackdropFX.fireworksShow(6500);
        window.BackdropFX.confettiRain(95);
        setTimeout(() => {
          onAccept();
        }, 650);
      }
    }

    const onResize = () => {
      if (done) thumb.style.left = `${6 + maxSlide()}px`;
      else setPos(currentRatio * maxSlide());
    };
    window.addEventListener("resize", onResize);

    const onDown = (e) => {
      if (done) return;
      dragging = true;
      window.SoundFX.tap();
      thumb.setPointerCapture?.(e.pointerId);
    };
    const onMove = (e) => {
      if (!dragging || done) return;
      const rect = track.getBoundingClientRect();
      const thumbW = thumb.offsetWidth || 54;
      setPos(e.clientX - rect.left - thumbW / 2 - 6);
    };
    const onUp = () => {
      if (!dragging || done) return;
      dragging = false;
      const currentLeft = parseFloat(thumb.style.left || "6") - 6;
      if (currentLeft / maxSlide() < 0.88) {
        thumb.style.transition = "left 0.35s cubic-bezier(0.22,1,0.36,1)";
        fill.style.transition = "width 0.35s cubic-bezier(0.22,1,0.36,1)";
        setPos(0);
        setTimeout(() => {
          thumb.style.transition = "";
          fill.style.transition = "";
        }, 360);
      }
    };

    thumb.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    thumb.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "Enter") setPos(maxSlide());
    });

    return () => {
      done = true;
      window.removeEventListener("resize", onResize);
      thumb.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }

  window.Proposals = {
    runawayRose,
    waxLetter,
    velvetRingBox,
    heartbeatSync,
    goldenTicket,
    bottleScroll,
    ringSliderFinale,
  };
})();
