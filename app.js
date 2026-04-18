const API = "https://equran.id/api";

const app = document.getElementById("app");
const backBtn = document.getElementById("backBtn");
const searchInput = document.getElementById("search");
const themeBtn = document.getElementById("themeBtn");

let surahList = [];
const player = new Audio();

let current = {
  surah: null,
  ayah: null
};

/* =====================
   UTILITY (IMPORTANT FIX)
===================== */
function closeKeyboard() {
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
}

/* =====================
   LOAD LIST
===================== */
async function loadList() {
  const res = await fetch(`${API}/surat`);
  surahList = await res.json();
  renderHome();
}

/* =====================
   HOME
===================== */
function renderHome(list = surahList) {
  app.innerHTML = "";
  backBtn.classList.add("hidden");

  list.forEach(s => {
    const div = document.createElement("div");
    div.className = "surah";
    div.textContent = `${s.nomor}. ${s.nama_latin}`;

    div.onclick = () => {
      closeKeyboard(); // 🔥 FIX ZOOM / KEYBOARD STUCK
      openSurah(s.nomor);
    };

    app.appendChild(div);
  });
}

/* =====================
   OPEN SURAH
===================== */
async function openSurah(id) {
  closeKeyboard(); // 🔥 FIX ZOOM / MOBILE VIEWPORT ISSUE
  backBtn.classList.remove("hidden");

  const res = await fetch(`${API}/surat/${id}`);
  const data = await res.json();

  app.innerHTML = `<h2>${data.nama_latin}</h2>`;

  data.ayat.forEach((a, i) => {
    const ayah = i + 1;

    const el = document.createElement("div");
    el.className = "ayah";
    el.id = `a${ayah}`;

    el.innerHTML = `
      <div class="ayah-top">
        <div class="ayah-number">Ayat ${ayah}</div>

        <button class="play-btn" onclick="toggleAudio(event,${id},${ayah})">
          ▶
        </button>
      </div>

      <div class="arab">${a.ar}</div>
      <div class="latin">${a.tr}</div>
      <div class="translate">${a.idn}</div>
    `;

    el.onclick = () => highlight(el);
    app.appendChild(el);
  });
}

/* =====================
   AUDIO FIX
===================== */
function toggleAudio(e, surah, ayah) {
  e.stopPropagation();

  const s = String(surah).padStart(3, "0");
  const a = String(ayah).padStart(3, "0");

  const url = `https://everyayah.com/data/Alafasy_128kbps/${s}${a}.mp3`;

  if (current.surah === surah && current.ayah === ayah) {
    if (player.paused) {
      player.play();
    } else {
      player.pause();
    }
    updateButtons();
    return;
  }

  player.pause();
  player.currentTime = 0;

  player.src = url;
  player.play();

  current = { surah, ayah };

  highlight(document.getElementById(`a${ayah}`));
  updateButtons();

  player.onended = () => {
    const next = ayah + 1;
    if (document.getElementById(`a${next}`)) {
      toggleAudio(new Event("click"), surah, next);
    }
  };
}

/* =====================
   BUTTON STATE
===================== */
function updateButtons() {
  document.querySelectorAll(".play-btn").forEach(btn => {
    btn.textContent = "▶";
  });

  if (current.ayah) {
    const active = document.querySelector(`#a${current.ayah} .play-btn`);
    if (active) {
      active.textContent = player.paused ? "▶" : "⏸";
    }
  }
}

/* =====================
   HIGHLIGHT
===================== */
function highlight(el) {
  document.querySelectorAll(".ayah").forEach(x =>
    x.classList.remove("active")
  );
  el.classList.add("active");
}

/* =====================
   SEARCH
===================== */
searchInput.oninput = e => {
  const q = e.target.value.toLowerCase();

  renderHome(
    surahList.filter(s =>
      s.nama_latin.toLowerCase().includes(q)
    )
  );
};

/* =====================
   NAVIGATION
===================== */
backBtn.onclick = () => {
  closeKeyboard(); // 🔥 FIX IMPORTANT
  player.pause();
  renderHome();
};

themeBtn.onclick = () => {
  document.body.classList.toggle("dark");
};

/* =====================
   OPTIONAL UX FIX (mobile focus behavior)
===================== */
searchInput.onfocus = () => {
  document.body.style.overflow = "hidden";
};

searchInput.onblur = () => {
  document.body.style.overflow = "";
};

/* INIT */
loadList();
