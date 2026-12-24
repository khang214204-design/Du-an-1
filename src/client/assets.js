// Parallel loader & crisp pixel-art draw helpers for the R2 asset pack (public/assets/**)

export const IMAGE_PATHS = {
  // Tilesets
  forest_tileset: '/assets/tiles/forest_tileset.png',
  village_tileset: '/assets/tiles/village_tileset.png',
  // Props
  trees: '/assets/props/trees.png',
  village_props: '/assets/props/village_props.png',
  // Character / NPC / Pet / Mob / Boss sprites
  hero_walk_4dir: '/assets/sprites/hero_walk_4dir.png',
  hero_attack: '/assets/sprites/hero_attack.png',
  maple_blade: '/assets/sprites/swordsman_maple.png',
  jade_sister: '/assets/sprites/senior_sister.png',
  npc_elder_tea: '/assets/sprites/npc_elder_tea.png',
  npc_herbalist_chat: '/assets/sprites/npc_herbalist_chat.png',
  npc_scout_bow: '/assets/sprites/npc_scout_bow.png',
  pet_shiba: '/assets/sprites/pet_shiba.png',
  pet_cat: '/assets/sprites/pet_cat.png',
  mob_wind_wolf: '/assets/sprites/mob_wind_wolf.png',
  mob_boar: '/assets/sprites/mob_boar.png',
  boss_wolf_king: '/assets/sprites/boss_wolf_king.png',
  // VFX sheets
  slash_combo_1: '/assets/vfx/slash_combo_1.png',
  slash_combo_2: '/assets/vfx/slash_combo_2.png',
  slash_combo_3: '/assets/vfx/slash_combo_3.png',
  sword_qi: '/assets/vfx/sword_qi.png',
  spirit_explosion: '/assets/vfx/spirit_explosion.png',
  jade_shield: '/assets/vfx/jade_shield.png',
  dodge_dust: '/assets/vfx/dodge_dust.png',
  hit_spark: '/assets/vfx/hit_spark.png',
  damage_digits: '/assets/vfx/damage_digits.png',
  // Liminaut atmosphere FX
  fog_mist: '/assets/fx/fog_mist.png',
  fog_spirit: '/assets/fx/fog_spirit.png',
  fog_demon: '/assets/fx/fog_demon.png',
  light_cone: '/assets/fx/light_cone.png',
  light_radial: '/assets/fx/light_radial.png',
  leaf_pine: '/assets/fx/leaf_pine.png',
  leaf_bamboo: '/assets/fx/leaf_bamboo.png',
  // UI
  hud_bars: '/assets/ui/hud_bars.png',
  skill_icons: '/assets/ui/skill_icons.png',
  item_icons: '/assets/ui/item_icons.png',
};

export const JSON_PATHS = {
  forest_tileset: '/assets/tiles/forest_tileset.json',
  village_tileset: '/assets/tiles/village_tileset.json',
  trees: '/assets/props/trees.json',
  village_props: '/assets/props/village_props.json',
  hero_attack: '/assets/sprites/hero_attack.json',
  mob_wind_wolf: '/assets/sprites/mob_wind_wolf.json',
  mob_boar: '/assets/sprites/mob_boar.json',
  boss_wolf_king: '/assets/sprites/boss_wolf_king.json',
  slash_combo_1: '/assets/vfx/slash_combo_1.json',
  slash_combo_2: '/assets/vfx/slash_combo_2.json',
  slash_combo_3: '/assets/vfx/slash_combo_3.json',
  sword_qi: '/assets/vfx/sword_qi.json',
  spirit_explosion: '/assets/vfx/spirit_explosion.json',
  jade_shield: '/assets/vfx/jade_shield.json',
  dodge_dust: '/assets/vfx/dodge_dust.json',
  hit_spark: '/assets/vfx/hit_spark.json',
  damage_digits: '/assets/vfx/damage_digits.json',
  fog_mist: '/assets/fx/fog_mist.json',
  fog_spirit: '/assets/fx/fog_spirit.json',
  fog_demon: '/assets/fx/fog_demon.json',
  light_cone: '/assets/fx/light_cone.json',
  light_radial: '/assets/fx/light_radial.json',
  leaf_pine: '/assets/fx/leaf_pine.json',
  leaf_bamboo: '/assets/fx/leaf_bamboo.json',
  hud_bars: '/assets/ui/hud_bars.json',
  skill_icons: '/assets/ui/skill_icons.json',
  item_icons: '/assets/ui/item_icons.json',
};

export const assets = {
  loaded: false,
  images: {},
  meta: {},
  spriteById: {
    trees: {},
    village_props: {},
    hud_bars: {},
  },
  iconById: {
    skill_icons: {},
    item_icons: {},
  },
  tileSolid: {
    forest_tileset: new Set(),
    village_tileset: new Set(),
  },
  digitIndex: {},
  digitRow: {},
};

let loadPromise = null;

function loadImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => {
      console.error('[asset] Failed to load image:', url);
      resolve(null);
    };
    img.src = url;
  });
}

async function loadJson(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error('[asset] Failed to load JSON:', url, err);
    return null;
  }
}

export function loadAllAssets() {
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    const imgEntries = Object.entries(IMAGE_PATHS).map(async ([k, url]) => {
      assets.images[k] = await loadImage(url);
    });
    const jsonEntries = Object.entries(JSON_PATHS).map(async ([k, url]) => {
      assets.meta[k] = await loadJson(url);
    });
    await Promise.all([...imgEntries, ...jsonEntries]);

    // Index atlas sprites by ID
    for (const atlasKey of ['trees', 'village_props', 'hud_bars']) {
      const m = assets.meta[atlasKey];
      if (m && Array.isArray(m.sprites)) {
        for (const s of m.sprites) assets.spriteById[atlasKey][s.id] = s;
      }
    }
    for (const iconKey of ['skill_icons', 'item_icons']) {
      const m = assets.meta[iconKey];
      if (m && Array.isArray(m.icons)) {
        for (const ic of m.icons) assets.iconById[iconKey][ic.id] = ic;
      }
    }
    for (const tsKey of ['forest_tileset', 'village_tileset']) {
      const m = assets.meta[tsKey];
      if (m && Array.isArray(m.tiles)) {
        for (const t of m.tiles) {
          if (t.solid) assets.tileSolid[tsKey].add(t.id);
        }
      }
    }
    const dm = assets.meta.damage_digits;
    if (dm) {
      (dm.glyphOrder || []).forEach((ch, idx) => {
        assets.digitIndex[ch] = idx;
      });
      (dm.rows || []).forEach((r, idx) => {
        assets.digitRow[r] = idx;
      });
    }
    assets.loaded = true;
    return assets;
  })();
  return loadPromise;
}

export function drawTile(ctx, tilesetKey, tileId, dx, dy) {
  const img = assets.images[tilesetKey];
  const m = assets.meta[tilesetKey];
  if (!img || !m || tileId == null || tileId < 0) return;
  const cols = m.columns || 16;
  const tw = m.tileWidth || 16;
  const th = m.tileHeight || 16;
  const col = tileId % cols;
  const row = Math.floor(tileId / cols);
  ctx.drawImage(img, col * tw, row * th, tw, th, dx, dy, tw, th);
}

export function getPropDef(atlasKey, spriteId) {
  return assets.spriteById[atlasKey]?.[spriteId] || null;
}

export function drawProp(ctx, atlasKey, spriteId, wx, wy, alpha = 1) {
  const img = assets.images[atlasKey];
  const def = getPropDef(atlasKey, spriteId);
  if (!img || !def) return null;
  const ax = def.anchor ? def.anchor.x : Math.floor(def.w / 2);
  const ay = def.anchor ? def.anchor.y : def.h;
  const prevAlpha = ctx.globalAlpha;
  if (alpha !== 1) ctx.globalAlpha = prevAlpha * alpha;
  ctx.drawImage(img, def.x, def.y, def.w, def.h, Math.round(wx - ax), Math.round(wy - ay), def.w, def.h);
  if (alpha !== 1) ctx.globalAlpha = prevAlpha;
  return def;
}

export function drawVfxFrame(
  ctx,
  vfxKey,
  frameIdx,
  wx,
  wy,
  { scale = 0.5, rotation = 0, flipX = false, alpha = 1, additive = false } = {}
) {
  const img = assets.images[vfxKey];
  const m = assets.meta[vfxKey];
  if (!img || !m || !Array.isArray(m.frames) || m.frames.length === 0) return;
  const pxMeta = m.meta?.pixelfx || {};
  const idx = Math.max(0, Math.min(m.frames.length - 1, Math.floor(frameIdx)));
  const f = m.frames[idx].frame;
  const pivot = pxMeta.pivot || [f.w / 2, f.h / 2];

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (alpha !== 1) ctx.globalAlpha = alpha;
  if (additive) ctx.globalCompositeOperation = 'lighter';
  ctx.translate(Math.round(wx), Math.round(wy));
  if (rotation) ctx.rotate(rotation);
  if (flipX) ctx.scale(-1, 1);
  ctx.scale(scale, scale);
  ctx.drawImage(img, f.x, f.y, f.w, f.h, -pivot[0], -pivot[1], f.w, f.h);
  ctx.restore();
}

export function drawBitmapDigits(ctx, text, rowName, cx, cy, scale = 1, alpha = 1) {
  const img = assets.images.damage_digits;
  const m = assets.meta.damage_digits;
  if (!img || !m) {
    // Fallback crisp canvas text
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `bold ${Math.round(10 * scale)}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#07111a';
    ctx.fillText(text, Math.round(cx) + 1, Math.round(cy) + 1);
    ctx.fillStyle = rowName === 'crit' ? '#ffb347' : rowName === 'heal' ? '#7fffd4' : rowName === 'hurt' ? '#f87171' : '#ffffff';
    ctx.fillText(text, Math.round(cx), Math.round(cy));
    ctx.restore();
    return;
  }
  const gw = m.glyphWidth || 8;
  const gh = m.glyphHeight || 10;
  const row = assets.digitRow[rowName] ?? 0;
  const s = String(text);
  const step = Math.round(gw * scale);
  const totalW = s.length * step;
  const startX = Math.round(cx - totalW / 2);
  const drawY = Math.round(cy - (gh * scale) / 2);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = alpha;
  for (let i = 0; i < s.length; i++) {
    const col = assets.digitIndex[s[i]];
    if (col === undefined) continue;
    ctx.drawImage(img, col * gw, row * gh, gw, gh, startX + i * step, drawY, Math.round(gw * scale), Math.round(gh * scale));
  }
  ctx.restore();
}

export function getSkillIconDataUrl(iconId) {
  const img = assets.images.skill_icons;
  const ic = assets.iconById.skill_icons[iconId];
  const m = assets.meta.skill_icons;
  if (!img || !ic || !m) return null;
  const c = document.createElement('canvas');
  c.width = m.iconWidth || 24;
  c.height = m.iconHeight || 24;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, ic.index * c.width, 0, c.width, c.height, 0, 0, c.width, c.height);
  return c.toDataURL();
}

export function getItemIconDataUrl(iconId) {
  const img = assets.images.item_icons;
  const ic = assets.iconById.item_icons[iconId];
  const m = assets.meta.item_icons;
  if (!img || !ic || !m) return null;
  const c = document.createElement('canvas');
  c.width = m.iconWidth || 16;
  c.height = m.iconHeight || 16;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, ic.col * c.width, ic.row * c.height, c.width, c.height, 0, 0, c.width, c.height);
  return c.toDataURL();
}
