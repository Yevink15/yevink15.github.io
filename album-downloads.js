(() => {
  const actions = document.querySelector(".album-actions");
  const photos = Array.from(document.querySelectorAll("#photos img"), img => img.dataset.fullSrc || img.src);
  const album = document.body.dataset.slug;
  if (!actions || !photos.length || !album) return;

  const wrap = document.createElement("div");
  wrap.className = "album-download-picker";
  wrap.innerHTML = `
    <button class="btn btn-primary" type="button" aria-expanded="false" aria-controls="albumDownloadChoices" aria-label="Download album">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>
      <span>Download<span class="album-long-label"> album</span></span>
    </button>
    <div id="albumDownloadChoices" class="album-download-choices" hidden>
      <button class="btn" type="button">1080p ZIP · Free</button>
      <a class="btn" target="_blank" rel="noopener">Originals ZIP · Password ↗</a>
      <p role="status" class="album-download-status"></p>
    </div>`;
  const toggle = wrap.querySelector("button");
  const panel = wrap.querySelector(".album-download-choices");
  const free = panel.querySelector("button");
  const status = panel.querySelector("p");
  panel.querySelector("a").href = "https://home-server.tail81707f.ts.net:8443/originals/" + encodeURIComponent(album) + "/open/album";
  actions.append(wrap);

  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  }
  toggle.onclick = () => setOpen(panel.hidden);
  wrap.onkeydown = event => {
    if (event.key === "Escape" && !panel.hidden) {
      setOpen(false);
      toggle.focus();
    }
  };
  document.addEventListener("click", event => {
    if (!wrap.contains(event.target)) setOpen(false);
  });
  document.addEventListener("focusin", event => {
    if (!wrap.contains(event.target)) setOpen(false);
  });

  free.onclick = async () => {
    free.disabled = true;
    status.textContent = "Preparing album… Keep this tab open.";
    try {
      const { makeZip } = await import("/album-zip.mjs");
      const files = [];
      for (const photo of photos) {
        const response = await fetch(photo);
        if (!response.ok) throw Error("A photo could not be downloaded. Please try again.");
        const filename = new URL(photo, location.href).pathname.split("/").pop();
        files.push({ name: album + "-" + filename, data: new Uint8Array(await response.arrayBuffer()) });
        status.textContent = `Preparing ${files.length} of ${photos.length} photos…`;
      }
      const url = URL.createObjectURL(makeZip(files));
      const link = document.createElement("a");
      link.href = url;
      link.download = album + "-1080p.zip";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      status.textContent = "Your album ZIP is ready.";
    } catch (error) {
      status.textContent = error.message || "Download failed. Please try again.";
    } finally {
      free.disabled = false;
    }
  };
})();
