(function () {
  const params = new URLSearchParams(location.search);
  const slug = document.body.dataset.slug || params.get("slug");
  const events = Array.isArray(window.EVENTS) ? window.EVENTS : [];
  const sorted = events.slice().sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  const ev = sorted.find((e) => e.slug === slug || e.folder === slug);

  const titleEl = document.getElementById("albumTitle");
  const categoryEl = document.getElementById("albumCategory");
  const descEl = document.getElementById("albumDescription");
  const metaEl = document.getElementById("albumMeta");
  const gridEl = document.getElementById("photos");
  const copyBtn = document.getElementById("copyLink");
  const canonicalLink = document.getElementById("canonicalLink");
  const ogUrl = document.querySelector('meta[property="og:url"]');

  function formatDate(value) {
    if (!value) return "";
    const date = new Date(`${value}T12:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  }

  function label(value) {
    return String(value || "album").replace(/-/g, " ").toUpperCase();
  }

  function albumUrl(album) {
    return `/work/${encodeURIComponent(album.slug || album.folder)}/`;
  }

  if (!ev) {
    document.querySelector(".album-actions").hidden = true;
    document.querySelector(".album-pager").hidden = true;
    titleEl.textContent = "Album not found";
    categoryEl.textContent = "Missing album";
    descEl.textContent = "This gallery may have moved or the link may be incomplete.";
    metaEl.textContent = "";
    gridEl.innerHTML = `<div class="section empty-state"><h2>No photos found</h2><p>Head back to the work archive and choose another album.</p></div>`;
    return;
  }

  const folder = ev.folder || ev.slug;
  document.body.dataset.slug = ev.slug || folder;
  const count = Number(ev.count || 0);
  const pad2 = (n) => String(n).padStart(2, "0");
  // Public photo IDs are stable even when duplicate files leave gaps in an album.
  const ids = Array.isArray(ev.photoIds)
    ? ev.photoIds
    : Array.from({ length: count }, (_, index) => pad2(index + 1))
        .filter(id => !(ev.excludePhotos || []).includes(Number(id)));
  const images = ids.map(id => `/albums/${folder}/${id}.jpg`);
  const previews = ids.map(id => `/albums/${folder}/thumbs/${id}.jpg`);

  document.title = `${ev.title || folder} | YKCaptures`;
  const canonicalUrl = `https://ykcaptures.com/work/${encodeURIComponent(ev.slug || ev.folder)}/`;
  if (canonicalLink) canonicalLink.href = canonicalUrl;
  if (ogUrl) ogUrl.content = canonicalUrl;
  if (params.has("slug") && location.pathname.endsWith("/album.html")) {
    history.replaceState(null, "", albumUrl(ev));
  }
  titleEl.textContent = ev.title || folder;
  categoryEl.textContent = label(ev.category);
  descEl.textContent = ev.description || "A YKCaptures event gallery.";
  metaEl.innerHTML = [formatDate(ev.date), ev.location, images.length ? `${images.length} photos` : "Gallery"]
    .filter(Boolean)
    .map((item) => `<span>${item}</span>`)
    .join("");

  const currentIndex = sorted.findIndex((item) => item === ev);
  const prev = sorted[(currentIndex - 1 + sorted.length) % sorted.length];
  const next = sorted[(currentIndex + 1) % sorted.length];
  const prevEl = document.getElementById("prevAlbum");
  const nextEl = document.getElementById("nextAlbum");
  prevEl.href = albumUrl(prev);
  prevEl.innerHTML = "<span>← Previous album</span>";
  prevEl.append(prev.title || prev.slug);
  nextEl.href = albumUrl(next);
  nextEl.innerHTML = "<span>Next album →</span>";
  nextEl.append(next.title || next.slug);

  let copyTimer;
  copyBtn.addEventListener("click", async () => {
    const status = document.getElementById("copyStatus");
    clearTimeout(copyTimer);
    try {
      await navigator.clipboard.writeText(location.href);
      status.textContent = "Link copied";
    } catch {
      status.textContent = "Copy the link from your address bar.";
    }
    copyTimer = setTimeout(() => { status.textContent = ""; }, 3000);
  });

  if (!images.length) {
    gridEl.innerHTML = `<div class="section empty-state"><h2>No photos yet</h2><p>Please check back soon.</p></div>`;
    return;
  }

  gridEl.innerHTML = images
    .map((src, idx) => `
      <div class="yk-select-card">
        <button class="photo" type="button" data-idx="${idx}" aria-haspopup="dialog" aria-label="Open photo ${idx + 1} of ${images.length}">
          <img class="photo-preview" loading="lazy" decoding="async" src="${previews[idx]}" data-full-src="${src}" data-idx="${idx}" alt="${ev.title || folder} photo ${idx + 1}">
        </button>
      </div>
    `)
    .join("");

  gridEl.querySelectorAll(".photo img").forEach((img) => {
    const markLoaded = () => {
      if (!img.naturalWidth) return;
      img.closest(".yk-select-card").style.setProperty("--ratio", img.naturalWidth / img.naturalHeight);
      img.classList.add("is-loaded");
    };
    img.addEventListener("load", markLoaded, { once: true });
    img.addEventListener("error", () => {
      if (img.dataset.fullSrc && img.src !== new URL(img.dataset.fullSrc, location.href).href) {
        img.onerror = () => img.closest(".photo").classList.add("is-broken");
        img.src = img.dataset.fullSrc;
      }
    }, { once: true });
    if (img.complete) markLoaded();
  });

  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCount = document.getElementById("lbCount");
  const closeBtn = document.getElementById("lbClose");
  const prevBtn = document.getElementById("lbPrev");
  const nextBtn = document.getElementById("lbNext");
  let current = 0;
  const lbState = document.getElementById("lbState");
  let touchStart = null;
  let returnFocusTo = null;

  function preload(index) {
    if (!images.length) return;
    const img = new Image();
    img.src = images[(index + images.length) % images.length];
  }

  function openAt(i) {
    if (!lb.open) {
      lb.showModal();
      lb.classList.add("open");
      document.body.classList.add("no-scroll");
    }
    current = (i + images.length) % images.length;
    lbImg.classList.remove("is-loaded");
    lbState.textContent = "Loading photo…";
    lbImg.alt = `${ev.title || folder} photo ${current + 1}`;
    lbImg.onload = () => {
      lbImg.classList.add("is-loaded");
      lbState.textContent = "";
    };
    lbImg.onerror = () => {
      lbState.textContent = "Unable to load photo. Close and reopen to retry.";
    };
    lbImg.src = images[current];
    const status = lb.querySelector(".download-status");
    if (status) status.textContent = "";
    lbCount.textContent = `${current + 1} / ${images.length}`;
    preload(current + 1);
    preload(current - 1);
  }

  lb.addEventListener("close", () => {
    lb.classList.remove("open");
    document.body.classList.remove("no-scroll");
    returnFocusTo?.focus({ preventScroll: true });
    returnFocusTo = null;
  });

  function prevImage() {
    openAt(current - 1);
  }

  function nextImage() {
    openAt(current + 1);
  }

  gridEl.addEventListener("click", (e) => {
    const trigger = e.target.closest(".photo");
    if (!trigger) return;
    returnFocusTo = trigger;
    openAt(Number(trigger.dataset.idx));
  });

  closeBtn.addEventListener("click", () => lb.close());
  prevBtn.addEventListener("click", prevImage);
  nextBtn.addEventListener("click", nextImage);

  lb.addEventListener("click", (e) => {
    if (e.target === lb || e.target.classList.contains("lb-content")) lb.close();
  });

  lb.addEventListener("touchstart", (e) => {
    touchStart = e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true });

  lb.addEventListener("touchend", (e) => {
    if (!touchStart || e.touches.length) return;
    const diff = e.changedTouches[0].clientX - touchStart.clientX;
    const vert = e.changedTouches[0].clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(diff) < 45 || Math.abs(diff) < Math.abs(vert)) return;
    diff > 0 ? prevImage() : nextImage();
  }, { passive: true });

  window.addEventListener("keydown", (e) => {
    if (!lb.open) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prevImage();
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      nextImage();
    }
    if (e.key === "Tab") {
      const controls = lb.querySelectorAll("button:enabled");
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (e.shiftKey && (document.activeElement === first || !lb.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !lb.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    }
  });

})();

