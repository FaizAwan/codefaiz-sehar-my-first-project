(() => {
  // ---- Slideshow data (edit to suit your collections) ----
  const collections = [
    { title: "Sahih al-Bukhari", desc: "Authentic narrations compiled by Imam al-Bukhari.", href: "#home" },
    { title: "Sahih Muslim", desc: "A renowned collection of sound Hadith.", href: "#home" },
    { title: "Riyad as-Salihin", desc: "Gardens of the Righteous for daily reflection.", href: "#home" }
  ];

  const slidesEl = document.getElementById("slides");
  const dotsEl = document.getElementById("dots");
  const playPauseBtn = document.getElementById("playPause");
  let index = 0;
  let timer = null;
  let playing = true;
  const INTERVAL = 4000;

  // Build slides and dots
  collections.forEach((c, i) => {
    const slide = document.createElement("div");
    slide.className = "slide";
    slide.innerHTML = `<h3>${c.title}</h3><p>${c.desc}</p><a class="go" href="${c.href}">Open collection</a>`;
    slidesEl.appendChild(slide);

    const dot = document.createElement("button");
    dot.className = "dot";
    dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
    dot.addEventListener("click", () => { show(i); restart(); });
    dotsEl.appendChild(dot);
  });

  const slides = slidesEl.querySelectorAll(".slide");
  const dots = dotsEl.querySelectorAll(".dot");

  function show(i) {
    index = (i + collections.length) % collections.length;
    slides.forEach((s, n) => {
      s.classList.toggle("active", n === index);
      s.classList.toggle("prev-slide", n < index);
    });
    dots.forEach((d, n) => d.classList.toggle("active", n === index));
  }

  function next() { show(index + 1); }
  function prev() { show(index - 1); }

  function start() {
    timer = setInterval(next, INTERVAL);
    playing = true;
    playPauseBtn.textContent = "Pause";
  }
  function stop() {
    clearInterval(timer);
    playing = false;
    playPauseBtn.textContent = "Play";
  }
  function restart() { if (playing) { stop(); start(); } }

  document.getElementById("nextBtn").addEventListener("click", () => { next(); restart(); });
  document.getElementById("prevBtn").addEventListener("click", () => { prev(); restart(); });
  playPauseBtn.addEventListener("click", () => (playing ? stop() : start()));

  show(0);
  start();

  // ---- Admin login (checked on the server via /api/login) ----
  const loginBox = document.getElementById("loginBox");
  const adminPanel = document.getElementById("adminPanel");
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const loginMsg = document.getElementById("loginMsg");

  // Session token is kept in memory only (not localStorage), so it clears on reload.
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

  loginBtn.addEventListener("click", login);
  logoutBtn.addEventListener("click", logout);
  document.getElementById("adminPass").addEventListener("keydown", (e) => {
    if (e.key === "Enter") login();
  });
})();