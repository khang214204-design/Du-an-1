export const WORLD_W = 960;
export const WORLD_H = 640;

export const AVATARS = [
  {
    id: 'wuxia_blue',
    name: 'Thợ Săn Thanh Vân',
    desc: 'Thiếu niên mồ côi giỏi đao săn & khinh thân',
    sprite: '/assets/sprites/hero_walk_4dir.png',
    walkSheet: true,
    preview: '/assets/sprites/hero_walk_4dir.png',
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
    preview: '/assets/sprites/swordsman_maple.png',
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
    preview: '/assets/sprites/senior_sister.png',
    bonusLabel: '+10 Linh Lực · +1 Công · +1 Thủ',
    atkBonus: 1,
    defBonus: 1,
    hpBonus: 0,
    mpBonus: 10,
    spdBonus: 0,
  },
];

export const REALMS = [
  { id: 0, name: 'Phàm Nhân', tuViMax: 100, hp: 120, mp: 50, atk: 18, def: 8, spd: 12 },
  { id: 1, name: 'Luyện Khí Tầng 1', tuViMax: 180, hp: 200, mp: 90, atk: 32, def: 15, spd: 16 },
  { id: 2, name: 'Luyện Khí Tầng 2', tuViMax: 280, hp: 270, mp: 120, atk: 44, def: 21, spd: 19 },
  { id: 3, name: 'Luyện Khí Tầng 3', tuViMax: 420, hp: 350, mp: 155, atk: 58, def: 28, spd: 22 },
  { id: 4, name: 'Luyện Khí Tầng 4', tuViMax: 600, hp: 440, mp: 195, atk: 74, def: 36, spd: 26 },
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

export const ACTIVE_SKILLS = [
  {
    id: 'slash_basic',
    name: 'Đao Săn Chém Ngang',
    tag: 'Cơ bản',
    cost: 0,
    cd: 0,
    mult: 1.05,
    type: 'attack',
    fx: 'swordSlash',
    palette: 'sword',
    unlockRealm: 0,
    desc: 'Vung đao săn quen thuộc chém ngang 105% Công.',
  },
  {
    id: 'hunter_dash',
    name: 'Liệp Thú Đột Tập',
    tag: 'Bộc phát',
    cost: 12,
    cd: 2,
    mult: 1.55,
    type: 'attack',
    fx: 'doubleSlash',
    palette: 'sword',
    unlockRealm: 0,
    desc: 'Lướt nhanh áp sát gây 155% Công, +15% tỷ lệ Bạo Kích.',
    critAdd: 15,
  },
  {
    id: 'fire_talisman',
    name: 'Hỏa Phù Thiêu Đốt',
    tag: 'Phù lục',
    cost: 16,
    cd: 3,
    mult: 1.75,
    type: 'attack',
    fx: 'flamePillar',
    palette: 'jadeFlame',
    unlockRealm: 0,
    desc: 'Ném Hỏa Phù sơ cấp bùng cột lửa 175% Công & Thiêu Đốt 2 lượt.',
    burnTurns: 2,
  },
  {
    id: 'herb_heal',
    name: 'Thảo Dược Cầm Máu',
    tag: 'Hồi phục',
    cost: 10,
    cd: 3,
    type: 'heal',
    healPct: 0.36,
    fx: 'healingBloom',
    palette: 'woodHeal',
    unlockRealm: 0,
    desc: 'Kích hoạt linh dược hồi 36% Sinh Lực tối đa.',
  },
  {
    id: 'qingyun_sword',
    name: 'Thanh Vân Kiếm Khí',
    tag: 'Luyện Khí',
    cost: 18,
    cd: 2,
    mult: 1.95,
    type: 'attack',
    fx: 'swordSlash',
    palette: 'iceBlue',
    unlockRealm: 1,
    desc: 'Phóng kiếm khí xuyên 20% Thủ, gây 195% Công.',
    armorPen: 0.2,
  },
  {
    id: 'thunder_call',
    name: 'Thiên Lôi Dẫn',
    tag: 'Tuyệt kỹ',
    cost: 28,
    cd: 4,
    mult: 2.35,
    type: 'attack',
    fx: 'lightningStrike',
    palette: 'purpleLightning',
    unlockRealm: 1,
    desc: 'Dẫn Tử Lôi giáng xuống 235% Công, 35% làm Choáng 1 lượt.',
    stunChance: 0.35,
  },
];

export const AUTO_SKILLS = [
  {
    id: 'none',
    name: '— Để trống —',
    desc: 'Không tự thi triển ở lượt này.',
    fx: null,
    palette: 'goldBreakthrough',
  },
  {
    id: 'guard_shield',
    name: 'Chân Nguyên Hộ Thể',
    desc: 'Tạo Hộ Thuẫn bằng 25% Sinh Lực tối đa trong 2 lượt.',
    fx: 'divineShield',
    palette: 'goldBreakthrough',
    shieldPct: 0.25,
    turns: 2,
  },
  {
    id: 'qi_charge',
    name: 'Tụ Khí Quyết',
    desc: '+22% Công & +12% Bạo Kích trong 3 lượt.',
    fx: 'spellCharge',
    palette: 'jadeFlame',
    atkBuffPct: 0.22,
    critBuff: 12,
    turns: 3,
  },
  {
    id: 'hunter_focus',
    name: 'Tập Trung Săn Bắn',
    desc: '+25% Tốc độ & hồi 12 Linh Lực ngay khi thi triển.',
    fx: 'runeCircle',
    palette: 'iceBlue',
    mpGain: 12,
    spdBuffPct: 0.25,
    turns: 2,
  },
];

export const ITEMS = {
  healing_pill: {
    id: 'healing_pill',
    name: 'Hồi Khí Đan',
    kind: 'pill',
    desc: 'Hồi 50% Sinh Lực & 20 Linh Lực (tối đa 3 viên/trận).',
    color: '#6ce091',
  },
  tu_vi_pill: {
    id: 'tu_vi_pill',
    name: 'Tụ Khí Đan',
    kind: 'tuvi',
    tuVi: 45,
    desc: 'Nuốt vào tăng ngay +45 Tu Vi.',
    color: '#e6b45c',
  },
  wolf_meat: {
    id: 'wolf_meat',
    name: 'Thịt Yêu Lang',
    kind: 'food',
    satiety: 35,
    desc: 'Nướng tạm hồi +35 No Bụng & +20 Sinh Lực.',
    color: '#e08b63',
  },
  herb: {
    id: 'herb',
    name: 'Thanh Tâm Thảo',
    kind: 'mat',
    desc: 'Linh thảo rừng đêm. Đổi Hồi Khí Đan hoặc Tụ Khí Đan tại Tô Nương.',
    color: '#4fd1a5',
  },
  jade_shard: {
    id: 'jade_shard',
    name: 'Mảnh Ngọc Giản Cổ',
    kind: 'quest',
    desc: 'Di vật ẩn chứa pháp quyết Luyện Khí thượng cổ.',
    color: '#7cd7ff',
  },
};

export const ENEMIES = {
  wounded_wolf: {
    id: 'wounded_wolf',
    name: 'Yêu Lang Bị Thương',
    realmLabel: 'Phàm Thú',
    kind: 'wolf',
    wounded: true,
    hp: 95,
    atk: 13,
    def: 4,
    spd: 9,
    lc: 38,
    tuVi: 24,
    stones: 8,
    drops: [{ id: 'wolf_meat', qty: 1, chance: 1 }],
    desc: 'Con lang mắt đỏ quay lại kết liễu thân xác thợ săn, nhưng cũng vừa trúng độc tiễn.',
  },
  blood_wolf: {
    id: 'blood_wolf',
    name: 'Huyết Nhãn Yêu Lang',
    realmLabel: 'Yêu Thú Sơ Kỳ',
    kind: 'wolf',
    wounded: false,
    hp: 155,
    atk: 21,
    def: 8,
    spd: 13,
    lc: 68,
    tuVi: 36,
    stones: 15,
    drops: [
      { id: 'wolf_meat', qty: 1, chance: 0.9 },
      { id: 'jade_shard', qty: 1, chance: 0.55 },
    ],
    desc: 'Yêu lang hung hãn chuyên săn phàm nhân quanh bìa Rừng Hắc Phong.',
  },
  night_viper: {
    id: 'night_viper',
    name: 'Độc Xà Rừng Đêm',
    realmLabel: 'Yêu Thú Trung Kỳ',
    kind: 'snake',
    hp: 195,
    atk: 27,
    def: 11,
    spd: 16,
    lc: 95,
    tuVi: 48,
    stones: 22,
    drops: [
      { id: 'herb', qty: 1, chance: 0.85 },
      { id: 'jade_shard', qty: 1, chance: 0.7 },
    ],
    desc: 'Rắn độc ẩn trong bụi sương, nọc kịch độc và tốc độ cao.',
  },
  wolf_king: {
    id: 'wolf_king',
    name: 'Hắc Phong Lang Vương',
    realmLabel: 'Yêu Vương Bìa Rừng',
    kind: 'bossWolf',
    hp: 340,
    atk: 38,
    def: 18,
    spd: 18,
    lc: 155,
    tuVi: 95,
    stones: 60,
    drops: [
      { id: 'jade_shard', qty: 1, chance: 1 },
      { id: 'tu_vi_pill', qty: 1, chance: 1 },
    ],
    desc: 'Thủ lĩnh bầy lang. Nên đạt Luyện Khí Tầng 1 trước khi khiêu chiến!',
  },
};

export const ZONES = {
  forest: {
    id: 'forest',
    name: 'Bìa Rừng Hắc Phong',
    subtitle: 'Nơi tỉnh dậy sau tai nạn · Có yêu thú tuần tra',
    ambient: 'rain',
    portal: { x: 86, y: 332, w: 72, h: 72, target: 'village', tx: 850, ty: 340, label: 'Về Thanh Khê Thôn' },
    herbs: [
      { id: 'herb_1', x: 365, y: 180, name: 'Thanh Tâm Thảo' },
      { id: 'herb_2', x: 640, y: 505, name: 'Thanh Tâm Thảo' },
      { id: 'herb_3', x: 255, y: 515, name: 'Thanh Tâm Thảo' },
    ],
    spawns: [
      { id: 'spawn_w1', enemyId: 'blood_wolf', x: 525, y: 270 },
      { id: 'spawn_w2', enemyId: 'blood_wolf', x: 735, y: 205 },
      { id: 'spawn_s1', enemyId: 'night_viper', x: 585, y: 445 },
      { id: 'spawn_boss', enemyId: 'wolf_king', x: 805, y: 355 },
    ],
    npcs: [],
    obstacles: [
      { x: 140, y: 70, w: 92, h: 70, kind: 'pine' },
      { x: 300, y: 56, w: 92, h: 70, kind: 'pine' },
      { x: 600, y: 60, w: 92, h: 70, kind: 'pine' },
      { x: 780, y: 80, w: 92, h: 70, kind: 'pine' },
      { x: 425, y: 120, w: 48, h: 64, kind: 'stele' },
      { x: 140, y: 520, w: 92, h: 70, kind: 'pine' },
      { x: 430, y: 530, w: 92, h: 70, kind: 'pine' },
      { x: 810, y: 505, w: 92, h: 70, kind: 'pine' },
    ],
    lanterns: [
      { x: 120, y: 302 },
      { x: 448, y: 196 },
    ],
  },
  village: {
    id: 'village',
    name: 'Thanh Khê Thôn',
    subtitle: 'Làng nhỏ ven núi · Khu an toàn · Có Tụ Linh Thạch',
    ambient: 'fireflies',
    portal: { x: 874, y: 332, w: 72, h: 72, target: 'forest', tx: 145, ty: 340, label: 'Ra Rừng Hắc Phong' },
    meditateSpot: { x: 480, y: 308, r: 74, label: 'Tụ Linh Thạch' },
    herbs: [],
    spawns: [],
    npcs: [
      {
        id: 'tran_ba',
        name: 'Trần Bá',
        title: 'Lão Thợ Săn',
        sprite: '/assets/sprites/npc_elder_tea.png',
        frames: 4,
        x: 245,
        y: 265,
      },
      {
        id: 'to_nuong',
        name: 'Tô Nương',
        title: 'Dược Sư',
        sprite: '/assets/sprites/npc_herbalist_chat.png',
        frames: 4,
        x: 340,
        y: 445,
      },
      {
        id: 'mac_kiem',
        name: 'Mạc Kiếm Khách',
        title: 'Tán Tu Luyện Khí',
        sprite: '/assets/sprites/npc_scout_bow.png',
        frames: 4,
        x: 650,
        y: 245,
      },
      {
        id: 'tieu_hoang',
        name: 'Tiểu Hoàng',
        title: 'Linh Khuyển',
        sprite: '/assets/sprites/pet_shiba.png',
        frames: 1,
        x: 760,
        y: 405,
      },
    ],
    obstacles: [
      { x: 155, y: 105, w: 150, h: 112, kind: 'house' },
      { x: 590, y: 92, w: 150, h: 112, kind: 'house' },
      { x: 165, y: 425, w: 132, h: 98, kind: 'house' },
      { x: 448, y: 266, w: 64, h: 64, kind: 'spiritStone' },
      { x: 42, y: 64, w: 80, h: 64, kind: 'pine' },
      { x: 808, y: 76, w: 80, h: 64, kind: 'pine' },
      { x: 64, y: 525, w: 80, h: 64, kind: 'pine' },
    ],
    lanterns: [
      { x: 318, y: 215 },
      { x: 575, y: 210 },
      { x: 312, y: 485 },
      { x: 830, y: 300 },
      { x: 430, y: 340 },
      { x: 530, y: 340 },
    ],
  },
};

export const QUESTS = [
  {
    id: 'q1_survive',
    title: 'Hồi 1: Sống Sót Giữa Rừng Đêm',
    hint: '📍 Bìa Rừng Hắc Phong',
    desc: 'Hạ gục Yêu Lang Bị Thương sau khi Hệ Thống Thiên Đạo thức tỉnh.',
  },
  {
    id: 'q2_village',
    title: 'Hồi 2: Trở Về Thanh Khê Thôn',
    hint: '📍 Thanh Khê Thôn · Lối mòn phía Tây rừng',
    desc: 'Báo bình an cho Trần Bá và nghe Mạc Kiếm Khách kể về con đường tu tiên.',
  },
  {
    id: 'q3_shard',
    title: 'Hồi 3: Bí Mật Rừng Hắc Phong',
    hint: '📍 Bìa Rừng Hắc Phong',
    desc: 'Thu thập 2 Thanh Tâm Thảo & 1 Mảnh Ngọc Giản Cổ từ yêu thú.',
  },
  {
    id: 'q4_breakthrough',
    title: 'Hồi 4: Khai Mở Tiên Lộ',
    hint: '📍 Tụ Linh Thạch · Thanh Khê Thôn',
    desc: 'Đạt 100 Tu Vi rồi bấm Đột Phá lên Luyện Khí Tầng 1 và chọn Linh Căn.',
  },
  {
    id: 'q5_free',
    title: 'Hành Trình Tự Do (M1)',
    hint: '📍 Rừng Hắc Phong · Lang Vương LC 155',
    desc: 'Luyện kỹ năng Tự Động Lượt 1–2–3, trò chuyện cùng Thiên Ngoại Khách & thử thách Hắc Phong Lang Vương!',
  },
];

export function calcStats(player) {
  const realm = REALMS[player.realm] || REALMS[0];
  const av = AVATARS.find((a) => a.id === player.avatarId) || AVATARS[0];
  const root = SPIRIT_ROOTS.find((r) => r.id === player.spiritRoot) || null;
  let hp = realm.hp + (av.hpBonus || 0);
  let mp = realm.mp + (av.mpBonus || 0);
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
  return { maxHp: hp, maxMp: mp, atk, def, spd, crit, tuViMax: realm.tuViMax, realmName: realm.name };
}

export function calcCombatPower(stats) {
  return Math.round(stats.maxHp * 0.25 + stats.atk * 2.4 + stats.def * 1.9 + stats.spd * 1.3 + stats.maxMp * 0.15);
}
