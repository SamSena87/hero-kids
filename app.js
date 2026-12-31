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

let isParentMode = false;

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

  // Fila de Aprovação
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

  // Gerenciar Missões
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

  // Gerenciar Loja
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

// Alternar Modo Criança / Modo Pais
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

// Abas do Modo Pais
document.querySelectorAll(".parent-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".parent-tab").forEach((t) => t.classList.remove("active"));
    document.querySelectorAll(".ptab-panel").forEach((p) => p.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(`ptab-${tab.dataset.ptab}`).classList.add("active");
  });
});

// Editar Perfil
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

// Nova / Salvar Missão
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

// Novo / Salvar Prêmio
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
let xpChartInstance = null;
let coinsChartInstance = null;

function renderProgress() {
  const h = state.hero;
  const wrap = document.getElementById("hero-trail-board");
  if (!wrap) return;

  // Coordenadas em % sobre a estrada de tabuleiro-bg.jpeg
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

  // Mantém os gráficos de XP e Moedas logo abaixo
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

  // Casa atual baseada no nível (limitado de 1 a 10)
  const currentIdx = Math.max(0, Math.min(9, h.level - 1));
  const current = nodes[currentIdx];

  // Caminho da estrada em curva
  const roadPath =
    "M 38 248 C 85 278, 155 276, 200 248 C 258 212, 260 174, 196 164 C 122 152, 54 148, 76 118 C 98 86, 175 72, 276 102";

  // SVG das casas coloridas
  const nodesSvg = nodes
    .map((n, i) => {
      const done = i < currentIdx;
      const isGoal = i === 9;
      const fill = done ? "#f59e0b" : isGoal ? "#fef08a" : n.color;
      const stroke = i === currentIdx ? "#ffffff" : "#1e293b";
      const sw = i === currentIdx ? 3.5 : 2;
      return `
        <g>
          <ellipse cx="${n.x}" cy="${n.y + 4}" rx="17" ry="12" fill="rgba(0,0,0,0.18)"/>
          <ellipse cx="${n.x}" cy="${n.y}" rx="17" ry="12" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
          <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" font-size="${isGoal ? 13 : 11}" font-weight="800" fill="${done || !isGoal ? "#fff" : "#854d0e"}" font-family="Fredoka, sans-serif">${n.label}</text>
        </g>
      `;
    })
    .join("");

  // Mini cenário (montanhas, nuvens, casinhas e árvores)
  wrap.innerHTML = `
    <svg class="board-svg" viewBox="0 0 320 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Tabuleiro da Trilha do Herói">
      <!-- Céu -->
      <rect width="320" height="145" fill="#67c7f9"/>
      <!-- Nuvens -->
      <g fill="#ffffff" opacity="0.9">
        <circle cx="52" cy="36" r="14"/><circle cx="68" cy="30" r="18"/><circle cx="88" cy="36" r="14"/>
        <circle cx="242" cy="28" r="12"/><circle cx="256" cy="24" r="15"/><circle cx="272" cy="29" r="11"/>
      </g>
      <!-- Montanhas -->
      <polygon points="0,120 48,62 98,120" fill="#1e3a5f"/>
      <polygon points="62,120 128,48 194,120" fill="#172554"/>
      <polygon points="168,120 232,58 296,120" fill="#1e3a5f"/>
      <polygon points="246,120 304,68 320,120" fill="#172554"/>

      <!-- Colinas verdes -->
      <ellipse cx="90" cy="145" rx="140" ry="60" fill="#4ade80"/>
      <ellipse cx="240" cy="155" rx="135" ry="62" fill="#22c55e"/>
      <rect y="140" width="320" height="160" fill="#4ade80"/>
      <ellipse cx="160" cy="290" rx="200" ry="50" fill="#22c55e" opacity="0.55"/>

      <!-- Casinha 1 (esquerda) -->
      <g transform="translate(20, 62)">
        <rect x="8" y="22" width="36" height="28" rx="3" fill="#fde047" stroke="#1e293b" stroke-width="2"/>
        <polygon points="2,24 26,4 50,24" fill="#ef4444" stroke="#1e293b" stroke-width="2"/>
        <rect x="20" y="34" width="12" height="16" rx="6" fill="#60a5fa" stroke="#1e293b" stroke-width="1.8"/>
      </g>

      <!-- Casinha 2 (direita - meta) -->
      <g transform="translate(242, 42)">
        <rect x="8" y="24" width="40" height="30" rx="3" fill="#fed7aa" stroke="#1e293b" stroke-width="2"/>
        <polygon points="2,26 28,2 54,26" fill="#dc2626" stroke="#1e293b" stroke-width="2"/>
        <rect x="22" y="36" width="12" height="18" rx="2" fill="#fb923c" stroke="#1e293b" stroke-width="1.8"/>
        <circle cx="28" cy="16" r="5" fill="#fef08a" stroke="#1e293b" stroke-width="1.5"/>
      </g>

      <!-- Árvores -->
      <g>
        <rect x="112" y="210" width="6" height="14" rx="2" fill="#78350f"/>
        <polygon points="100,212 115,180 130,212" fill="#15803d" stroke="#14532d" stroke-width="1.5"/>
        <rect x="282" y="205" width="6" height="16" rx="2" fill="#78350f"/>
        <circle cx="285" cy="196" r="14" fill="#16a34a" stroke="#14532d" stroke-width="1.5"/>
        <rect x="150" y="106" width="5" height="12" rx="2" fill="#78350f"/>
        <polygon points="140,108 152,84 165,108" fill="#16a34a" stroke="#14532d" stroke-width="1.5"/>
        <rect x="22" y="185" width="6" height="14" rx="2" fill="#78350f"/>
        <circle cx="25" cy="176" r="13" fill="#15803d" stroke="#14532d" stroke-width="1.5"/>
      </g>

      <!-- Placa de seta -->
      <g transform="translate(154, 190)">
        <rect x="7" y="10" width="4" height="22" fill="#92400e"/>
        <polygon points="0,4 16,4 21,9 16,14 0,14" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/>
      </g>

      <!-- Estrada (borda + asfalto branco) -->
      <path d="${roadPath}" fill="none" stroke="#1e293b" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${roadPath}" fill="none" stroke="#f8fafc" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- Casas numeradas -->
      ${nodesSvg}

      <!-- Avatar do Isaac posicionado na casa atual -->
      <g class="board-avatar-group" transform="translate(${current.x - 20}, ${current.y - 44})">
        <!-- Capa -->
        <path d="M12 28 L6 42 L34 42 L28 28 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.5"/>
        <!-- Corpo -->
        <rect x="13" y="26" width="14" height="14" rx="6" fill="#2563eb" stroke="#1e293b" stroke-width="1.5"/>
        <!-- Cabeça -->
        <circle cx="20" cy="16" r="11" fill="#f6c8a4" stroke="#1e293b" stroke-width="1.8"/>
        <!-- Cabelo -->
        <path d="M10 15 C10 4, 30 4, 30 15 C27 9, 22 9, 20 11 C16 8, 12 10, 10 15 Z" fill="#5c3a21"/>
        <!-- Olhos -->
        <circle cx="16.5" cy="16.5" r="1.5" fill="#1f2937"/>
        <circle cx="23.5" cy="16.5" r="1.5" fill="#1f2937"/>
        <!-- Sorriso -->
        <path d="M17 21 Q20 23.5 23 21" fill="none" stroke="#9a3412" stroke-width="1.5" stroke-linecap="round"/>
      </g>
    </svg>
  `;

  document.getElementById("trail-xp-label").textContent = `${h.xp} / ${h.xpToNext} XP`;
  document.getElementById("trail-goal").textContent = `Nível ${h.level} • Meta: Nível 10`;

  // Mantém os gráficos de XP e Moedas logo abaixo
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

// Atualiza progresso ao abrir a aba
document.querySelectorAll('.parent-tab[data-ptab="progresso"]').forEach((tab) => {
  tab.addEventListener("click", () => setTimeout(renderProgress, 50));
});

// Registro do Service Worker (PWA)
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
renderAll();
