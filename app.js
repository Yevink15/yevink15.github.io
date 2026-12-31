// The archive uses data.js. Each spotlight pairs a gallery with one hand-picked frame.
(function () {
  const grid = document.getElementById("grid");
  const search = document.getElementById("search");
  const pills = Array.from(document.querySelectorAll(".pill"));
  const resultCount = document.getElementById("resultCount");
  const events = Array.isArray(window.EVENTS)
    ? window.EVENTS.slice().sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
    : [];

  function albumLink(ev) {
    return `/work/${encodeURIComponent(ev.slug || ev.folder)}/`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function formatDate(value) {
    if (!value) return "";
    const date = new Date(`${value}T12:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function initSpotlight() {
    const spotlight = document.getElementById("featuredGrid");
    if (!spotlight) return;
    const frames = [
      {
        slug: "mason-day-2026", file: "23", position: "59% 28%",
        title: "Mason Day", type: "Concert",
        caption: "JT and The Aces at George Mason University",
        alt: "JT performs under the blue stage lights at Mason Day."
      },
      {
        slug: "mizzou-lan", file: "44", position: "49% 35%",
        title: "Mizzou LAN", type: "Esports",
        caption: "Teams face off at the University of Missouri",
        alt: "A player in headphones leans toward the screen at Mizzou LAN."
      },
      {
        slug: "gmu-esports-x-gmu-basketball-collab-2026", file: "16", position: "56% 0%",
        title: "On the court", type: "Sports",
        caption: "Mason Esports meets Mason Basketball",
        alt: "A player in red follows through on a shot at the basket."
      },
      {
        slug: "nyc-2025", file: "cover", position: "50% 55%",
        title: "New York City", type: "Travel",
        caption: "An evening walk through Times Square",
        alt: "Illuminated billboards above the crowds in Times Square."
      }
    ].map(frame => ({ ...frame, album: events.find(e => e.slug === frame.slug) }))
      .filter(frame => frame.album);
    if (frames.length < 2) return;

    const image = spotlight.querySelector(".spotlight-photo");
    const nav = spotlight.querySelector(".spotlight-nav");
    let current = 0;
    const pad = n => String(n).padStart(2, "0");
    function show(index) {
      const direction = Math.sign(index - current);
      current = (index + frames.length) % frames.length;
      const frame = frames[current];
      const folder = encodeURIComponent(frame.album.folder || frame.slug);
      image.style.objectPosition = frame.position;
      image.alt = frame.alt;
      image.src = `/albums/${folder}/${frame.file}.jpg`;
      image.hidden = false;
      const heading = document.getElementById("featureTitle");
      if (direction && heading.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        heading.getAnimations().forEach(movement => movement.cancel());
        // Under-damped response to a single step. Only the title moves.
        const samples = Array.from({ length: 31 }, (_, step) => {
          const t = step / 30;
          const displacement = step === 30 ? 0 : Math.exp(-6*t)*(Math.cos(7*t)+(6/7)*Math.sin(7*t));
          return { transform: "translateX(" + (direction * displacement * 14) + "px)" };
        });
        heading.animate(samples, { duration: 320 });
      }
      document.getElementById("featureMeta").textContent = `${frame.type}  /  ${formatDate(frame.album.date)}`;
      document.getElementById("featureTitle").textContent = frame.title;
      document.getElementById("featureCaption").textContent = frame.caption;
      document.getElementById("featureLink").href = albumLink(frame.album);
      document.getElementById("featureIndex").textContent = `${pad(current + 1)} / ${pad(frames.length)}`;
    }

    image.addEventListener("error", () => {
      if (image.src.includes("/thumbs/")) image.hidden = true;
      else {
        image.alt = "";
        image.src = image.src.replace(/\/[^/]+$/, "/thumbs/cover.jpg");
      }
    });
    nav.querySelectorAll("button").forEach(button => {
      button.addEventListener("click", () => show(current + Number(button.dataset.step)));
    });
    nav.hidden = false;
    show(0);
  }

  const titleTag = document.getElementById("workTitle").tagName === "H1" ? "h2" : "h3";

  function cardTemplate(e) {
    const title = escapeHtml(e.title || e.slug || "Untitled");
    const date = escapeHtml(formatDate(e.date));
    const category = escapeHtml(e.category || "Album");
    const location = escapeHtml(e.location || "");
    const count = e.photoIds?.length ?? (Number(e.count || 0) - (e.excludePhotos || []).length);
    const folder = encodeURIComponent(e.folder || e.slug);
    const pos = escapeHtml(e.coverPosition || "50% 40%");
    return `
      <a class="card" href="${albumLink(e)}">
        <div class="card-media">
          <img loading="lazy" decoding="async" src="/albums/${folder}/thumbs/cover.jpg"
               alt="" style="object-position:${pos}"/>
        </div>
        <div class="card-meta">
          <span class="card-category">${category}</span>
          <span>${date}</span>
          <span>${count > 0 ? `${count} photos` : "Gallery"}</span>
        </div>
        <${titleTag} class="card-title">${title}</${titleTag}>
        ${location ? `<span class="card-location">${location}</span>` : ""}
      </a>
    `;
  }

  function render() {
    const q = search.value.trim().toLowerCase();
    const filter = pills.find(pill => pill.classList.contains("active"))?.dataset.filter;
    const albums = events.filter(e => {
      if (filter && filter !== "all" && e.category?.toLowerCase() !== filter) return false;
      return !q || [e.title, e.date, formatDate(e.date), e.category, e.location, e.description]
        .join(" ").toLowerCase().includes(q);
    });

    resultCount.textContent = `${albums.length} ${albums.length === 1 ? "album" : "albums"}`;
    grid.innerHTML = albums.length ? albums.map(cardTemplate).join("") : `
      <div class="empty-state">
        <p>No albums match these filters.</p>
        <button type="button" class="btn">Clear filters</button>
      </div>`;
  }

  document.getElementById("year").textContent = new Date().getFullYear();
  initSpotlight();
  if (!events.length) {
    resultCount.textContent = "Albums unavailable";
    grid.innerHTML = '<div class="empty-state"><p>Albums could not load.</p><a class="btn" href="/work/">Try again</a></div>';
    return;
  }

  grid.addEventListener("error", event => {
    if (event.target instanceof HTMLImageElement) event.target.parentElement.textContent = "Preview unavailable";
  }, true);
  pills.forEach(pill => {
    pill.addEventListener("click", () => {
      pills.forEach(other => {
        other.classList.toggle("active", other === pill);
        other.setAttribute("aria-pressed", String(other === pill));
      });
      render();
    });
  });
  grid.addEventListener("click", event => {
    if (!event.target.closest(".empty-state button")) return;
    search.value = "";
    pills.find(pill => pill.dataset.filter === "all").click();
    search.focus();
  });
  search.addEventListener("input", render);
  document.querySelector(".controls").hidden = false;
  render();
})();
