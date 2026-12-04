(() => {
  const STORAGE_KEY = "terbiyah_custom_ahadees";

  const listEl = document.getElementById("hadithList");
  const searchEl = document.getElementById("searchInput");
  const filterEl = document.getElementById("collectionFilter");
  const countEl = document.getElementById("resultCount");
  const dailyEl = document.getElementById("dailyCard");

  // ---- Data helpers ----
  function loadCustom() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (err) {
      return [];
    }
  }
  function saveCustom(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }
  function allAhadees() {
    return [...AHADEES_DATA, ...loadCustom()];
  }

  // Escape text before inserting it into HTML to prevent XSS.
  function esc(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
  }

  // ---- Rendering ----
  function fillCollectionFilter() {
    const collections = [...new Set(allAhadees().map((h) => h.collection))].sort();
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

    const results = allAhadees().filter((h) => {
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
        const custom = h.custom ? `<button class="ctrl-btn small delete-btn" data-id="${esc(h.id)}">Delete</button>` : "";
        return `
          <article class="card hadith">
            <p class="arabic" lang="ar" dir="rtl">${esc(h.arabic)}</p>
            <p class="english">${esc(h.english)}</p>
            <p class="meta"><strong>Narrated by:</strong> ${esc(h.narrator)}</p>
            <p class="meta"><strong>Source:</strong> ${esc(h.collection)}${h.book ? " · " + esc(h.book) : ""}</p>
            <div class="tags">${topics}</div>
            ${custom}
          </article>`;
      })
      .join("");
  }

  function renderDaily() {
    const all = allAhadees();
    if (all.length === 0) {
      dailyEl.innerHTML = "";
      return;
    }
    // Pick the same Hadith for the whole day, based on the date.
    const dayIndex = Math.floor(Date.now() / 86400000) % all.length;
    const h = all[dayIndex];
    dailyEl.innerHTML = `
      <h3>Hadith of the Day</h3>
      <p class="arabic" lang="ar" dir="rtl">${esc(h.arabic)}</p>
      <p class="english">${esc(h.english)}</p>
      <p class="meta">${esc(h.narrator)} · ${esc(h.collection)}</p>`;
  }

  function refresh() {
    fillCollectionFilter();
    renderList();
    renderDaily();
  }

  searchEl.addEventListener("input", renderList);
  filterEl.addEventListener("change", renderList);

  // Delete custom Hadiths (event delegation).
  listEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".delete-btn");
    if (!btn) return;
    if (!confirm("Delete this Hadith?")) return;
    saveCustom(loadCustom().filter((h) => h.id !== btn.dataset.id));
    refresh();
  });

  // ---- Admin login (checked on the server via /api/login) ----
  const loginBox = document.getElementById("loginBox");
  const adminPanel = document.getElementById("adminPanel");
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const loginMsg = document.getElementById("loginMsg");
  const addForm = document.getElementById("addForm");
  const addMsg = document.getElementById("addMsg");

  // Session token is kept in memory only, so it clears on reload.
  let sessionToken = null;

  function showPanel(loggedIn) {
    loginBox.classList.toggle("hidden", loggedIn);
    adminPanel.classList.toggle("hidden", !loggedIn);
  }

  async function login() {
    const id = document.getElementById("adminId").value.trim();
    const password = document.getElementById("adminPass").value;
    loginMsg.textContent = "";

    if (!id || !password) {
      loginMsg.textContent = "Please enter your Admin ID and password.";
      return;
    }

    loginBtn.disabled = true;
    try {
      const res = await fetch("api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, password })
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        loginMsg.textContent = data.error || "Login failed. Please try again.";
        return;
      }

      sessionToken = data.token;
      document.getElementById("adminPass").value = "";
      showPanel(true);
    } catch (err) {
      loginMsg.textContent = "Cannot reach the server. Run 'npm start' and open http://localhost:3000.";
    } finally {
      loginBtn.disabled = false;
    }
  }

  async function logout() {
    try {
      await fetch("api/logout", {
        method: "POST",
        headers: { Authorization: "Bearer " + sessionToken }
      });
    } catch (err) {
      // Ignore network errors on logout; the token is cleared locally anyway.
    }
    sessionToken = null;
    document.getElementById("adminPass").value = "";
    showPanel(false);
  }

  function splitTags(text) {
    return text.split(",").map((t) => t.trim()).filter(Boolean);
  }

  addForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const entry = {
      id: "custom-" + Date.now(),
      custom: true,
      collection: document.getElementById("newCollection").value.trim(),
      book: document.getElementById("newBook").value.trim(),
      narrator: document.getElementById("newNarrator").value.trim(),
      arabic: document.getElementById("newArabic").value.trim(),
      english: document.getElementById("newEnglish").value.trim(),
      topics: splitTags(document.getElementById("newTopic").value)
    };

    if (!entry.collection || !entry.narrator || !entry.english) {
      addMsg.textContent = "Collection, narrator and English text are required.";
      return;
    }

    saveCustom([...loadCustom(), entry]);
    addForm.reset();
    addMsg.textContent = "Hadith saved.";
    refresh();
  });

  loginBtn.addEventListener("click", login);
  logoutBtn.addEventListener("click", logout);
  document.getElementById("adminPass").addEventListener("keydown", (e) => {
    if (e.key === "Enter") login();
  });

  refresh();
})();