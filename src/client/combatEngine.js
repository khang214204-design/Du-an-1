// Real-time ARPG combat engine, Linh Văn passives, Tiểu Hoàng pet AI, and Mob/Boss FSM

import {
  ACTIVE_SKILLS,
  COMBO_HITS,
  ENEMIES,
  ITEMS,
  LINH_VAN_PASSIVES,
  ZONES,
  resolveSkill,
} from '../shared/gameData.js';
import {
  angleToDir,
  circleOverlap,
  dirToAngle,
  isPointInArc,
  normalizeAngle,
  calcRealTimeDamage,
  resolveWorldCollision,
} from '../shared/combat.js';
import { assets } from './assets.js';
import { getPropCollisionCircles, getZoneMap, isSolidTile } from './mapData.js';

export function spawnVfxAnim(state, key, x, y, opts = {}) {
  const m = assets.meta[key];
  const pxMeta = m?.meta?.pixelfx || {};
  const frames = m?.frames?.length || 16;
  const fps = opts.fps || pxMeta.fps || 30;
  state.vfxAnims.push({
    key,
    x,
    y,
    t: 0,
    fps,
    frames,
    loop: Boolean(opts.loop),
    scale: opts.scale ?? 0.5,
    rotation: opts.rotation ?? 0,
    flipX: Boolean(opts.flipX),
    alpha: opts.alpha ?? 1,
    additive: Boolean(opts.additive),
    followPlayer: Boolean(opts.followPlayer),
    duration: opts.duration ?? frames / fps,
    tag: opts.tag || '',
  });
}

export function spawnFloat(state, x, y, text, row = 'normal', scale = 1) {
  state.floats.push({
    x: x + (Math.random() * 10 - 5),
    y,
    text: String(text),
    row,
    scale,
    life: 0.9,
    maxLife: 0.9,
  });
}

export function triggerFeedback(state, tier) {
  if (tier === 'small') {
    state.trauma = Math.min(1, state.trauma + (state.reducedMotion ? 0 : 0.14));
  } else if (tier === 'medium') {
    state.trauma = Math.min(1, state.trauma + (state.reducedMotion ? 0 : 0.34));
    state.hitStop = Math.max(state.hitStop, state.reducedMotion ? 0.025 : 0.045);
  } else if (tier === 'large') {
    state.trauma = Math.min(1, state.trauma + (state.reducedMotion ? 0 : 0.62));
    state.hitStop = Math.max(state.hitStop, state.reducedMotion ? 0.04 : 0.085);
  }
}

export function spawnZoneMobs(state, zoneId) {
  const zoneMap = getZoneMap(zoneId);
  state.mobs = [];
  const now = Date.now();
  for (const sp of zoneMap.spawns) {
    if (sp.prologueOnly && state.player.flags.beatWoundedWolf) continue;
    if ((state.respawnTimers[sp.id] || 0) > now) continue;
    state.mobs.push(createMobInstance(sp.id, sp.enemyId, sp.x, sp.y));
  }
}

export function createMobInstance(spawnId, enemyId, x, y, isSummon = false) {
  const tpl = ENEMIES[enemyId] || ENEMIES.blood_wolf;
  return {
    uid: `${spawnId}_${Math.random().toString(36).slice(2, 7)}`,
    spawnId,
    enemyId,
    name: isSummon ? 'Sói Gió Nhỏ' : tpl.name,
    realmLabel: tpl.realmLabel,
    sprite: tpl.sprite,
    isBoss: Boolean(tpl.isBoss),
    isSummon,
    wounded: Boolean(tpl.wounded),
    x,
    y,
    homeX: x,
    homeY: y,
    vx: 0,
    vy: 0,
    hp: isSummon ? Math.round(tpl.hp * 0.55) : tpl.hp,
    maxHp: isSummon ? Math.round(tpl.hp * 0.55) : tpl.hp,
    atk: isSummon ? Math.round(tpl.atk * 0.72) : tpl.atk,
    def: tpl.def,
    speed: tpl.speed,
    lungeSpeed: tpl.lungeSpeed,
    lc: tpl.lc,
    tuVi: isSummon ? 10 : tpl.tuVi,
    stones: isSummon ? 3 : tpl.stones,
    drops: isSummon ? [] : tpl.drops || [],
    aggroR: tpl.aggroR,
    leashR: tpl.leashR,
    attackR: tpl.attackR,
    hitR: tpl.hitR,
    collisionR: tpl.collisionR,
    telegraphMs: tpl.telegraphMs,
    recoverMs: tpl.recoverMs,
    attackStyle: tpl.attackStyle || 'lunge',
    dir: 'W',
    state: 'idle', // idle | patrol | chase | telegraph | attack | recover | howl_summon | dead
    stateT: 0,
    animT: 0,
    patrolX: x,
    patrolY: y,
    telegraphAngle: Math.PI,
    hasHitThisSwing: false,
    hitFlash: 0,
    burnT: 0,
    burnTick: 0,
    stunT: 0,
    tauntByPetT: 0,
    phase2Done: false,
    summonedThisFrame: false,
  };
}

function addLog(hooks, text) {
  if (hooks && hooks.onLog) hooks.onLog(text);
}

export function getPlayerEffAtk(state, baseStats) {
  return Math.round(baseStats.atk * (1 + (state.atkBuffT > 0 ? state.atkBuffPct : 0)));
}

export function triggerLinhVan(state, triggerType, ctxData, baseStats, hooks) {
  const p = state.player;
  const slots = p.linhVanSlots || ['auto_shield', 'counter_qi', 'combo_surge'];
  const icdMap = state.linhVanIcd;

  for (const id of slots) {
    if (!id || id === 'none') continue;
    if ((icdMap[id] || 0) > 0) continue;
    const lv = LINH_VAN_PASSIVES.find((x) => x.id === id);
    if (!lv) continue;

    if (id === 'auto_shield' && triggerType === 'hp_check' && p.hp < baseStats.maxHp * 0.45) {
      const sh = Math.round(baseStats.maxHp * lv.shieldPct);
      state.shield = Math.max(state.shield, sh);
      state.shieldT = lv.duration;
      icdMap[id] = lv.icd;
      spawnVfxAnim(state, 'jade_shield', p.x, p.y, { scale: 0.72, loop: true, duration: lv.duration, followPlayer: true, tag: 'shield', additive: true });
      spawnFloat(state, p.x, p.y - 42, `+${sh}`, 'heal', 0.9);
      addLog(hooks, `[Linh Văn] ${lv.name}: bật khiên ${sh}!`);
    } else if (id === 'counter_qi' && (triggerType === 'perfect_dodge' || (triggerType === 'player_hurt' && Math.random() < 0.35))) {
      icdMap[id] = lv.icd;
      const angle = ctxData?.angle ?? p.aimAngle;
      spawnSwordQiProjectile(state, p.x, p.y - 12, angle, getPlayerEffAtk(state, baseStats) * 1.15, 0.15, 220, 2);
      addLog(hooks, `[Linh Văn] ${lv.name}: bắn Kiếm Khí phản công!`);
    } else if (id === 'combo_surge' && (triggerType === 'combo_3' || triggerType === 'mob_kill')) {
      icdMap[id] = lv.icd;
      p.mp = Math.min(baseStats.maxMp, p.mp + lv.mpGain);
      state.atkBuffPct = lv.atkBuffPct;
      state.atkBuffT = lv.duration;
      spawnFloat(state, p.x, p.y - 46, `+${lv.mpGain}`, 'heal', 0.8);
      addLog(hooks, `[Linh Văn] ${lv.name}: +${lv.mpGain} LL & +18% Công!`);
    } else if (id === 'wood_regen' && triggerType === 'hp_check' && p.hp < baseStats.maxHp * 0.75) {
      icdMap[id] = lv.icd;
      const heal = Math.max(3, Math.round(baseStats.maxHp * lv.healPct));
      p.hp = Math.min(baseStats.maxHp, p.hp + heal);
      spawnFloat(state, p.x, p.y - 40, `+${heal}`, 'heal', 0.85);
    }
  }
}

function spawnSwordQiProjectile(state, x, y, angle, effAtk, armorPen, range = 250, pierce = 3) {
  state.projectiles.push({
    x,
    y,
    vx: Math.cos(angle) * 265,
    vy: Math.sin(angle) * 265,
    angle,
    atk: effAtk,
    armorPen,
    mult: 1,
    distLeft: range,
    pierceLeft: pierce,
    hitIds: new Set(),
    t: 0,
    radius: 13,
  });
}

export function requestAttack(state, baseStats) {
  const p = state.player;
  if (p.action === 'dead' || p.action === 'dodge') return;
  p.meditating = false;
  if (p.action === 'attack_1' || p.action === 'attack_2' || p.action === 'attack_3') {
    state.inputBuffer = { type: 'attack', ttl: 0.22 };
    return;
  }
  startComboHit(state, baseStats);
}

function startComboHit(state, baseStats) {
  const p = state.player;
  const nextIdx = state.comboWindowT > 0 ? (state.comboStep % 3) : 0;
  const hit = COMBO_HITS[nextIdx];
  if (p.stamina < hit.staminaCost) {
    state.inputBuffer = null;
    return;
  }
  p.stamina = Math.max(0, p.stamina - hit.staminaCost);
  state.comboStep = nextIdx + 1;
  state.comboWindowT = 0.65;
  p.action = hit.id;
  p.actionT = 0;
  p.actionDuration = hit.duration;
  p.attackHitDone = false;
  p.attackHitSet = new Set();
  p.dir = angleToDir(p.aimAngle);
  // Subtle forward step
  const stepDist = nextIdx === 2 ? 10 : 5;
  const zoneMap = getZoneMap(p.zone);
  const res = resolveWorldCollision(
    p.x + Math.cos(p.aimAngle) * stepDist,
    p.y + Math.sin(p.aimAngle) * stepDist,
    8,
    zoneMap.width,
    zoneMap.height,
    (c, r) => isSolidTile(zoneMap, c, r),
    getPropCollisionCircles(zoneMap)
  );
  p.x = res.x;
  p.y = res.y;

  // Spawn crisp pixelfx slash aligned to aim angle
  const offX = Math.cos(p.aimAngle) * 8;
  const offY = Math.sin(p.aimAngle) * 8 - 10;
  spawnVfxAnim(state, hit.vfx, p.x + offX, p.y + offY, {
    scale: hit.vfxScale,
    rotation: nextIdx === 2 ? 0 : p.aimAngle,
    flipX: false,
    alpha: 0.92,
    additive: true,
    fps: 42,
  });

  if (nextIdx === 2) {
    triggerLinhVan(state, 'combo_3', {}, baseStats, state.hooks);
  }
}

export function requestDodge(state) {
  const p = state.player;
  if (p.action === 'dead' || p.action === 'dodge') return;
  if (state.dodgeCd > 0 || p.stamina < 24) return;
  p.meditating = false;
  p.stamina = Math.max(0, p.stamina - 24);
  state.dodgeCd = 1.05;
  p.action = 'dodge';
  p.actionT = 0;
  p.actionDuration = 0.25;
  p.iFrames = 0.23;

  // Dash along movement key direction if pressed, otherwise aimAngle
  let dx = 0;
  let dy = 0;
  if (state.keys.has('w') || state.keys.has('arrowup')) dy -= 1;
  if (state.keys.has('s') || state.keys.has('arrowdown')) dy += 1;
  if (state.keys.has('a') || state.keys.has('arrowleft')) dx -= 1;
  if (state.keys.has('d') || state.keys.has('arrowright')) dx += 1;
  const angle = dx !== 0 || dy !== 0 ? Math.atan2(dy, dx) : p.aimAngle;
  p.dodgeAngle = angle;
  p.dir = angleToDir(angle);

  spawnVfxAnim(state, 'dodge_dust', p.x, p.y, { scale: 0.34, alpha: 0.85, fps: 55 });
  triggerFeedback(state, 'small');
}

export function requestSkill(state, skillIdx, baseStats, hooks) {
  const p = state.player;
  if (p.action === 'dead') return false;
  const raw = ACTIVE_SKILLS[skillIdx];
  if (!raw) return false;
  const sk = resolveSkill(raw, p.realm);
  if ((state.skillCds[sk.id] || 0) > 0) return false;
  if (p.mp < sk.cost) {
    if (hooks?.onToast) hooks.onToast('Linh Lực không đủ!');
    return false;
  }

  p.meditating = false;
  p.mp = Math.max(0, p.mp - sk.cost);
  state.skillCds[sk.id] = sk.cd;
  p.dir = angleToDir(p.aimAngle);
  const effAtk = getPlayerEffAtk(state, baseStats);

  if (sk.kind === 'projectile') {
    p.action = 'attack_1';
    p.actionT = 0;
    p.actionDuration = 0.24;
    spawnSwordQiProjectile(state, p.x + Math.cos(p.aimAngle) * 14, p.y - 12 + Math.sin(p.aimAngle) * 10, p.aimAngle, effAtk * sk.mult, sk.armorPen || 0, sk.range, sk.pierce);
    triggerFeedback(state, 'small');
    addLog(hooks, `Tung ${sk.name}!`);
  } else if (sk.kind === 'aoe_self') {
    p.action = 'attack_3';
    p.actionT = 0;
    p.actionDuration = 0.34;
    spawnVfxAnim(state, 'slash_combo_3', p.x, p.y - 10, { scale: 0.54, alpha: 0.96, additive: true, fps: 40 });
    triggerFeedback(state, 'medium');
    let hits = 0;
    for (const mob of state.mobs) {
      if (mob.state === 'dead') continue;
      if (circleOverlap(p.x, p.y, sk.radius, mob.x, mob.y, mob.collisionR + 6)) {
        const res = calcRealTimeDamage({
          atk: effAtk,
          def: mob.def,
          mult: sk.mult,
          critChance: baseStats.crit + (sk.critAdd || 0),
        });
        applyDamageToMob(state, mob, res.dmg, res.isCrit, Math.atan2(mob.y - p.y, mob.x - p.x), sk.knockback || 100, baseStats, hooks);
        hits++;
      }
    }
    addLog(hooks, hits > 0 ? `${sk.name} trúng ${hits} yêu thú!` : `Tung ${sk.name}!`);
  } else if (sk.kind === 'shield') {
    const sh = Math.round(baseStats.maxHp * sk.shieldPct);
    state.shield = Math.max(state.shield, sh);
    state.shieldT = sk.duration;
    // Clear previous shield loop
    state.vfxAnims = state.vfxAnims.filter((v) => v.tag !== 'shield');
    spawnVfxAnim(state, 'jade_shield', p.x, p.y, { scale: 0.72, loop: true, duration: sk.duration, followPlayer: true, tag: 'shield', additive: true });
    spawnFloat(state, p.x, p.y - 42, `+${sh}`, 'heal', 0.95);
    triggerFeedback(state, 'small');
    addLog(hooks, `${sk.name}: tạo khiên ${sh}!`);
  } else if (sk.kind === 'aoe_target') {
    p.action = 'attack_3';
    p.actionT = 0;
    p.actionDuration = 0.34;
    // Target nearest mob within 180px or point 82px ahead
    let tx = p.x + Math.cos(p.aimAngle) * 82;
    let ty = p.y + Math.sin(p.aimAngle) * 82;
    let bestD = 180;
    for (const mob of state.mobs) {
      if (mob.state === 'dead') continue;
      const d = Math.hypot(mob.x - p.x, mob.y - p.y);
      if (d < bestD) {
        bestD = d;
        tx = mob.x;
        ty = mob.y;
      }
    }
    spawnVfxAnim(state, 'spirit_explosion', tx, ty, { scale: 0.52, fps: 95, alpha: 0.95, additive: true });
    if (sk.upgraded && hooks?.onLightningBurst) {
      hooks.onLightningBurst(tx, ty);
    }
    triggerFeedback(state, 'large');
    state.dynamicLights.push({ x: tx, y: ty, radius: 115, color: sk.upgraded ? '#d49eff' : '#ffb347', life: 0.5, maxLife: 0.5 });
    for (const mob of state.mobs) {
      if (mob.state === 'dead') continue;
      if (circleOverlap(tx, ty, sk.radius, mob.x, mob.y, mob.collisionR + 6)) {
        const res = calcRealTimeDamage({ atk: effAtk, def: mob.def, mult: sk.mult, critChance: baseStats.crit + 8 });
        if (sk.burnSec) mob.burnT = sk.burnSec;
        if (sk.stunSec) {
          mob.stunT = Math.max(mob.stunT, sk.stunSec);
          mob.state = 'recover';
          mob.stateT = sk.stunSec;
        }
        applyDamageToMob(state, mob, res.dmg, res.isCrit, Math.atan2(mob.y - ty, mob.x - tx), 80, baseStats, hooks);
      }
    }
    addLog(hooks, `Thi triển ${sk.name}!`);
  }
  return true;
}

export function useQuickPill(state, baseStats, hooks) {
  const p = state.player;
  if (p.action === 'dead') return false;
  if ((p.bag.healing_pill || 0) <= 0) {
    if (hooks?.onToast) hooks.onToast('Hết Hồi Huyết Đan! Về gặp Tô Nương luyện thêm.');
    return false;
  }
  if (state.pillCd > 0) return false;
  p.bag.healing_pill--;
  state.pillCd = 2.0;
  const h = Math.round(baseStats.maxHp * 0.5);
  p.hp = Math.min(baseStats.maxHp, p.hp + h);
  p.mp = Math.min(baseStats.maxMp, p.mp + 20);
  spawnFloat(state, p.x, p.y - 40, `+${h}`, 'heal', 1.0);
  spawnVfxAnim(state, 'jade_shield', p.x, p.y, { scale: 0.55, duration: 0.7, followPlayer: true, additive: true, fps: 45 });
  addLog(hooks, `Dùng Hồi Huyết Đan (+${h} SL, +20 LL)!`);
  if (hooks?.onSave) hooks.onSave();
  return true;
}

function applyDamageToMob(state, mob, dmg, isCrit, knockAngle, knockback, baseStats, hooks) {
  mob.hp -= dmg;
  mob.hitFlash = state.reducedMotion ? 0.05 : 0.14;
  spawnVfxAnim(state, 'hit_spark', mob.x, mob.y - 14, { scale: isCrit ? 0.42 : 0.32, fps: 55, additive: true });
  spawnFloat(state, mob.x, mob.y - (mob.isBoss ? 52 : 34), isCrit ? `${dmg}!` : `${dmg}`, isCrit ? 'crit' : 'normal', isCrit ? 1.25 : 0.95);
  if (knockback > 0 && !mob.isBoss) {
    mob.vx += Math.cos(knockAngle) * knockback;
    mob.vy += Math.sin(knockAngle) * knockback;
  }
  if (mob.state === 'idle' || mob.state === 'patrol') {
    mob.state = 'chase';
    mob.stateT = 0;
  }
  if (isCrit) triggerFeedback(state, 'medium');

  if (mob.hp <= 0) {
    killMob(state, mob, baseStats, hooks);
  }
}

function killMob(state, mob, baseStats, hooks) {
  mob.hp = 0;
  mob.state = 'dead';
  mob.stateT = 0;
  mob.animT = 0;
  const p = state.player;

  // Rewards
  p.tuVi = Math.min(baseStats.tuViMax, p.tuVi + mob.tuVi);
  p.stones += mob.stones;
  p.satiety = Math.max(0, Math.min(100, p.satiety + (mob.isBoss ? 10 : 2)));
  const got = [`+${mob.tuVi} Tu Vi`, `+${mob.stones} LT`];
  for (const d of mob.drops || []) {
    if (Math.random() <= d.chance) {
      p.bag[d.id] = (p.bag[d.id] || 0) + d.qty;
      got.push(`+${d.qty} ${ITEMS[d.id].name}`);
    }
  }

  if (mob.spawnId === 'prologue_wolf') {
    p.flags.beatWoundedWolf = true;
  } else if (mob.isBoss) {
    p.flags.beatWolfKing = true;
    state.respawnTimers[mob.spawnId] = Date.now() + 60000;
  } else if (!mob.isSummon) {
    state.respawnTimers[mob.spawnId] = Date.now() + 26000;
  }

  triggerFeedback(state, mob.isBoss ? 'large' : 'medium');
  triggerLinhVan(state, 'mob_kill', {}, baseStats, hooks);
  addLog(hooks, `Hạ ${mob.name}! Nhận ${got.join(' · ')}`);
  if (hooks?.onToast) hooks.onToast(`Hạ ${mob.name}! ${got.slice(0, 2).join(' · ')}`);
  if (hooks?.onSave) hooks.onSave();
}

function damagePlayer(state, rawAtk, fromAngle, baseStats, hooks, sourceName) {
  const p = state.player;
  if (p.action === 'dead') return;
  if (p.iFrames > 0) {
    // Perfect dodge!
    spawnFloat(state, p.x, p.y - 42, 'x!', 'heal', 0.9);
    p.stamina = Math.min(baseStats.maxStamina, p.stamina + 14);
    addLog(hooks, `Né hoàn hảo đòn của ${sourceName}! (+14 TL)`);
    triggerLinhVan(state, 'perfect_dodge', { angle: fromAngle + Math.PI }, baseStats, hooks);
    return;
  }

  const petGuardMult = state.pet.guardT > 0 ? 0.85 : 1;
  const res = calcRealTimeDamage({ atk: rawAtk * petGuardMult, def: baseStats.def, mult: 1, critChance: 0 });
  let dmg = res.dmg;
  if (state.shield > 0) {
    const blocked = Math.min(state.shield, dmg);
    state.shield -= blocked;
    dmg -= blocked;
    if (state.shield <= 0) state.vfxAnims = state.vfxAnims.filter((v) => v.tag !== 'shield');
    spawnVfxAnim(state, 'hit_spark', p.x, p.y - 14, { scale: 0.3, fps: 55, additive: true });
  }
  if (dmg > 0) {
    p.hp = Math.max(0, p.hp - dmg);
    p.hitFlash = state.reducedMotion ? 0.05 : 0.16;
    p.iFrames = 0.25;
    spawnFloat(state, p.x, p.y - 40, `-${dmg}`, 'hurt', 1.0);
    triggerFeedback(state, 'medium');
    triggerLinhVan(state, 'player_hurt', { angle: fromAngle + Math.PI }, baseStats, hooks);
    addLog(hooks, `${sourceName} gây ${dmg} sát thương!`);
  }

  if (p.hp <= 0) {
    p.action = 'dead';
    p.actionT = 0;
    p.actionDuration = 1.6;
    addLog(hooks, 'Bạn bị trọng thương! Sẽ hồi sinh về Thanh Khê Thôn...');
    if (hooks?.onToast) hooks.onToast('Trọng thương! Hồi sinh về Thanh Khê Thôn sau 1.5s.');
  }
}

export function updateRealTime(state, rawDt, baseStats, hooks) {
  state.hooks = hooks;
  // Always decay trauma on real time (even during hit-stop!)
  if (state.trauma > 0) {
    state.trauma = Math.max(0, state.trauma - rawDt * 2.2);
  }
  // Tick cooldowns & UI timers on rawDt
  for (const k of Object.keys(state.skillCds)) {
    state.skillCds[k] = Math.max(0, state.skillCds[k] - rawDt);
  }
  for (const k of Object.keys(state.linhVanIcd)) {
    state.linhVanIcd[k] = Math.max(0, state.linhVanIcd[k] - rawDt);
  }
  state.dodgeCd = Math.max(0, state.dodgeCd - rawDt);
  state.pillCd = Math.max(0, state.pillCd - rawDt);
  state.comboWindowT = Math.max(0, state.comboWindowT - rawDt);
  if (state.inputBuffer) {
    state.inputBuffer.ttl -= rawDt;
    if (state.inputBuffer.ttl <= 0) state.inputBuffer = null;
  }
  if (state.shieldT > 0) {
    state.shieldT -= rawDt;
    if (state.shieldT <= 0) {
      state.shield = 0;
      state.vfxAnims = state.vfxAnims.filter((v) => v.tag !== 'shield');
    }
  }
  if (state.atkBuffT > 0) state.atkBuffT = Math.max(0, state.atkBuffT - rawDt);

  // Hit-stop freezes world motion briefly for crunchy impact
  let dt = rawDt;
  if (state.hitStop > 0) {
    state.hitStop = Math.max(0, state.hitStop - rawDt);
    dt = rawDt * 0.08;
  }

  const p = state.player;
  const zoneMap = getZoneMap(p.zone);
  const propCircles = getPropCollisionCircles(zoneMap);
  const solidFn = (c, r) => isSolidTile(zoneMap, c, r);

  // Regen stamina & slow MP regen
  if (p.action !== 'dead') {
    p.stamina = Math.min(baseStats.maxStamina, p.stamina + rawDt * (p.action === 'dodge' ? 4 : 26));
    p.mp = Math.min(baseStats.maxMp, p.mp + rawDt * (p.meditating ? 8 : 2.2));
    p.iFrames = Math.max(0, p.iFrames - rawDt);
    p.hitFlash = Math.max(0, p.hitFlash - rawDt);
    state.regenCheckT = (state.regenCheckT || 0) + rawDt;
    if (state.regenCheckT >= 0.8) {
      state.regenCheckT = 0;
      triggerLinhVan(state, 'hp_check', {}, baseStats, hooks);
    }
  }

  // Player state machine update
  if (p.action === 'dead') {
    p.actionT += rawDt;
    if (p.actionT >= p.actionDuration) {
      p.hp = Math.round(baseStats.maxHp * 0.55);
      p.mp = Math.round(baseStats.maxMp * 0.6);
      p.stamina = baseStats.maxStamina;
      p.action = 'idle';
      p.actionT = 0;
      if (hooks?.onRespawnVillage) {
        hooks.onRespawnVillage();
        return; // zone changed; do not continue updating/spawning with stale forest zoneMap
      }
    }
  } else if (p.action === 'dodge') {
    p.actionT += dt;
    const speed = 220;
    const res = resolveWorldCollision(
      p.x + Math.cos(p.dodgeAngle) * speed * dt,
      p.y + Math.sin(p.dodgeAngle) * speed * dt,
      8,
      zoneMap.width,
      zoneMap.height,
      solidFn,
      propCircles
    );
    p.x = res.x;
    p.y = res.y;
    if (Math.floor(p.actionT * 30) !== Math.floor((p.actionT - dt) * 30)) {
      state.afterimages.push({ x: p.x, y: p.y, dir: p.dir, avatarId: p.avatarId, life: 0.2, maxLife: 0.2 });
    }
    if (p.actionT >= p.actionDuration) {
      p.action = 'idle';
      p.actionT = 0;
    }
  } else if (p.action === 'attack_1' || p.action === 'attack_2' || p.action === 'attack_3') {
    p.actionT += dt;
    const hit = COMBO_HITS.find((h) => h.id === p.action);
    if (hit && !p.attackHitDone && p.actionT >= hit.activeAt) {
      p.attackHitDone = true;
      const effAtk = getPlayerEffAtk(state, baseStats);
      let anyHit = false;
      for (const mob of state.mobs) {
        if (mob.state === 'dead' || p.attackHitSet.has(mob.uid)) continue;
        if (isPointInArc(p.x, p.y, p.aimAngle, hit.range, hit.arcDeg, mob.x, mob.y, mob.collisionR + 4)) {
          p.attackHitSet.add(mob.uid);
          const dmgRes = calcRealTimeDamage({ atk: effAtk, def: mob.def, mult: hit.mult, critChance: baseStats.crit });
          applyDamageToMob(state, mob, dmgRes.dmg, dmgRes.isCrit, Math.atan2(mob.y - p.y, mob.x - p.x), hit.knockback, baseStats, hooks);
          anyHit = true;
        }
      }
      if (anyHit) triggerFeedback(state, hit.tier);
    }
    if (p.actionT >= p.actionDuration) {
      p.action = 'idle';
      p.actionT = 0;
      if (state.inputBuffer && state.inputBuffer.type === 'attack') {
        state.inputBuffer = null;
        startComboHit(state, baseStats);
      }
    }
  } else if (hooks?.canMove !== false) {
    let dx = 0;
    let dy = 0;
    if (state.keys.has('w') || state.keys.has('arrowup')) dy -= 1;
    if (state.keys.has('s') || state.keys.has('arrowdown')) dy += 1;
    if (state.keys.has('a') || state.keys.has('arrowleft')) dx -= 1;
    if (state.keys.has('d') || state.keys.has('arrowright')) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      const speed = 112 + baseStats.spd * 1.4;
      const res = resolveWorldCollision(
        p.x + (dx / len) * speed * dt,
        p.y + (dy / len) * speed * dt,
        8,
        zoneMap.width,
        zoneMap.height,
        solidFn,
        propCircles
      );
      p.x = res.x;
      p.y = res.y;
      p.moving = true;
      p.meditating = false;
      p.animT += dt;
      const moveAngle = Math.atan2(dy, dx);
      if (!state.mouseAimFresh) {
        p.aimAngle = moveAngle;
      }
      p.dir = angleToDir(p.aimAngle);
    } else {
      p.moving = false;
      p.animT += dt * 0.5;
      p.dir = angleToDir(p.aimAngle);
    }
  } else {
    p.moving = false;
  }

  // Meditation accumulation
  if (p.meditating && p.action !== 'dead') {
    state.meditateTick = (state.meditateTick || 0) + rawDt;
    if (state.meditateTick >= 1.1) {
      state.meditateTick = 0;
      const spot = ZONES[p.zone]?.meditateSpot;
      const onArray = spot && Math.hypot(p.x - spot.x, p.y - spot.y) < spot.r + 16;
      const gain = onArray ? 14 : 6;
      p.tuVi = Math.min(baseStats.tuViMax, p.tuVi + gain);
      p.hp = Math.min(baseStats.maxHp, p.hp + (onArray ? 8 : 3));
      p.satiety = Math.max(0, p.satiety - 1);
      spawnFloat(state, p.x, p.y - 44, `+${gain}`, 'heal', 0.85);
      if (hooks?.onHudDirty) hooks.onHudDirty();
      if (p.tuVi >= baseStats.tuViMax && hooks?.onToast) {
        hooks.onToast('Tu Vi đã viên mãn! Hãy bấm nút Đột Phá ở góc trên phải.');
      }
    }
  }

  // Update projectiles (Thanh Vân Kiếm Khí)
  const aliveProj = [];
  for (const pr of state.projectiles) {
    pr.t += dt;
    const stepX = pr.vx * dt;
    const stepY = pr.vy * dt;
    pr.x += stepX;
    pr.y += stepY;
    pr.distLeft -= Math.hypot(stepX, stepY);
    const tc = Math.floor(pr.x / 16);
    const tr = Math.floor(pr.y / 16);
    if (isSolidTile(zoneMap, tc, tr) || pr.distLeft <= 0 || pr.pierceLeft <= 0) {
      spawnVfxAnim(state, 'hit_spark', pr.x, pr.y, { scale: 0.25, fps: 55, additive: true });
      continue;
    }
    for (const mob of state.mobs) {
      if (mob.state === 'dead' || pr.hitIds.has(mob.uid)) continue;
      if (circleOverlap(pr.x, pr.y, pr.radius, mob.x, mob.y - 8, mob.collisionR + 6)) {
        pr.hitIds.add(mob.uid);
        pr.pierceLeft--;
        const res = calcRealTimeDamage({ atk: pr.atk, def: mob.def, mult: pr.mult, critChance: baseStats.crit + 5, armorPen: pr.armorPen });
        applyDamageToMob(state, mob, res.dmg, res.isCrit, pr.angle, 40, baseStats, hooks);
      }
    }
    aliveProj.push(pr);
  }
  state.projectiles = aliveProj;

  // Update Tiểu Hoàng Hộ Chủ Pet AI
  updatePet(state, dt, rawDt, zoneMap, solidFn, propCircles, baseStats, hooks);

  // Update Mobs FSM
  updateMobs(state, dt, rawDt, zoneMap, solidFn, propCircles, baseStats, hooks);

  // Respawn dead mobs in background
  if (zoneMap.id === p.zone) {
    const now = Date.now();
    for (const sp of zoneMap.spawns) {
      if (sp.prologueOnly && p.flags.beatWoundedWolf) continue;
      const alive = state.mobs.some((m) => m.spawnId === sp.id && !m.isSummon);
      if (!alive && (state.respawnTimers[sp.id] || 0) <= now) {
        state.mobs.push(createMobInstance(sp.id, sp.enemyId, sp.x, sp.y));
      }
    }
  }

  // Update VFX animations, floats, afterimages, dynamic lights
  state.vfxAnims = state.vfxAnims.filter((v) => {
    v.t += rawDt;
    if (v.followPlayer) {
      v.x = p.x;
      v.y = p.y - 4;
    }
    return v.t < v.duration;
  });
  state.floats = state.floats.filter((f) => {
    f.y -= rawDt * 24;
    f.life -= rawDt;
    return f.life > 0;
  });
  state.afterimages = state.afterimages.filter((a) => {
    a.life -= rawDt;
    return a.life > 0;
  });
  state.dynamicLights = state.dynamicLights.filter((l) => {
    l.life -= rawDt;
    return l.life > 0;
  });
}

function updatePet(state, dt, rawDt, zoneMap, solidFn, propCircles, baseStats, hooks) {
  const pet = state.pet;
  const p = state.player;
  pet.active = Boolean(p.flags.petActive);
  if (!pet.active) return;

  pet.attackCd = Math.max(0, pet.attackCd - rawDt);
  pet.guardCd = Math.max(0, pet.guardCd - rawDt);
  pet.guardT = Math.max(0, pet.guardT - rawDt);
  pet.animT += dt;

  // Look for nearest live hostile mob
  let target = null;
  let bestD = 140;
  for (const mob of state.mobs) {
    if (mob.state === 'dead') continue;
    const d = Math.hypot(mob.x - p.x, mob.y - p.y);
    if (d < bestD) {
      bestD = d;
      target = mob;
    }
  }

  if (target) {
    const dPet = Math.hypot(target.x - pet.x, target.y - pet.y);
    if (pet.guardCd <= 0 && dPet < 110) {
      pet.guardCd = 8.0;
      pet.guardT = 3.2;
      target.tauntByPetT = 3.0;
      addLog(hooks, 'Tiểu Hoàng sủa vang Hộ Chủ! (-15% sát thương nhận vào)');
    }
    if (dPet > 24) {
      const a = Math.atan2(target.y - pet.y, target.x - pet.x);
      pet.dir = angleToDir(a);
      const res = resolveWorldCollision(pet.x + Math.cos(a) * 104 * dt, pet.y + Math.sin(a) * 104 * dt, 7, zoneMap.width, zoneMap.height, solidFn, propCircles);
      pet.x = res.x;
      pet.y = res.y;
    } else if (pet.attackCd <= 0) {
      pet.attackCd = 1.15;
      const dmgRes = calcRealTimeDamage({ atk: baseStats.atk * 0.4, def: target.def, mult: 1, critChance: 10 });
      applyDamageToMob(state, target, dmgRes.dmg, dmgRes.isCrit, Math.atan2(target.y - pet.y, target.x - pet.x), 18, baseStats, hooks);
    }
  } else {
    // Follow behind player
    const desiredX = p.x - Math.cos(dirToAngle(p.dir)) * 26;
    const desiredY = p.y - Math.sin(dirToAngle(p.dir)) * 22 + 8;
    const dx = desiredX - pet.x;
    const dy = desiredY - pet.y;
    const d = Math.hypot(dx, dy);
    if (d > 10) {
      const spd = d > 95 ? 165 : 95;
      const a = Math.atan2(dy, dx);
      pet.dir = angleToDir(a);
      const res = resolveWorldCollision(pet.x + Math.cos(a) * spd * dt, pet.y + Math.sin(a) * spd * dt, 7, zoneMap.width, zoneMap.height, solidFn, propCircles);
      pet.x = res.x;
      pet.y = res.y;
    }
  }
}

function updateMobs(state, dt, rawDt, zoneMap, solidFn, propCircles, baseStats, hooks) {
  const p = state.player;
  const aliveMobs = [];

  for (const mob of state.mobs) {
    mob.hitFlash = Math.max(0, mob.hitFlash - rawDt);
    mob.tauntByPetT = Math.max(0, mob.tauntByPetT - rawDt);

    if (mob.state === 'dead') {
      mob.stateT += rawDt;
      mob.animT += rawDt;
      if (mob.stateT < 0.7) aliveMobs.push(mob);
      continue;
    }

    // Apply burn DoT
    if (mob.burnT > 0) {
      mob.burnT -= rawDt;
      mob.burnTick += rawDt;
      if (mob.burnTick >= 0.75) {
        mob.burnTick = 0;
        const bd = Math.max(4, Math.round(mob.maxHp * 0.045));
        mob.hp -= bd;
        spawnFloat(state, mob.x, mob.y - 36, `${bd}`, 'crit', 0.8);
        if (mob.hp <= 0) {
          killMob(state, mob, baseStats, hooks);
          aliveMobs.push(mob);
          continue;
        }
      }
    }

    // Knockback friction
    if (Math.abs(mob.vx) > 2 || Math.abs(mob.vy) > 2) {
      const kRes = resolveWorldCollision(mob.x + mob.vx * dt, mob.y + mob.vy * dt, mob.collisionR, zoneMap.width, zoneMap.height, solidFn, propCircles);
      mob.x = kRes.x;
      mob.y = kRes.y;
      mob.vx *= Math.pow(0.02, dt);
      mob.vy *= Math.pow(0.02, dt);
    }

    if (mob.stunT > 0) {
      mob.stunT = Math.max(0, mob.stunT - rawDt);
      mob.animT += dt * 0.3;
      aliveMobs.push(mob);
      continue;
    }

    // Boss phase 2 summon below 55% HP
    if (mob.isBoss && !mob.phase2Done && mob.hp < mob.maxHp * 0.55 && mob.state !== 'howl_summon') {
      mob.phase2Done = true;
      mob.state = 'howl_summon';
      mob.stateT = 0;
      mob.animT = 0;
      mob.summonedThisFrame = false;
      spawnVfxAnim(state, 'spirit_explosion', mob.x, mob.y, { scale: 0.65, fps: 90, alpha: 0.85, additive: true });
      addLog(hooks, 'Hắc Phong Lang Vương tru dài gọi bầy sói con!');
      if (hooks?.onToast) hooks.onToast('Cảnh báo: Lang Vương bước vào Pha 2!');
    }

    const targetObj = mob.tauntByPetT > 0 && state.pet.active ? state.pet : p;
    const dxT = targetObj.x - mob.x;
    const dyT = targetObj.y - mob.y;
    const distT = Math.hypot(dxT, dyT);
    const distHome = Math.hypot(mob.x - mob.homeX, mob.y - mob.homeY);

    mob.stateT += dt;
    mob.animT += dt;

    if (mob.state === 'howl_summon') {
      if (!mob.summonedThisFrame && mob.stateT >= 0.25) {
        mob.summonedThisFrame = true;
        const s1 = createMobInstance(`${mob.spawnId}_pup1`, 'blood_wolf', mob.x - 42, mob.y + 18, true);
        const s2 = createMobInstance(`${mob.spawnId}_pup2`, 'blood_wolf', mob.x + 42, mob.y + 18, true);
        s1.state = 'chase';
        s2.state = 'chase';
        aliveMobs.push(s1, s2);
      }
      if (mob.stateT >= 0.65) {
        mob.state = 'chase';
        mob.stateT = 0;
      }
    } else if (mob.state === 'idle') {
      if (distT < mob.aggroR && p.action !== 'dead') {
        mob.state = 'chase';
        mob.stateT = 0;
      } else if (mob.stateT >= 2.2) {
        const a = Math.random() * Math.PI * 2;
        const r = 18 + Math.random() * 28;
        mob.patrolX = mob.homeX + Math.cos(a) * r;
        mob.patrolY = mob.homeY + Math.sin(a) * r;
        mob.state = 'patrol';
        mob.stateT = 0;
      }
    } else if (mob.state === 'patrol') {
      if (distT < mob.aggroR && p.action !== 'dead') {
        mob.state = 'chase';
        mob.stateT = 0;
      } else {
        const pdx = mob.patrolX - mob.x;
        const pdy = mob.patrolY - mob.y;
        const pd = Math.hypot(pdx, pdy);
        if (pd < 6 || mob.stateT > 3.0) {
          mob.state = 'idle';
          mob.stateT = 0;
        } else {
          const a = Math.atan2(pdy, pdx);
          mob.dir = angleToDir(a);
          const mRes = resolveWorldCollision(mob.x + Math.cos(a) * (mob.speed * 0.45) * dt, mob.y + Math.sin(a) * (mob.speed * 0.45) * dt, mob.collisionR, zoneMap.width, zoneMap.height, solidFn, propCircles);
          mob.x = mRes.x;
          mob.y = mRes.y;
        }
      }
    } else if (mob.state === 'chase') {
      if (p.action === 'dead' || distHome > mob.leashR) {
        mob.state = 'patrol';
        mob.patrolX = mob.homeX;
        mob.patrolY = mob.homeY;
        mob.stateT = 0;
      } else if (distT <= mob.attackR) {
        mob.state = 'telegraph';
        mob.stateT = 0;
        mob.animT = 0;
        mob.telegraphAngle = Math.atan2(dyT, dxT);
        mob.dir = angleToDir(mob.telegraphAngle);
        mob.hasHitThisSwing = false;
      } else {
        const a = Math.atan2(dyT, dxT);
        mob.dir = angleToDir(a);
        const mRes = resolveWorldCollision(mob.x + Math.cos(a) * mob.speed * dt, mob.y + Math.sin(a) * mob.speed * dt, mob.collisionR, zoneMap.width, zoneMap.height, solidFn, propCircles);
        mob.x = mRes.x;
        mob.y = mRes.y;
      }
    } else if (mob.state === 'telegraph') {
      if (mob.stateT >= mob.telegraphMs / 1000) {
        mob.state = 'attack';
        mob.stateT = 0;
        mob.animT = 0;
      }
    } else if (mob.state === 'attack') {
      const mRes = resolveWorldCollision(
        mob.x + Math.cos(mob.telegraphAngle) * mob.lungeSpeed * dt,
        mob.y + Math.sin(mob.telegraphAngle) * mob.lungeSpeed * dt,
        mob.collisionR,
        zoneMap.width,
        zoneMap.height,
        solidFn,
        propCircles
      );
      mob.x = mRes.x;
      mob.y = mRes.y;
      if (!mob.hasHitThisSwing && mob.stateT >= 0.06 && mob.stateT <= 0.24) {
        if (circleOverlap(mob.x, mob.y, mob.hitR, p.x, p.y, 10)) {
          mob.hasHitThisSwing = true;
          damagePlayer(state, mob.atk, normalizeAngle(mob.telegraphAngle), baseStats, hooks, mob.name);
        }
      }
      if (mob.stateT >= 0.3) {
        mob.state = 'recover';
        mob.stateT = 0;
      }
    } else if (mob.state === 'recover') {
      if (mob.stateT >= mob.recoverMs / 1000) {
        mob.state = 'chase';
        mob.stateT = 0;
      }
    }

    aliveMobs.push(mob);
  }

  state.mobs = aliveMobs;
}
