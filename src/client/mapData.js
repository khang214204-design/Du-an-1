// Handcrafted 16x16 tilemaps for Forest (70x48) & Village (64x44) using ai-pho R2 tilesets & props

import { TILE_SIZE, ZONES } from '../shared/gameData.js';
import { drawTile, getPropDef } from './assets.js';

function hash(x, y) {
  let h = (x * 374761393 + y * 668265263) ^ 0x5bd1e995;
  h = (h ^ (h >> 13)) * 1274126177;
  return (h ^ (h >> 16)) >>> 0;
}

function fillRect(grid, cols, rows, c0, r0, c1, r1, val) {
  for (let r = Math.max(0, r0); r <= Math.min(rows - 1, r1); r++) {
    for (let c = Math.max(0, c0); c <= Math.min(cols - 1, c1); c++) {
      grid[r * cols + c] = val;
    }
  }
}

function fillBorderBox(grid, cols, rows, c0, r0, c1, r1, ids) {
  // ids = { nw, n, ne, w, c, e, sw, s, se }
  for (let r = Math.max(0, r0); r <= Math.min(rows - 1, r1); r++) {
    for (let c = Math.max(0, c0); c <= Math.min(cols - 1, c1); c++) {
      let id = ids.c;
      if (r === r0 && c === c0) id = ids.nw;
      else if (r === r0 && c === c1) id = ids.ne;
      else if (r === r1 && c === c0) id = ids.sw;
      else if (r === r1 && c === c1) id = ids.se;
      else if (r === r0) id = ids.n;
      else if (r === r1) id = ids.s;
      else if (c === c0) id = ids.w;
      else if (c === c1) id = ids.e;
      grid[r * cols + c] = id;
    }
  }
}

function buildForestMap() {
  const cols = ZONES.forest.cols; // 70
  const rows = ZONES.forest.rows; // 48
  const ground = new Int16Array(cols * rows);
  const decal = new Int16Array(cols * rows).fill(-1);
  const solid = new Uint8Array(cols * rows);
  const waterTiles = [];
  const mireTiles = [];

  // Base forest grass, moss, pine needles, and spirit grass in eastern ruin zone
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const h = hash(c, r) % 100;
      const idx = r * cols + c;
      if (c >= 47 && r >= 11 && r <= 35 && Math.hypot(c - 57, r - 23) < 12) {
        ground[idx] = 12 + (h % 4); // spirit_grass
      } else if (h < 42) {
        ground[idx] = 0 + (h % 4); // dark_grass
      } else if (h < 76) {
        ground[idx] = 4 + (h % 4); // moss_grass
      } else {
        ground[idx] = 8 + (h % 4); // pine_needles
      }
    }
  }

  // Thick forest border rim (solid thickets)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r <= 1 || r >= rows - 2 || c <= 1 || c >= cols - 2) {
        // Keep portal opening at west edge (rows 22..25)
        if (c <= 1 && r >= 22 && r <= 25) continue;
        ground[r * cols + c] = 84; // thicket_center
        solid[r * cols + c] = 1;
      }
    }
  }

  // Dirt trail from West portal (col 2, row 23-24) -> awakening clearing -> stream bridge -> boss ruin
  const dirtIds = { nw: 16, n: 17, ne: 18, w: 19, c: 20, e: 21, sw: 22, s: 23, se: 24 };
  fillBorderBox(ground, cols, rows, 0, 22, 16, 26, dirtIds);
  // Awakening clearing around x=196..340, y=330..450
  fillBorderBox(ground, cols, rows, 11, 19, 25, 29, dirtIds);
  // Upper trail toward middle woods & boar meadow
  fillBorderBox(ground, cols, rows, 20, 12, 34, 21, dirtIds);
  // Main path East to bridge
  fillBorderBox(ground, cols, rows, 24, 21, 36, 26, dirtIds);
  // Lower fork toward herb glade
  fillBorderBox(ground, cols, rows, 22, 27, 30, 38, dirtIds);
  // Eastern trail past bridge into Spirit Vein ruin arena
  fillBorderBox(ground, cols, rows, 38, 21, 50, 26, dirtIds);

  // Eastern Boss Ruin courtyard (cols 49..63, rows 15..31)
  const ruinIds = { nw: 116, n: 117, ne: 118, w: 119, c: 120, e: 121, sw: 122, s: 123, se: 124 };
  fillBorderBox(ground, cols, rows, 49, 15, 63, 31, ruinIds);
  // Spirit vein cross lines inside arena
  for (let c = 51; c <= 61; c++) decal[23 * cols + c] = 113; // ew
  for (let r = 17; r <= 29; r++) decal[r * cols + 56] = 112; // ns
  decal[23 * cols + 56] = 115; // spirit_vein_node
  decal[18 * cols + 52] = 126; // ruin_rune
  decal[28 * cols + 60] = 126;
  decal[18 * cols + 60] = 127; // bronze inlay
  decal[28 * cols + 52] = 127;
  decal[20 * cols + 54] = 125; // cracked

  // Night stream running vertically around cols 35..38
  for (let r = 2; r < rows - 2; r++) {
    const shift = Math.round(Math.sin(r * 0.22) * 1.1);
    const cL = 35 + shift;
    const cR = 37 + shift;
    for (let c = cL; c <= cR; c++) {
      const idx = r * cols + c;
      if (c === cL) ground[idx] = 51; // water_w
      else if (c === cR) ground[idx] = 53; // water_e
      else {
        ground[idx] = 52; // water_center
        waterTiles.push({ c, r });
      }
      solid[idx] = 1;
    }
  }
  // Wooden horizontal bridge crossing the stream at rows 22..25 (walkable!)
  for (let r = 22; r <= 25; r++) {
    ground[r * cols + 34] = 128; // bridge_h_l
    ground[r * cols + 35] = 129; // bridge_h_m1
    ground[r * cols + 36] = 130; // bridge_h_m2
    ground[r * cols + 37] = 129;
    ground[r * cols + 38] = 131; // bridge_h_r
    for (let c = 34; c <= 38; c++) solid[r * cols + c] = 0;
  }
  // Secondary stepping-stone ford at rows 35..36
  for (let c = 34; c <= 38; c++) {
    ground[35 * cols + c] = 136 + (c % 4);
    ground[36 * cols + c] = 136 + ((c + 2) % 4);
    solid[35 * cols + c] = 0;
    solid[36 * cols + c] = 0;
  }

  // Poisonous mire pool in South-East corner (cols 46..55, rows 35..41)
  const mireIds = { nw: 144, n: 145, ne: 146, w: 147, c: 148, e: 149, sw: 150, s: 151, se: 152 };
  fillBorderBox(ground, cols, rows, 46, 35, 55, 41, mireIds);
  mireTiles.push({ c: 49, r: 37 }, { c: 52, r: 39 }, { c: 48, r: 39 });

  // Storytelling ground decals near awakening spot (wolf fight aftermath)
  decal[23 * cols + 13] = 108; // wolf_claw_tracks
  decal[24 * cols + 14] = 108;
  decal[22 * cols + 15] = 110; // weathered_bones
  decal[25 * cols + 12] = 111; // fallen_talisman
  decal[24 * cols + 18] = 29; // pebbles
  decal[23 * cols + 21] = 30; // tracks

  // Scatter natural foliage decals on non-solid ground
  for (let r = 3; r < rows - 3; r++) {
    for (let c = 3; c < cols - 3; c++) {
      const idx = r * cols + c;
      if (solid[idx] || decal[idx] !== -1) continue;
      if (c >= 49 && c <= 63 && r >= 15 && r <= 31) continue; // keep ruin clean
      const h = hash(c + 77, r + 13) % 100;
      if (h < 4) decal[idx] = 96; // tuft_grass
      else if (h < 7) decal[idx] = 97; // fern_clump
      else if (h < 10) decal[idx] = 98; // clover_moss
      else if (h < 12) decal[idx] = 104; // pine_cones
      else if (h < 14) decal[idx] = 105; // fallen_leaves
      else if (h === 15) decal[idx] = 106; // forest_mushrooms
      else if (h === 16) decal[idx] = 107; // spirit_mushrooms
      else if (h === 17) decal[idx] = 103; // pebbles
    }
  }

  // Props (trees split into trunk + canopy pairs for Liminaut fade-under effect!)
  const props = [];
  const addTree = (kind, x, y) => {
    const def = getPropDef('trees', `${kind}_trunk`) || { collisionRadius: 8 };
    props.push({
      atlas: 'trees',
      id: `${kind}_trunk`,
      canopyId: `${kind}_canopy`,
      x,
      y,
      r: def.collisionRadius || 7,
    });
  };
  const addProp = (atlas, id, x, y, extra = {}) => {
    const def = getPropDef(atlas, id) || {};
    props.push({
      atlas,
      id,
      x,
      y,
      r: extra.r ?? (def.collisionRadius || 0),
      emissive: def.emissive || false,
      lightOffset: def.lightOffset || null,
      lightColor: def.lightColor || null,
      lightRadius: def.lightRadius || 0,
      ...extra,
    });
  };

  // Perimeter & forest density pines + bamboo
  const pineSpots = [
    ['pine_large', 84, 130], ['pine_large', 165, 118], ['pine_medium', 250, 110],
    ['pine_large', 340, 128], ['pine_medium', 430, 120], ['pine_large', 520, 130],
    ['pine_medium', 670, 120], ['pine_large', 760, 118], ['pine_large', 875, 130],
    ['pine_large', 990, 128], ['pine_medium', 1055, 185],
    // Near clearing edge (can walk under canopy!)
    ['pine_medium', 148, 285], ['pine_large', 260, 260], ['pine_small', 375, 290],
    ['pine_medium', 485, 275], ['pine_medium', 490, 480], ['pine_large', 210, 520],
    ['pine_medium', 120, 490], ['pine_large', 310, 650], ['pine_medium', 170, 665],
    ['pine_large', 475, 660], ['pine_large', 655, 655], ['pine_medium', 960, 650],
    ['pine_large', 1045, 550], ['pine_large', 1055, 315], ['pine_medium', 1030, 450],
    // Bamboo clusters near stream & eastern spirit ruins
    ['bamboo_large', 520, 210], ['bamboo_medium', 505, 305], ['bamboo_medium', 640, 240],
    ['bamboo_large', 650, 490], ['bamboo_medium', 675, 315], ['bamboo_small', 725, 175],
    ['bamboo_large', 760, 560], ['bamboo_medium', 910, 560], ['bamboo_small', 840, 210],
  ];
  for (const [k, x, y] of pineSpots) addTree(k, x, y);

  // Forest decorative stumps, boulders, dark bushes
  addProp('trees', 'stump_pine', 215, 315);
  addProp('trees', 'stump_mossy', 415, 455);
  addProp('trees', 'stump_bamboo', 628, 300);
  addProp('trees', 'boulder_mossy', 300, 170);
  addProp('trees', 'boulder_mossy', 465, 525);
  addProp('trees', 'boulder_mossy', 715, 495);
  addProp('trees', 'bush_dark', 165, 465);
  addProp('trees', 'bush_berry', 430, 250);
  addProp('trees', 'bush_dark', 685, 435);
  addProp('trees', 'bush_dark', 820, 195);

  // Landmarks & lights (warm Linh Đăng near portal & trail, jade stele in ruin)
  addProp('village_props', 'lantern_post_lit', 112, 342);
  addProp('village_props', 'lantern_post_lit', 384, 336);
  addProp('village_props', 'lantern_post_lit', 540, 340);
  addProp('village_props', 'ancient_stele', 825, 290);
  addProp('village_props', 'stone_lantern_tall_lit', 780, 340);
  addProp('village_props', 'stone_lantern_tall_lit', 780, 424);
  addProp('village_props', 'stone_lantern_tall_lit', 1004, 340);
  addProp('village_props', 'stone_lantern_tall_lit', 1004, 424);

  // Interactive herbs (glowing bush_spirit)
  const herbs = [
    { id: 'herb_1', x: 382, y: 215, name: 'Thanh Tâm Thảo' },
    { id: 'herb_2', x: 430, y: 565, name: 'Thanh Tâm Thảo' },
    { id: 'herb_3', x: 245, y: 565, name: 'Thanh Tâm Thảo' },
    { id: 'herb_4', x: 705, y: 215, name: 'Thanh Tâm Thảo' },
  ];

  // Hidden treasure chest near north ruin alcove
  const chests = [
    { id: 'chest_forest_1', x: 896, y: 266, stones: 30, tuViPill: 1, jadeShard: 1, name: 'Rương Cổ Di Tích' },
  ];

  // Enemy spawns
  const spawns = [
    { id: 'prologue_wolf', enemyId: 'wounded_wolf', x: 318, y: 382, prologueOnly: true },
    { id: 'spawn_w1', enemyId: 'blood_wolf', x: 452, y: 256 },
    { id: 'spawn_w2', enemyId: 'blood_wolf', x: 460, y: 495 },
    { id: 'spawn_b1', enemyId: 'wild_boar', x: 695, y: 295 },
    { id: 'spawn_b2', enemyId: 'wild_boar', x: 700, y: 445 },
    { id: 'spawn_w3', enemyId: 'blood_wolf', x: 745, y: 545 },
    { id: 'spawn_boss', enemyId: 'wolf_king', x: 904, y: 376 },
  ];

  return {
    id: 'forest',
    tileset: 'forest_tileset',
    cols,
    rows,
    width: cols * TILE_SIZE,
    height: rows * TILE_SIZE,
    ground,
    decal,
    solid,
    waterTiles,
    mireTiles,
    props,
    herbs,
    chests,
    spawns,
    npcs: [],
    lightsExtra: [
      { x: 904, y: 376, radius: 120, color: '#7fffd4', alpha: 0.25 }, // Spirit Vein glow
      { x: 84, y: 384, radius: 74, color: '#ffb347', alpha: 0.22 },   // Portal to village
    ],
    fogZones: [
      { x: 904, y: 376, r: 190, key: 'fog_spirit' },
      { x: 810, y: 600, r: 140, key: 'fog_demon' },
    ],
    groundCanvas: null,
  };
}

function buildVillageMap() {
  const cols = ZONES.village.cols; // 64
  const rows = ZONES.village.rows; // 44
  const ground = new Int16Array(cols * rows);
  const decal = new Int16Array(cols * rows).fill(-1);
  const solid = new Uint8Array(cols * rows);
  const waterTiles = [];
  const mireTiles = [];

  // Warm village compacted earth base
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const h = hash(c + 13, r + 29) % 100;
      ground[r * cols + c] = h < 50 ? h % 4 : 0; // village_earth_0..3
    }
  }

  // Border bamboo/wood fence along north, west, east edges (except east portal rows 20..24)
  for (let c = 2; c < cols - 2; c++) {
    ground[2 * cols + c] = c % 4 === 0 ? 102 : 104; // bamboo fence
    solid[2 * cols + c] = 1;
  }
  for (let r = 2; r <= 34; r++) {
    ground[r * cols + 2] = r % 3 === 0 ? 96 : 100;
    solid[r * cols + 2] = 1;
    if (r < 20 || r > 24) {
      ground[r * cols + (cols - 3)] = r % 3 === 0 ? 96 : 100;
      solid[r * cols + (cols - 3)] = 1;
    }
  }

  // Central Thanh Thạch cobblestone plaza (cols 23..40, rows 15..29)
  const cobbleIds = { nw: 4, n: 5, ne: 6, w: 7, c: 8, e: 9, sw: 10, s: 11, se: 12 };
  fillBorderBox(ground, cols, rows, 23, 15, 40, 29, cobbleIds);
  // Road East to Forest portal
  fillBorderBox(ground, cols, rows, 40, 20, 62, 24, cobbleIds);
  // Road North to Sect Pavilion Shrine
  fillBorderBox(ground, cols, rows, 28, 10, 35, 16, cobbleIds);
  // Road West to Elder house
  fillBorderBox(ground, cols, rows, 11, 18, 24, 24, cobbleIds);
  // Road South to creek bridge
  fillBorderBox(ground, cols, rows, 29, 29, 34, 34, cobbleIds);

  // Subtle warm lantern-lit cobblestones & plaza medallion
  ground[22 * cols + 32] = 13; // plaza_medallion
  decal[21 * cols + 26] = 15;
  decal[21 * cols + 37] = 15;
  decal[22 * cols + 45] = 15;
  decal[22 * cols + 54] = 15;

  // Wooden deck beside herbalist house (SW)
  for (let r = 25; r <= 29; r++) {
    for (let c = 14; c <= 21; c++) {
      ground[r * cols + c] = 16 + ((c + r) % 4); // plank_h
    }
  }

  // South mountain creek (rows 35..40) + stone parapet bank
  for (let c = 0; c < cols; c++) {
    ground[34 * cols + c] = 90; // stone_parapet_n
    solid[34 * cols + c] = 1;
    for (let r = 35; r <= 40; r++) {
      ground[r * cols + c] = 52; // water tile index (rendered from forest_tileset or village fallback)
      solid[r * cols + c] = 1;
      if ((c + r) % 5 === 0) waterTiles.push({ c, r });
    }
  }
  // Wooden bridge across creek (cols 30..33)
  for (let r = 34; r <= 40; r++) {
    for (let c = 30; c <= 33; c++) {
      ground[r * cols + c] = 20 + (r % 4); // plank_v
      solid[r * cols + c] = 0;
    }
  }

  // Decorative decals (bamboo leaves, moss, puddles, wheel tracks)
  decal[22 * cols + 48] = 112; // wheel track
  decal[22 * cols + 51] = 112;
  decal[23 * cols + 28] = 114; // puddle_lantern_reflect
  decal[20 * cols + 36] = 114;
  for (let r = 4; r < 33; r++) {
    for (let c = 4; c < cols - 4; c++) {
      const idx = r * cols + c;
      if (solid[idx] || decal[idx] !== -1) continue;
      const h = hash(c + 31, r + 59) % 100;
      if (h < 3) decal[idx] = 113; // fallen_bamboo_leaves
      else if (h < 6) decal[idx] = 115; // courtyard_moss
    }
  }

  const props = [];
  const addProp = (atlas, id, x, y, extra = {}) => {
    const def = getPropDef(atlas, id) || {};
    props.push({
      atlas,
      id,
      x,
      y,
      r: extra.r ?? (def.collisionRadius || 0),
      emissive: def.emissive || false,
      lightOffset: def.lightOffset || null,
      lightColor: def.lightColor || null,
      lightRadius: def.lightRadius || 0,
      ...extra,
    });
  };
  const addTree = (kind, x, y) => {
    const def = getPropDef('trees', `${kind}_trunk`) || { collisionRadius: 8 };
    props.push({
      atlas: 'trees',
      id: `${kind}_trunk`,
      canopyId: `${kind}_canopy`,
      x,
      y,
      r: def.collisionRadius || 7,
    });
  };

  // Trận Pháp Tụ Linh in the center of the plaza (ground_decal layer)
  addProp('village_props', 'spirit_array_ground', 512, 352, { layer: 'ground_decal', r: 0 });

  // Buildings
  addProp('village_props', 'sect_pavilion_shrine', 512, 168, { r: 28 });
  addProp('village_props', 'village_house_small', 228, 250, { r: 24 });
  addProp('village_props', 'village_house_small', 220, 444, { r: 24 });

  // Outdoor furniture & storytelling props
  addProp('village_props', 'wooden_table_tea', 292, 286, { r: 10 });
  addProp('village_props', 'wooden_stool', 274, 294, { r: 0 });
  addProp('village_props', 'wooden_stool', 310, 294, { r: 0 });
  addProp('village_props', 'notice_board', 378, 240, { r: 8 });
  addProp('village_props', 'stone_well', 380, 476, { r: 12 });
  addProp('village_props', 'herb_drying_rack', 296, 478, { r: 9 });
  addProp('village_props', 'ancient_stele', 608, 224, { r: 8 });

  // Warm Linh Đăng lanterns framing plaza & road to Forest
  addProp('village_props', 'lantern_post_lit', 418, 292);
  addProp('village_props', 'lantern_post_lit', 606, 292);
  addProp('village_props', 'lantern_post_lit', 418, 412);
  addProp('village_props', 'lantern_post_lit', 606, 412);
  addProp('village_props', 'lantern_post_lit', 760, 326);
  addProp('village_props', 'lantern_post_lit', 880, 326);
  addProp('village_props', 'stone_lantern_tall_lit', 466, 206);
  addProp('village_props', 'stone_lantern_tall_lit', 558, 206);
  addProp('village_props', 'stone_lantern_tall_lit', 284, 418);

  // Decorative perimeter trees (split canopy!)
  addTree('bamboo_large', 112, 165);
  addTree('bamboo_medium', 148, 128);
  addTree('pine_large', 725, 160);
  addTree('pine_medium', 810, 145);
  addTree('bamboo_large', 865, 225);
  addTree('pine_medium', 112, 480);
  addTree('bamboo_large', 740, 470);
  addTree('pine_large', 855, 485);
  addProp('trees', 'bush_spirit', 610, 495);

  const npcs = [
    {
      id: 'tran_ba',
      name: 'Trần Bá',
      title: 'Lão Thợ Săn',
      sprite: 'npc_elder_tea',
      frames: 4,
      x: 292,
      y: 274,
    },
    {
      id: 'to_nuong',
      name: 'Tô Nương',
      title: 'Dược Sư',
      sprite: 'npc_herbalist_chat',
      frames: 4,
      x: 318,
      y: 446,
    },
    {
      id: 'mac_kiem',
      name: 'Mạc Kiếm Khách',
      title: 'Tán Tu Luyện Khí',
      sprite: 'npc_scout_bow',
      frames: 4,
      x: 562,
      y: 236,
    },
    {
      id: 'tieu_hoang',
      name: 'Tiểu Hoàng',
      title: 'Linh Khuyển Hộ Chủ',
      sprite: 'pet_shiba',
      frames: 1,
      x: 642,
      y: 382,
    },
  ];

  const chests = [
    { id: 'chest_village_1', x: 770, y: 215, stones: 15, healingPill: 2, name: 'Rương Viện Cổ' },
  ];

  return {
    id: 'village',
    tileset: 'village_tileset',
    cols,
    rows,
    width: cols * TILE_SIZE,
    height: rows * TILE_SIZE,
    ground,
    decal,
    solid,
    waterTiles,
    mireTiles,
    props,
    herbs: [],
    chests,
    spawns: [],
    npcs,
    lightsExtra: [
      { x: 944, y: 356, radius: 78, color: '#ffb347', alpha: 0.24 }, // East gate lantern
    ],
    fogZones: [
      { x: 512, y: 352, r: 110, key: 'fog_spirit' },
    ],
    groundCanvas: null,
  };
}

const mapCache = {};

export function getZoneMap(zoneId) {
  if (!mapCache[zoneId]) {
    mapCache[zoneId] = zoneId === 'village' ? buildVillageMap() : buildForestMap();
  }
  return mapCache[zoneId];
}

export function isSolidTile(zoneMap, c, r) {
  if (c < 0 || r < 0 || c >= zoneMap.cols || r >= zoneMap.rows) return true;
  return zoneMap.solid[r * zoneMap.cols + c] === 1;
}

export function getPropCollisionCircles(zoneMap) {
  const circles = [];
  for (const p of zoneMap.props) {
    if (p.r > 0) circles.push({ x: p.x, y: p.y, r: p.r });
  }
  return circles;
}

export function bakeZoneGround(zoneMap) {
  const c = document.createElement('canvas');
  c.width = zoneMap.width;
  c.height = zoneMap.height;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const isVillage = zoneMap.id === 'village';
  for (let r = 0; r < zoneMap.rows; r++) {
    for (let col = 0; col < zoneMap.cols; col++) {
      const idx = r * zoneMap.cols + col;
      const dx = col * TILE_SIZE;
      const dy = r * TILE_SIZE;
      const gid = zoneMap.ground[idx];
      if (isVillage && r >= 35 && r <= 40 && !(col >= 30 && col <= 33)) {
        // Creek water uses forest_tileset blue nocturnal water
        drawTile(ctx, 'forest_tileset', gid, dx, dy);
      } else {
        drawTile(ctx, zoneMap.tileset, gid, dx, dy);
      }
      const did = zoneMap.decal[idx];
      if (did >= 0) {
        drawTile(ctx, zoneMap.tileset, did, dx, dy);
      }
    }
  }
  zoneMap.groundCanvas = c;
  return c;
}

// Re-export fillRect helper for lint-clean usage if needed later
export { fillRect };
