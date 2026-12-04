(() => {
  const listEl = document.getElementById("hadithList");
  const searchEl = document.getElementById("searchInput");
  const filterEl = document.getElementById("collectionFilter");
  const countEl = document.getElementById("resultCount");
  const dailyEl = document.getElementById("dailyCard");

  // Escape text before inserting it into HTML to prevent XSS.
  function esc(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
  }

  function fillCollectionFilter() {
    const collections = [...new Set(AHADEES_DATA.map((h) => h.collection))].sort();
    const current = filterEl.value;
    filterEl.innerHTML = '<option value="all">All collections</option>';
    collections.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c;
      filterEl.appendChild(opt);
    });
    filterEl.value = collections.includes(current) ? current : "all";
  }

  function renderList() {
    const q = searchEl.value.trim().toLowerCase();
    const collection = filterEl.value;

    const results = AHADEES_DATA.filter((h) => {
      if (collection !== "all" && h.collection !== collection) return false;
      if (!q) return true;
      const haystack = [h.english, h.arabic, h.narrator, h.collection, h.book, (h.topics || []).join(" ")]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    countEl.textContent = `${results.length} Hadith${results.length === 1 ? "" : "s"} found`;

    if (results.length === 0) {
      listEl.innerHTML = '<p class="empty">No Ahadees match your search.</p>';
      return;
    }

    listEl.innerHTML = results
      .map((h) => {
        const topics = (h.topics || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("");
        return `
          <article class="card hadith">
            <p class="arabic" lang="ar" dir="rtl">${esc(h.arabic)}</p>
            <p class="english">${esc(h.english)}</p>
            <p class="meta"><strong>Narrated by:</strong> ${esc(h.narrator)}</p>
            <p class="meta"><strong>Source:</strong> ${esc(h.collection)}${h.book ? " · " + esc(h.book) : ""}</p>
            <div class="tags">${topics}</div>
          </article>`;
      })
      .join("");
  }

  function renderDaily() {
    if (AHADEES_DATA.length === 0) {
      dailyEl.innerHTML = "";
      return;
    }
    // Pick the same Hadith for the whole day, based on the date.
    const dayIndex = Math.floor(Date.now() / 86400000) % AHADEES_DATA.length;
    const h = AHADEES_DATA[dayIndex];
    dailyEl.innerHTML = `
      <h3>Hadith of the Day</h3>
      <p class="arabic" lang="ar" dir="rtl">${esc(h.arabic)}</p>
      <p class="english">${esc(h.english)}</p>
      <p class="meta">${esc(h.narrator)} · ${esc(h.collection)}</p>`;
  }

  searchEl.addEventListener("input", renderList);
  filterEl.addEventListener("change", renderList);

  fillCollectionFilter();
  renderList();
  renderDaily();
})();