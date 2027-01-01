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
    coins: 60,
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
let isParentMode = false;
let xpChartInstance = null;
let coinsChartInstance = null;

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2400);
}

function spawnHeart() {
  const layer = document.getElementById("hearts-layer");
  if (!layer) return;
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
  if (!layer) return;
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
  const el = document.getElementById("robot-img");
  if (!el) return;
  el.classList.remove("robot-jump");
  void el.offsetWidth;
  el.classList.add("robot-jump");
  setTimeout(() => el.classList.remove("robot-jump"), 500);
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
  const img = document.getElementById("robot-img");
  const badge = document.getElementById("pet-status-badge");
  const bubble = document.getElementById("pet-mood-bubble");
  const hint = document.getElementById("pet-hint");

  if (badge) badge.classList.remove("sad", "ok", "happy");

  if (avg >= 70) {
    if (badge) { badge.classList.add("happy"); badge.textContent = "Feliz!"; }
    if (bubble) bubble.textContent = "😄";
    if (hint) { hint.textContent = "Seu Robô está super feliz com você!"; hint.style.color = "#15803d"; }
    if (img) img.style.filter = "none";
  } else if (avg >= 40) {
    if (badge) { badge.classList.add("ok"); badge.textContent = "Bem"; }
    if (bubble) bubble.textContent = "🙂";
    if (hint) { hint.textContent = "Dê carinho ou complete uma missão!"; hint.style.color = "#b45309"; }
    if (img) img.style.filter = "none";
  } else {
    if (badge) { badge.classList.add("sad"); badge.textContent = "Triste"; }
    if (bubble) bubble.textContent = "😢";
    if (hint) { hint.textContent = "Complete uma missão para alegrar seu mascote!"; hint.style.color = "#dc2626"; }
    if (img) img.style.filter = "grayscale(0.35) brightness(0.95)";
  }

  document.getElementById("stat-fome-val").textContent = `${p.fome}%`;
  document.getElementById("stat-fome-bar").style.width = `${p.fome}%`;
  document.getElementById("stat-feliz-val").textContent = `${p.felicidade}%`;
  document.getElementById("stat-feliz-bar").style.width = `${p.felicidade}%`;
  document.getElementById("stat-energia-val").textContent = `${p.energia}%`;
  document.getElementById("stat-energia-bar").style.width = `${p.energia}%`;

  const feedBtn = document.getElementById("btn-alimentar");
  if (feedBtn) feedBtn.disabled = state.hero.coins < 5 || (p.fome >= 100 && p.energia >= 100);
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

function openModal(id) {
  document.getElementById(id).classList.add("open");
}

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

function setMode(parent) {
  isParentMode = parent;
  document.getElementById("view-crianca").classList.toggle("active", !parent);
  document.getElementById("view-pais").classList.toggle("active", parent);
  const btn = document.getElementById("btn-toggle-mode");
  btn.innerHTML = parent ? "<span>👧</span> Modo Criança" : "<span>🛡️</span> Modo Pais";
  if (parent) renderParent();
}

function renderParent() {
  const h = state.hero;
  document.getElementById("parent-hero-name").textContent = h.name;
  document.getElementById("parent-hero-meta").textContent = `Nível ${h.level} • ${h.coins} moedas • ${h.age} anos • ${h.gender}`;

  const pending = state.missions.filter((m) => m.status === "pending");
  const badge = document.getElementById("pending-badge");
  badge.textContent = pending.length;
  badge.style.display = pending.length > 0 ? "inline-block" : "none";

  const appList = document.getElementById("approval-list");
  appList.innerHTML = "";
  if (pending.length === 0) {
    appList.innerHTML = `<div class="card empty-card"><p class="muted">Nenhuma missão aguardando 🎉</p></div>`;
  } else {
    pending.forEach((m) => {
      const card = document.createElement("div");
      card.className = "mission-card";
      card.innerHTML = `
        <div class="mission-icon" style="background:${m.color}">${m.icon}</div>
        <div class="mission-info">
          <div class="mission-title">${m.title}</div>
          <div class="mission-meta">+${m.xp} XP • +${m.coins} moedas</div>
        </div>
        <div class="icon-actions">
          <button class="btn-icon danger" data-reject="${m.id}" title="Recusar">✕</button>
          <button class="btn-icon success" data-approve="${m.id}" title="Aprovar">✓</button>
        </div>
      `;
      appList.appendChild(card);
    });
  }

  appList.querySelectorAll("[data-approve]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const m = state.missions.find((x) => x.id === Number(btn.dataset.approve));
      if (!m) return;
      m.status = "done";
      state.hero.coins += m.coins;
      state.hero.xp += m.xp;
      while (state.hero.xp >= state.hero.xpToNext) {
        state.hero.xp -= state.hero.xpToNext;
        state.hero.level += 1;
        state.hero.xpToNext += 100;
        showToast(`🎉 Subiu para o Nível ${state.hero.level}!`);
      }
      state.pet.felicidade = Math.min(100, state.pet.felicidade + 12);
      state.pet.energia = Math.min(100, state.pet.energia + 5);
      saveState();
      renderAll();
      renderParent();
      spawnConfetti();
      showToast(`"${m.title}" aprovada! +${m.coins} moedas`);
    });
  });

  appList.querySelectorAll("[data-reject]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const m = state.missions.find((x) => x.id === Number(btn.dataset.reject));
      if (!m) return;
      m.status = "todo";
      saveState();
      renderMissions();
      renderParent();
      showToast(`"${m.title}" voltou para a lista.`);
    });
  });

  const pmList = document.getElementById("parent-missions-list");
  pmList.innerHTML = "";
  state.missions.forEach((m) => {
    const card = document.createElement("div");
    card.className = "mission-card";
    card.innerHTML = `
      <div class="mission-icon" style="background:${m.color}">${m.icon}</div>
      <div class="mission-info">
        <div class="mission-title">${m.title}</div>
        <div class="mission-meta">${m.xp} XP • ${m.coins} moedas</div>
      </div>
      <div class="icon-actions">
        <button class="btn-icon" data-edit-m="${m.id}">✏️</button>
        <button class="btn-icon danger" data-del-m="${m.id}">🗑️</button>
      </div>
    `;
    pmList.appendChild(card);
  });

  pmList.querySelectorAll("[data-edit-m]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const m = state.missions.find((x) => x.id === Number(btn.dataset.editM));
      if (!m) return;
      document.getElementById("modal-mission-title").textContent = "Editar Missão";
      document.getElementById("edit-mission-id").value = m.id;
      document.getElementById("edit-mission-title").value = m.title;
      document.getElementById("edit-mission-icon").value = m.icon;
      document.getElementById("edit-mission-xp").value = m.xp;
      document.getElementById("edit-mission-coins").value = m.coins;
      openModal("modal-mission");
    });
  });

  pmList.querySelectorAll("[data-del-m]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.missions = state.missions.filter((x) => x.id !== Number(btn.dataset.delM));
      saveState();
      renderMissions();
      renderParent();
      showToast("Missão removida.");
    });
  });

  const prList = document.getElementById("parent-rewards-list");
  prList.innerHTML = "";
  state.rewards.forEach((r) => {
    const card = document.createElement("div");
    card.className = "shop-card";
    card.innerHTML = `
      <div class="shop-icon" style="background:${r.color}">${r.icon}</div>
      <div class="shop-title">${r.title}</div>
      <div class="shop-price">🪙 ${r.price}</div>
      <div class="muted" style="font-size:11px;">${r.redeemed ? "Resgatado" : "Disponível"}</div>
      <div class="icon-actions" style="margin-top:4px;">
        <button class="btn-icon" data-edit-r="${r.id}">✏️</button>
        ${r.redeemed ? `<button class="btn-icon success" data-reset-r="${r.id}" title="Reativar">↺</button>` : ""}
        <button class="btn-icon danger" data-del-r="${r.id}">🗑️</button>
      </div>
    `;
    prList.appendChild(card);
  });

  prList.querySelectorAll("[data-edit-r]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const r = state.rewards.find((x) => x.id === Number(btn.dataset.editR));
      if (!r) return;
      document.getElementById("modal-reward-title").textContent = "Editar Prêmio";
      document.getElementById("edit-reward-id").value = r.id;
      document.getElementById("edit-reward-title").value = r.title;
      document.getElementById("edit-reward-icon").value = r.icon;
      document.getElementById("edit-reward-price").value = r.price;
      openModal("modal-reward");
    });
  });

  prList.querySelectorAll("[data-reset-r]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const r = state.rewards.find((x) => x.id === Number(btn.dataset.resetR));
      if (!r) return;
      r.redeemed = false;
      saveState();
      renderShop();
      renderParent();
      showToast("Prêmio disponível novamente!");
    });
  });

  prList.querySelectorAll("[data-del-r]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.rewards = state.rewards.filter((x) => x.id !== Number(btn.dataset.delR));
      saveState();
      renderShop();
      renderParent();
      showToast("Prêmio removido.");
    });
  });
}

function renderProgress() {
 const avatarSvg = `
  <div class="board-avatar" style="left:${current.left}%; top:${current.top}%;">
    <img src="assets/isaac-heroi.jpeg" alt="Pequeno Isaac" style="width: 48px; height: 48px; object-fit: contain; border-radius: 50%;" />
  </div>
`;

  const nodes = [
    { left: 22, top: 82, label: "1" },
    { left: 38, top: 88, label: "2" },
    { left: 56, top: 87, label: "3" },
    { left: 75, top: 80, label: "4" },
    { left: 82, top: 62, label: "5" },
    { left: 66, top: 53, label: "6" },
    { left: 55, top: 43, label: "7" },
    { left: 42, top: 37, label: "8" },
    { left: 34, top: 48, label: "9" },
    { left: 21, top: 43, label: "🏆" }
  ];

  const currentIdx = Math.max(0, Math.min(9, h.level - 1));
  const current = nodes[currentIdx];

  const pinsHtml = nodes
    .map((n, i) => {
      const classes = ["board-pin"];
      if (i < currentIdx) classes.push("done");
      if (i === currentIdx) classes.push("current");
      if (i === 9) classes.push("goal");
      return `<div class="${classes.join(" ")}" style="left:${n.left}%; top:${n.top}%;">${n.label}</div>`;
    })
    .join("");

  const avatarSvg = `
    <div class="board-avatar" style="left:${current.left}%; top:${current.top}%;">
      <svg viewBox="0 0 80 80" width="44" height="44" aria-label="Avatar do herói">
        <path d="M22 50 L14 74 L66 74 L58 50 Z" fill="#22C55E" stroke="#14532D" stroke-width="2.5"/>
        <rect x="27" y="46" width="26" height="24" rx="10" fill="#2563EB" stroke="#1E293B" stroke-width="2.5"/>
        <polygon points="40,51 35,59 40,59 38,65 45,56 40,56" fill="#FACC15"/>
        <circle cx="40" cy="31" r="16" fill="#F6C8A4" stroke="#1E293B" stroke-width="2.5"/>
        <path d="M24 30 C24 14, 56 14, 56 30 C52 22, 44 21, 40 24 C34 20, 28 23, 24 30 Z" fill="#5C3A21"/>
        <circle cx="34" cy="32" r="2.3" fill="#1F2937"/>
        <circle cx="46" cy="32" r="2.3" fill="#1F2937"/>
        <path d="M35 39 Q40 43 45 39" fill="none" stroke="#9A3412" stroke-width="2.2" stroke-linecap="round"/>
      </svg>
    </div>
  `;

  wrap.innerHTML = pinsHtml + avatarSvg;

  document.getElementById("trail-xp-label").textContent = `${h.xp} / ${h.xpToNext} XP`;
  document.getElementById("trail-goal").textContent = `Nível ${h.level} • Meta: Nível 10`;

  if (typeof Chart === "undefined") return;
  const labels = ["Sex", "Sáb", "Dom", "Seg", "Ter", "Qua", "Qui"];
  const xpData = [0, 0, 0, 0, 0, Math.round(h.xp * 0.6), h.xp];
  const coinsData = [0, 0, 0, 0, 0, Math.round(h.coins * 0.7), h.coins];

  const xpCanvas = document.getElementById("chart-xp");
  const coinsCanvas = document.getElementById("chart-coins");
  if (xpChartInstance) xpChartInstance.destroy();
  if (coinsChartInstance) coinsChartInstance.destroy();

  xpChartInstance = new Chart(xpCanvas, {
    type: "line",
    data: {
      labels,
      datasets: [{
        data: xpData,
        borderColor: "#69d143",
        backgroundColor: "rgba(105, 209, 67, 0.2)",
        fill: true,
        tension: 0.35,
        pointRadius: 3
      }]
    },
    options: {
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true } }
    }
  });

  coinsChartInstance = new Chart(coinsCanvas, {
    type: "line",
    data: {
      labels,
      datasets: [{
        data: coinsData,
        borderColor: "#f59e0b",
        backgroundColor: "rgba(245, 158, 11, 0.2)",
        fill: true,
        tension: 0.35,
        pointRadius: 3
      }]
    },
    options: {
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true } }
    }
  });
}

// EVENTOS MODO CRIANÇA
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

// ALTERNAR MODO CRIANÇA / MODO PAIS
document.getElementById("btn-toggle-mode").addEventListener("click", () => {
  if (isParentMode) {
    setMode(false);
  } else {
    document.getElementById("input-pin").value = "";
    openModal("modal-pin");
    setTimeout(() => document.getElementById("input-pin").focus(), 100);
  }
});

document.getElementById("btn-pin-cancel").addEventListener("click", () => closeModal("modal-pin"));
document.getElementById("btn-pin-confirm").addEventListener("click", () => {
  const val = document.getElementById("input-pin").value.trim();
  if (val === state.pin) {
    closeModal("modal-pin");
    setMode(true);
  } else {
    showToast("PIN incorreto!");
  }
});

// ABAS DO MODO PAIS
document.querySelectorAll(".parent-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".parent-tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".ptab-panel").forEach((p) => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(`ptab-${tab.dataset.ptab}`).classList.add("active");
    if (tab.dataset.ptab === "progresso") setTimeout(renderProgress, 50);
  });
});

// EDITAR PERFIL
document.getElementById("btn-edit-profile").addEventListener("click", () => {
  document.getElementById("edit-hero-name").value = state.hero.name;
  document.getElementById("edit-hero-age").value = state.hero.age;
  document.getElementById("edit-hero-gender").value = state.hero.gender;
  document.getElementById("edit-parent-pin").value = state.pin;
  openModal("modal-profile");
});
document.getElementById("btn-profile-cancel").addEventListener("click", () => closeModal("modal-profile"));
document.getElementById("btn-profile-save").addEventListener("click", () => {
  state.hero.name = document.getElementById("edit-hero-name").value.trim() || "Pequeno Isaac";
  state.hero.age = Number(document.getElementById("edit-hero-age").value) || 9;
  state.hero.gender = document.getElementById("edit-hero-gender").value;
  const newPin = document.getElementById("edit-parent-pin").value.trim();
  if (/^\d{4}$/.test(newPin)) state.pin = newPin;
  saveState();
  closeModal("modal-profile");
  renderHero();
  renderParent();
  showToast("Perfil atualizado!");
});

// NOVA / SALVAR MISSÃO
document.getElementById("btn-new-mission").addEventListener("click", () => {
  document.getElementById("modal-mission-title").textContent = "Nova Missão";
  document.getElementById("edit-mission-id").value = "";
  document.getElementById("edit-mission-title").value = "";
  document.getElementById("edit-mission-icon").value = "⭐";
  document.getElementById("edit-mission-xp").value = 20;
  document.getElementById("edit-mission-coins").value = 10;
  openModal("modal-mission");
});
document.getElementById("btn-mission-cancel").addEventListener("click", () => closeModal("modal-mission"));
document.getElementById("btn-mission-save").addEventListener("click", () => {
  const id = document.getElementById("edit-mission-id").value;
  const title = document.getElementById("edit-mission-title").value.trim();
  if (!title) return showToast("Digite o título da missão!");
  const icon = document.getElementById("edit-mission-icon").value.trim() || "⭐";
  const xp = Math.max(1, Number(document.getElementById("edit-mission-xp").value) || 10);
  const coins = Math.max(1, Number(document.getElementById("edit-mission-coins").value) || 5);

  if (id) {
    const m = state.missions.find((x) => x.id === Number(id));
    if (m) Object.assign(m, { title, icon, xp, coins });
  } else {
    state.missions.push({ id: Date.now(), title, icon, xp, coins, color: "#e0f2fe", status: "todo" });
  }
  saveState();
  closeModal("modal-mission");
  renderMissions();
  renderParent();
  showToast("Missão salva!");
});

// NOVO / SALVAR PRÊMIO
document.getElementById("btn-new-reward").addEventListener("click", () => {
  document.getElementById("modal-reward-title").textContent = "Novo Prêmio";
  document.getElementById("edit-reward-id").value = "";
  document.getElementById("edit-reward-title").value = "";
  document.getElementById("edit-reward-icon").value = "🎁";
  document.getElementById("edit-reward-price").value = 50;
  openModal("modal-reward");
});
document.getElementById("btn-reward-cancel").addEventListener("click", () => closeModal("modal-reward"));
document.getElementById("btn-reward-save").addEventListener("click", () => {
  const id = document.getElementById("edit-reward-id").value;
  const title = document.getElementById("edit-reward-title").value.trim();
  if (!title) return showToast("Digite o nome do prêmio!");
  const icon = document.getElementById("edit-reward-icon").value.trim() || "🎁";
  const price = Math.max(1, Number(document.getElementById("edit-reward-price").value) || 50);

  if (id) {
    const r = state.rewards.find((x) => x.id === Number(id));
    if (r) Object.assign(r, { title, icon, price });
  } else {
    state.rewards.push({ id: Date.now(), title, icon, price, color: "#fef3c7", redeemed: false });
  }
  saveState();
  closeModal("modal-reward");
  renderShop();
  renderParent();
  showToast("Prêmio salvo!");
});

// REGISTRO DO SERVICE WORKER (PWA)
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
// Faz o Robô piscar os olhinhos aleatoriamente
function startRobotBlink() {
  const img = document.getElementById("robot-img");
  if (!img) return;

  // Pré-carrega a imagem para não dar atraso na primeira piscada
  const blinkPreload = new Image();
  blinkPreload.src = "assets/robo-piscando.jpeg";

  setInterval(() => {
    if (document.hidden) return;
    img.src = "assets/robo-piscando.jpeg";
    setTimeout(() => {
      img.src = "assets/robo-mascote.jpeg";
    }, 180);
  }, 4000);
}

startRobotBlink();
renderAll();
