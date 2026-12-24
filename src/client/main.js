import {
  ACTIVE_SKILLS,
  AVATARS,
  COMBO_HITS,
  ITEMS,
  LINH_VAN_PASSIVES,
  QUESTS,
  REALMS,
  SPIRIT_ROOTS,
  ZONES,
  calcCombatPower,
  calcStats,
  resolveSkill,
} from '../shared/gameData.js';
import { angleToDir } from '../shared/combat.js';
import {
  assets,
  getItemIconDataUrl,
  getSkillIconDataUrl,
  loadAllAssets,
} from './assets.js';
import {
  requestAttack,
  requestDodge,
  requestSkill,
  spawnVfxAnim,
  spawnZoneMobs,
  updateRealTime,
  useQuickPill,
} from './combatEngine.js';
import { getZoneMap } from './mapData.js';
import { WorldRenderer } from './renderer.js';
import { PixelVfxLayer } from './vfx.js';

const SAVE_KEY = 'ptvd_m2_offline_save_v1';
const ONLINE_MODE = new URLSearchParams(window.location.search).get('online') === '1';
const DIR_ROW = { S: 0, E: 1, N: 2, W: 3 };

const renderer = new WorldRenderer();
const titleVfx = new PixelVfxLayer(320, 180);
titleVfx.spawn('fireflies', { x: 160, y: 170, fxLayer: 'front', tag: 'bg' });
const btVfx = new PixelVfxLayer(420, 220);

const state = {
  screen: 'title', // title | prologue | world
  reducedMotion: false,
  preview: { avatarIdx: 0, dirIdx: 0, dirs: ['S', 'E', 'N', 'W'], walking: false, zoomed: false, animT: 0 },
  prologueStep: 0,

  lanternMode: 'cone', // 'cone' | 'radial'
  trauma: 0,
  hitStop: 0,
  comboStep: 0,
  comboWindowT: 0,
  inputBuffer: null,
  dodgeCd: 0,
  pillCd: 0,
  shield: 0,
  shieldT: 0,
  atkBuffPct: 0,
  atkBuffT: 0,
  skillCds: {},
  linhVanIcd: {},
  mouseAimFresh: false,

  player: {
    id: null,
    name: 'Lâm Phong',
    avatarId: 'wuxia_blue',
    realm: 0,
    spiritRoot: null,
    tuVi: 0,
    hp: 130,
    mp: 60,
    stamina: 100,
    satiety: 100,
    stones: 12,
    zone: 'forest',
    x: 204,
    y: 384,
    dir: 'E',
    aimAngle: 0,
    moving: false,
    meditating: false,
    action: 'idle',
    actionT: 0,
    actionDuration: 0,
    iFrames: 0,
    hitFlash: 0,
    animT: 0,
    linhVanSlots: ['auto_shield', 'counter_qi', 'combo_surge'],
    bag: { healing_pill: 3, tu_vi_pill: 0, wolf_meat: 1, boar_hide: 0, herb: 0, jade_shard: 0, boss_soul: 0 },
    questIdx: 0,
    flags: {
      beatWoundedWolf: false,
      talkedTranBa: false,
      talkedMacKiem: false,
      beatWolfKing: false,
      petActive: false,
    },
  },

  pet: {
    active: false,
    x: 200,
    y: 400,
    dir: 'E',
    animT: 0,
    attackCd: 0,
    guardCd: 0,
    guardT: 0,
  },

  mobs: [],
  projectiles: [],
  vfxAnims: [],
  floats: [],
  afterimages: [],
  dynamicLights: [],
  respawnTimers: {},
  logs: [],
  peers: new Map(),
  onlineCount: 1,
  ws: null,
  lastMoveSent: 0,
  breakthrough: null,
  keys: new Set(),
  hooks: null,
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
    text: 'Khi mở mắt lại, mùi máu tanh và sương đêm lạnh buốt tràn ngập lồng ngực. Ký ức xa lạ ùa về: chủ thân xác này là thiếu niên mồ côi ở Thanh Khê Thôn, vừa bị Yêu Lang tập kích bên bìa Rừng Hắc Phong.',
    sys: '',
  },
  {
    step: 'Màn 3 / 4',
    title: 'Hệ Thống Thiên Đạo Thức Tỉnh',
    text: 'Một khung sáng ngọc bích bất ngờ hiện lên giữa thức hải — hệt như giao diện trò chơi điện tử bạn từng quen thuộc ở kiếp trước!',
    sys: '[ĐINH! KẾT NỐI LINH HỒN DỊ GIỚI THÀNH CÔNG]\nThân phận: Phàm Nhân · Thợ Săn Mồ Côi\nMở khóa: Đao Săn Combo 3 đòn [J], Thân Pháp Né [K], 4 Chiêu Thức [1–4], Linh Đăng [F] & 3 ô Linh Văn Bị Động!',
  },
  {
    step: 'Màn 4 / 4',
    title: 'Sương Mù Rừng Đêm',
    text: 'Tiếng gầm trầm đục vang lên phía trước ánh Linh Đăng leo lét. Nắm chặt thanh đao săn lạnh buốt — lần này, tự tay bạn quyết định vận mệnh!',
    sys: 'Mẹo: Bấm [J] / Chuột trái chém combo · [K] / Chuột phải lướt né khi thấy vạch đỏ báo hiệu · [1–4] tung chiêu · [Q] uống đan · [F] đổi nón sáng.',
  },
];

const $ = (id) => document.getElementById(id);

function getStats() {
  return calcStats(state.player);
}

function setScreen(name) {
  state.screen = name;
  ['title', 'prologue', 'world'].forEach((s) => {
    $(`screen-${s}`).classList.toggle('active', s === name);
  });
}

let toastTimer = null;
function showWorldToast(msg) {
  const el = $('world-toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
}

function showInlineToast(id, msg, ok = false) {
  const el = $(id);
  el.textContent = msg;
  el.classList.toggle('ok', ok);
  el.classList.remove('hidden');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.add('hidden'), 2800);
}

function addSystemLog(text, sender = null, realmName = null) {
  state.logs.push({ text, sender, realmName, ts: Date.now() });
  if (state.logs.length > 35) state.logs.shift();
  const body = $('chat-body');
  if (!body) return;
  body.innerHTML = '';
  for (const m of state.logs.slice(-20)) {
    const div = document.createElement('div');
    div.className = `chat-msg ${m.sender ? '' : 'sys'}`;
    if (m.sender) {
      const sp = document.createElement('span');
      sp.className = 'c-sender';
      sp.textContent = `${m.sender} (${m.realmName}): `;
      div.appendChild(sp);
      div.appendChild(document.createTextNode(m.text));
    } else {
      div.textContent = m.text;
    }
    body.appendChild(div);
  }
  body.scrollTop = body.scrollHeight;
}

function setReducedMotion(flag) {
  state.reducedMotion = Boolean(flag);
  $('title-reduced-motion').checked = state.reducedMotion;
  $('btn-toggle-motion').textContent = state.reducedMotion ? '🌙' : '✨';
  titleVfx.setReducedMotion(state.reducedMotion);
  btVfx.setReducedMotion(state.reducedMotion);
}

// ==================== LOCAL SAVE / LOAD (OFFLINE-FIRST) ====================
function saveProgress(silent = true) {
  try {
    const p = state.player;
    const payload = {
      v: 2,
      savedAt: Date.now(),
      player: {
        name: p.name,
        avatarId: p.avatarId,
        realm: p.realm,
        spiritRoot: p.spiritRoot,
        tuVi: p.tuVi,
        hp: Math.max(1, Math.round(p.hp)),
        mp: Math.round(p.mp),
        stamina: Math.round(p.stamina),
        satiety: Math.round(p.satiety),
        stones: p.stones,
        zone: p.zone,
        x: Math.round(p.x),
        y: Math.round(p.y),
        dir: p.dir,
        linhVanSlots: [...p.linhVanSlots],
        bag: { ...p.bag },
        questIdx: p.questIdx,
        flags: { ...p.flags },
      },
      lanternMode: state.lanternMode,
      reducedMotion: state.reducedMotion,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    if (!silent) showWorldToast('Đã lưu hành trình cục bộ!');
  } catch {
    if (!silent) showWorldToast('Không thể lưu dữ liệu trên trình duyệt này.');
  }
}

function loadSaveRaw() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data && data.v === 2 && data.player ? data : null;
  } catch {
    return null;
  }
}

function applySave(data) {
  const sp = data.player;
  Object.assign(state.player, sp, {
    action: 'idle',
    actionT: 0,
    iFrames: 0,
    hitFlash: 0,
    meditating: false,
    bag: { ...state.player.bag, ...(sp.bag || {}) },
    flags: { ...state.player.flags, ...(sp.flags || {}) },
    linhVanSlots: Array.isArray(sp.linhVanSlots) ? sp.linhVanSlots.slice(0, 3) : state.player.linhVanSlots,
  });
  state.lanternMode = data.lanternMode === 'radial' ? 'radial' : 'cone';
  setReducedMotion(Boolean(data.reducedMotion));
  state.pet.active = Boolean(state.player.flags.petActive);
}

// ==================== UI ICON HYDRATION ====================
const itemIconCache = {};
function getItemIconUrlCached(iconId) {
  if (!iconId) return '';
  if (!itemIconCache[iconId]) itemIconCache[iconId] = getItemIconDataUrl(iconId) || '';
  return itemIconCache[iconId];
}

function hydrateHotbarIcons() {
  if (!assets.loaded) return;
  const dodgeUrl = getSkillIconDataUrl('skill_dodge_dash');
  if (dodgeUrl) $('icon-dodge').src = dodgeUrl;
  const medUrl = getSkillIconDataUrl('skill_meditate');
  if (medUrl) $('icon-meditate').src = medUrl;
  const pillUrl = getItemIconUrlCached('hoi_huyet_dan');
  if (pillUrl) $('icon-pill').src = pillUrl;

  ACTIVE_SKILLS.forEach((raw, idx) => {
    const sk = resolveSkill(raw, state.player.realm);
    const url = getSkillIconDataUrl(sk.iconId);
    const imgEl = $(`icon-skill-${idx}`);
    if (imgEl && url) imgEl.src = url;
    const nmEl = $(`name-skill-${idx}`);
    if (nmEl) {
      const short = sk.name.split(' ').slice(-2).join(' ');
      nmEl.textContent = short;
      $(`slot-skill-${idx}`).title = `${sk.name} (${sk.cost} LL · hồi ${sk.cd}s) — ${sk.desc}`;
    }
  });
}

// ==================== TITLE SCREEN ====================
function drawTitlePreview(pc) {
  const pctx = pc.getContext('2d');
  pctx.clearRect(0, 0, pc.width, pc.height);
  const av = AVATARS[state.preview.avatarIdx];
  const dir = state.preview.dirs[state.preview.dirIdx];
  const img = assets.images[av.id === 'wuxia_blue' ? 'hero_walk_4dir' : av.id];
  const scale = state.preview.zoomed ? 1.85 : 1.4;
  const dw = 64 * scale;
  const dh = 64 * scale;
  const cx = pc.width / 2;
  const fy = pc.height - 12;

  pctx.fillStyle = 'rgba(0,0,0,0.45)';
  pctx.beginPath();
  pctx.ellipse(cx, fy + 2, 16 * scale, 6 * scale, 0, 0, Math.PI * 2);
  pctx.fill();

  if (!img || !img.complete || img.naturalWidth === 0) return;
  pctx.save();
  pctx.imageSmoothingEnabled = false;
  if (av.id === 'wuxia_blue') {
    const row = DIR_ROW[dir] ?? 0;
    const col = state.preview.walking ? Math.floor(state.preview.animT * 9) % 8 : 0;
    pctx.drawImage(img, col * 64, row * 64, 64, 64, Math.round(cx - dw / 2), Math.round(fy - 51 * scale), dw, dh);
  } else {
    if (dir === 'W') {
      pctx.translate(cx, 0);
      pctx.scale(-1, 1);
      pctx.drawImage(img, -dw / 2, Math.round(fy - 51 * scale), dw, dh);
    } else {
      pctx.drawImage(img, Math.round(cx - dw / 2), Math.round(fy - 51 * scale), dw, dh);
    }
  }
  pctx.restore();
}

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

  const saved = loadSaveRaw();
  if (saved) {
    const btn = $('btn-continue-save');
    btn.textContent = `Tiếp Tục · ${saved.player.name} (${(REALMS[saved.player.realm] || REALMS[0]).name})`;
    btn.classList.remove('hidden');
    btn.onclick = () => {
      applySave(saved);
      hydrateHotbarIcons();
      enterWorld(state.player.zone, state.player.x, state.player.y);
      addSystemLog(`Đã tiếp tục hành trình của [${state.player.name}].`);
      showWorldToast(`Chào mừng trở lại, ${state.player.name}!`);
    };
  }

  const prepareNewPlayer = (skipToVillage) => {
    const raw = $('player-name-input').value.trim();
    if (raw.length > 0 && raw.length < 2) {
      showInlineToast('title-error', 'Đạo hiệu cần từ 2 đến 14 ký tự.');
      return false;
    }
    const av = AVATARS[state.preview.avatarIdx];
    Object.assign(state.player, {
      name: raw || 'Lâm Phong',
      avatarId: av.id,
      realm: 0,
      spiritRoot: null,
      tuVi: 0,
      satiety: 100,
      stones: 12,
      linhVanSlots: ['auto_shield', 'counter_qi', 'combo_surge'],
      bag: { healing_pill: 3, tu_vi_pill: 0, wolf_meat: 1, boar_hide: 0, herb: 0, jade_shard: 0, boss_soul: 0 },
      questIdx: skipToVillage ? 1 : 0,
      flags: {
        beatWoundedWolf: skipToVillage,
        talkedTranBa: false,
        talkedMacKiem: false,
        beatWolfKing: false,
        petActive: false,
      },
      action: 'idle',
      actionT: 0,
      iFrames: 0,
      hitFlash: 0,
      meditating: false,
    });
    const st = getStats();
    state.player.hp = st.maxHp;
    state.player.mp = st.maxMp;
    state.player.stamina = st.maxStamina;
    state.respawnTimers = {};
    state.skillCds = {};
    state.linhVanIcd = {};
    state.shield = 0;
    state.shieldT = 0;
    return true;
  };

  $('btn-start-story').onclick = () => {
    if (!prepareNewPlayer(false)) return;
    state.prologueStep = 0;
    renderPrologue();
    setScreen('prologue');
  };

  $('btn-skip-village').onclick = () => {
    if (!prepareNewPlayer(true)) return;
    hydrateHotbarIcons();
    enterWorld('village', 512, 412);
    addSystemLog('Đã tiến vào Thanh Khê Thôn. Tới Trận Pháp Tụ Linh giữa làng để bế quan!');
    showWorldToast('Chào mừng đến Thanh Khê Thôn!');
  };

  if (ONLINE_MODE) {
    $('title-online-text').textContent = 'Chế độ Online thử nghiệm · Đang kết nối...';
    $('hud-online').classList.remove('hidden');
    $('chat-form').classList.remove('hidden');
    $('log-header-title').textContent = 'Truyền Âm Thế Giới';
  }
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
    state.prologueStep === PROLOGUE_CARDS.length - 1 ? 'Cầm Đao Nghênh Chiến!' : 'Tiếp tục';
}

function initPrologue() {
  const goForest = () => {
    hydrateHotbarIcons();
    enterWorld('forest', 208, 384);
    state.player.aimAngle = 0;
    state.player.dir = 'E';
    addSystemLog('[Hệ Thống] Phát hiện Yêu Lang Bị Thương phía trước! Nhấn [J] / Chuột trái chém, [K] né vạch đỏ.');
    showWorldToast('Yêu Lang Bị Thương ở ngay phía trước! [J] Chém · [K] Né');
  };
  $('btn-prologue-skip').onclick = goForest;
  $('btn-prologue-next').onclick = () => {
    if (state.prologueStep < PROLOGUE_CARDS.length - 1) {
      state.prologueStep++;
      renderPrologue();
    } else {
      goForest();
    }
  };
}

// ==================== WORLD & HUD ====================
function enterWorld(zoneId, x, y) {
  const zoneMap = getZoneMap(zoneId);
  state.player.zone = zoneId;
  state.player.x = Math.max(40, Math.min(zoneMap.width - 40, x));
  state.player.y = Math.max(48, Math.min(zoneMap.height - 40, y));
  state.player.meditating = false;
  state.player.action = 'idle';
  state.projectiles = [];
  state.vfxAnims = [];
  state.floats = [];
  state.afterimages = [];
  state.dynamicLights = [];
  state.pet.x = state.player.x - 24;
  state.pet.y = state.player.y + 8;
  state.pet.active = Boolean(state.player.flags.petActive);
  spawnZoneMobs(state, zoneId);
  renderer.resetCamera(state.player);
  setScreen('world');
  hydrateHotbarIcons();
  updateHud();
  saveProgress(true);
  if (ONLINE_MODE && state.ws) {
    state.ws.send(JSON.stringify({ type: 'zone', zone: zoneId, x: state.player.x, y: state.player.y }));
  }
}

function updateQuestProgress() {
  const p = state.player;
  if (p.questIdx === 0 && p.flags.beatWoundedWolf) {
    p.questIdx = 1;
    addSystemLog('Hoàn thành Hồi 1! Hãy qua cổng Tây về Thanh Khê Thôn.');
    showWorldToast('Hoàn thành Hồi 1! Quay về Thanh Khê Thôn.');
  }
  if (p.questIdx === 1 && p.flags.talkedTranBa && p.flags.talkedMacKiem) {
    p.questIdx = 2;
    addSystemLog('Hoàn thành Hồi 2! Ra Rừng Hắc Phong thu 2 Thanh Tâm Thảo & 1 Ngọc Giản.');
    showWorldToast('Hoàn thành Hồi 2! Ra Rừng Hắc Phong săn yêu thú.');
  }
  if (p.questIdx === 2 && (p.bag.herb || 0) >= 2 && (p.bag.jade_shard || 0) >= 1) {
    p.questIdx = 3;
    p.tuVi = Math.min(getStats().tuViMax, p.tuVi + 30);
    addSystemLog('Ngọc Giản cộng hưởng (+30 Tu Vi)! Tới Trận Pháp Tụ Linh đột phá.');
    showWorldToast('Ngọc Giản cộng hưởng (+30 Tu Vi)! Đột phá lên Luyện Khí.');
  }
  if (p.questIdx === 3 && p.realm >= 1) {
    p.questIdx = 4;
    addSystemLog('Hoàn thành Hồi 4! Đã mở khóa Cửu Tiêu Lôi Quyết [4] — khiêu chiến Lang Vương!');
  }
}

function updateHud() {
  updateQuestProgress();
  const p = state.player;
  const st = getStats();
  const lc = calcCombatPower(st);

  $('hud-name').textContent = p.name;
  const rootName = p.spiritRoot ? SPIRIT_ROOTS.find((r) => r.id === p.spiritRoot)?.name.split(' ')[0] : '';
  $('hud-realm').textContent = st.realmName + (rootName ? ` · ${rootName}` : '');
  $('hud-lc').textContent = `LC ${lc}`;
  $('hud-zone').textContent = ZONES[p.zone].name;
  $('hud-time').textContent = p.zone === 'forest' ? 'Đêm Sương' : 'Đêm Làng Ấm';
  $('hud-stones').textContent = `💎 ${p.stones} LT`;
  $('hud-online').textContent = `👥 ${state.onlineCount}`;

  $('bar-hp').style.width = `${Math.max(0, Math.min(100, (p.hp / st.maxHp) * 100))}%`;
  $('txt-hp').textContent = `${Math.round(p.hp)}/${st.maxHp}`;
  $('bar-mp').style.width = `${Math.max(0, Math.min(100, (p.mp / st.maxMp) * 100))}%`;
  $('txt-mp').textContent = `${Math.round(p.mp)}/${st.maxMp}`;
  $('bar-stamina').style.width = `${Math.max(0, Math.min(100, (p.stamina / st.maxStamina) * 100))}%`;
  $('txt-stamina').textContent = `${Math.round(p.stamina)}`;
  $('bar-tuvi').style.width = `${Math.max(0, Math.min(100, (p.tuVi / st.tuViMax) * 100))}%`;
  $('txt-tuvi').textContent = `${Math.round(p.tuVi)}/${st.tuViMax}`;
  $('bar-food').style.width = `${Math.max(0, Math.min(100, p.satiety))}%`;
  $('txt-food').textContent = `${Math.round(p.satiety)}`;

  const buffs = [];
  if (state.shield > 0) buffs.push(`Khiên ${Math.round(state.shield)} (${state.shieldT.toFixed(1)}s)`);
  if (state.atkBuffT > 0) buffs.push(`+18% Công (${state.atkBuffT.toFixed(1)}s)`);
  if (state.pet.active) buffs.push(state.pet.guardT > 0 ? 'Tiểu Hoàng Hộ Chủ!' : 'Tiểu Hoàng theo cùng');
  $('hud-buffs').textContent = buffs.join(' · ');

  const canBt = p.tuVi >= st.tuViMax && p.realm < REALMS.length - 1;
  $('btn-breakthrough').classList.toggle('hidden', !canBt);
  $('btn-quick-zone').textContent = p.zone === 'village' ? 'Ra Rừng Hắc Phong' : 'Về Thanh Khê Thôn';
  $('name-lantern').textContent = state.lanternMode === 'cone' ? 'Nón sáng' : 'Tỏa tròn';
  $('qty-pill').textContent = String(p.bag.healing_pill || 0);

  // Action bar cooldown overlays
  const setCd = (id, val, slotId) => {
    const el = $(id);
    const slot = slotId ? $(slotId) : null;
    if (val > 0.05) {
      el.textContent = val >= 1 ? val.toFixed(0) : val.toFixed(1);
      el.classList.remove('hidden');
      if (slot) slot.classList.add('on-cd');
    } else {
      el.classList.add('hidden');
      if (slot) slot.classList.remove('on-cd');
    }
  };
  setCd('cd-dodge', state.dodgeCd, 'slot-dodge');
  setCd('cd-pill', state.pillCd, 'slot-pill');
  ACTIVE_SKILLS.forEach((raw, idx) => {
    const sk = resolveSkill(raw, p.realm);
    setCd(`cd-skill-${idx}`, state.skillCds[sk.id] || 0, `slot-skill-${idx}`);
  });
  $('slot-meditate').classList.toggle('active-glow', p.meditating);

  // Boss HP bar when near Boss
  const boss = state.mobs.find((m) => m.isBoss && m.state !== 'dead');
  const showBoss = boss && Math.hypot(boss.x - p.x, boss.y - p.y) < 320;
  $('boss-hud').classList.toggle('hidden', !showBoss);
  if (showBoss) {
    $('boss-name').textContent = boss.name;
    $('boss-phase').textContent = boss.phase2Done ? 'Pha 2 · Gọi Đàn!' : `Yêu Vương · LC ${boss.lc}`;
    $('boss-hp-fill').style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
    $('boss-hp-txt').textContent = `${Math.ceil(boss.hp)} / ${boss.maxHp}`;
  }

  // Quest panel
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

// ==================== INTERACTIONS ====================
function getNearbyInteractable() {
  const p = state.player;
  const zoneCfg = ZONES[p.zone];
  const zoneMap = getZoneMap(p.zone);
  const dist = (ax, ay) => Math.hypot(p.x - ax, p.y - ay);

  if (dist(zoneCfg.portal.x, zoneCfg.portal.y) < 52) {
    return { kind: 'portal', x: zoneCfg.portal.x, y: zoneCfg.portal.y, yOff: 30, label: zoneCfg.portal.label, data: zoneCfg.portal };
  }
  for (const npc of zoneMap.npcs) {
    if (npc.id === 'tieu_hoang' && p.flags.petActive) continue;
    if (dist(npc.x, npc.y) < 58) {
      return { kind: 'npc', x: npc.x, y: npc.y, yOff: 62, label: `Nói chuyện: ${npc.name}`, data: npc };
    }
  }
  for (const ch of zoneMap.chests) {
    if (!p.flags[`opened_${ch.id}`] && dist(ch.x, ch.y) < 46) {
      return { kind: 'chest', x: ch.x, y: ch.y, yOff: 30, label: `Mở ${ch.name}`, data: ch };
    }
  }
  for (const h of zoneMap.herbs) {
    if ((state.respawnTimers[`herb_${h.id}`] || 0) <= Date.now() && dist(h.x, h.y) < 44) {
      return { kind: 'herb', x: h.x, y: h.y, yOff: 26, label: `Hái ${h.name}`, data: h };
    }
  }
  if (zoneCfg.meditateSpot && dist(zoneCfg.meditateSpot.x, zoneCfg.meditateSpot.y) < zoneCfg.meditateSpot.r) {
    return {
      kind: 'meditate',
      x: zoneCfg.meditateSpot.x,
      y: zoneCfg.meditateSpot.y,
      yOff: 36,
      label: p.meditating ? 'Dừng bế quan' : 'Tọa Thiền tụ khí (x2)',
    };
  }
  return null;
}

function triggerInteract(it) {
  if (!it) return;
  const p = state.player;
  if (it.kind === 'portal') {
    enterWorld(it.data.target, it.data.tx, it.data.ty);
  } else if (it.kind === 'npc') {
    openNpcModal(it.data);
  } else if (it.kind === 'chest') {
    const ch = it.data;
    p.flags[`opened_${ch.id}`] = true;
    const got = [];
    if (ch.stones) {
      p.stones += ch.stones;
      got.push(`+${ch.stones} LT`);
    }
    if (ch.healingPill) {
      p.bag.healing_pill = (p.bag.healing_pill || 0) + ch.healingPill;
      got.push(`+${ch.healingPill} Hồi Huyết Đan`);
    }
    if (ch.tuViPill) {
      p.bag.tu_vi_pill = (p.bag.tu_vi_pill || 0) + ch.tuViPill;
      got.push(`+${ch.tuViPill} Tụ Khí Đan`);
    }
    if (ch.jadeShard) {
      p.bag.jade_shard = (p.bag.jade_shard || 0) + ch.jadeShard;
      got.push(`+${ch.jadeShard} Ngọc Giản`);
    }
    spawnVfxAnim(state, 'hit_spark', ch.x, ch.y - 10, { scale: 0.45, additive: true, fps: 40 });
    addSystemLog(`Mở ${ch.name}! Nhận ${got.join(' · ')}`);
    showWorldToast(`Mở ${ch.name}: ${got.join(' · ')}`);
    saveProgress(true);
    updateHud();
  } else if (it.kind === 'herb') {
    p.bag.herb = (p.bag.herb || 0) + 1;
    state.respawnTimers[`herb_${it.data.id}`] = Date.now() + 18000;
    spawnVfxAnim(state, 'hit_spark', it.data.x, it.data.y - 8, { scale: 0.35, additive: true, fps: 45 });
    addSystemLog(`Thu hoạch +1 ${it.data.name}.`);
    showWorldToast(`+1 ${it.data.name}!`);
    saveProgress(true);
    updateHud();
  } else if (it.kind === 'meditate') {
    toggleMeditate();
  }
}

function toggleMeditate() {
  const p = state.player;
  if (p.action === 'dead') return;
  p.meditating = !p.meditating;
  if (p.meditating) {
    const spot = ZONES[p.zone]?.meditateSpot;
    const onArray = spot && Math.hypot(p.x - spot.x, p.y - spot.y) < spot.r + 16;
    showWorldToast(onArray ? 'Bế quan trên Trận Pháp Tụ Linh (tụ khí x2)!' : 'Đang vận công bế quan...');
  }
  updateHud();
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
  openPanel('Nhân Vật · Kỹ Năng & Linh Văn', (body) => {
    const p = state.player;
    const st = getStats();
    const lc = calcCombatPower(st);

    const statBox = document.createElement('div');
    statBox.className = 'section-box';
    statBox.innerHTML = `
      <h4>Chỉ số hiện tại — ${st.realmName} (Lực chiến: ${lc})</h4>
      <div>SL: <b>${st.maxHp}</b> · LL: <b>${st.maxMp}</b> · TL: <b>${st.maxStamina}</b> · Công: <b>${st.atk}</b> · Thủ: <b>${st.def}</b> · Tốc: <b>${st.spd}</b> · Bạo kích: <b>${st.crit}%</b></div>
      <div style="color:#98adbf;font-size:12px;margin-top:4px;">Linh căn: <b style="color:#ffe099">${p.spiritRoot ? SPIRIT_ROOTS.find((r) => r.id === p.spiritRoot).name : 'Chưa khai mở (Đột phá Luyện Khí)'}</b> · Linh thú: <b style="color:#7ef9c8">${p.flags.petActive ? 'Tiểu Hoàng đang Hộ Chủ' : 'Chưa gọi (gặp Tiểu Hoàng tại làng)'}</b></div>
    `;
    body.appendChild(statBox);

    const lvBox = document.createElement('div');
    lvBox.className = 'section-box';
    lvBox.innerHTML = `<h4>3 Ô Linh Văn Bị Động (kích hoạt tự động có hồi chiêu)</h4><p style="font-size:12px;color:#98adbf;margin-bottom:8px;">Chuyển thể từ cơ chế ô tự động Phong Vân sang đánh tay thời gian thực.</p>`;
    [0, 1, 2].forEach((slotIdx) => {
      const row = document.createElement('div');
      row.className = 'auto-slot-row';
      const lbl = document.createElement('span');
      lbl.textContent = `Ô ${slotIdx + 1}:`;
      const sel = document.createElement('select');
      LINH_VAN_PASSIVES.forEach((lv) => {
        const opt = document.createElement('option');
        opt.value = lv.id;
        opt.textContent = `${lv.name} — ${lv.desc}`;
        if (p.linhVanSlots[slotIdx] === lv.id) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.onchange = () => {
        p.linhVanSlots[slotIdx] = sel.value;
        saveProgress(true);
        showInlineToast('panel-toast', `Đã gắn Linh Văn ô ${slotIdx + 1}!`, true);
      };
      row.appendChild(lbl);
      row.appendChild(sel);
      lvBox.appendChild(row);
    });
    body.appendChild(lvBox);

    const actBox = document.createElement('div');
    actBox.className = 'section-box';
    actBox.innerHTML = '<h4>Đao Pháp Combo [J / Chuột trái] &amp; 4 Chiêu Chủ Động [1–4]</h4>';
    const grid = document.createElement('div');
    grid.className = 'skill-list-grid';
    COMBO_HITS.forEach((h) => {
      const card = document.createElement('div');
      card.className = 'item-card';
      card.innerHTML = `<strong>[J] ${h.label}</strong><small>${Math.round(h.mult * 100)}% Công · ${h.staminaCost} TL</small><small>Cung ${h.arcDeg}° tầm ${h.range}px</small>`;
      grid.appendChild(card);
    });
    ACTIVE_SKILLS.forEach((raw) => {
      const sk = resolveSkill(raw, p.realm);
      const card = document.createElement('div');
      card.className = 'item-card';
      const iconUrl = getSkillIconDataUrl(sk.iconId);
      card.innerHTML = `
        <div class="item-card-row">
          ${iconUrl ? `<img class="item-icon-px" src="${iconUrl}" alt="${sk.name}" />` : ''}
          <div><strong>[${sk.hotkey}] ${sk.name}</strong><small style="display:block">${sk.cost} LL · Hồi ${sk.cd}s</small></div>
        </div>
        <small>${sk.desc}</small>
      `;
      grid.appendChild(card);
    });
    actBox.appendChild(grid);
    body.appendChild(actBox);

    const resetRow = document.createElement('div');
    resetRow.style.display = 'flex';
    resetRow.style.justifyContent = 'flex-end';
    resetRow.style.gap = '8px';
    const rBtn = document.createElement('button');
    rBtn.type = 'button';
    rBtn.className = 'btn-chip danger';
    rBtn.textContent = 'Xóa bản lưu cục bộ';
    rBtn.onclick = () => {
      localStorage.removeItem(SAVE_KEY);
      showInlineToast('panel-toast', 'Đã xóa dữ liệu lưu. Tải lại trang để chơi mới.', true);
    };
    resetRow.appendChild(rBtn);
    body.appendChild(resetRow);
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
      const ic = getItemIconUrlCached(item.iconId);
      card.innerHTML = `
        <div class="item-card-row">
          ${ic ? `<img class="item-icon-px" src="${ic}" alt="${item.name}" />` : ''}
          <div><strong style="color:${item.color}">${item.name} ×${qty}</strong></div>
        </div>
        <small>${item.desc}</small>
      `;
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
            p.hp = Math.min(st.maxHp, p.hp + 24);
          }
          p.bag[item.id]--;
          saveProgress(true);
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
      box.innerHTML = `<p>Lão nhấp chén trà nóng: "Mày còn sống trở về là phúc lớn rồi! Yêu lang và heo rừng gần đây hung hãn lạ thường. Ta có chút Hồi Huyết Đan phòng thân cho mày đây."</p>`;
      if (!p.flags.talkedTranBa) {
        p.flags.talkedTranBa = true;
        p.bag.healing_pill = (p.bag.healing_pill || 0) + 2;
        p.stones += 10;
        showInlineToast('panel-toast', 'Nhận +2 Hồi Huyết Đan & +10 Linh Thạch từ Trần Bá!', true);
        saveProgress(true);
        updateHud();
      }
      const rest = document.createElement('button');
      rest.className = 'btn-chip';
      rest.textContent = 'Nghỉ ngơi hồi đầy (5 LT)';
      rest.onclick = () => {
        if (p.stones < 5) return showInlineToast('panel-toast', 'Không đủ 5 Linh Thạch.');
        const st = getStats();
        p.stones -= 5;
        p.hp = st.maxHp;
        p.mp = st.maxMp;
        p.stamina = st.maxStamina;
        p.satiety = 100;
        saveProgress(true);
        updateHud();
        showInlineToast('panel-toast', 'Đã hồi đầy Sinh Lực, Linh Lực & Thể Lực!', true);
      };
      btns.appendChild(rest);
    } else if (npc.id === 'to_nuong') {
      box.innerHTML = `<p>"Rừng Hắc Phong nhiều Thanh Tâm Thảo. Đem về đây ta luyện đan hoặc thu mua thú bì giúp ngươi!"</p>`;
      const ex1 = document.createElement('button');
      ex1.className = 'btn-chip';
      ex1.textContent = '1 Thanh Tâm Thảo → 1 Hồi Huyết Đan';
      ex1.onclick = () => {
        if ((p.bag.herb || 0) < 1) return showInlineToast('panel-toast', 'Cần 1 Thanh Tâm Thảo (hái ở Rừng Hắc Phong).');
        p.bag.herb--;
        p.bag.healing_pill = (p.bag.healing_pill || 0) + 1;
        saveProgress(true);
        updateHud();
        showInlineToast('panel-toast', 'Luyện thành 1 Hồi Huyết Đan!', true);
      };
      const ex2 = document.createElement('button');
      ex2.className = 'btn-chip';
      ex2.textContent = '1 Thảo + 10 LT → 1 Tụ Khí Đan (+45 Tu Vi)';
      ex2.onclick = () => {
        if ((p.bag.herb || 0) < 1 || p.stones < 10) return showInlineToast('panel-toast', 'Cần 1 Thanh Tâm Thảo và 10 LT.');
        p.bag.herb--;
        p.stones -= 10;
        p.bag.tu_vi_pill = (p.bag.tu_vi_pill || 0) + 1;
        saveProgress(true);
        updateHud();
        showInlineToast('panel-toast', 'Luyện thành 1 Tụ Khí Đan!', true);
      };
      const ex3 = document.createElement('button');
      ex3.className = 'btn-chip';
      ex3.textContent = 'Bán 1 Thú Bì → +14 LT';
      ex3.onclick = () => {
        if ((p.bag.boar_hide || 0) < 1) return showInlineToast('panel-toast', 'Chưa có Hắc Phong Thú Bì (săn Heo Rừng).');
        p.bag.boar_hide--;
        p.stones += 14;
        saveProgress(true);
        updateHud();
        showInlineToast('panel-toast', 'Đã bán 1 Thú Bì, nhận +14 Linh Thạch!', true);
      };
      btns.appendChild(ex1);
      btns.appendChild(ex2);
      btns.appendChild(ex3);
    } else if (npc.id === 'mac_kiem') {
      box.innerHTML = `<p>Hắn chắp tay hành lễ: "Đạo hữu thân mang dị khí… Hãy tìm <b>Mảnh Ngọc Giản Cổ</b> sau bầy yêu lang, rồi ngồi thiền tại <b>Trận Pháp Tụ Linh</b> giữa làng đến 100 Tu Vi. Đột phá Luyện Khí sẽ nâng chiêu [4] thành <b>Cửu Tiêu Lôi Quyết</b>!"</p>`;
      if (!p.flags.talkedMacKiem) {
        p.flags.talkedMacKiem = true;
        p.tuVi = Math.min(getStats().tuViMax, p.tuVi + 20);
        showInlineToast('panel-toast', 'Ngộ đạo từ Mạc Kiếm Khách (+20 Tu Vi)!', true);
        saveProgress(true);
        updateHud();
      }
    } else {
      box.innerHTML = `<p>"Gâu! Gâu!" — Tiểu Hoàng vẫy đuôi nhìn bạn. Khi đồng hành, Tiểu Hoàng sẽ tự động lao vào <b>Hộ Chủ</b> (hút aggro, giảm 15% sát thương lên bạn và phụ cắn yêu thú!).</p>`;
      const callBtn = document.createElement('button');
      callBtn.className = 'btn-cta';
      callBtn.textContent = p.flags.petActive ? 'Cho Tiểu Hoàng nghỉ ở làng' : 'Gọi Tiểu Hoàng đồng hành Hộ Chủ!';
      callBtn.onclick = () => {
        p.flags.petActive = !p.flags.petActive;
        state.pet.active = p.flags.petActive;
        state.pet.x = p.x - 24;
        state.pet.y = p.y + 8;
        $('modal-panel').classList.add('hidden');
        saveProgress(true);
        updateHud();
        addSystemLog(p.flags.petActive ? 'Tiểu Hoàng đã nhập đội Hộ Chủ!' : 'Tiểu Hoàng ở lại trông làng.');
        showWorldToast(p.flags.petActive ? 'Tiểu Hoàng đồng hành Hộ Chủ!' : 'Tiểu Hoàng nghỉ ngơi ở làng.');
      };
      btns.appendChild(callBtn);
    }

    body.appendChild(box);
    body.appendChild(btns);
  });
}

// ==================== BREAKTHROUGH ====================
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
  state.breakthrough = { phase: 'lightning' };

  setTimeout(() => {
    btVfx.stopTag('bt');
    btVfx.spawn('levelUp', { x: 210, y: 182, palette: 'goldBreakthrough' });
    btVfx.spawn('holyPillar', { x: 210, y: 185, palette: 'goldBreakthrough' });

    p.realm++;
    p.tuVi = 0;
    const st = getStats();
    p.hp = st.maxHp;
    p.mp = st.maxMp;
    p.stamina = st.maxStamina;
    hydrateHotbarIcons();
    addSystemLog(`Chúc mừng [${p.name}] độ kiếp thành công lên ${st.realmName}!`);

    if (p.realm === 1 && !p.spiritRoot) {
      $('bt-desc').textContent = 'Khai mạch thành công! Hãy chọn Ngũ Hành Linh Căn bản mệnh:';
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
          saveProgress(true);
          updateHud();
          showWorldToast(`Thức tỉnh ${rt.name}! Chiêu [4] nâng cấp thành Cửu Tiêu Lôi Quyết!`);
        };
        grid.appendChild(b);
      });
      grid.classList.remove('hidden');
    } else {
      $('bt-desc').textContent = `Đã đột phá thành công lên ${st.realmName}! Lực chiến tăng mạnh!`;
      $('bt-close').classList.remove('hidden');
    }
    saveProgress(true);
    updateHud();
  }, 1800);
}

// ==================== OPTIONAL ONLINE WEBSOCKET (?online=1) ====================
function connectWs() {
  if (!ONLINE_MODE) return;
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const ws = new WebSocket(`${proto}//${location.host}/ws`);
  state.ws = ws;
  ws.addEventListener('open', () => {
    $('title-online-text').textContent = 'Chế độ Online thử nghiệm · Đã kết nối';
    ws.send(JSON.stringify({
      type: 'join',
      name: state.player.name,
      avatarId: state.player.avatarId,
      zone: state.player.zone,
      x: state.player.x,
      y: state.player.y,
      realm: state.player.realm,
      lc: calcCombatPower(getStats()),
    }));
  });
  ws.addEventListener('message', (ev) => {
    try {
      const msg = JSON.parse(ev.data);
      if (msg.type === 'online') {
        state.onlineCount = msg.count;
        $('hud-online').textContent = `👥 ${msg.count}`;
      } else if (msg.type === 'chat' && msg.msg) {
        addSystemLog(msg.msg.text, msg.msg.system ? null : msg.msg.sender, msg.msg.realmName);
      }
    } catch {
      // ignore malformed packet
    }
  });
}

// ==================== CONTROLS ====================
function getHooks() {
  return {
    canMove: $('modal-panel').classList.contains('hidden') && $('modal-breakthrough').classList.contains('hidden'),
    onLog: (txt) => addSystemLog(txt),
    onToast: (txt) => showWorldToast(txt),
    onSave: () => saveProgress(true),
    onHudDirty: () => updateHud(),
    onLightningBurst: (tx, ty) => {
      state.dynamicLights.push({ x: tx, y: ty, radius: 140, color: '#d49eff', life: 0.55, maxLife: 0.55 });
    },
    onRespawnVillage: () => {
      enterWorld('village', 512, 412);
      showWorldToast('Bạn đã hồi sinh tại Thanh Khê Thôn!');
    },
  };
}

function initControls() {
  window.addEventListener('keydown', (e) => {
    if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      state.keys.add(k);
      state.mouseAimFresh = false;
      state.player.meditating = false;
    } else if (state.screen === 'world' && $('modal-panel').classList.contains('hidden') && $('modal-breakthrough').classList.contains('hidden')) {
      if (k === 'j') requestAttack(state, getStats());
      else if (k === 'k' || k === 'shift') requestDodge(state);
      else if (k === '1') requestSkill(state, 0, getStats(), getHooks());
      else if (k === '2') requestSkill(state, 1, getStats(), getHooks());
      else if (k === '3') requestSkill(state, 2, getStats(), getHooks());
      else if (k === '4') requestSkill(state, 3, getStats(), getHooks());
      else if (k === 'q') useQuickPill(state, getStats(), getHooks());
      else if (k === 'f') {
        state.lanternMode = state.lanternMode === 'cone' ? 'radial' : 'cone';
        showWorldToast(`Linh Đăng: ${state.lanternMode === 'cone' ? 'Nón sáng định hướng' : 'Ánh sáng tỏa tròn'}`);
        updateHud();
      } else if (k === 'e') {
        triggerInteract(getNearbyInteractable());
      } else if (k === ' ') {
        e.preventDefault();
        toggleMeditate();
      }
    }
  });
  window.addEventListener('keyup', (e) => state.keys.delete(e.key.toLowerCase()));

  // Mouse aim + LMB attack + RMB dodge on world canvas
  const wc = $('world-canvas');
  wc.addEventListener('pointermove', (e) => {
    if (state.screen !== 'world') return;
    const pt = renderer.screenToWorld(e.clientX, e.clientY, wc);
    state.player.aimAngle = Math.atan2(pt.y - state.player.y, pt.x - state.player.x);
    state.player.dir = angleToDir(state.player.aimAngle);
    state.mouseAimFresh = true;
  });
  wc.addEventListener('pointerdown', (e) => {
    if (state.screen !== 'world') return;
    if (!$('modal-panel').classList.contains('hidden') || !$('modal-breakthrough').classList.contains('hidden')) return;
    const pt = renderer.screenToWorld(e.clientX, e.clientY, wc);
    state.player.aimAngle = Math.atan2(pt.y - state.player.y, pt.x - state.player.x);
    state.player.dir = angleToDir(state.player.aimAngle);
    state.mouseAimFresh = true;
    if (e.button === 2) {
      requestDodge(state);
    } else if (e.button === 0) {
      requestAttack(state, getStats());
    }
  });
  wc.addEventListener('contextmenu', (e) => e.preventDefault());

  // Touch D-pad
  document.querySelectorAll('.dpad-btn').forEach((btn) => {
    const k = { N: 'w', S: 's', W: 'a', E: 'd' }[btn.dataset.dir];
    const start = (ev) => {
      ev.preventDefault();
      state.keys.add(k);
      state.mouseAimFresh = false;
      state.player.meditating = false;
    };
    const end = () => state.keys.delete(k);
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointerleave', end);
    btn.addEventListener('pointercancel', end);
  });

  // Action bar buttons
  $('slot-attack').onclick = () => requestAttack(state, getStats());
  $('slot-dodge').onclick = () => requestDodge(state);
  [0, 1, 2, 3].forEach((idx) => {
    $(`slot-skill-${idx}`).onclick = () => requestSkill(state, idx, getStats(), getHooks());
  });
  $('slot-pill').onclick = () => useQuickPill(state, getStats(), getHooks());
  $('slot-lantern').onclick = () => {
    state.lanternMode = state.lanternMode === 'cone' ? 'radial' : 'cone';
    showWorldToast(`Linh Đăng: ${state.lanternMode === 'cone' ? 'Nón sáng định hướng' : 'Ánh sáng tỏa tròn'}`);
    updateHud();
  };
  $('slot-meditate').onclick = toggleMeditate;

  // Top HUD & panels
  $('btn-open-skills').onclick = openSkillsModal;
  $('btn-open-bag').onclick = openBagModal;
  $('btn-save-now').onclick = () => saveProgress(false);
  $('btn-close-panel').onclick = () => $('modal-panel').classList.add('hidden');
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
    if (!txt || !state.ws) return;
    state.ws.send(JSON.stringify({ type: 'chat', text: txt }));
    inp.value = '';
  };
}

// ==================== MAIN LOOP ====================
function resizeCanvas(c) {
  const r = c.getBoundingClientRect();
  if (r.width > 0 && r.height > 0 && (c.width !== Math.floor(r.width) || c.height !== Math.floor(r.height))) {
    c.width = Math.floor(r.width);
    c.height = Math.floor(r.height);
  }
}

let lastTime = performance.now();
let hudAccum = 0;
let saveAccum = 0;

function tick(now) {
  requestAnimationFrame(tick); // Always first line so loop never stalls
  const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;
  const time = now / 1000;

  if (state.screen === 'title') {
    const bg = $('title-bg-canvas');
    resizeCanvas(bg);
    const bctx = bg.getContext('2d');
    bctx.fillStyle = '#07111a';
    bctx.fillRect(0, 0, bg.width, bg.height);
    // Moonlit mountain silhouette
    bctx.fillStyle = '#dfd5ad';
    bctx.beginPath();
    bctx.arc(bg.width * 0.42, bg.height * 0.25, 58, 0, Math.PI * 2);
    bctx.fill();
    bctx.fillStyle = '#0c1d28';
    bctx.beginPath();
    bctx.moveTo(0, bg.height);
    bctx.lineTo(0, bg.height * 0.65);
    bctx.lineTo(bg.width * 0.18, bg.height * 0.44);
    bctx.lineTo(bg.width * 0.36, bg.height * 0.68);
    bctx.lineTo(bg.width * 0.64, bg.height * 0.48);
    bctx.lineTo(bg.width, bg.height * 0.68);
    bctx.lineTo(bg.width, bg.height);
    bctx.closePath();
    bctx.fill();
    titleVfx.update(rawDt);
    titleVfx.drawTo(bctx, bg.width, bg.height);

    state.preview.animT += rawDt;
    drawTitlePreview($('preview-canvas'));
  } else if (state.screen === 'prologue') {
    const c = $('prologue-canvas');
    resizeCanvas(c);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#060e16';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = 'rgba(130, 175, 210, 0.22)';
    for (let i = 0; i < 48; i++) {
      ctx.fillRect((i * 73 + time * 115) % c.width, (i * 41 + time * 310) % c.height, 1, 14);
    }
  } else if (state.screen === 'world') {
    const hooks = getHooks();
    updateRealTime(state, rawDt, getStats(), hooks);
    const near = getNearbyInteractable();
    const ctxBtn = $('btn-context-action');
    if (near) {
      ctxBtn.textContent = `[E] ${near.label}`;
      ctxBtn.classList.remove('hidden');
    } else {
      ctxBtn.classList.add('hidden');
    }
    renderer.render($('world-canvas'), state, time, rawDt, near);

    hudAccum += rawDt;
    if (hudAccum >= 0.08) {
      hudAccum = 0;
      updateHud();
    }
    saveAccum += rawDt;
    if (saveAccum >= 8) {
      saveAccum = 0;
      saveProgress(true);
    }
    if (ONLINE_MODE && state.ws && state.ws.readyState === WebSocket.OPEN && now - state.lastMoveSent > 90) {
      state.lastMoveSent = now;
      state.ws.send(JSON.stringify({ type: 'move', x: Math.round(state.player.x), y: Math.round(state.player.y), dir: state.player.dir, moving: state.player.moving, meditating: state.player.meditating }));
    }
  }

  if (state.breakthrough) {
    const bc = $('bt-canvas');
    const bctx = bc.getContext('2d');
    bctx.fillStyle = '#060d14';
    bctx.fillRect(0, 0, bc.width, bc.height);
    const heroImg = assets.images.hero_walk_4dir;
    if (heroImg) {
      bctx.save();
      bctx.imageSmoothingEnabled = false;
      bctx.drawImage(heroImg, 0, 0, 64, 64, 210 - 48, 185 - 76, 96, 96);
      bctx.restore();
    }
    btVfx.update(rawDt);
    btVfx.drawTo(bctx, bc.width, bc.height);
  }
}

// ==================== BOOT ====================
initTitle();
initPrologue();
initControls();
loadAllAssets().then(() => {
  hydrateHotbarIcons();
  if (ONLINE_MODE) connectWs();
});
requestAnimationFrame(tick);
