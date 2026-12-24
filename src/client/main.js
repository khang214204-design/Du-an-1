import {
  WORLD_W,
  WORLD_H,
  AVATARS,
  REALMS,
  SPIRIT_ROOTS,
  ACTIVE_SKILLS,
  AUTO_SKILLS,
  ITEMS,
  ENEMIES,
  ZONES,
  QUESTS,
  calcStats,
  calcCombatPower,
} from '../shared/gameData.js';
import { PixelVfxLayer } from './vfx.js';
import {
  drawZoneBackground,
  drawLandmark,
  drawLantern,
  drawPortal,
  drawHerbNode,
  getBeastSprite,
} from './pixelArt.js';

// ==================== ASSETS ====================
const images = {};
const SPRITE_URLS = {
  wuxia_blue: '/assets/sprites/hero_walk_4dir.png',
  maple_blade: '/assets/sprites/swordsman_maple.png',
  jade_sister: '/assets/sprites/senior_sister.png',
  npc_elder_tea: '/assets/sprites/npc_elder_tea.png',
  npc_herbalist_chat: '/assets/sprites/npc_herbalist_chat.png',
  npc_scout_bow: '/assets/sprites/npc_scout_bow.png',
  pet_shiba: '/assets/sprites/pet_shiba.png',
  pet_cat: '/assets/sprites/pet_cat.png',
};

for (const [k, url] of Object.entries(SPRITE_URLS)) {
  const img = new Image();
  img.src = url;
  images[k] = img;
}

const DIR_ROW = { S: 0, E: 1, N: 2, W: 3 };

// ==================== STATE ====================
const state = {
  screen: 'title', // title | prologue | world
  reducedMotion: false,
  preview: { avatarIdx: 0, dirIdx: 0, walking: false, zoomed: false, animT: 0 },
  prologueStep: 0,

  player: {
    id: null,
    name: 'Lâm Phong',
    avatarId: 'wuxia_blue',
    realm: 0,
    spiritRoot: null,
    tuVi: 0,
    hp: 120,
    mp: 50,
    satiety: 100,
    stones: 12,
    zone: 'forest',
    x: 245,
    y: 340,
    dir: 'E',
    moving: false,
    meditating: false,
    animT: 0,
    autoSlots: ['guard_shield', 'qi_charge', 'hunter_focus'],
    bag: { healing_pill: 3, tu_vi_pill: 0, wolf_meat: 1, herb: 0, jade_shard: 0 },
    questIdx: 0,
    flags: {
      beatWoundedWolf: false,
      talkedTranBa: false,
      talkedMacKiem: false,
      herbsPicked: 0,
    },
    targetPos: null,
  },

  respawnTimers: {}, // key -> timestamp
  peers: new Map(),
  onlineCount: 1,
  chat: [],
  ws: null,
  lastMoveSent: 0,

  combat: null,
  breakthrough: null,
  keys: new Set(),
};

const PROLOGUE_CARDS = [
  {
    step: 'Màn 1 / 4',
    title: 'Cơn Ác Mộng Hiện Đại',
    text: 'Đèn pha rọi thẳng vào mắt giữa đêm mưa tầm tã. Tiếng phanh xe chát chúa xé tan không gian trước khi ý thức của bạn rơi vào khoảng lặng vô tận…',
    sys: '',
  },
  {
    step: 'Màn 2 / 4',
    title: 'Thân Xác Thiếu Niên Thợ Săn',
    text: 'Khi mở mắt lại, mùi máu tanh và đất ẩm tràn ngập lồng ngực. Ký ức xa lạ ùa về: chủ thân xác này là một thiếu niên mồ côi sống bằng nghề săn bắn tại Thanh Khê Thôn, vừa bị Huyết Nhãn Yêu Lang tập kích gục ngã bên bìa Rừng Hắc Phong.',
    sys: '',
  },
  {
    step: 'Màn 3 / 4',
    title: 'Hệ Thống Thiên Đạo Thức Tỉnh',
    text: 'Một khung sáng ngọc bích bất ngờ hiện lên giữa thức hải — hệt như giao diện trò chơi điện tử bạn từng quen thuộc ở kiếp trước!',
    sys: '[ĐINH! KẾT NỐI LINH HỒN DỊ GIỚI THÀNH CÔNG]\nThân phận: Phàm Nhân · Thợ Săn Mồ Côi\nMở khóa: Đao Săn, Hỏa Phù sơ cấp, Hồi Khí Đan (×3) & 3 ô Kỹ Năng Tự Động Lượt 1–2–3.\nPhát hiện 1 Yêu Lang Bị Thương đang quay lại gần!',
  },
  {
    step: 'Màn 4 / 4',
    title: 'Trận Chiến Sinh Tồn Đầu Tiên',
    text: 'Tiếng gầm trầm đục vang lên sau tán thông đêm. Bạn nắm chặt thanh đao săn lạnh buốt — lần này, vận mệnh do chính tay bạn quyết định!',
    sys: 'Nhắc nhở: Lượt 1 Hệ Thống sẽ tự kích hoạt [Chân Nguyên Hộ Thể] (có thể chỉnh lại trong mục Nhân Vật & Kỹ Năng).',
  },
];

// ==================== DOM HELPERS ====================
const $ = (id) => document.getElementById(id);

function setScreen(name) {
  state.screen = name;
  ['title', 'prologue', 'world'].forEach((s) => {
    $(`screen-${s}`).classList.toggle('active', s === name);
  });
}

let worldToastTimer = null;
function showWorldToast(msg) {
  const el = $('world-toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(worldToastTimer);
  worldToastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

function showInlineToast(id, msg, ok = false) {
  const el = $(id);
  el.textContent = msg;
  el.classList.toggle('ok', ok);
  el.classList.remove('hidden');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.add('hidden'), 2800);
}

function getStats() {
  return calcStats(state.player);
}

function setReducedMotion(flag) {
  state.reducedMotion = Boolean(flag);
  $('title-reduced-motion').checked = state.reducedMotion;
  $('btn-toggle-motion').textContent = state.reducedMotion ? '🌙' : '✨';
  titleVfx.setReducedMotion(state.reducedMotion);
  worldVfx.setReducedMotion(state.reducedMotion);
  combatVfx.setReducedMotion(state.reducedMotion);
  btVfx.setReducedMotion(state.reducedMotion);
}

// ==================== SPRITE DRAW ====================
function drawCharacterSprite(ctx, avatarId, x, y, dir, moving, animT, scale = 1, meditating = false) {
  const img = images[avatarId] || images.wuxia_blue;
  const dw = 64 * scale;
  const dh = 64 * scale;
  const drawX = Math.round(x - dw / 2);
  const footOffset = 52 * scale;
  const bob = moving ? Math.round(Math.sin(animT * 10) * 1.5 * scale) : meditating ? Math.round(Math.sin(animT * 2.5) * 2 * scale) : 0;
  const drawY = Math.round(y - footOffset + bob);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 16 * scale, 7 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  if (!img || !img.complete || img.naturalWidth === 0) {
    ctx.fillStyle = '#3ec9a7';
    ctx.fillRect(x - 10 * scale, y - 34 * scale, 20 * scale, 34 * scale);
    return;
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (avatarId === 'wuxia_blue') {
    const row = DIR_ROW[dir] ?? 0;
    const col = moving ? Math.floor(animT * 9) % 8 : 0;
    ctx.drawImage(img, col * 64, row * 64, 64, 64, drawX, drawY, dw, dh);
  } else {
    if (dir === 'W') {
      ctx.translate(x, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, -dw / 2, drawY, dw, dh);
    } else {
      ctx.drawImage(img, drawX, drawY, dw, dh);
    }
  }
  ctx.restore();
}

function drawNpcSprite(ctx, npc, time) {
  let key = 'npc_elder_tea';
  if (npc.id === 'to_nuong') key = 'npc_herbalist_chat';
  if (npc.id === 'mac_kiem') key = 'npc_scout_bow';
  if (npc.id === 'tieu_hoang') key = 'pet_shiba';

  const img = images[key];
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(npc.x, npc.y + 2, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  if (img && img.complete && img.naturalWidth > 0) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (npc.frames > 1) {
      const col = Math.floor(time * 4) % npc.frames;
      ctx.drawImage(img, col * 64, 0, 64, 64, Math.round(npc.x - 32), Math.round(npc.y - 52), 64, 64);
    } else {
      const hop = Math.round(Math.abs(Math.sin(time * 2.5)) * 2);
      ctx.drawImage(img, Math.round(npc.x - 28), Math.round(npc.y - 48 - hop), 56, 56);
    }
    ctx.restore();
  }

  ctx.save();
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(7,17,26,0.75)';
  ctx.fillRect(npc.x - 42, npc.y - 68, 84, 15);
  ctx.fillStyle = '#ffe099';
  ctx.fillText(npc.name, npc.x, npc.y - 57);
  ctx.restore();
}

// ==================== VFX LAYERS ====================
const titleVfx = new PixelVfxLayer(320, 180);
titleVfx.spawn('fireflies', { x: 160, y: 170, fxLayer: 'front', tag: 'bg' });
titleVfx.spawn('spiritFlame', { x: 64, y: 148, palette: 'goldBreakthrough', tag: 'lantern' });

const worldVfx = new PixelVfxLayer(480, 320);
const combatVfx = new PixelVfxLayer(480, 240);
const btVfx = new PixelVfxLayer(420, 220);

// ==================== WEBSOCKET MULTIPLAYER ====================
function connectWs() {
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const ws = new WebSocket(`${proto}//${location.host}/ws`);
  state.ws = ws;

  ws.addEventListener('open', () => {
    if (state.screen === 'title') {
      $('title-online-text').textContent = `Kênh Thanh Khê · Sẵn sàng kết nối`;
    } else {
      sendJoin();
    }
  });

  ws.addEventListener('message', (ev) => {
    let msg;
    try {
      msg = JSON.parse(ev.data);
    } catch {
      return;
    }
    if (msg.type === 'welcome') {
      state.player.id = msg.id;
      state.onlineCount = msg.online;
      state.peers.clear();
      for (const p of msg.peers || []) state.peers.set(p.id, p);
      state.chat = msg.chat || [];
      renderChat();
      updateHud();
    } else if (msg.type === 'online') {
      state.onlineCount = msg.count;
      $('title-online-text').textContent = `Kênh Thanh Khê · ${msg.count} đang online`;
      $('hud-online').textContent = `👥 ${msg.count}`;
    } else if (msg.type === 'zone_snapshot') {
      state.peers.clear();
      for (const p of msg.peers || []) state.peers.set(p.id, p);
    } else if (msg.type === 'peer_join' || msg.type === 'peer_move') {
      if (msg.peer && msg.peer.id !== state.player.id && msg.peer.zone === state.player.zone) {
        state.peers.set(msg.peer.id, msg.peer);
      }
    } else if (msg.type === 'peer_leave') {
      state.peers.delete(msg.id);
    } else if (msg.type === 'chat') {
      state.chat.push(msg.msg);
      if (state.chat.length > 40) state.chat.shift();
      renderChat();
    }
  });

  ws.addEventListener('close', () => {
    setTimeout(() => {
      if (state.ws === ws) connectWs();
    }, 3000);
  });
}

function sendWs(payload) {
  if (state.ws && state.ws.readyState === WebSocket.OPEN) {
    state.ws.send(JSON.stringify(payload));
  }
}

function sendJoin() {
  const st = getStats();
  sendWs({
    type: 'join',
    name: state.player.name,
    avatarId: state.player.avatarId,
    zone: state.player.zone,
    x: state.player.x,
    y: state.player.y,
    realm: state.player.realm,
    lc: calcCombatPower(st),
  });
}

function renderChat() {
  const body = $('chat-body');
  body.innerHTML = '';
  for (const m of state.chat.slice(-24)) {
    const div = document.createElement('div');
    div.className = `chat-msg ${m.system ? 'sys' : ''}`;
    if (m.system) {
      div.textContent = m.text;
    } else {
      const sp = document.createElement('span');
      sp.className = 'c-sender';
      sp.textContent = `${m.sender} (${m.realmName}): `;
      div.appendChild(sp);
      div.appendChild(document.createTextNode(m.text));
    }
    body.appendChild(div);
  }
  body.scrollTop = body.scrollHeight;
}

// ==================== TITLE SCREEN ====================
function initTitle() {
  const tabs = $('avatar-tabs');
  tabs.innerHTML = '';
  AVATARS.forEach((av, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `avatar-tab ${i === 0 ? 'active' : ''}`;
    b.textContent = av.name.split(' ').slice(-2).join(' ');
    b.onclick = () => {
      state.preview.avatarIdx = i;
      [...tabs.children].forEach((c, idx) => c.classList.toggle('active', idx === i));
      $('preview-name').textContent = av.name;
      $('preview-bonus').textContent = av.bonusLabel;
    };
    tabs.appendChild(b);
  });

  const dirs = ['S', 'E', 'N', 'W'];
  $('btn-rot-left').onclick = () => {
    state.preview.dirIdx = (state.preview.dirIdx + 3) % 4;
  };
  $('btn-rot-right').onclick = () => {
    state.preview.dirIdx = (state.preview.dirIdx + 1) % 4;
  };
  $('btn-toggle-walk').onclick = (e) => {
    state.preview.walking = !state.preview.walking;
    e.currentTarget.textContent = state.preview.walking ? 'Đứng' : 'Đi thử';
    e.currentTarget.classList.toggle('active', state.preview.walking);
  };
  $('btn-toggle-zoom').onclick = (e) => {
    state.preview.zoomed = !state.preview.zoomed;
    e.currentTarget.textContent = state.preview.zoomed ? 'Thu nhỏ' : 'Phóng to';
    e.currentTarget.classList.toggle('active', state.preview.zoomed);
  };
  $('title-reduced-motion').onchange = (e) => setReducedMotion(e.target.checked);
  $('btn-toggle-motion').onclick = () => setReducedMotion(!state.reducedMotion);

  const preparePlayer = (skipToVillage) => {
    const raw = $('player-name-input').value.trim();
    if (raw.length > 0 && raw.length < 2) {
      showInlineToast('title-error', 'Đạo hiệu cần từ 2 đến 14 ký tự.');
      return false;
    }
    const av = AVATARS[state.preview.avatarIdx];
    state.player.name = raw || 'Lâm Phong';
    state.player.avatarId = av.id;
    const st = getStats();
    state.player.hp = st.maxHp;
    state.player.mp = st.maxMp;
    state.player.zone = skipToVillage ? 'village' : 'forest';
    state.player.x = skipToVillage ? 480 : 245;
    state.player.y = skipToVillage ? 410 : 340;
    if (skipToVillage) {
      state.player.flags.beatWoundedWolf = true;
      state.player.questIdx = 1;
    }
    sendJoin();
    return true;
  };

  $('btn-start-story').onclick = () => {
    if (!preparePlayer(false)) return;
    state.prologueStep = 0;
    renderPrologue();
    setScreen('prologue');
  };

  $('btn-skip-village').onclick = () => {
    if (!preparePlayer(true)) return;
    enterWorld('village', 480, 410);
    showWorldToast('Chào mừng đến Thanh Khê Thôn! Tới Tụ Linh Thạch để Tu Luyện.');
  };

  // Fetch initial online count
  fetch('/api/health')
    .then((r) => r.json())
    .then((d) => {
      $('title-online-text').textContent = `Kênh Thanh Khê · ${d.online || 0} đang online`;
    })
    .catch(() => {
      $('title-online-text').textContent = 'Kênh Thanh Khê · Chế độ chờ';
    });

  // Ensure dirs array is referenced cleanly
  state.preview.dirs = dirs;
}

// ==================== PROLOGUE ====================
function renderPrologue() {
  const card = PROLOGUE_CARDS[state.prologueStep];
  $('prologue-step').textContent = card.step;
  $('prologue-title').textContent = card.title;
  $('prologue-text').textContent = card.text;
  const sys = $('prologue-system-box');
  if (card.sys) {
    sys.textContent = card.sys;
    sys.classList.remove('hidden');
  } else {
    sys.classList.add('hidden');
  }
  $('btn-prologue-next').textContent =
    state.prologueStep === PROLOGUE_CARDS.length - 1 ? 'Nghênh Chiến Yêu Lang!' : 'Tiếp tục';
}

function initPrologue() {
  $('btn-prologue-skip').onclick = () => {
    enterWorld('forest', 245, 340);
    startCombat('wounded_wolf', 'prologue_wolf');
  };
  $('btn-prologue-next').onclick = () => {
    if (state.prologueStep < PROLOGUE_CARDS.length - 1) {
      state.prologueStep++;
      renderPrologue();
    } else {
      enterWorld('forest', 245, 340);
      startCombat('wounded_wolf', 'prologue_wolf');
    }
  };
}

// ==================== WORLD & HUD ====================
function enterWorld(zoneId, x, y) {
  state.player.zone = zoneId;
  state.player.x = x;
  state.player.y = y;
  state.player.meditating = false;
  state.player.targetPos = null;
  setScreen('world');
  worldVfx.clear();
  if (ZONES[zoneId].ambient === 'rain') {
    worldVfx.spawn('rain', { x: 240, y: 310, fxLayer: 'front', tag: 'ambient' });
  } else {
    worldVfx.spawn('fireflies', { x: 240, y: 310, fxLayer: 'front', tag: 'ambient' });
  }
  updateHud();
  sendWs({ type: 'zone', zone: zoneId, x, y });
}

function updateQuestProgress() {
  const p = state.player;
  if (p.questIdx === 0 && p.flags.beatWoundedWolf) {
    p.questIdx = 1;
    showWorldToast('Hoàn thành Hồi 1! Hãy trở về Thanh Khê Thôn.');
  }
  if (p.questIdx === 1 && p.flags.talkedTranBa && p.flags.talkedMacKiem) {
    p.questIdx = 2;
    showWorldToast('Hoàn thành Hồi 2! Ra Rừng Hắc Phong thu thảo dược & Ngọc Giản.');
  }
  if (p.questIdx === 2 && (p.bag.herb || 0) >= 2 && (p.bag.jade_shard || 0) >= 1) {
    p.questIdx = 3;
    p.tuVi = Math.min(getStats().tuViMax, p.tuVi + 30);
    showWorldToast('Ngọc Giản cộng hưởng (+30 Tu Vi)! Tới Tụ Linh Thạch để đột phá.');
  }
  if (p.questIdx === 3 && p.realm >= 1) {
    p.questIdx = 4;
  }
}

function updateHud() {
  updateQuestProgress();
  const p = state.player;
  const st = getStats();
  const lc = calcCombatPower(st);

  $('hud-name').textContent = p.name;
  $('hud-realm').textContent = st.realmName + (p.spiritRoot ? ` · ${SPIRIT_ROOTS.find((r) => r.id === p.spiritRoot)?.name.split(' ')[0]}` : '');
  $('hud-lc').textContent = `LC ${lc}`;
  $('hud-zone').textContent = ZONES[p.zone].name;
  $('hud-stones').textContent = `💎 ${p.stones} LT`;
  $('hud-online').textContent = `👥 ${state.onlineCount}`;

  $('bar-hp').style.width = `${Math.max(0, Math.min(100, (p.hp / st.maxHp) * 100))}%`;
  $('txt-hp').textContent = `${Math.round(p.hp)}/${st.maxHp}`;
  $('bar-mp').style.width = `${Math.max(0, Math.min(100, (p.mp / st.maxMp) * 100))}%`;
  $('txt-mp').textContent = `${Math.round(p.mp)}/${st.maxMp}`;
  $('bar-tuvi').style.width = `${Math.max(0, Math.min(100, (p.tuVi / st.tuViMax) * 100))}%`;
  $('txt-tuvi').textContent = `${Math.round(p.tuVi)}/${st.tuViMax}`;
  $('bar-food').style.width = `${Math.max(0, Math.min(100, p.satiety))}%`;
  $('txt-food').textContent = `${Math.round(p.satiety)}`;

  const canBt = p.tuVi >= st.tuViMax && p.realm < REALMS.length - 1;
  $('btn-breakthrough').classList.toggle('hidden', !canBt);
  $('btn-quick-zone').textContent = p.zone === 'village' ? 'Ra Rừng Hắc Phong' : 'Về Thanh Khê Thôn';

  const q = QUESTS[Math.min(p.questIdx, QUESTS.length - 1)];
  $('quest-title').textContent = q.title;
  $('quest-desc').textContent = q.desc;
  let extra = '';
  if (p.questIdx === 1) {
    extra = ` · Trần Bá: ${p.flags.talkedTranBa ? '✓' : '0/1'}, Mạc Kiếm: ${p.flags.talkedMacKiem ? '✓' : '0/1'}`;
  } else if (p.questIdx === 2) {
    extra = ` · Thảo: ${p.bag.herb || 0}/2, Ngọc: ${p.bag.jade_shard || 0}/1`;
  }
  $('quest-hint').textContent = q.hint + extra;
}

function getNearbyInteractable() {
  const p = state.player;
  const zone = ZONES[p.zone];
  const dist = (ax, ay) => Math.hypot(p.x - ax, p.y - ay);

  if (dist(zone.portal.x, zone.portal.y) < 58) {
    return { kind: 'portal', label: zone.portal.label, data: zone.portal };
  }
  for (const npc of zone.npcs) {
    if (dist(npc.x, npc.y) < 64) {
      return { kind: 'npc', label: `Nói chuyện: ${npc.name}`, data: npc };
    }
  }
  for (const herb of zone.herbs) {
    const key = `herb_${herb.id}`;
    if ((state.respawnTimers[key] || 0) <= Date.now() && dist(herb.x, herb.y) < 52) {
      return { kind: 'herb', label: `Hái ${herb.name}`, data: herb };
    }
  }
  for (const sp of zone.spawns) {
    if ((state.respawnTimers[sp.id] || 0) <= Date.now() && dist(sp.x, sp.y) < 66) {
      const e = ENEMIES[sp.enemyId];
      return { kind: 'enemy', label: `Giao chiến: ${e.name} (LC ${e.lc})`, data: { spawn: sp, enemy: e } };
    }
  }
  if (zone.meditateSpot && dist(zone.meditateSpot.x, zone.meditateSpot.y) < zone.meditateSpot.r) {
    return { kind: 'meditate', label: p.meditating ? 'Dừng bế quan' : 'Tu Luyện tại Tụ Linh Thạch' };
  }
  return null;
}

function triggerInteract(it) {
  if (!it) return;
  if (it.kind === 'portal') {
    enterWorld(it.data.target, it.data.tx, it.data.ty);
  } else if (it.kind === 'npc') {
    openNpcModal(it.data);
  } else if (it.kind === 'herb') {
    state.player.bag.herb = (state.player.bag.herb || 0) + 1;
    state.respawnTimers[`herb_${it.data.id}`] = Date.now() + 18000;
    worldVfx.spawn('lootBeam', {
      x: (it.data.x / WORLD_W) * 480,
      y: (it.data.y / WORLD_H) * 320,
      palette: 'woodHeal',
    });
    showWorldToast(`Thu hoạch +1 ${it.data.name}!`);
    updateHud();
  } else if (it.kind === 'enemy') {
    openRiskGateModal(it.data.enemy, it.data.spawn.id);
  } else if (it.kind === 'meditate') {
    toggleMeditate();
  }
}

function toggleMeditate() {
  state.player.meditating = !state.player.meditating;
  state.player.moving = false;
  state.player.targetPos = null;
  if (state.player.meditating) {
    const onStone =
      state.player.zone === 'village' &&
      Math.hypot(state.player.x - 480, state.player.y - 308) < 90;
    showWorldToast(onStone ? 'Đang bế quan tại Tụ Linh Thạch (tụ khí x2)!' : 'Đang vận công bế quan tụ khí...');
  }
  sendWs({
    type: 'status',
    realm: state.player.realm,
    meditating: state.player.meditating,
    lc: calcCombatPower(getStats()),
  });
}

// ==================== MODALS ====================
function openPanel(title, htmlBuilder) {
  $('panel-title').textContent = title;
  $('panel-toast').classList.add('hidden');
  const body = $('panel-body');
  body.innerHTML = '';
  htmlBuilder(body);
  $('modal-panel').classList.remove('hidden');
}

function openSkillsModal() {
  openPanel('Nhân Vật · Kỹ Năng & Tự Động L1–L3', (body) => {
    const p = state.player;
    const st = getStats();
    const lc = calcCombatPower(st);

    const statBox = document.createElement('div');
    statBox.className = 'section-box';
    statBox.innerHTML = `
      <h4>Chỉ số hiện tại — ${st.realmName} (Lực chiến: ${lc})</h4>
      <div>Sinh lực: <b>${st.maxHp}</b> · Linh lực: <b>${st.maxMp}</b> · Công: <b>${st.atk}</b> · Thủ: <b>${st.def}</b> · Tốc: <b>${st.spd}</b> · Bạo kích: <b>${st.crit}%</b></div>
      <div style="color:#98adbf;font-size:12px;margin-top:4px;">Linh căn: <b style="color:#ffe099">${p.spiritRoot ? SPIRIT_ROOTS.find((r) => r.id === p.spiritRoot).name : 'Chưa khai mở (Đột phá Luyện Khí)'}</b></div>
    `;
    body.appendChild(statBox);

    const autoBox = document.createElement('div');
    autoBox.className = 'section-box';
    autoBox.innerHTML = `<h4>Kỹ Năng Tự Động Đầu Trận (Học từ Phong Vân Truyền Kỳ)</h4><p style="font-size:12px;color:#98adbf;margin-bottom:8px;">Tự động thi triển theo đúng thứ tự khi bắt đầu Lượt 1 → 2 → 3 trong trận đấu.</p>`;
    [0, 1, 2].forEach((slotIdx) => {
      const row = document.createElement('div');
      row.className = 'auto-slot-row';
      const lbl = document.createElement('span');
      lbl.textContent = `Lượt ${slotIdx + 1}:`;
      const sel = document.createElement('select');
      AUTO_SKILLS.forEach((sk) => {
        const opt = document.createElement('option');
        opt.value = sk.id;
        opt.textContent = `${sk.name} — ${sk.desc}`;
        if (p.autoSlots[slotIdx] === sk.id) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.onchange = () => {
        p.autoSlots[slotIdx] = sel.value;
        showInlineToast('panel-toast', `Đã cập nhật kỹ năng Tự Động Lượt ${slotIdx + 1}!`, true);
      };
      row.appendChild(lbl);
      row.appendChild(sel);
      autoBox.appendChild(row);
    });
    body.appendChild(autoBox);

    const actBox = document.createElement('div');
    actBox.className = 'section-box';
    actBox.innerHTML = '<h4>Chiêu Thức Chủ Động</h4>';
    const grid = document.createElement('div');
    grid.className = 'skill-list-grid';
    ACTIVE_SKILLS.forEach((sk) => {
      const unlocked = p.realm >= sk.unlockRealm;
      const card = document.createElement('div');
      card.className = 'item-card';
      card.style.opacity = unlocked ? '1' : '0.5';
      card.innerHTML = `<strong>${sk.name}</strong><small>${sk.tag} · ${sk.cost} LL · Hồi ${sk.cd} lượt</small><small>${unlocked ? sk.desc : 'Mở khóa ở Luyện Khí Tầng 1'}</small>`;
      grid.appendChild(card);
    });
    actBox.appendChild(grid);
    body.appendChild(actBox);
  });
}

function openBagModal() {
  openPanel('Túi Đồ · Đan Dược & Dị Vật', (body) => {
    const p = state.player;
    const grid = document.createElement('div');
    grid.className = 'bag-grid';
    Object.values(ITEMS).forEach((item) => {
      const qty = p.bag[item.id] || 0;
      const card = document.createElement('div');
      card.className = 'item-card';
      card.innerHTML = `<strong style="color:${item.color}">${item.name} ×${qty}</strong><small>${item.desc}</small>`;
      if (qty > 0 && ['pill', 'tuvi', 'food'].includes(item.kind)) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-chip';
        btn.textContent = 'Sử dụng';
        btn.onclick = () => {
          const st = getStats();
          if (item.kind === 'pill') {
            p.hp = Math.min(st.maxHp, p.hp + Math.round(st.maxHp * 0.5));
            p.mp = Math.min(st.maxMp, p.mp + 20);
          } else if (item.kind === 'tuvi') {
            p.tuVi = Math.min(st.tuViMax, p.tuVi + item.tuVi);
          } else if (item.kind === 'food') {
            p.satiety = Math.min(100, p.satiety + item.satiety);
            p.hp = Math.min(st.maxHp, p.hp + 20);
          }
          p.bag[item.id]--;
          updateHud();
          openBagModal();
          showInlineToast('panel-toast', `Đã dùng 1 ${item.name}!`, true);
        };
        card.appendChild(btn);
      }
      grid.appendChild(card);
    });
    body.appendChild(grid);
  });
}

function openNpcModal(npc) {
  const p = state.player;
  openPanel(`${npc.name} · ${npc.title}`, (body) => {
    const box = document.createElement('div');
    box.className = 'section-box';
    const btns = document.createElement('div');
    btns.style.display = 'flex';
    btns.style.flexWrap = 'wrap';
    btns.style.gap = '8px';

    if (npc.id === 'tran_ba') {
      box.innerHTML = `<p>Lão nhấp chén trà nóng: "Mày còn sống trở về là phúc lớn rồi! Dạo này yêu lang quanh bìa rừng bỗng nổi điên khác thường. Ta có chút Hồi Khí Đan phòng thân cho mày đây."</p>`;
      if (!p.flags.talkedTranBa) {
        p.flags.talkedTranBa = true;
        p.bag.healing_pill = (p.bag.healing_pill || 0) + 2;
        p.stones += 10;
        showInlineToast('panel-toast', 'Nhận +2 Hồi Khí Đan & +10 Linh Thạch từ Trần Bá!', true);
        updateHud();
      }
      const rest = document.createElement('button');
      rest.className = 'btn-chip';
      rest.textContent = 'Nghỉ ngơi hồi đầy Sinh Lực (5 LT)';
      rest.onclick = () => {
        if (p.stones < 5) return showInlineToast('panel-toast', 'Không đủ 5 Linh Thạch.');
        const st = getStats();
        p.stones -= 5;
        p.hp = st.maxHp;
        p.mp = st.maxMp;
        p.satiety = 100;
        updateHud();
        showInlineToast('panel-toast', 'Đã hồi đầy Sinh Lực, Linh Lực & No Bụng!', true);
      };
      btns.appendChild(rest);
    } else if (npc.id === 'to_nuong') {
      box.innerHTML = `<p>"Rừng Hắc Phong có nhiều Thanh Tâm Thảo. Đem về đây ta giúp ngươi luyện thành đan dược!"</p>`;
      const ex1 = document.createElement('button');
      ex1.className = 'btn-chip';
      ex1.textContent = 'Đổi 1 Thanh Tâm Thảo → 1 Hồi Khí Đan';
      ex1.onclick = () => {
        if ((p.bag.herb || 0) < 1) return showInlineToast('panel-toast', 'Cần ít nhất 1 Thanh Tâm Thảo (hái ở Rừng Hắc Phong).');
        p.bag.herb--;
        p.bag.healing_pill++;
        updateHud();
        showInlineToast('panel-toast', 'Luyện thành 1 Hồi Khí Đan!', true);
      };
      const ex2 = document.createElement('button');
      ex2.className = 'btn-chip';
      ex2.textContent = 'Đổi 1 Thảo + 10 LT → 1 Tụ Khí Đan (+45 Tu Vi)';
      ex2.onclick = () => {
        if ((p.bag.herb || 0) < 1 || p.stones < 10) return showInlineToast('panel-toast', 'Cần 1 Thanh Tâm Thảo và 10 Linh Thạch.');
        p.bag.herb--;
        p.stones -= 10;
        p.bag.tu_vi_pill++;
        updateHud();
        showInlineToast('panel-toast', 'Luyện thành 1 Tụ Khí Đan!', true);
      };
      btns.appendChild(ex1);
      btns.appendChild(ex2);
    } else if (npc.id === 'mac_kiem') {
      box.innerHTML = `<p>Hắn chắp tay hành lễ: "Đạo hữu thân mang dị khí… Nếu muốn bước lên con đường tu tiên chân chính, hãy tìm <b>Mảnh Ngọc Giản Cổ</b> sau đàn yêu lang, rồi tới <b>Tụ Linh Thạch</b> giữa làng ngồi bế quan đến 100 Tu Vi để khai mạch Luyện Khí."</p>`;
      if (!p.flags.talkedMacKiem) {
        p.flags.talkedMacKiem = true;
        p.tuVi = Math.min(getStats().tuViMax, p.tuVi + 20);
        showInlineToast('panel-toast', 'Ngộ đạo từ Mạc Kiếm Khách (+20 Tu Vi)!', true);
        updateHud();
      }
    } else {
      box.innerHTML = `<p>"Gâu! Gâu!" — Tiểu Hoàng vẫy đuôi mừng rỡ. (Hệ thống Linh Thú Hộ Chủ kiểu Phong Vân sẽ mở ở M2!)</p>`;
    }

    body.appendChild(box);
    body.appendChild(btns);
  });
}

function openRiskGateModal(enemy, spawnId) {
  const st = getStats();
  const lc = calcCombatPower(st);
  const danger = enemy.lc > lc * 1.18;
  openPanel(`Cảnh Báo Lực Chiến · ${enemy.name}`, (body) => {
    const box = document.createElement('div');
    box.className = 'section-box';
    box.innerHTML = `
      <p style="margin-bottom:8px;">${enemy.desc}</p>
      <div>Lực chiến của bạn: <b style="color:#3ec9a7">${lc}</b> &nbsp;vs&nbsp; Yêu thú: <b style="color:${danger ? '#f87171' : '#ffe099'}">${enemy.lc}</b></div>
      <div style="font-size:12px;color:${danger ? '#fca5a5' : '#98adbf'};margin-top:6px;">
        ${danger ? '⚠ CẢNH BÁO NGUY HIỂM: Yêu thú vượt trội thực lực, nên đột phá hoặc luyện thêm!' : 'Thực lực ngang ngửa hoặc vượt trội, có thể nghênh chiến.'}
      </div>
    `;
    const row = document.createElement('div');
    row.style.display = 'flex';
    row.style.gap = '10px';
    const go = document.createElement('button');
    go.className = 'btn-cta';
    go.textContent = '⚔️ Chấp Nhận Giao Chiến';
    go.onclick = () => {
      $('modal-panel').classList.add('hidden');
      startCombat(enemy.id, spawnId);
    };
    const cancel = document.createElement('button');
    cancel.className = 'btn-ghost';
    cancel.textContent = '🏃 Tạm Lùi';
    cancel.onclick = () => $('modal-panel').classList.add('hidden');
    row.appendChild(go);
    row.appendChild(cancel);
    body.appendChild(box);
    body.appendChild(row);
  });
}

// ==================== COMBAT (TURN-BASED + PIXELFX) ====================
function startCombat(enemyId, spawnId) {
  const template = ENEMIES[enemyId];
  const st = getStats();
  state.player.meditating = false;
  state.combat = {
    enemyId,
    spawnId,
    enemy: {
      ...template,
      hp: template.hp,
      maxHp: template.hp,
      burn: 0,
      stun: 0,
    },
    turn: 1,
    busy: false,
    autoBattle: false,
    pillsUsed: 0,
    cooldowns: {},
    shield: 0,
    shieldTurns: 0,
    atkBuff: 0,
    atkBuffTurns: 0,
    critBuff: 0,
    spdBuffTurns: 0,
    hitStop: 0,
    shake: 0,
    playerX: 118,
    enemyX: 362,
    playerLunge: 0,
    enemyLunge: 0,
    floats: [],
    logs: [`Bắt đầu giao chiến với ${template.name} (${template.realmLabel})!`],
  };
  combatVfx.clear();
  $('modal-combat').classList.remove('hidden');
  $('combat-enemy-name').textContent = template.name;
  $('combat-enemy-realm').textContent = `${template.realmLabel} · LC ${template.lc}`;
  $('btn-combat-auto').textContent = 'Tự Động Đánh: TẮT';
  renderCombatUi();
  triggerAutoSlotForTurn();
}

function addCombatLog(text) {
  if (!state.combat) return;
  state.combat.logs.push(text);
  if (state.combat.logs.length > 30) state.combat.logs.shift();
  const el = $('combat-log');
  el.innerHTML = '';
  for (const line of state.combat.logs) {
    const d = document.createElement('div');
    d.textContent = line;
    el.appendChild(d);
  }
  el.scrollTop = el.scrollHeight;
}

function addFloat(x, y, text, color) {
  if (!state.combat) return;
  state.combat.floats.push({ x, y, text, color, life: 1.0 });
}

function renderCombatUi() {
  const c = state.combat;
  if (!c) return;
  const p = state.player;
  const st = getStats();
  $('combat-turn').textContent = `Lượt ${c.turn}`;
  $('c-player-name').textContent = p.name;
  $('c-player-hp').style.width = `${Math.max(0, (p.hp / st.maxHp) * 100)}%`;
  $('c-player-hp-txt').textContent = `SL ${Math.round(p.hp)}/${st.maxHp}`;
  $('c-player-mp-txt').textContent = `LL ${Math.round(p.mp)}/${st.maxMp}`;

  const buffs = [];
  if (c.shield > 0) buffs.push(`Khiên ${c.shield}`);
  if (c.atkBuffTurns > 0) buffs.push(`+Công (${c.atkBuffTurns})`);
  if (c.spdBuffTurns > 0) buffs.push(`+Tốc (${c.spdBuffTurns})`);
  $('c-player-buffs').textContent = buffs.join(' · ');

  $('c-enemy-name').textContent = c.enemy.name;
  $('c-enemy-hp').style.width = `${Math.max(0, (c.enemy.hp / c.enemy.maxHp) * 100)}%`;
  $('c-enemy-hp-txt').textContent = `SL ${Math.max(0, Math.round(c.enemy.hp))}/${c.enemy.maxHp}`;
  const eBuffs = [];
  if (c.enemy.burn > 0) eBuffs.push(`Thiêu đốt (${c.enemy.burn})`);
  if (c.enemy.stun > 0) eBuffs.push('Choáng!');
  $('c-enemy-buffs').textContent = eBuffs.join(' · ');

  const skillsEl = $('combat-skills');
  skillsEl.innerHTML = '';
  ACTIVE_SKILLS.filter((s) => p.realm >= s.unlockRealm).slice(0, 4).forEach((sk) => {
    const cd = c.cooldowns[sk.id] || 0;
    const noMp = p.mp < sk.cost;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'skill-btn';
    btn.disabled = c.busy || cd > 0 || noMp;
    btn.innerHTML = `
      <div class="s-top"><span>${sk.name}</span><span>${cd > 0 ? `Hồi ${cd}` : `${sk.cost} LL`}</span></div>
      <div class="s-sub">${sk.desc}</div>
    `;
    btn.onclick = () => executePlayerSkill(sk);
    skillsEl.appendChild(btn);
  });

  const pillsLeft = Math.max(0, Math.min(p.bag.healing_pill || 0, 3 - c.pillsUsed));
  $('btn-combat-pill').textContent = `Uống Hồi Khí Đan (${pillsLeft})`;
  $('btn-combat-pill').disabled = c.busy || pillsLeft <= 0;
}

function triggerAutoSlotForTurn() {
  const c = state.combat;
  if (!c) return;
  const slotId = state.player.autoSlots[c.turn - 1];
  if (!slotId || slotId === 'none') return;
  const sk = AUTO_SKILLS.find((s) => s.id === slotId);
  if (!sk) return;
  const st = getStats();
  if (sk.shieldPct) {
    c.shield = Math.round(st.maxHp * sk.shieldPct);
    c.shieldTurns = sk.turns;
  }
  if (sk.atkBuffPct) {
    c.atkBuff = sk.atkBuffPct;
    c.critBuff = sk.critBuff || 0;
    c.atkBuffTurns = sk.turns;
  }
  if (sk.mpGain) {
    state.player.mp = Math.min(st.maxMp, state.player.mp + sk.mpGain);
    c.spdBuffTurns = sk.turns;
  }
  combatVfx.spawn(sk.fx, { x: c.playerX, y: 170, palette: sk.palette });
  addCombatLog(`[Tự Động Lượt ${c.turn}] Kích hoạt ${sk.name}!`);
  renderCombatUi();
}

function executePlayerSkill(sk) {
  const c = state.combat;
  if (!c || c.busy) return;
  const p = state.player;
  const st = getStats();
  c.busy = true;
  p.mp = Math.max(0, p.mp - sk.cost);
  if (sk.cd > 0) c.cooldowns[sk.id] = sk.cd;

  if (sk.type === 'heal') {
    const heal = Math.round(st.maxHp * sk.healPct);
    p.hp = Math.min(st.maxHp, p.hp + heal);
    combatVfx.spawn(sk.fx, { x: c.playerX, y: 175, palette: sk.palette });
    addFloat(c.playerX, 120, `+${heal}`, '#6ce091');
    addCombatLog(`${p.name} dùng ${sk.name}, hồi ${heal} Sinh Lực.`);
  } else {
    c.playerLunge = 1;
    const critChance = st.crit + (sk.critAdd || 0) + (c.atkBuffTurns > 0 ? c.critBuff : 0);
    const isCrit = Math.random() * 100 < critChance;
    const effAtk = st.atk * (1 + (c.atkBuffTurns > 0 ? c.atkBuff : 0));
    const effDef = c.enemy.def * (1 - (sk.armorPen || 0));
    const raw = Math.max(6, effAtk * sk.mult - effDef * 0.55);
    const dmg = Math.round(raw * (isCrit ? 1.55 : 1) * (0.94 + Math.random() * 0.12));
    c.enemy.hp -= dmg;
    if (sk.burnTurns) c.enemy.burn = sk.burnTurns;
    if (sk.stunChance && Math.random() < sk.stunChance) c.enemy.stun = 1;

    combatVfx.spawn(sk.fx, { x: c.enemyX, y: 165, palette: sk.palette });
    if (isCrit) combatVfx.spawn('critHit', { x: c.enemyX, y: 145, palette: 'goldBreakthrough' });
    c.hitStop = isCrit ? 0.11 : 0.06;
    c.shake = state.reducedMotion ? 0 : isCrit ? 0.25 : 0.12;
    addFloat(c.enemyX, 118, isCrit ? `BẠO ${dmg}!` : `-${dmg}`, isCrit ? '#ffe07d' : '#ffffff');
    addCombatLog(`${p.name} tung ${sk.name} gây ${dmg}${isCrit ? ' (Bạo kích!)' : ''} sát thương.`);
  }

  renderCombatUi();
  setTimeout(afterPlayerAction, 560);
}

function afterPlayerAction() {
  const c = state.combat;
  if (!c) return;
  if (c.enemy.hp <= 0) return finishCombat(true);

  if (c.enemy.burn > 0) {
    const bd = Math.round(c.enemy.maxHp * 0.07);
    c.enemy.hp -= bd;
    c.enemy.burn--;
    combatVfx.spawn('spiritFlame', { x: c.enemyX, y: 165, palette: 'jadeFlame' });
    addFloat(c.enemyX, 145, `-${bd} cháy`, '#7ef9c8');
    addCombatLog(`${c.enemy.name} chịu ${bd} sát thương Thiêu Đốt.`);
    if (c.enemy.hp <= 0) return finishCombat(true);
  }

  if (c.enemy.stun > 0) {
    c.enemy.stun--;
    addCombatLog(`${c.enemy.name} bị choáng, bỏ lỡ lượt!`);
  } else {
    c.enemyLunge = 1;
    const st = getStats();
    let dmg = Math.max(4, Math.round(c.enemy.atk - st.def * 0.45 + (Math.random() * 4 - 2)));
    if (c.shield > 0) {
      const blocked = Math.min(c.shield, dmg);
      c.shield -= blocked;
      dmg -= blocked;
      combatVfx.spawn('shieldBlock', { x: c.playerX + 18, y: 155, palette: 'goldBreakthrough' });
      addCombatLog(`Hộ Thuẫn đỡ ${blocked} sát thương!`);
    }
    if (dmg > 0) {
      state.player.hp = Math.max(0, state.player.hp - dmg);
      combatVfx.spawn('clawSwipe', { x: c.playerX, y: 158, flip: true, palette: 'crimsonClaw' });
      c.shake = state.reducedMotion ? 0 : 0.14;
      addFloat(c.playerX, 120, `-${dmg}`, '#f87171');
      addCombatLog(`${c.enemy.name} phản kích gây ${dmg} sát thương.`);
    }
  }

  if (state.player.hp <= 0) return finishCombat(false);

  // Tick buffs & cooldowns
  c.turn++;
  state.player.mp = Math.min(getStats().maxMp, state.player.mp + 6);
  for (const k of Object.keys(c.cooldowns)) {
    if (c.cooldowns[k] > 0) c.cooldowns[k]--;
  }
  if (c.shieldTurns > 0 && --c.shieldTurns <= 0) c.shield = 0;
  if (c.atkBuffTurns > 0) c.atkBuffTurns--;
  if (c.spdBuffTurns > 0) c.spdBuffTurns--;

  c.busy = false;
  renderCombatUi();
  triggerAutoSlotForTurn();

  if (c.autoBattle && state.combat) {
    setTimeout(() => {
      if (!state.combat || !state.combat.autoBattle || state.combat.busy) return;
      const ready = ACTIVE_SKILLS.filter((s) => state.player.realm >= s.unlockRealm && s.type === 'attack')
        .reverse()
        .find((s) => (state.combat.cooldowns[s.id] || 0) === 0 && state.player.mp >= s.cost);
      executePlayerSkill(ready || ACTIVE_SKILLS[0]);
    }, 380);
  }
}

function finishCombat(won) {
  const c = state.combat;
  if (!c) return;
  const p = state.player;
  const st = getStats();

  if (won) {
    p.tuVi = Math.min(st.tuViMax, p.tuVi + c.enemy.tuVi);
    p.stones += c.enemy.stones;
    p.satiety = Math.max(0, Math.min(100, p.satiety - 4 + 8));
    const got = [`+${c.enemy.tuVi} Tu Vi`, `+${c.enemy.stones} LT`];
    for (const d of c.enemy.drops || []) {
      if (Math.random() <= d.chance) {
        p.bag[d.id] = (p.bag[d.id] || 0) + d.qty;
        got.push(`+${d.qty} ${ITEMS[d.id].name}`);
      }
    }
    if (c.spawnId === 'prologue_wolf') {
      p.flags.beatWoundedWolf = true;
    } else if (c.spawnId) {
      state.respawnTimers[c.spawnId] = Date.now() + 20000;
    }
    showWorldToast(`Chiến thắng! Nhận ${got.join(' · ')}`);
    worldVfx.spawn('lootBeam', { x: (p.x / WORLD_W) * 480, y: (p.y / WORLD_H) * 320, palette: 'goldBreakthrough' });
  } else {
    p.hp = Math.round(st.maxHp * 0.4);
    p.zone = 'village';
    p.x = 480;
    p.y = 410;
    showWorldToast('Trọng thương rút chạy về Thanh Khê Thôn dưỡng thương!');
    enterWorld('village', 480, 410);
  }

  state.combat = null;
  $('modal-combat').classList.add('hidden');
  updateHud();
}

function initCombatControls() {
  $('btn-combat-pill').onclick = () => {
    const c = state.combat;
    if (!c || c.busy) return;
    if ((state.player.bag.healing_pill || 0) <= 0 || c.pillsUsed >= 3) return;
    const st = getStats();
    state.player.bag.healing_pill--;
    c.pillsUsed++;
    state.player.hp = Math.min(st.maxHp, state.player.hp + Math.round(st.maxHp * 0.5));
    state.player.mp = Math.min(st.maxMp, state.player.mp + 20);
    combatVfx.spawn('healingBloom', { x: c.playerX, y: 175, palette: 'woodHeal' });
    addCombatLog(`Uống Hồi Khí Đan hồi phục mạnh!`);
    c.busy = true;
    renderCombatUi();
    setTimeout(afterPlayerAction, 480);
  };

  $('btn-combat-auto').onclick = () => {
    if (!state.combat) return;
    state.combat.autoBattle = !state.combat.autoBattle;
    $('btn-combat-auto').textContent = `Tự Động Đánh: ${state.combat.autoBattle ? 'BẬT' : 'TẮT'}`;
    if (state.combat.autoBattle && !state.combat.busy) {
      executePlayerSkill(ACTIVE_SKILLS[0]);
    }
  };

  $('btn-combat-flee').onclick = () => {
    if (!state.combat) return;
    if (state.combat.spawnId === 'prologue_wolf') {
      return showInlineToast('combat-toast', 'Trận sinh tử mở đầu — không thể rút lui!');
    }
    state.combat = null;
    $('modal-combat').classList.add('hidden');
    showWorldToast('Đã thoát khỏi trận chiến.');
  };
}

// ==================== BREAKTHROUGH (LIGHTNING + LINH CAN) ====================
function startBreakthrough() {
  const p = state.player;
  const next = REALMS[p.realm + 1];
  if (!next) return;
  $('modal-breakthrough').classList.remove('hidden');
  $('bt-roots').classList.add('hidden');
  $('bt-close').classList.add('hidden');
  $('bt-title').textContent = `Độ Kiếp → ${next.name}`;
  $('bt-desc').textContent = 'Linh khí cuộn trào hội tụ trên đỉnh đầu! Đang dẫn Thiên Lôi khai thông kinh mạch...';

  btVfx.clear();
  btVfx.spawn('stormCloud', { x: 210, y: 46, palette: 'purpleLightning', tag: 'bt' });
  btVfx.spawn('lightningStrike', { x: 210, y: 185, palette: 'purpleLightning' });

  state.breakthrough = { phase: 'lightning', timer: 0 };

  setTimeout(() => {
    btVfx.stopTag('bt');
    btVfx.spawn('levelUp', { x: 210, y: 182, palette: 'goldBreakthrough' });
    btVfx.spawn('holyPillar', { x: 210, y: 185, palette: 'goldBreakthrough' });

    p.realm++;
    p.tuVi = 0;
    const st = getStats();
    p.hp = st.maxHp;
    p.mp = st.maxMp;

    sendWs({
      type: 'status',
      realm: p.realm,
      meditating: false,
      lc: calcCombatPower(st),
      announce: `Chúc mừng [${p.name}] độ kiếp thành công, bước vào ${st.realmName}!`,
    });

    if (p.realm === 1 && !p.spiritRoot) {
      $('bt-desc').textContent = 'Chúc mừng khai mạch thành công! Hãy chọn Ngũ Hành Linh Căn bản mệnh:';
      const grid = $('bt-roots');
      grid.innerHTML = '';
      SPIRIT_ROOTS.forEach((rt) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'root-btn';
        b.innerHTML = `<strong style="color:${rt.color}">${rt.name}</strong><div style="font-size:11px;color:#98adbf;margin-top:3px;">${rt.short}</div>`;
        b.onclick = () => {
          p.spiritRoot = rt.id;
          const ns = getStats();
          p.hp = ns.maxHp;
          p.mp = ns.maxMp;
          $('modal-breakthrough').classList.add('hidden');
          state.breakthrough = null;
          updateHud();
          showWorldToast(`Đã thức tỉnh ${rt.name}! Mở khóa Thanh Vân Kiếm Khí & Thiên Lôi Dẫn.`);
        };
        grid.appendChild(b);
      });
      grid.classList.remove('hidden');
    } else {
      $('bt-desc').textContent = `Đã đột phá thành công lên ${st.realmName}! Lực chiến tăng mạnh!`;
      $('bt-close').classList.remove('hidden');
    }
    updateHud();
  }, 1900);
}

// ==================== INPUT & MAIN LOOP ====================
function initControls() {
  window.addEventListener('keydown', (e) => {
    if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      state.keys.add(k);
      state.player.targetPos = null;
      state.player.meditating = false;
    } else if (k === 'e' || k === ' ') {
      if (state.screen === 'world' && !state.combat) {
        triggerInteract(getNearbyInteractable());
      }
    }
  });
  window.addEventListener('keyup', (e) => state.keys.delete(e.key.toLowerCase()));

  // Touch D-pad
  document.querySelectorAll('.dpad-btn').forEach((btn) => {
    const dir = btn.dataset.dir;
    const keyMap = { N: 'w', S: 's', W: 'a', E: 'd' };
    const k = keyMap[dir];
    const start = (ev) => {
      ev.preventDefault();
      state.keys.add(k);
      state.player.targetPos = null;
      state.player.meditating = false;
    };
    const end = () => state.keys.delete(k);
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointerleave', end);
    btn.addEventListener('pointercancel', end);
  });

  // Click-to-move on world canvas
  $('world-canvas').addEventListener('pointerdown', (e) => {
    if (state.screen !== 'world' || state.combat) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = e.currentTarget.width / rect.width;
    const scaleY = e.currentTarget.height / rect.height;
    const cam = getCamera(e.currentTarget.width, e.currentTarget.height);
    const wx = (e.clientX - rect.left) * scaleX + cam.x;
    const wy = (e.clientY - rect.top) * scaleY + cam.y;
    state.player.targetPos = { x: Math.max(40, Math.min(WORLD_W - 40, wx)), y: Math.max(64, Math.min(WORLD_H - 36, wy)) };
    state.player.meditating = false;
  });

  $('btn-open-skills').onclick = openSkillsModal;
  $('btn-open-bag').onclick = openBagModal;
  $('btn-close-panel').onclick = () => $('modal-panel').classList.add('hidden');
  $('btn-meditate').onclick = toggleMeditate;
  $('btn-quick-zone').onclick = () => {
    const pt = ZONES[state.player.zone].portal;
    enterWorld(pt.target, pt.tx, pt.ty);
  };
  $('btn-context-action').onclick = () => triggerInteract(getNearbyInteractable());
  $('btn-breakthrough').onclick = startBreakthrough;
  $('bt-close').onclick = () => {
    $('modal-breakthrough').classList.add('hidden');
    state.breakthrough = null;
  };

  $('btn-toggle-chat').onclick = (e) => {
    const panel = $('chat-panel');
    panel.classList.toggle('collapsed');
    e.currentTarget.textContent = panel.classList.contains('collapsed') ? 'Mở' : 'Thu gọn';
  };
  $('chat-form').onsubmit = (e) => {
    e.preventDefault();
    const inp = $('chat-input');
    const txt = inp.value.trim();
    if (!txt) return;
    sendWs({ type: 'chat', text: txt });
    inp.value = '';
  };
}

function getCamera(viewW, viewH) {
  const cx = Math.max(0, Math.min(Math.max(0, WORLD_W - viewW), state.player.x - viewW / 2));
  const cy = Math.max(0, Math.min(Math.max(0, WORLD_H - viewH), state.player.y - viewH / 2));
  return { x: viewW >= WORLD_W ? (WORLD_W - viewW) / 2 : cx, y: viewH >= WORLD_H ? (WORLD_H - viewH) / 2 : cy };
}

function resizeCanvas(c) {
  const r = c.getBoundingClientRect();
  if (r.width > 0 && r.height > 0 && (c.width !== Math.floor(r.width) || c.height !== Math.floor(r.height))) {
    c.width = Math.floor(r.width);
    c.height = Math.floor(r.height);
  }
}

let lastTime = performance.now();
let meditateTick = 0;

function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const time = now / 1000;

  if (state.screen === 'title') {
    const bg = $('title-bg-canvas');
    resizeCanvas(bg);
    const bctx = bg.getContext('2d');
    bctx.fillStyle = '#07111a';
    bctx.fillRect(0, 0, bg.width, bg.height);
    // Moonlit mountain silhouette
    bctx.fillStyle = '#d9cfa8';
    bctx.beginPath();
    bctx.arc(bg.width * 0.44, bg.height * 0.28, 62, 0, Math.PI * 2);
    bctx.fill();
    bctx.fillStyle = '#0d1d29';
    bctx.beginPath();
    bctx.moveTo(0, bg.height);
    bctx.lineTo(0, bg.height * 0.62);
    bctx.lineTo(bg.width * 0.2, bg.height * 0.42);
    bctx.lineTo(bg.width * 0.4, bg.height * 0.66);
    bctx.lineTo(bg.width * 0.65, bg.height * 0.48);
    bctx.lineTo(bg.width, bg.height * 0.68);
    bctx.lineTo(bg.width, bg.height);
    bctx.closePath();
    bctx.fill();
    titleVfx.update(dt);
    titleVfx.drawTo(bctx, bg.width, bg.height);

    // Character preview canvas
    const pc = $('preview-canvas');
    const pctx = pc.getContext('2d');
    pctx.clearRect(0, 0, pc.width, pc.height);
    state.preview.animT += dt;
    const av = AVATARS[state.preview.avatarIdx];
    const dir = state.preview.dirs[state.preview.dirIdx];
    drawCharacterSprite(
      pctx,
      av.id,
      pc.width / 2,
      pc.height - 16,
      dir,
      state.preview.walking,
      state.preview.animT,
      state.preview.zoomed ? 2.1 : 1.55
    );
  } else if (state.screen === 'prologue') {
    const c = $('prologue-canvas');
    resizeCanvas(c);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#060e16';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = 'rgba(130, 175, 210, 0.2)';
    for (let i = 0; i < 45; i++) {
      const rx = ((i * 73 + time * 110) % c.width);
      const ry = ((i * 41 + time * 320) % c.height);
      ctx.fillRect(rx, ry, 1, 14);
    }
  } else if (state.screen === 'world') {
    updateWorld(dt, time, now);
    renderWorld(time);
  }

  if (state.combat) {
    renderCombat(dt, time);
  }

  if (state.breakthrough) {
    const bc = $('bt-canvas');
    const bctx = bc.getContext('2d');
    bctx.fillStyle = '#060d14';
    bctx.fillRect(0, 0, bc.width, bc.height);
    drawCharacterSprite(bctx, state.player.avatarId, 210, 185, 'S', false, time, 1.5, true);
    btVfx.update(dt);
    btVfx.drawTo(bctx, bc.width, bc.height);
  }
}

function updateWorld(dt, time, now) {
  const p = state.player;
  if (!state.combat && $('modal-panel').classList.contains('hidden') && $('modal-breakthrough').classList.contains('hidden')) {
    let dx = 0;
    let dy = 0;
    if (state.keys.has('w') || state.keys.has('arrowup')) dy -= 1;
    if (state.keys.has('s') || state.keys.has('arrowdown')) dy += 1;
    if (state.keys.has('a') || state.keys.has('arrowleft')) dx -= 1;
    if (state.keys.has('d') || state.keys.has('arrowright')) dx += 1;

    if (dx === 0 && dy === 0 && p.targetPos) {
      const tx = p.targetPos.x - p.x;
      const ty = p.targetPos.y - p.y;
      if (Math.hypot(tx, ty) > 6) {
        dx = tx;
        dy = ty;
      } else {
        p.targetPos = null;
      }
    }

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      const spd = 165;
      p.x = Math.max(40, Math.min(WORLD_W - 40, p.x + (dx / len) * spd * dt));
      p.y = Math.max(64, Math.min(WORLD_H - 36, p.y + (dy / len) * spd * dt));
      p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'E' : 'W') : dy > 0 ? 'S' : 'N';
      p.moving = true;
      p.animT += dt;
    } else {
      p.moving = false;
      p.animT += dt * 0.5;
    }
  } else {
    p.moving = false;
  }

  // Meditation accumulation
  if (p.meditating) {
    meditateTick += dt;
    if (meditateTick >= 1.2) {
      meditateTick = 0;
      const st = getStats();
      const onStone = p.zone === 'village' && Math.hypot(p.x - 480, p.y - 308) < 90;
      p.tuVi = Math.min(st.tuViMax, p.tuVi + (onStone ? 12 : 6));
      p.mp = Math.min(st.maxMp, p.mp + 5);
      p.satiety = Math.max(0, p.satiety - 1);
      updateHud();
    }
    if (!worldVfx.hasTag('meditate')) {
      const wc = $('world-canvas');
      const vw = wc.width || WORLD_W;
      const vh = wc.height || WORLD_H;
      const cam = getCamera(vw, vh);
      worldVfx.spawn('runeCircle', {
        x: ((p.x - cam.x) / vw) * 480,
        y: ((p.y - cam.y) / vh) * 320,
        palette: 'goldBreakthrough',
        tag: 'meditate',
      });
    }
  } else {
    worldVfx.stopTag('meditate');
  }

  if (now - state.lastMoveSent > 90 && p.id) {
    state.lastMoveSent = now;
    sendWs({ type: 'move', x: Math.round(p.x), y: Math.round(p.y), dir: p.dir, moving: p.moving, meditating: p.meditating });
  }

  const it = getNearbyInteractable();
  const btn = $('btn-context-action');
  if (it) {
    btn.textContent = it.label;
    btn.classList.remove('hidden');
  } else {
    btn.classList.add('hidden');
  }

  worldVfx.update(dt);
}

function renderWorld(time) {
  const c = $('world-canvas');
  resizeCanvas(c);
  const ctx = c.getContext('2d');
  const cam = getCamera(c.width, c.height);
  const zone = ZONES[state.player.zone];

  ctx.fillStyle = '#07111a';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.save();
  ctx.translate(-Math.round(cam.x), -Math.round(cam.y));

  drawZoneBackground(ctx, zone.id, WORLD_W, WORLD_H, time);
  drawPortal(ctx, zone.portal, time);

  // Herbs
  for (const h of zone.herbs) {
    if ((state.respawnTimers[`herb_${h.id}`] || 0) <= Date.now()) {
      drawHerbNode(ctx, h, time);
    }
  }

  // Y-sorted render list
  const list = [];
  for (const ob of zone.obstacles) {
    list.push({ y: ob.y + ob.h, draw: () => drawLandmark(ctx, ob, time) });
  }
  for (const npc of zone.npcs) {
    list.push({ y: npc.y, draw: () => drawNpcSprite(ctx, npc, time) });
  }
  for (const sp of zone.spawns) {
    if ((state.respawnTimers[sp.id] || 0) <= Date.now()) {
      const e = ENEMIES[sp.enemyId];
      list.push({
        y: sp.y,
        draw: () => {
          const sprite = getBeastSprite(e.kind, e.wounded);
          ctx.drawImage(sprite, Math.round(sp.x - 32), Math.round(sp.y - 54));
          ctx.font = 'bold 11px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#fca5a5';
          ctx.fillText(`${e.name} (LC ${e.lc})`, sp.x, sp.y - 58);
        },
      });
    }
  }
  for (const peer of state.peers.values()) {
    list.push({
      y: peer.y,
      draw: () => {
        drawCharacterSprite(ctx, peer.avatarId, peer.x, peer.y, peer.dir, peer.moving, time, 1, peer.meditating);
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#7ef9c8';
        ctx.fillText(`${peer.name} · ${peer.realmName}`, peer.x, peer.y - 58);
      },
    });
  }
  list.push({
    y: state.player.y,
    draw: () => {
      if (state.player.meditating) {
        ctx.strokeStyle = 'rgba(230, 180, 92, 0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(state.player.x, state.player.y + 1, 28 + Math.sin(time * 4) * 3, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawCharacterSprite(ctx, state.player.avatarId, state.player.x, state.player.y, state.player.dir, state.player.moving, state.player.animT, 1, state.player.meditating);
    },
  });

  list.sort((a, b) => a.y - b.y);
  for (const item of list) item.draw();

  for (const lt of zone.lanterns) drawLantern(ctx, lt.x, lt.y, time);
  ctx.restore();

  worldVfx.drawTo(ctx, c.width, c.height);
}

function renderCombat(dt, time) {
  const c = state.combat;
  if (!c) return;
  const cv = $('combat-canvas');
  const ctx = cv.getContext('2d');

  let vfxDt = dt;
  if (c.hitStop > 0) {
    c.hitStop = Math.max(0, c.hitStop - dt);
    vfxDt = 0;
  }

  let sx = 0;
  let sy = 0;
  if (c.shake > 0) {
    c.shake = Math.max(0, c.shake - dt);
    sx = (Math.random() * 2 - 1) * 5;
    sy = (Math.random() * 2 - 1) * 4;
  }

  ctx.save();
  ctx.translate(sx, sy);
  // Moonlit forest clearing backdrop
  ctx.fillStyle = '#08121b';
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = '#dad0a8';
  ctx.beginPath();
  ctx.arc(388, 52, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#112628';
  ctx.fillRect(0, 152, cv.width, 88);
  ctx.fillStyle = '#193534';
  ctx.beginPath();
  ctx.ellipse(240, 186, 210, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  c.playerLunge = Math.max(0, c.playerLunge - dt * 4);
  c.enemyLunge = Math.max(0, c.enemyLunge - dt * 4);
  const px = c.playerX + Math.sin(c.playerLunge * Math.PI) * 54;
  const ex = c.enemyX - Math.sin(c.enemyLunge * Math.PI) * 48;

  drawCharacterSprite(ctx, state.player.avatarId, px, 186, 'E', false, time, 1.45);
  const beast = getBeastSprite(c.enemy.kind, c.enemy.wounded);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(beast, Math.round(ex - 48), Math.round(186 - 84), 96, 96);

  if (vfxDt > 0) combatVfx.update(vfxDt);
  combatVfx.drawTo(ctx, cv.width, cv.height);

  // Floating damage numbers
  for (const f of c.floats) {
    f.y -= dt * 32;
    f.life -= dt;
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#07111a';
    ctx.fillText(f.text, f.x + 1, f.y + 1);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  c.floats = c.floats.filter((f) => f.life > 0);
  ctx.restore();
}

// ==================== BOOT ====================
initTitle();
initPrologue();
initCombatControls();
initControls();
connectWs();
requestAnimationFrame(tick);
