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

  // ---- Admin login (client-side preview only) ----
  // NOTE: Real credential checks must happen on a server. This is a demo gate.
  const ADMIN_ID = "3366408";
  const ADMIN_PASS = "3366408";

  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const loginMsg = document.getElementById("loginMsg");

  loginBtn.addEventListener("click", () => {
    const id = document.getElementById("adminId").value.trim();
    const pass = document.getElementById("adminPass").value;
    if (id === ADMIN_ID && pass === ADMIN_PASS) {
      loginMsg.textContent = "";
      document.getElementById("loginBox").classList.add("hidden");
      document.getElementById("adminPanel").classList.remove("hidden");
    } else {
      loginMsg.textContent = "Invalid Admin ID or password.";
    }
  });

  logoutBtn.addEventListener("click", () => {
    document.getElementById("adminPanel").classList.add("hidden");
    document.getElementById("loginBox").classList.remove("hidden");
    document.getElementById("adminPass").value = "";
  });
})();