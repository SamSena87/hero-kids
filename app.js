const STORAGE_KEY = "herokids_state_v2";

const DEFAULT_STATE = {
  pin: "1234",
  hero: {
    name: "Pequeno Isaac",
    age: 9,
    gender: "Masculino",
    level: 3,
    xp: 110,
    xpToNext: 300,
    coins: 60, // saldo inicial bom para testar a loja/skins
    streak: 1
  },
  pet: {
    name: "Robô",
    fome: 20,
    felicidade: 37,
    energia: 25,
    equippedColor: "default",
    equippedAccessories: []
  },
  missions: [
    { id: 1, title: "Lição de casa", xp: 10, coins: 10, icon: "📘", color: "#dbeafe", status: "todo" },
    { id: 2, title: "Colocar roupa na máquina", xp: 20, coins: 4, icon: "🧺", color: "#d1fae5", status: "todo" },
    { id: 3, title: "Ler um livro", xp: 50, coins: 10, icon: "📖", color: "#e0f2fe", status: "todo" },
    { id: 4, title: "Cuidar do irmão", xp: 30, coins: 6, icon: "👶", color: "#fce7f3", status: "todo" },
    { id: 5, title: "Ajudar no jantar", xp: 60, coins: 12, icon: "🍽️", color: "#fef3c7", status: "todo" },
    { id: 6, title: "Guardar brinquedos", xp: 40, coins: 8, icon: "🧸", color: "#dcfce7", status: "todo" },
    { id: 7, title: "Arrumar a cama", xp: 50, coins: 10, icon: "🛏️", color: "#ffe4e6", status: "todo" }
  ],
  rewards: [
    { id: 1, title: "Cinema em casa", price: 100, icon: "🍿", color: "#ffedd5", redeemed: false },
    { id: 2, title: "Brinquedo pequeno", price: 300, icon: "🎁", color: "#fde68a", redeemed: false },
    { id: 3, title: "Passeio no parque", price: 200, icon: "🌲", color: "#dcfce7", redeemed: false },
    { id: 4, title: "Escolher o jantar", price: 70, icon: "🍕", color: "#fed7aa", redeemed: true },
    { id: 5, title: "1 hora de jogos", price: 100, icon: "🎮", color: "#dbeafe", redeemed: false }
  ],
  skins: [
    { id: "color-gold", name: "Robô Dourado", type: "color", value: "#facc15", stroke: "#b45309", price: 40, icon: "🤖", bg: "#fef9c3", owned: false },
    { id: "color-ninja", name: "Robô Ninja", type: "color", value: "#334155", stroke: "#0f172a", price: 50, icon: "🥷", bg: "#e2e8f0", owned: false },
    { id: "acc-glasses", name: "Óculos Descolado", type: "acc", value: "acc-glasses", price: 25, icon: "😎", bg: "#e0f2fe", owned: false },
    { id: "acc-hat", name: "Chapéu de Festa", type: "acc", value: "acc-hat", price: 20, icon: "🥳", bg: "#f3e8ff", owned: false },
    { id: "acc-cape", name: "Capa de Herói", type: "acc", value: "acc-cape", price: 35, icon: "🦸", bg: "#fee2e2", owned: false }
  ]
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : structuredClone(DEFAULT_STATE);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2400);
}

function spawnHeart() {
  const layer = document.getElementById("hearts-layer");
  const heart = document.createElement("span");
  heart.className = "floating-heart";
  heart.textContent = Math.random() > 0.3 ? "💖" : "✨";
  heart.style.left = `${20 + Math.random() * 60}%`;
  heart.style.bottom = "42px";
  layer.appendChild(heart);
  setTimeout(() => heart.remove(), 1000);
}

function spawnConfetti() {
  const layer = document.getElementById("confetti-layer");
  const colors = ["#69d143", "#facc15", "#f472b6", "#38bdf8", "#fb923c"];
  for (let i = 0; i < 20; i++) {
    const c = document.createElement("span");
    c.className = "confetti";
    c.style.left = `${20 + Math.random() * 60}%`;
    c.style.top = `${25 + Math.random() * 20}%`;
    c.style.background = colors[i % colors.length];
    layer.appendChild(c);
    setTimeout(() => c.remove(), 1100);
  }
}

function jumpRobot() {
  const svg = document.getElementById("robot-svg");
  svg.classList.remove("jump-once");
  void svg.offsetWidth;
  svg.classList.add("jump-once");
}

function applyRobotSkins() {
  const head = document.querySelector('#robot-svg rect[x="24"][y="22"]');
  if (head) {
    const activeColor = state.skins.find((s) => s.type === "color" && s.id === state.pet.equippedColor);
    if (activeColor) {
      head.setAttribute("fill", activeColor.value);
      head.setAttribute("stroke", activeColor.stroke);
    } else {
      head.setAttribute("fill", "#CBD5E1");
      head.setAttribute("stroke", "#64748B");
    }
  }

  ["acc-glasses", "acc-hat", "acc-cape"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.style.display = state.pet.equippedAccessories.includes(id) ? "block" : "none";
    }
  });
}

function renderHero() {
  const h = state.hero;
  document.getElementById("hero-name").textContent = h.name;
  document.getElementById("hero-level-badge").textContent = `Nv ${h.level}`;
  document.getElementById("hero-rank").textContent = `Nível ${h.level} • Aventureiro`;
  document.getElementById("hero-xp-text").textContent = `${h.xp} / ${h.xpToNext} XP`;
  document.getElementById("hero-coins").textContent = h.coins;
  document.getElementById("hero-streak").textContent = h.streak;
  document.getElementById("streak-title").textContent = `${h.streak} dia${h.streak > 1 ? "s" : ""} seguido${h.streak > 1 ? "s" : ""}!`;
  const pct = Math.min(100, Math.round((h.xp / h.xpToNext) * 100));
  document.getElementById("hero-xp-bar").style.width = `${pct}%`;
}

function renderPet() {
  const p = state.pet;
  const avg = (p.fome + p.felicidade + p.energia) / 3;
  const svg = document.getElementById("robot-svg");
  const badge = document.getElementById("pet-status-badge");
  const bubble = document.getElementById("pet-mood-bubble");
  const hint = document.getElementById("pet-hint");

  const mouthSad = document.getElementById("robot-mouth-sad");
  const mouthNeutral = document.getElementById("robot-mouth-neutral");
  const mouthHappy = document.getElementById("robot-mouth-happy");

  svg.classList.remove("state-sad", "state-ok", "state-happy");
  badge.classList.remove("sad", "ok", "happy");
  mouthSad.style.display = "none";
  mouthNeutral.style.display = "none";
  mouthHappy.style.display = "none";

  if (avg >= 70) {
    svg.classList.add("state-happy");
    badge.classList.add("happy");
    badge.textContent = "Feliz!";
    bubble.textContent = "😄";
    mouthHappy.style.display = "block";
    hint.textContent = "Seu Robô está super feliz com você!";
    hint.style.color = "#15803d";
  } else if (avg >= 40) {
    svg.classList.add("state-ok");
    badge.classList.add("ok");
    badge.textContent = "Bem";
    bubble.textContent = "🙂";
    mouthNeutral.style.display = "block";
    hint.textContent = "Dê carinho ou complete uma missão!";
    hint.style.color = "#b45309";
  } else {
    svg.classList.add("state-sad");
    badge.classList.add("sad");
    badge.textContent = "Triste";
    bubble.textContent = "😢";
    mouthSad.style.display = "block";
    hint.textContent = "Complete uma missão para alegrar seu mascote!";
    hint.style.color = "#dc2626";
  }

  document.getElementById("stat-fome-val").textContent = `${p.fome}%`;
  document.getElementById("stat-fome-bar").style.width = `${p.fome}%`;
  document.getElementById("stat-feliz-val").textContent = `${p.felicidade}%`;
  document.getElementById("stat-feliz-bar").style.width = `${p.felicidade}%`;
  document.getElementById("stat-energia-val").textContent = `${p.energia}%`;
  document.getElementById("stat-energia-bar").style.width = `${p.energia}%`;

  const feedBtn = document.getElementById("btn-alimentar");
  feedBtn.disabled = state.hero.coins < 5 || (p.fome >= 100 && p.energia >= 100);

  applyRobotSkins();
}

function renderMissions() {
  const container = document.getElementById("missions-list");
  container.innerHTML = "";

  state.missions.forEach((m) => {
    const card = document.createElement("div");
    card.className = "mission-card";

    let btnClass = "todo";
    let btnLabel = "Concluir";
    let disabled = "";
    if (m.status === "pending") {
      btnClass = "pending";
      btnLabel = "Aguardando pais";
      disabled = "disabled";
    } else if (m.status === "done") {
      btnClass = "done";
      btnLabel = "Aprovada ✓";
      disabled = "disabled";
    }

    card.innerHTML = `
      <div class="mission-icon" style="background:${m.color}">${m.icon}</div>
      <div class="mission-info">
        <div class="mission-title">${m.title}</div>
        <div class="mission-meta">+${m.xp} XP • +${m.coins} moedas</div>
      </div>
      <button class="btn-mission ${btnClass}" data-id="${m.id}" ${disabled}>${btnLabel}</button>
    `;
    container.appendChild(card);
  });

  container.querySelectorAll(".btn-mission.todo").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const mission = state.missions.find((x) => x.id === id);
      if (!mission) return;
      mission.status = "pending";
      state.pet.felicidade = Math.min(100, state.pet.felicidade + 8);
      saveState();
      renderPet();
      renderMissions();
      jumpRobot();
      spawnConfetti();
      showToast("Missão enviada para aprovação dos pais! 🎉");
    });
  });
}

function renderShop() {
  const rewardsGrid = document.getElementById("rewards-grid");
  rewardsGrid.innerHTML = "";

  state.rewards.forEach((r) => {
    const card = document.createElement("div");
    card.className = "shop-card";
    const canBuy = state.hero.coins >= r.price;

    let btnHtml = "";
    if (r.redeemed) {
      btnHtml = `<button class="btn-shop redeemed" disabled>Resgatado ✓</button>`;
    } else if (canBuy) {
      btnHtml = `<button class="btn-shop buy" data-reward="${r.id}">Resgatar</button>`;
    } else {
      btnHtml = `<button class="btn-shop disabled" disabled>Moedas insuf.</button>`;
    }

    card.innerHTML = `
      <div class="shop-icon" style="background:${r.color}">${r.icon}</div>
      <div class="shop-title">${r.title}</div>
      <div class="shop-price">🪙 ${r.price}</div>
      ${btnHtml}
    `;
    rewardsGrid.appendChild(card);
  });

  rewardsGrid.querySelectorAll("[data-reward]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const r = state.rewards.find((x) => x.id === Number(btn.dataset.reward));
      if (!r || r.redeemed || state.hero.coins < r.price) return;
      state.hero.coins -= r.price;
      r.redeemed = true;
      saveState();
      renderHero();
      renderPet();
      renderShop();
      spawnConfetti();
      showToast(`Prêmio "${r.title}" resgatado! 🎉`);
    });
  });

  const skinsGrid = document.getElementById("skins-grid");
  skinsGrid.innerHTML = "";

  state.skins.forEach((s) => {
    const card = document.createElement("div");
    card.className = "shop-card";
    const isEquipped =
      s.type === "color"
        ? state.pet.equippedColor === s.id
        : state.pet.equippedAccessories.includes(s.value);
    const canBuy = state.hero.coins >= s.price;

    let btnHtml = "";
    if (s.owned) {
      btnHtml = isEquipped
        ? `<button class="btn-shop equipped" data-skin-toggle="${s.id}">Equipado ✓</button>`
        : `<button class="btn-shop equip" data-skin-toggle="${s.id}">Equipar</button>`;
    } else if (canBuy) {
      btnHtml = `<button class="btn-shop buy" data-skin-buy="${s.id}">Comprar</button>`;
    } else {
      btnHtml = `<button class="btn-shop disabled" disabled>Moedas insuf.</button>`;
    }

    card.innerHTML = `
      <div class="shop-icon" style="background:${s.bg}">${s.icon}</div>
      <div class="shop-title">${s.name}</div>
      <div class="shop-price">${s.owned ? "Adquirido" : `🪙 ${s.price}`}</div>
      ${btnHtml}
    `;
    skinsGrid.appendChild(card);
  });

  skinsGrid.querySelectorAll("[data-skin-buy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const s = state.skins.find((x) => x.id === btn.dataset.skinBuy);
      if (!s || s.owned || state.hero.coins < s.price) return;
      state.hero.coins -= s.price;
      s.owned = true;
      if (s.type === "color") {
        state.pet.equippedColor = s.id;
      } else if (!state.pet.equippedAccessories.includes(s.value)) {
        state.pet.equippedAccessories.push(s.value);
      }
      saveState();
      renderAll();
      jumpRobot();
      spawnConfetti();
      showToast(`${s.name} equipado no Robô! ✨`);
    });
  });

  skinsGrid.querySelectorAll("[data-skin-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const s = state.skins.find((x) => x.id === btn.dataset.skinToggle);
      if (!s || !s.owned) return;
      if (s.type === "color") {
        state.pet.equippedColor = state.pet.equippedColor === s.id ? "default" : s.id;
      } else {
        const idx = state.pet.equippedAccessories.indexOf(s.value);
        if (idx >= 0) state.pet.equippedAccessories.splice(idx, 1);
        else state.pet.equippedAccessories.push(s.value);
      }
      saveState();
      renderPet();
      renderShop();
      jumpRobot();
    });
  });
}

function renderAll() {
  renderHero();
  renderPet();
  renderMissions();
  renderShop();
}

// EVENTOS
document.getElementById("btn-carinho").addEventListener("click", () => {
  state.pet.felicidade = Math.min(100, state.pet.felicidade + 12);
  saveState();
  renderPet();
  jumpRobot();
  spawnHeart();
  spawnHeart();
  showToast("O Robô adorou o carinho! 💖");
});

document.getElementById("btn-alimentar").addEventListener("click", () => {
  if (state.hero.coins < 5) {
    showToast("Moedas insuficientes! Complete missões.");
    return;
  }
  state.hero.coins -= 5;
  state.pet.fome = Math.min(100, state.pet.fome + 25);
  state.pet.energia = Math.min(100, state.pet.energia + 20);
  state.pet.felicidade = Math.min(100, state.pet.felicidade + 10);
  saveState();
  renderAll();
  jumpRobot();
  spawnHeart();
  showToast("Yummy! Robô recarregado! ⚡");
});

document.querySelectorAll(".seg-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".seg-tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(`tab-${tab.dataset.tab}`).classList.add("active");
  });
});

document.getElementById("btn-toggle-mode").addEventListener("click", () => {
  showToast("Modo Pais com PIN entra na Parte 3!");
});

renderAll();
