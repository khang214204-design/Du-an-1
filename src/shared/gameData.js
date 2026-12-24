export const TILE_SIZE = 16;

// Maximum bounds (forest map) kept for server compatibility
export const WORLD_W = 1120;
export const WORLD_H = 768;

export const AVATARS = [
  {
    id: 'wuxia_blue',
    name: 'Thợ Săn Thanh Vân',
    desc: 'Thiếu niên mồ côi giỏi đao săn & khinh thân',
    sprite: '/assets/sprites/hero_walk_4dir.png',
    walkSheet: true,
    attackSheet: true,
    bonusLabel: '+2 Công · +2 Tốc',
    atkBonus: 2,
    defBonus: 0,
    hpBonus: 0,
    spdBonus: 2,
  },
  {
    id: 'maple_blade',
    name: 'Kiếm Khách Hồng Phong',
    desc: 'Áo nâu đỏ bền bỉ, quen chịu đựng gió sương rừng sâu',
    sprite: '/assets/sprites/swordsman_maple.png',
    walkSheet: false,
    attackSheet: false,
    bonusLabel: '+15 Sinh Lực · +2 Thủ',
    atkBonus: 0,
    defBonus: 2,
    hpBonus: 15,
    spdBonus: 0,
  },
  {
    id: 'jade_sister',
    name: 'Du Hiệp Thanh Y',
    desc: 'Nhanh nhẹn tinh tế, cảm thụ linh khí mộc–thủy nhạy bén',
    sprite: '/assets/sprites/senior_sister.png',
    walkSheet: false,
    attackSheet: false,
    bonusLabel: '+10 Linh Lực · +1 Công · +1 Thủ',
    atkBonus: 1,
    defBonus: 1,
    hpBonus: 0,
    mpBonus: 10,
    spdBonus: 0,
  },
];

export const REALMS = [
  { id: 0, name: 'Phàm Nhân', tuViMax: 100, hp: 130, mp: 60, stamina: 100, atk: 20, def: 8, spd: 12 },
  { id: 1, name: 'Luyện Khí Tầng 1', tuViMax: 180, hp: 215, mp: 100, stamina: 115, atk: 34, def: 15, spd: 16 },
  { id: 2, name: 'Luyện Khí Tầng 2', tuViMax: 280, hp: 290, mp: 135, stamina: 125, atk: 46, def: 21, spd: 19 },
  { id: 3, name: 'Luyện Khí Tầng 3', tuViMax: 420, hp: 375, mp: 170, stamina: 135, atk: 60, def: 28, spd: 22 },
  { id: 4, name: 'Luyện Khí Tầng 4', tuViMax: 600, hp: 470, mp: 215, stamina: 145, atk: 76, def: 36, spd: 26 },
];

export const SPIRIT_ROOTS = [
  {
    id: 'kim',
    name: 'Kim Linh Căn',
    color: '#d9ecff',
    short: 'Sắc bén, +15% Công & +5% Bạo Kích',
    atkPct: 0.15,
    critBonus: 5,
    palette: 'sword',
  },
  {
    id: 'moc',
    name: 'Mộc Linh Căn',
    color: '#6ce091',
    short: 'Sinh cơ mạnh, +20% Sinh Lực & Hồi Máu',
    hpPct: 0.2,
    healPct: 0.2,
    palette: 'woodHeal',
  },
  {
    id: 'thuy',
    name: 'Thủy Linh Căn',
    color: '#63b8ff',
    short: 'Linh hoạt, +25% Linh Lực & +4 Tốc',
    mpPct: 0.25,
    spdBonus: 4,
    palette: 'iceBlue',
  },
  {
    id: 'hoa',
    name: 'Hỏa Linh Căn',
    color: '#ff965a',
    short: 'Bùng nổ, +18% Sát Thương Phù/Pháp',
    atkPct: 0.18,
    palette: 'jadeFlame',
  },
  {
    id: 'tho',
    name: 'Thổ Linh Căn',
    color: '#e0bc78',
    short: 'Kiên cố, +25% Thủ & +12% Sinh Lực',
    defPct: 0.25,
    hpPct: 0.12,
    palette: 'goldBreakthrough',
  },
];

// 3-hit normal attack combo matching hero_attack.json frames & hitboxes
export const COMBO_HITS = [
  {
    id: 'attack_1',
    label: 'Trảm I',
    range: 42,
    arcDeg: 118,
    mult: 0.95,
    staminaCost: 7,
    knockback: 38,
    vfx: 'slash_combo_1',
    vfxScale: 0.42,
    tier: 'small',
    duration: 5 / 14,
    activeAt: 1 / 14,
  },
  {
    id: 'attack_2',
    label: 'Trảm II',
    range: 44,
    arcDeg: 128,
    mult: 1.1,
    staminaCost: 7,
    knockback: 48,
    vfx: 'slash_combo_2',
    vfxScale: 0.42,
    tier: 'medium',
    duration: 5 / 14,
    activeAt: 1 / 14,
  },
  {
    id: 'attack_3',
    label: 'Trảm III',
    range: 52,
    arcDeg: 185,
    mult: 1.48,
    staminaCost: 11,
    knockback: 115,
    vfx: 'slash_combo_3',
    vfxScale: 0.45,
    tier: 'large',
    duration: 6 / 14,
    activeAt: 2 / 14,
  },
];

// Real-time active skills (hotkeys 1–4) matching public/assets/ui/skill_icons.json
export const ACTIVE_SKILLS = [
  {
    id: 'sword_qi',
    hotkey: '1',
    iconId: 'skill_sword_qi',
    name: 'Thanh Vân Kiếm Khí',
    tag: 'Xuyên thẳng',
    cost: 10,
    cd: 2.5,
    mult: 1.35,
    armorPen: 0.15,
    range: 260,
    speed: 270,
    pierce: 3,
    kind: 'projectile',
    vfx: 'sword_qi',
    unlockRealm: 0,
    desc: 'Phóng luồng kiếm khí xuyên tối đa 3 yêu thú, gây 135% Công (xuyên 15% Thủ).',
  },
  {
    id: 'whirlwind_slash',
    hotkey: '2',
    iconId: 'skill_whirlwind_slash',
    name: 'Hồi Phong Liên Trảm',
    tag: 'Xoay 360°',
    cost: 16,
    cd: 5.0,
    mult: 1.65,
    critAdd: 15,
    radius: 50,
    knockback: 120,
    kind: 'aoe_self',
    vfx: 'slash_combo_3',
    unlockRealm: 0,
    desc: 'Quét vòng kiếm 360° bán kính 50px, gây 165% Công (+15% Bạo kích) & hất lùi.',
  },
  {
    id: 'jade_shield',
    hotkey: '3',
    iconId: 'skill_jade_shield',
    name: 'Hộ Thể Linh Quang',
    tag: 'Phòng ngự',
    cost: 14,
    cd: 10.0,
    shieldPct: 0.32,
    duration: 6.0,
    kind: 'shield',
    vfx: 'jade_shield',
    unlockRealm: 0,
    desc: 'Ngưng tụ khiên ngọc bằng 32% Sinh Lực tối đa trong 6 giây.',
  },
  {
    id: 'thunder_palm',
    hotkey: '4',
    iconId: 'skill_spirit_flame',
    upgradeIconId: 'skill_thunder_palm',
    name: 'Thanh Liên Linh Hỏa',
    upgradeName: 'Cửu Tiêu Lôi Quyết',
    upgradeRealm: 1,
    tag: 'Bộc phát',
    cost: 18,
    upgradeCost: 22,
    cd: 7.0,
    upgradeCd: 8.0,
    mult: 1.85,
    upgradeMult: 2.35,
    radius: 58,
    burnSec: 3.0,
    upgradeStunSec: 1.35,
    kind: 'aoe_target',
    vfx: 'spirit_explosion',
    unlockRealm: 0,
    desc: 'Bùng nổ linh hỏa bán kính 58px theo hướng ngắm, gây 185% Công & Thiêu Đốt 3s.',
    upgradeDesc: 'Giáng Thiên Lôi diện rộng gây 235% Công, làm Choáng 1.3s & Thiêu Đốt!',
  },
];

export function resolveSkill(sk, realm) {
  const upgraded = sk.upgradeRealm !== undefined && realm >= sk.upgradeRealm;
  return {
    ...sk,
    upgraded,
    name: upgraded ? sk.upgradeName : sk.name,
    iconId: upgraded ? sk.upgradeIconId : sk.iconId,
    cost: upgraded ? sk.upgradeCost : sk.cost,
    cd: upgraded ? sk.upgradeCd : sk.cd,
    mult: upgraded ? sk.upgradeMult : sk.mult,
    stunSec: upgraded ? sk.upgradeStunSec : 0,
    desc: upgraded ? sk.upgradeDesc : sk.desc,
  };
}

// Linh Văn passive triggers (replaces PVTK turn 1-2-3 slots for real-time ARPG)
export const LINH_VAN_PASSIVES = [
  {
    id: 'none',
    name: '— Để trống —',
    icd: 0,
    desc: 'Không gắn Linh Văn vào ô này.',
  },
  {
    id: 'auto_shield',
    name: 'Chân Nguyên Hộ Thể',
    icd: 24,
    shieldPct: 0.25,
    duration: 5.0,
    desc: 'Khi Sinh Lực < 45% tự bật khiên ngọc 25% SL tối đa trong 5s (hồi 24s).',
  },
  {
    id: 'counter_qi',
    name: 'Kiếm Khí Phản Kích',
    icd: 6,
    desc: 'Né hoàn hảo hoặc khi trúng đòn (30%) tự bắn tia Kiếm Khí phản công (hồi 6s).',
  },
  {
    id: 'combo_surge',
    name: 'Tụ Khí Hấp Linh',
    icd: 9,
    mpGain: 10,
    atkBuffPct: 0.18,
    duration: 5.0,
    desc: 'Tung Trảm III hoặc hạ yêu thú hồi +10 LL & +18% Công trong 5s (hồi 9s).',
  },
  {
    id: 'wood_regen',
    name: 'Huyết Mạch Hồi Xuân',
    icd: 6,
    healPct: 0.04,
    desc: 'Khi Sinh Lực < 75% tự hồi 4% Sinh Lực tối đa mỗi 6 giây.',
  },
];

// Keep backward alias
export const AUTO_SKILLS = LINH_VAN_PASSIVES;

export const ITEMS = {
  healing_pill: {
    id: 'healing_pill',
    iconId: 'hoi_huyet_dan',
    name: 'Hồi Huyết Đan',
    kind: 'pill',
    desc: 'Hồi 50% Sinh Lực & 20 Linh Lực (phím tắt [Q]).',
    color: '#6ce091',
  },
  tu_vi_pill: {
    id: 'tu_vi_pill',
    iconId: 'tu_khi_dan',
    name: 'Tụ Khí Đan',
    kind: 'tuvi',
    tuVi: 45,
    desc: 'Nuốt vào tăng ngay +45 Tu Vi.',
    color: '#e6b45c',
  },
  wolf_meat: {
    id: 'wolf_meat',
    iconId: 'lang_nha',
    name: 'Yêu Lang Nha & Thịt',
    kind: 'food',
    satiety: 35,
    desc: 'Nướng tạm hồi +35 No Bụng & +24 Sinh Lực.',
    color: '#e08b63',
  },
  boar_hide: {
    id: 'boar_hide',
    iconId: 'da_heo_rung',
    name: 'Hắc Phong Thú Bì',
    kind: 'mat',
    desc: 'Da dày Heo Rừng, vật liệu luyện chế hộ giáp (có thể bán lấy Linh Thạch).',
    color: '#d4a373',
  },
  herb: {
    id: 'herb',
    iconId: 'linh_thao',
    name: 'Thanh Tâm Thảo',
    kind: 'mat',
    desc: 'Linh thảo rừng đêm. Đổi Hồi Huyết Đan hoặc Tụ Khí Đan tại Tô Nương.',
    color: '#4fd1a5',
  },
  jade_shard: {
    id: 'jade_shard',
    iconId: 'linh_van_ngoc',
    name: 'Mảnh Ngọc Giản Cổ',
    kind: 'quest',
    desc: 'Di vật ẩn chứa pháp quyết Luyện Khí thượng cổ.',
    color: '#7cd7ff',
  },
  boss_soul: {
    id: 'boss_soul',
    iconId: 'tinh_hoa_lang_vuong',
    name: 'Lang Vương Tinh Hồn',
    kind: 'quest',
    desc: 'Tinh hoa yêu vương Hắc Phong — chiến lợi phẩm chứng minh thực lực!',
    color: '#d8b4fe',
  },
};

export const ENEMIES = {
  wounded_wolf: {
    id: 'wounded_wolf',
    name: 'Yêu Lang Bị Thương',
    realmLabel: 'Phàm Thú',
    sprite: 'mob_wind_wolf',
    wounded: true,
    hp: 90,
    atk: 12,
    def: 4,
    speed: 60,
    lungeSpeed: 175,
    lc: 38,
    tuVi: 26,
    stones: 8,
    aggroR: 135,
    leashR: 260,
    attackR: 36,
    hitR: 22,
    collisionR: 11,
    telegraphMs: 520,
    recoverMs: 650,
    attackStyle: 'lunge',
    drops: [{ id: 'wolf_meat', qty: 1, chance: 1 }],
    desc: 'Con lang mắt đỏ quay lại kết liễu thân xác thợ săn, nhưng vừa trúng độc tiễn.',
  },
  blood_wolf: {
    id: 'blood_wolf',
    name: 'Sói Gió · Huyết Nhãn',
    realmLabel: 'Yêu Thú Sơ Kỳ',
    sprite: 'mob_wind_wolf',
    wounded: false,
    hp: 150,
    atk: 20,
    def: 7,
    speed: 78,
    lungeSpeed: 210,
    lc: 68,
    tuVi: 36,
    stones: 15,
    aggroR: 150,
    leashR: 280,
    attackR: 40,
    hitR: 24,
    collisionR: 12,
    telegraphMs: 500,
    recoverMs: 580,
    attackStyle: 'lunge',
    drops: [
      { id: 'wolf_meat', qty: 1, chance: 0.85 },
      { id: 'jade_shard', qty: 1, chance: 0.6 },
    ],
    desc: 'Yêu lang nhanh nhẹn chuyên săn phàm nhân quanh bìa Rừng Hắc Phong.',
  },
  wild_boar: {
    id: 'wild_boar',
    name: 'Heo Rừng Hắc Phong',
    realmLabel: 'Yêu Thú Trung Kỳ',
    sprite: 'mob_boar',
    wounded: false,
    hp: 210,
    atk: 25,
    def: 12,
    speed: 64,
    lungeSpeed: 235,
    lc: 92,
    tuVi: 46,
    stones: 20,
    aggroR: 140,
    leashR: 270,
    attackR: 62,
    hitR: 26,
    collisionR: 13,
    telegraphMs: 540,
    recoverMs: 720,
    attackStyle: 'charge',
    drops: [
      { id: 'boar_hide', qty: 1, chance: 0.9 },
      { id: 'jade_shard', qty: 1, chance: 0.7 },
    ],
    desc: 'Da dày thịt chắc, gồng mình báo hiệu rồi lao húc cực mạnh theo đường thẳng.',
  },
  wolf_king: {
    id: 'wolf_king',
    name: 'Hắc Phong Lang Vương',
    realmLabel: 'Yêu Vương Bìa Rừng',
    sprite: 'boss_wolf_king',
    isBoss: true,
    wounded: false,
    hp: 460,
    atk: 34,
    def: 16,
    speed: 74,
    lungeSpeed: 225,
    lc: 155,
    tuVi: 110,
    stones: 65,
    aggroR: 195,
    leashR: 340,
    attackR: 58,
    hitR: 32,
    collisionR: 19,
    telegraphMs: 570,
    recoverMs: 650,
    attackStyle: 'lunge',
    drops: [
      { id: 'boss_soul', qty: 1, chance: 1 },
      { id: 'jade_shard', qty: 1, chance: 1 },
      { id: 'tu_vi_pill', qty: 1, chance: 1 },
    ],
    desc: 'Thủ lĩnh bầy lang ở di tích Linh Mạch. Dưới 55% HP sẽ tru gọi sói con!',
  },
};

export const ZONES = {
  forest: {
    id: 'forest',
    name: 'Bìa Rừng Hắc Phong',
    subtitle: 'Rừng thông đêm sương mù · Có yêu thú tuần tra',
    cols: 70,
    rows: 48,
    width: 70 * TILE_SIZE,
    height: 48 * TILE_SIZE,
    ambient: 'leaves',
    darknessAlpha: 0.72,
    portal: { x: 84, y: 384, w: 60, h: 60, target: 'village', tx: 904, ty: 356, label: 'Thanh Khê Thôn' },
  },
  village: {
    id: 'village',
    name: 'Thanh Khê Thôn',
    subtitle: 'Làng nhỏ ven núi · Khu an toàn · Có Trận Pháp Tụ Linh',
    cols: 64,
    rows: 44,
    width: 64 * TILE_SIZE,
    height: 44 * TILE_SIZE,
    ambient: 'fireflies',
    darknessAlpha: 0.44,
    portal: { x: 944, y: 356, w: 60, h: 60, target: 'forest', tx: 140, ty: 384, label: 'Rừng Hắc Phong' },
    meditateSpot: { x: 512, y: 352, r: 58, label: 'Trận Pháp Tụ Linh' },
  },
};

export const QUESTS = [
  {
    id: 'q1_survive',
    title: 'Hồi 1: Sống Sót Giữa Rừng Đêm',
    hint: '📍 Bìa Rừng Hắc Phong · Bấm J / Chuột trái để chém, K để né',
    desc: 'Hạ gục Yêu Lang Bị Thương ngay trước mặt bằng đao săn & kỹ năng Hệ Thống.',
  },
  {
    id: 'q2_village',
    title: 'Hồi 2: Trở Về Thanh Khê Thôn',
    hint: '📍 Cổng phía Tây rừng → Thanh Khê Thôn',
    desc: 'Gặp Trần Bá & Mạc Kiếm Khách nghe về tiên lộ (có thể gọi Tiểu Hoàng Hộ Chủ!).',
  },
  {
    id: 'q3_shard',
    title: 'Hồi 3: Bí Mật Rừng Hắc Phong',
    hint: '📍 Rừng Hắc Phong · Hái bụi linh thảo phát sáng & săn yêu thú',
    desc: 'Thu thập 2 Thanh Tâm Thảo & 1 Mảnh Ngọc Giản Cổ từ yêu thú / rương ẩn.',
  },
  {
    id: 'q4_breakthrough',
    title: 'Hồi 4: Khai Mở Tiên Lộ',
    hint: '📍 Trận Pháp Tụ Linh giữa Thanh Khê Thôn (giữ Space / bấm Thiền)',
    desc: 'Đạt 100 Tu Vi rồi bấm Đột Phá lên Luyện Khí Tầng 1 và chọn Ngũ Hành Linh Căn.',
  },
  {
    id: 'q5_boss',
    title: 'Hồi 5: Khiêu Chiến Lang Vương',
    hint: '📍 Di tích Linh Mạch · Phía Đông Rừng Hắc Phong',
    desc: 'Đánh bại Boss Hắc Phong Lang Vương (LC 155) để đoạt Lang Vương Tinh Hồn!',
  },
];

export function calcStats(player) {
  const realm = REALMS[player.realm] || REALMS[0];
  const av = AVATARS.find((a) => a.id === player.avatarId) || AVATARS[0];
  const root = SPIRIT_ROOTS.find((r) => r.id === player.spiritRoot) || null;
  let hp = realm.hp + (av.hpBonus || 0);
  let mp = realm.mp + (av.mpBonus || 0);
  let stamina = realm.stamina || 100;
  let atk = realm.atk + (av.atkBonus || 0);
  let def = realm.def + (av.defBonus || 0);
  let spd = realm.spd + (av.spdBonus || 0);
  let crit = 10;
  if (root) {
    if (root.hpPct) hp = Math.round(hp * (1 + root.hpPct));
    if (root.mpPct) mp = Math.round(mp * (1 + root.mpPct));
    if (root.atkPct) atk = Math.round(atk * (1 + root.atkPct));
    if (root.defPct) def = Math.round(def * (1 + root.defPct));
    if (root.spdBonus) spd += root.spdBonus;
    if (root.critBonus) crit += root.critBonus;
  }
  return {
    maxHp: hp,
    maxMp: mp,
    maxStamina: stamina,
    atk,
    def,
    spd,
    crit,
    tuViMax: realm.tuViMax,
    realmName: realm.name,
  };
}

export function calcCombatPower(stats) {
  return Math.round(stats.maxHp * 0.25 + stats.atk * 2.4 + stats.def * 1.9 + stats.spd * 1.3 + stats.maxMp * 0.15);
}
