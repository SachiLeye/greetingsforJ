/**
 * Shared interactivity for Jerry's Christmas & New Year Website
 */
(function () {
  const CFG = window.SITE_CONFIG;
  const UNLOCK_KEY = "jerry_xmas_unlocked";

  /* ------------------------------------------------------------------------
     1. Snowfall Animation
     ------------------------------------------------------------------------ */
  function initSnow() {
    const canvas = document.getElementById("snow-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const flakeCount = Math.min(75, Math.floor((width * height) / 18000));
    const flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.4 + 0.9,
      vy: Math.random() * 0.75 + 0.35,
      vx: Math.random() * 0.4 - 0.2,
      alpha: Math.random() * 0.55 + 0.25,
      tint: Math.random() > 0.72 ? "216, 180, 254" : "255, 255, 255"
    }));

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${f.tint}, ${f.alpha})`;
        ctx.fill();

        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.015) * 0.2;

        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ------------------------------------------------------------------------
     2. SVG Placeholder Generator for Missing Photos
     ------------------------------------------------------------------------ */
  function makePhotoFallback(num, title) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#4c1d95"/>
          <stop offset="100%" stop-color="#1e1b4b"/>
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#g)"/>
      <circle cx="200" cy="155" r="56" fill="rgba(245,208,97,0.18)" stroke="#f5d061" stroke-width="3"/>
      <text x="200" y="168" text-anchor="middle" font-size="44" fill="#fde68a" font-family="Georgia, serif">${num}</text>
      <text x="200" y="255" text-anchor="middle" font-size="22" fill="#e9d5ff" font-family="sans-serif">${title}</text>
      <text x="200" y="288" text-anchor="middle" font-size="14" fill="#c4b5fd" font-family="sans-serif">Add assets/photos/photo-${num}.jpg</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* ------------------------------------------------------------------------
     3. Auth Guard for Subpages
     ------------------------------------------------------------------------ */
  function requireUnlockOrRedirect() {
    if (sessionStorage.getItem(UNLOCK_KEY) !== "true") {
      window.location.replace("index.html");
      return false;
    }
    return true;
  }

  /* ------------------------------------------------------------------------
     4. Home Page (PIN Gate + Tree Ornaments + Lightbox)
     ------------------------------------------------------------------------ */
  function initHomePage() {
    const pinScreen = document.getElementById("pin-screen");
    const mainScene = document.getElementById("main-scene");
    const pinCard = document.getElementById("pin-card");
    const pinDots = document.querySelectorAll(".pin-dot");
    const pinError = document.getElementById("pin-error");
    const pinHint = document.getElementById("pin-hint");
    const lockBtn = document.getElementById("lock-btn");

    if (pinHint) pinHint.textContent = CFG.pinHint;

    let entered = "";

    function showUnlocked() {
      sessionStorage.setItem(UNLOCK_KEY, "true");
      pinScreen.classList.add("hidden");
      mainScene.classList.remove("hidden");
    }

    function showLocked() {
      sessionStorage.removeItem(UNLOCK_KEY);
      entered = "";
      updateDots();
      mainScene.classList.add("hidden");
      pinScreen.classList.remove("hidden");
    }

    function updateDots() {
      pinDots.forEach((dot, idx) => {
        dot.classList.toggle("filled", idx < entered.length);
      });
    }

    function handleDigit(digit) {
      if (entered.length >= CFG.pin.length) return;
      pinError.textContent = "";
      entered += digit;
      updateDots();

      if (entered.length === CFG.pin.length) {
        if (entered === CFG.pin) {
          setTimeout(showUnlocked, 180);
        } else {
          pinError.textContent = "Not quite! Try my birthday (MMDD).";
          pinCard.classList.remove("shake");
          void pinCard.offsetWidth; // trigger reflow
          pinCard.classList.add("shake");
          setTimeout(() => {
            entered = "";
            updateDots();
          }, 420);
        }
      }
    }

    function handleBackspace() {
      entered = entered.slice(0, -1);
      pinError.textContent = "";
      updateDots();
    }

    document.querySelectorAll(".key-btn[data-key]").forEach((btn) => {
      btn.addEventListener("click", () => handleDigit(btn.dataset.key));
    });
    const backBtn = document.getElementById("key-back");
    const clearBtn = document.getElementById("key-clear");
    if (backBtn) backBtn.addEventListener("click", handleBackspace);
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        entered = "";
        pinError.textContent = "";
        updateDots();
      });
    }

    window.addEventListener("keydown", (e) => {
      if (pinScreen.classList.contains("hidden")) return;
      if (/^[0-9]$/.test(e.key)) handleDigit(e.key);
      if (e.key === "Backspace") handleBackspace();
    });

    if (lockBtn) {
      lockBtn.addEventListener("click", showLocked);
    }

    if (sessionStorage.getItem(UNLOCK_KEY) === "true") {
      showUnlocked();
    }

    // Populate Hero Text
    const titleEl = document.getElementById("hero-title");
    const subEl = document.getElementById("hero-subtitle");
    if (titleEl) titleEl.textContent = CFG.holidayTitle;
    if (subEl) subEl.textContent = CFG.holidaySubtitle;

    // Render 7 Photo Ornaments + 3 Message Ornaments on the Tree
    const ornamentsLayer = document.getElementById("ornaments-layer");
    if (!ornamentsLayer) return;

    // Carefully tuned positions (% inside tree silhouette)
    const photoPositions = [
      { left: 50, top: 27 },
      { left: 37, top: 41 },
      { left: 63, top: 42 },
      { left: 29, top: 57 },
      { left: 51, top: 55 },
      { left: 71, top: 58 },
      { left: 36, top: 73 }
    ];

    const messagePositions = [
      { left: 50, top: 35 },
      { left: 62, top: 69 },
      { left: 49, top: 78 }
    ];

    // Combined items for Prev/Next lightbox navigation
    const allOrnaments = [];

    CFG.photos.forEach((photo, idx) => {
      const pos = photoPositions[idx] || { left: 50, top: 50 };
      const fallback = makePhotoFallback(photo.id, photo.title);
      const itemIndex = allOrnaments.length;
      allOrnaments.push({ type: "photo", data: photo, fallback });

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ornament-btn";
      btn.style.left = `${pos.left}%`;
      btn.style.top = `${pos.top}%`;
      btn.setAttribute("aria-label", `Open ${photo.title}`);

      const bauble = document.createElement("div");
      bauble.className = "photo-bauble";

      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.title;
      img.onerror = () => {
        img.onerror = null;
        img.src = fallback;
      };

      bauble.appendChild(img);
      btn.appendChild(bauble);
      btn.addEventListener("click", () => openModal(itemIndex));
      ornamentsLayer.appendChild(btn);
    });

    CFG.treeMessages.forEach((msg, idx) => {
      const pos = messagePositions[idx] || { left: 50, top: 65 };
      const itemIndex = allOrnaments.length;
      allOrnaments.push({ type: "message", data: msg });

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ornament-btn";
      btn.style.left = `${pos.left}%`;
      btn.style.top = `${pos.top}%`;
      btn.setAttribute("aria-label", `Read ${msg.title}`);
      btn.innerHTML = `<span class="msg-bauble">✨ ${msg.label}</span>`;
      btn.addEventListener("click", () => openModal(itemIndex));
      ornamentsLayer.appendChild(btn);
    });

    // Lightbox Modal
    const modal = document.getElementById("ornament-modal");
    const modalImg = document.getElementById("modal-photo");
    const modalTag = document.getElementById("modal-tag");
    const modalTitle = document.getElementById("modal-title");
    const modalText = document.getElementById("modal-text");
    const modalClose = document.getElementById("modal-close");
    const modalPrev = document.getElementById("modal-prev");
    const modalNext = document.getElementById("modal-next");
    let currentIdx = 0;

    function renderModal(idx) {
      currentIdx = (idx + allOrnaments.length) % allOrnaments.length;
      const item = allOrnaments[currentIdx];
      if (item.type === "photo") {
        modalImg.classList.remove("hidden");
        modalImg.src = item.data.src;
        modalImg.alt = item.data.title;
        modalImg.onerror = () => {
          modalImg.onerror = null;
          modalImg.src = item.fallback;
        };
        modalTag.textContent = item.data.date || "Our Memory";
        modalTitle.textContent = item.data.title;
        modalText.textContent = item.data.caption;
      } else {
        modalImg.classList.add("hidden");
        modalTag.textContent = `Tree ${item.data.label}`;
        modalTitle.textContent = item.data.title;
        modalText.textContent = item.data.body;
      }
    }

    function openModal(idx) {
      renderModal(idx);
      modal.classList.remove("hidden");
    }

    function closeModal() {
      modal.classList.add("hidden");
    }

    if (modalClose) modalClose.addEventListener("click", closeModal);
    if (modalPrev) modalPrev.addEventListener("click", () => renderModal(currentIdx - 1));
    if (modalNext) modalNext.addEventListener("click", () => renderModal(currentIdx + 1));
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
      });
    }
    window.addEventListener("keydown", (e) => {
      if (!modal || modal.classList.contains("hidden")) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") renderModal(currentIdx - 1);
      if (e.key === "ArrowRight") renderModal(currentIdx + 1);
    });
  }

  /* ------------------------------------------------------------------------
     5. Gift Page Initializers
     ------------------------------------------------------------------------ */
  function initLetterPage() {
    if (!requireUnlockOrRedirect()) return;
    const salutation = document.getElementById("letter-salutation");
    const body = document.getElementById("letter-body");
    const closing = document.getElementById("letter-closing");
    if (salutation) salutation.textContent = CFG.longLetter.salutation;
    if (body) {
      body.innerHTML = CFG.longLetter.paragraphs.map((p) => `<p>${p}</p>`).join("");
    }
    if (closing) {
      closing.innerHTML = `${CFG.longLetter.closing}<br><strong>${CFG.longLetter.signature}</strong>`;
    }
  }

  function initSongPage() {
    if (!requireUnlockOrRedirect()) return;
    const title = document.getElementById("song-title");
    const artist = document.getElementById("song-artist");
    const why = document.getElementById("song-why");
    const lyrics = document.getElementById("song-lyrics");
    const playerMount = document.getElementById("song-player-mount");
    const vinyl = document.getElementById("vinyl-disc");

    if (title) title.textContent = CFG.song.title;
    if (artist) artist.textContent = CFG.song.artist;
    if (why) why.textContent = CFG.song.whyThisSong;
    if (lyrics) lyrics.textContent = CFG.song.lyricsExcerpt;

    if (!playerMount) return;
    if (CFG.song.audioSrc) {
      const audio = document.createElement("audio");
      audio.controls = true;
      audio.src = CFG.song.audioSrc;
      audio.addEventListener("play", () => vinyl && vinyl.classList.add("playing"));
      audio.addEventListener("pause", () => vinyl && vinyl.classList.remove("playing"));
      audio.addEventListener("ended", () => vinyl && vinyl.classList.remove("playing"));
      playerMount.appendChild(audio);
    } else if (CFG.song.spotifyEmbedUrl) {
      playerMount.innerHTML = `<iframe class="embed-frame" style="height:152px;aspect-ratio:auto;" src="${CFG.song.spotifyEmbedUrl}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
      if (vinyl) vinyl.classList.add("playing");
    } else if (CFG.song.youtubeEmbedUrl) {
      playerMount.innerHTML = `<iframe class="embed-frame" src="${CFG.song.youtubeEmbedUrl}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
      if (vinyl) vinyl.classList.add("playing");
    } else {
      playerMount.innerHTML = `<p style="color: var(--lavender); font-size: 0.9rem;">Add an MP3 path, Spotify embed URL, or YouTube embed URL in <code>js/config.js</code> to play our song right here.</p>`;
    }
  }

  function initEnvelopesPage() {
    if (!requireUnlockOrRedirect()) return;
    const grid = document.getElementById("envelopes-grid");
    const modal = document.getElementById("envelope-modal");
    const modalTag = document.getElementById("env-modal-tag");
    const modalTitle = document.getElementById("env-modal-title");
    const modalText = document.getElementById("env-modal-text");
    const modalClose = document.getElementById("env-modal-close");

    if (!grid) return;
    CFG.envelopes.forEach((env) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "envelope-card";
      card.innerHTML = `
        <div class="envelope-visual">
          <div class="envelope-flap"></div>
          <div class="envelope-seal">★</div>
        </div>
        <span class="envelope-tag">${env.tag}</span>
        <span class="envelope-title">${env.title}</span>
        <span class="envelope-status">Tap to open letter</span>
      `;
      card.addEventListener("click", () => {
        card.classList.add("opened");
        card.querySelector(".envelope-status").textContent = "Opened ✓";
        modalTag.textContent = env.tag;
        modalTitle.textContent = env.title;
        modalText.textContent = env.message;
        modal.classList.remove("hidden");
      });
      grid.appendChild(card);
    });

    if (modalClose) modalClose.addEventListener("click", () => modal.classList.add("hidden"));
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.add("hidden");
      });
    }
  }

  function initBouquetPage() {
    if (!requireUnlockOrRedirect()) return;
    const title = document.getElementById("bouquet-title");
    const subtitle = document.getElementById("bouquet-subtitle");
    const note = document.getElementById("bouquet-note");

    if (title) title.textContent = CFG.bouquet.title;
    if (subtitle) subtitle.textContent = CFG.bouquet.subtitle;
    if (note) note.textContent = CFG.bouquet.note;
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initSnow();
    const page = document.body.dataset.page;
    if (page === "home") initHomePage();
    else if (page === "letter") initLetterPage();
    else if (page === "song") initSongPage();
    else if (page === "envelopes") initEnvelopesPage();
    else if (page === "bouquet") initBouquetPage();
  });
})();
