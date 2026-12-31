(() => {
  const album = document.body.dataset.slug;
  const grid = document.getElementById("photos");
  const photos = grid?.querySelectorAll("button.photo");
  if (!album || !photos?.length) return;

  const storage = "yk-selections:" + album;
  const selected = new Set();
  const picks = new Map();
  const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3 12C-2 6 6-1 12 6c6-7 14 0 9 6Z"/></svg>';
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.id = "yk-count";
  trigger.className = "btn";
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.innerHTML = heart + '<span>Favorites</span><strong>0</strong>';
  document.querySelector(".album-actions").prepend(trigger);

  const box = document.createElement("dialog");
  box.className = "yk-selections";
  box.setAttribute("aria-labelledby", "yk-title");
  box.innerHTML = `
    <div class="yk-heading">
      <h2 id="yk-title">Your favorites</h2>
      <button class="btn" type="button" aria-label="Close favorites" autofocus>×</button>
    </div>
    <p id="yk-summary"></p>
    <div class="yk-review"></div>
    <form method="post" action="https://home-server.tail81707f.ts.net:8443/originals/selections" target="_blank" rel="noopener">
      <input type="hidden" name="album">
      <input type="hidden" name="photos">
      <label>Your name<input name="name" maxlength="100" required autocomplete="name"></label>
      <label>Email or contact detail<input name="contact" maxlength="200" required autocomplete="email"></label>
      <label>Note (optional)<textarea name="note" maxlength="2000"></textarea></label>
      <label hidden aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
      <button class="btn btn-primary" type="submit">Send selection</button>
      <p role="status" id="yk-result"></p>
    </form>`;
  grid.before(box);
  const form = box.querySelector("form");
  const review = box.querySelector(".yk-review");
  const summary = box.querySelector("#yk-summary");
  const result = box.querySelector("#yk-result");
  const close = box.querySelector(".yk-heading button");
  close.onclick = () => box.close();
  box.onclose = () => document.body.classList.remove("no-scroll");
  trigger.onclick = () => {
    box.showModal();
    box.scrollTop = 0;
    document.body.classList.add("no-scroll");
  };

  function refresh() {
    const count = selected.size;
    trigger.querySelector("strong").textContent = count;
    trigger.classList.toggle("has-favorites", count > 0);
    form.hidden = !count;
    result.textContent = "";
    summary.textContent = count
      ? `Share ${count} ${count === 1 ? "choice" : "choices"} with Yevin. Tap a preview to remove it. Originals still require a password.`
      : "Tap the heart on any photo to save it here. You can review your favorites and send your choices to Yevin.";
    review.hidden = !count;
    review.replaceChildren();
    for (const id of selected) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.setAttribute("aria-label", "Remove photo " + id);
      const image = document.createElement("img");
      image.alt = "";
      image.loading = "lazy";
      image.src = picks.get(id).preview;
      remove.append(image);
      remove.onclick = () => {
        const index = [...selected].indexOf(id);
        toggle(id);
        (review.children[index] || review.lastElementChild || close).focus();
      };
      review.append(remove);
    }
  }

  function toggle(id) {
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    picks.get(id).button.setAttribute("aria-pressed", String(selected.has(id)));
    refresh();
    try {
      localStorage.setItem(storage, JSON.stringify([...selected]));
    } catch {
      summary.textContent += " Your browser can only keep these choices until you leave this page.";
    }
  }

  photos.forEach(photo => {
    const img = photo.querySelector("img");
    const id = img.dataset.fullSrc.split("/").pop().replace(/\.jpg$/i, "");
    const button = document.createElement("button");
    button.className = "yk-pick";
    button.type = "button";
    button.innerHTML = heart;
    button.setAttribute("aria-label", "Select photo " + id);
    button.setAttribute("aria-pressed", "false");
    button.title = "Toggle favorite";
    button.onclick = () => toggle(id);
    photo.after(button);
    picks.set(id, { button, preview: img.src });
  });
  try {
    const aliases = window.EVENTS.find(e => e.slug === album)?.duplicateOf || {};
    for (const stored of JSON.parse(localStorage.getItem(storage) || "[]")) {
      const id = Object.hasOwn(aliases, stored) ? aliases[stored] : stored;
      if (!picks.has(id)) continue;
      selected.add(id);
      picks.get(id).button.setAttribute("aria-pressed", "true");
    }
  } catch { /* Storage is optional in private browsing. */ }
  refresh();

  form.onsubmit = event => {
    if (!selected.size) {
      event.preventDefault();
      return;
    }
    form.elements.album.value = album;
    form.elements.photos.value = JSON.stringify([...selected]);
    result.textContent = "Check the confirmation in the new tab. Your choices remain here.";
  };
})();
