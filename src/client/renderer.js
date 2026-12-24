// 9-layer 3/4 top-down pixel renderer (Liminaut × Xianxia atmosphere)
// Layers: ground/decal -> shadow -> y-sorted -> canopy -> vfx -> interactive fog -> lighting -> weather -> world-ui

import { ZONES, TILE_SIZE } from '../shared/gameData.js';
import { assets, drawBitmapDigits, drawProp, drawVfxFrame, getPropDef } from './assets.js';
import { bakeZoneGround, getZoneMap } from './mapData.js';

const DIR_ROW = { S: 0, E: 1, N: 2, W: 3 };

export class WorldRenderer {
  constructor() {
    this.viewCanvas = document.createElement('canvas');
    this.viewCtx = this.viewCanvas.getContext('2d');
    this.fogCanvas = document.createElement('canvas');
    this.fogCtx = this.fogCanvas.getContext('2d');
    this.lightCanvas = document.createElement('canvas');
    this.lightCtx = this.lightCanvas.getContext('2d');
    this.flashCanvas = document.createElement('canvas');
    this.flashCanvas.width = 96;
    this.flashCanvas.height = 96;
    this.flashCtx = this.flashCanvas.getContext('2d');

    this.camX = 0;
    this.camY = 0;
    this.camInit = false;
    this.zoom = 2;
    this.viewW = 0;
    this.viewH = 0;

    // Pre-seeded drifting leaves / fireflies
    this.leaves = Array.from({ length: 26 }, (_, i) => ({
      x: (i * 97) % 1120,
      y: (i * 131) % 768,
      vx: 14 + (i % 5) * 3,
      vy: 12 + (i % 4) * 3,
      sway: i * 0.7,
      bamboo: i % 3 === 0,
      phase: (i * 0.4) % 4,
    }));
    this.fireflies = Array.from({ length: 22 }, (_, i) => ({
      x: 100 + ((i * 89) % 820),
      y: 120 + ((i * 73) % 480),
      phase: i * 1.1,
    }));

    // Cached radial gradient stamp for soft punch-outs
    this.softHole = document.createElement('canvas');
    this.softHole.width = 128;
    this.softHole.height = 128;
    const sh = this.softHole.getContext('2d');
    const g = sh.createRadialGradient(64, 64, 8, 64, 64, 64);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.72)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    sh.fillStyle = g;
    sh.fillRect(0, 0, 128, 128);

    // Pre-tinted additive glow stamps
    this.warmGlow = this._makeGlowStamp('#ffb347');
    this.jadeGlow = this._makeGlowStamp('#7fffd4');
    this.violetGlow = this._makeGlowStamp('#c084fc');
  }

  _makeGlowStamp(hex) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, hex);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return c;
  }

  resetCamera(player) {
    this.camX = player.x;
    this.camY = player.y;
    this.camInit = false;
  }

  screenToWorld(clientX, clientY, canvas) {
    const rect = canvas.getBoundingClientRect();
    const sx = ((clientX - rect.left) / Math.max(1, rect.width)) * this.viewW;
    const sy = ((clientY - rect.top) / Math.max(1, rect.height)) * this.viewH;
    return { x: sx + this.camX, y: sy + this.camY };
  }

  _ensureBuffers(cssW, cssH) {
    const zoom = cssW >= 900 ? 2 : cssW >= 540 ? 1.5 : 1;
    this.zoom = zoom;
    const vw = Math.max(240, Math.ceil(cssW / zoom));
    const vh = Math.max(180, Math.ceil(cssH / zoom));
    if (
      this.viewW !== vw ||
      this.viewH !== vh ||
      this.viewCanvas.width !== vw ||
      this.viewCanvas.height !== vh ||
      this.fogCanvas.width !== vw ||
      this.fogCanvas.height !== vh ||
      this.lightCanvas.width !== vw ||
      this.lightCanvas.height !== vh
    ) {
      this.viewW = vw;
      this.viewH = vh;
      this.viewCanvas.width = vw;
      this.viewCanvas.height = vh;
      this.fogCanvas.width = vw;
      this.fogCanvas.height = vh;
      this.lightCanvas.width = vw;
      this.lightCanvas.height = vh;
    }
    this.viewCtx.imageSmoothingEnabled = false;
  }

  _updateCamera(state, zoneMap, rawDt) {
    const p = state.player;
    // Slight look-ahead toward player aim/move
    const lookX = Math.cos(p.aimAngle) * (p.moving ? 18 : 10);
    const lookY = Math.sin(p.aimAngle) * (p.moving ? 14 : 8);
    const targetCenterX = p.x + lookX;
    const targetCenterY = p.y - 8 + lookY;

    const maxCamX = Math.max(0, zoneMap.width - this.viewW);
    const maxCamY = Math.max(0, zoneMap.height - this.viewH);
    const desiredX = this.viewW >= zoneMap.width ? (zoneMap.width - this.viewW) / 2 : Math.max(0, Math.min(maxCamX, targetCenterX - this.viewW / 2));
    const desiredY = this.viewH >= zoneMap.height ? (zoneMap.height - this.viewH) / 2 : Math.max(0, Math.min(maxCamY, targetCenterY - this.viewH / 2));

    if (!this.camInit) {
      this.camX = desiredX;
      this.camY = desiredY;
      this.camInit = true;
    } else {
      const dead = 14;
      const dx = desiredX - this.camX;
      const dy = desiredY - this.camY;
      const lerp = 1 - Math.exp(-8 * rawDt);
      if (Math.abs(dx) > dead * 0.4) this.camX += dx * lerp;
      if (Math.abs(dy) > dead * 0.4) this.camY += dy * lerp;
    }
    this.camX = this.viewW >= zoneMap.width ? (zoneMap.width - this.viewW) / 2 : Math.max(0, Math.min(maxCamX, this.camX));
    this.camY = this.viewH >= zoneMap.height ? (zoneMap.height - this.viewH) / 2 : Math.max(0, Math.min(maxCamY, this.camY));
  }

  _drawFlashed(ctx, img, sx, sy, sw, sh, dx, dy, dw, dh, flashAlpha, flipX = false) {
    if (flashAlpha <= 0.02) {
      if (flipX) {
        ctx.save();
        ctx.translate(Math.round(dx + dw / 2), 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, sx, sy, sw, sh, -Math.round(dw / 2), dy, dw, dh);
        ctx.restore();
      } else {
        ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
      }
      return;
    }
    const fc = this.flashCtx;
    fc.clearRect(0, 0, sw, sh);
    fc.globalCompositeOperation = 'source-over';
    fc.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    fc.globalCompositeOperation = 'source-atop';
    fc.fillStyle = `rgba(255,248,230,${Math.min(0.85, flashAlpha)})`;
    fc.fillRect(0, 0, sw, sh);
    fc.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.flashCanvas, 0, 0, sw, sh, dx, dy, dw, dh);
  }

  _drawHero(ctx, p, time, alpha = 1) {
    const isBlue = p.avatarId === 'wuxia_blue';
    const row = DIR_ROW[p.dir] ?? 0;
    const prevA = ctx.globalAlpha;
    if (alpha !== 1) ctx.globalAlpha = prevA * alpha;

    if (isBlue) {
      const atkMeta = assets.meta.hero_attack;
      const atkImg = assets.images.hero_attack;
      const walkImg = assets.images.hero_walk_4dir;
      const inCombatAnim =
        atkMeta && atkImg && ['attack_1', 'attack_2', 'attack_3', 'dodge', 'hurt', 'dead'].includes(p.action);
      if (inCombatAnim) {
        const key = p.action === 'dead' ? 'death' : p.action;
        const anim = atkMeta.animations[key] || atkMeta.animations.attack_1;
        const rawFrame = Math.floor(p.actionT * anim.fps);
        const colOffset = anim.loop ? rawFrame % anim.frames : Math.min(anim.frames - 1, rawFrame);
        const col = anim.startCol + colOffset;
        this._drawFlashed(
          ctx,
          atkImg,
          col * 64,
          row * 64,
          64,
          64,
          Math.round(p.x - 32),
          Math.round(p.y - 51),
          64,
          64,
          p.hitFlash > 0 ? 0.78 : 0
        );
      } else if (walkImg) {
        const col = p.moving ? Math.floor(p.animT * 9) % 8 : 0;
        const bob = p.meditating ? Math.round(Math.sin(time * 3) * 1.5) : 0;
        this._drawFlashed(
          ctx,
          walkImg,
          col * 64,
          row * 64,
          64,
          64,
          Math.round(p.x - 32),
          Math.round(p.y - 51 + bob),
          64,
          64,
          p.hitFlash > 0 ? 0.78 : 0
        );
      }
    } else {
      const img = assets.images[p.avatarId] || assets.images.hero_walk_4dir;
      if (img) {
        const bob = p.moving ? Math.round(Math.sin(p.animT * 10) * 1.5) : p.meditating ? Math.round(Math.sin(time * 3) * 1.5) : 0;
        const flip = p.dir === 'W';
        this._drawFlashed(ctx, img, 0, 0, 64, 64, Math.round(p.x - 32), Math.round(p.y - 51 + bob), 64, 64, p.hitFlash > 0 ? 0.78 : 0, flip);
      }
    }
    ctx.globalAlpha = prevA;
  }

  _drawMob(ctx, mob) {
    const img = assets.images[mob.sprite];
    const meta = assets.meta[mob.sprite];
    if (!img || !meta) return;
    const fw = meta.frameWidth || 64;
    const fh = meta.frameHeight || 64;
    const ax = meta.anchor?.x ?? Math.floor(fw / 2);
    const ay = meta.anchor?.y ?? fh - 8;
    const row = DIR_ROW[mob.dir] ?? 0;

    let animKey = 'idle';
    if (mob.state === 'dead') animKey = 'death';
    else if (mob.state === 'telegraph') animKey = 'telegraph';
    else if (mob.state === 'attack') animKey = 'attack';
    else if (mob.state === 'howl_summon') animKey = 'howl_summon';
    else if (mob.state === 'chase' || mob.state === 'patrol') animKey = 'run';
    const anim = meta.animations[animKey] || meta.animations.idle;
    const rawF = Math.floor(mob.animT * anim.fps);
    const colOff = anim.loop ? rawF % anim.frames : Math.min(anim.frames - 1, rawF);
    const col = anim.startCol + colOff;

    const alpha = mob.state === 'dead' ? Math.max(0, 1 - mob.stateT / 0.7) : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    this._drawFlashed(
      ctx,
      img,
      col * fw,
      row * fh,
      fw,
      fh,
      Math.round(mob.x - ax),
      Math.round(mob.y - ay),
      fw,
      fh,
      mob.hitFlash > 0 ? 0.85 : 0
    );
    ctx.restore();
  }

  render(canvas, state, time, rawDt, interactTarget) {
    if (!assets.loaded) return;
    const r = canvas.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    const cssW = Math.floor(r.width);
    const cssH = Math.floor(r.height);
    if (canvas.width !== cssW || canvas.height !== cssH) {
      canvas.width = cssW;
      canvas.height = cssH;
    }
    this._ensureBuffers(cssW, cssH);

    const p = state.player;
    const zoneCfg = ZONES[p.zone];
    const zoneMap = getZoneMap(p.zone);
    if (!zoneMap.groundCanvas) bakeZoneGround(zoneMap);

    this._updateCamera(state, zoneMap, rawDt);

    // Trauma-based camera shake offset (independent of hit-stop!)
    let sx = 0;
    let sy = 0;
    if (state.trauma > 0 && !state.reducedMotion) {
      const mag = state.trauma * state.trauma * 7.5;
      sx = Math.round((Math.random() * 2 - 1) * mag);
      sy = Math.round((Math.random() * 2 - 1) * mag);
    }
    const camX = Math.round(this.camX) + sx;
    const camY = Math.round(this.camY) + sy;

    const vctx = this.viewCtx;
    vctx.fillStyle = '#060c14';
    vctx.fillRect(0, 0, this.viewW, this.viewH);

    vctx.save();
    vctx.translate(-camX, -camY);

    // ---------- LAYER 1: GROUND + DECAL + ANIMATED WATER/MIRE + PORTAL + TELEGRAPH ----------
    vctx.drawImage(zoneMap.groundCanvas, 0, 0);

    // Subtle animated water shimmer & mire bubbles
    const waterFrame = Math.floor(time * 3) % 3;
    if (waterFrame > 0 && zoneMap.waterTiles.length) {
      vctx.fillStyle = 'rgba(127,255,212,0.12)';
      for (const wt of zoneMap.waterTiles) {
        if ((wt.c + wt.r + waterFrame) % 3 === 0) {
          vctx.fillRect(wt.c * TILE_SIZE + 3 + (waterFrame * 2), wt.r * TILE_SIZE + 7, 6, 1);
        }
      }
    }
    if (zoneMap.mireTiles.length) {
      const mCol = (Math.floor(time * 4) % 3);
      vctx.fillStyle = 'rgba(110,231,183,0.22)';
      for (const mt of zoneMap.mireTiles) {
        vctx.beginPath();
        vctx.arc(mt.c * TILE_SIZE + 8, mt.r * TILE_SIZE + 8, 2 + mCol * 0.8, 0, Math.PI * 2);
        vctx.fill();
      }
    }

    // Ground decal props (e.g. spirit_array_ground)
    for (const pr of zoneMap.props) {
      if (pr.layer === 'ground_decal') {
        drawProp(vctx, pr.atlas, pr.id, pr.x, pr.y);
      }
    }

    // Portal rune circle
    const pt = zoneCfg.portal;
    const pPulse = 0.4 + Math.sin(time * 3.5) * 0.2;
    vctx.fillStyle = `rgba(127,255,212,${pPulse * 0.25})`;
    vctx.beginPath();
    vctx.ellipse(pt.x, pt.y, 24, 13, 0, 0, Math.PI * 2);
    vctx.fill();
    vctx.strokeStyle = `rgba(255,179,71,${0.55 + pPulse * 0.35})`;
    vctx.lineWidth = 1.5;
    vctx.beginPath();
    vctx.ellipse(pt.x, pt.y, 19, 10, 0, 0, Math.PI * 2);
    vctx.stroke();

    // Enemy telegraph ground indicators (readable dodge cue!)
    for (const mob of state.mobs) {
      if (mob.state !== 'telegraph') continue;
      const prog = Math.min(1, mob.stateT / (mob.telegraphMs / 1000));
      vctx.save();
      vctx.translate(mob.x, mob.y);
      vctx.rotate(mob.telegraphAngle);
      const len = mob.attackStyle === 'charge' ? 86 : 52;
      const halfW = mob.isBoss ? 18 : 11;
      vctx.fillStyle = `rgba(220, 48, 56, ${0.18 + prog * 0.35})`;
      vctx.fillRect(0, -halfW, len, halfW * 2);
      vctx.fillStyle = `rgba(255, 165, 90, ${0.35 + prog * 0.5})`;
      vctx.fillRect(0, -halfW, len * prog, halfW * 2);
      vctx.strokeStyle = 'rgba(255, 90, 90, 0.85)';
      vctx.lineWidth = 1;
      vctx.strokeRect(0, -halfW, len, halfW * 2);
      vctx.restore();
    }

    // ---------- LAYER 2: SHADOWS ----------
    vctx.fillStyle = 'rgba(0,0,0,0.42)';
    const drawShadow = (x, y, rx, ry) => {
      vctx.beginPath();
      vctx.ellipse(Math.round(x), Math.round(y + 1), rx, ry, 0, 0, Math.PI * 2);
      vctx.fill();
    };
    drawShadow(p.x, p.y, 11, 4.5);
    if (state.pet.active) drawShadow(state.pet.x, state.pet.y, 8, 3.5);
    for (const mob of state.mobs) {
      if (mob.state === 'dead') continue;
      drawShadow(mob.x, mob.y, mob.isBoss ? 22 : 12, mob.isBoss ? 8 : 5);
    }
    for (const npc of zoneMap.npcs) {
      if (npc.id === 'tieu_hoang' && p.flags.petActive) continue;
      drawShadow(npc.x, npc.y, 11, 4.5);
    }

    // ---------- LAYER 3: Y-SORTED ENTITIES & PROPS ----------
    const yList = [];
    for (const pr of zoneMap.props) {
      if (pr.layer === 'ground_decal') continue;
      yList.push({
        y: pr.y,
        draw: () => drawProp(vctx, pr.atlas, pr.id, pr.x, pr.y),
      });
    }
    for (const h of zoneMap.herbs) {
      if ((state.respawnTimers[`herb_${h.id}`] || 0) > Date.now()) continue;
      yList.push({
        y: h.y,
        draw: () => {
          const g = 0.25 + 0.18 * Math.sin(time * 4 + h.x);
          vctx.fillStyle = `rgba(127,255,212,${g})`;
          vctx.beginPath();
          vctx.arc(h.x, h.y - 6, 12, 0, Math.PI * 2);
          vctx.fill();
          drawProp(vctx, 'trees', 'bush_spirit', h.x, h.y);
        },
      });
    }
    for (const ch of zoneMap.chests) {
      const opened = Boolean(state.player.flags[`opened_${ch.id}`]);
      yList.push({
        y: ch.y,
        draw: () => drawProp(vctx, 'village_props', opened ? 'treasure_chest_open' : 'treasure_chest_closed', ch.x, ch.y),
      });
    }
    for (const npc of zoneMap.npcs) {
      if (npc.id === 'tieu_hoang' && p.flags.petActive) continue;
      yList.push({
        y: npc.y,
        draw: () => {
          const img = assets.images[npc.sprite];
          if (!img) return;
          if (npc.frames > 1) {
            const col = Math.floor(time * 3.5) % npc.frames;
            vctx.drawImage(img, col * 64, 0, 64, 64, Math.round(npc.x - 32), Math.round(npc.y - 51), 64, 64);
          } else {
            const hop = Math.round(Math.abs(Math.sin(time * 2.6)) * 2);
            vctx.drawImage(img, Math.round(npc.x - 24), Math.round(npc.y - 42 - hop), 48, 48);
          }
        },
      });
    }
    // Tiểu Hoàng active pet companion
    if (state.pet.active) {
      yList.push({
        y: state.pet.y,
        draw: () => {
          const img = assets.images.pet_shiba;
          if (!img) return;
          const hop = Math.round(Math.abs(Math.sin(state.pet.animT * 7)) * 2);
          vctx.save();
          if (state.pet.dir === 'W') {
            vctx.translate(Math.round(state.pet.x), 0);
            vctx.scale(-1, 1);
            vctx.drawImage(img, -20, Math.round(state.pet.y - 34 - hop), 40, 40);
          } else {
            vctx.drawImage(img, Math.round(state.pet.x - 20), Math.round(state.pet.y - 34 - hop), 40, 40);
          }
          if (state.pet.guardT > 0) {
            vctx.strokeStyle = 'rgba(255,179,71,0.7)';
            vctx.lineWidth = 1.5;
            vctx.beginPath();
            vctx.arc(state.pet.x, state.pet.y - 10, 14, 0, Math.PI * 2);
            vctx.stroke();
          }
          vctx.restore();
        },
      });
    }
    // Dodge afterimages
    for (const ai of state.afterimages) {
      yList.push({
        y: ai.y - 1,
        draw: () => {
          const img = assets.images.hero_walk_4dir;
          if (!img) return;
          vctx.save();
          vctx.globalAlpha = (ai.life / ai.maxLife) * 0.42;
          const row = DIR_ROW[ai.dir] ?? 0;
          vctx.drawImage(img, 0, row * 64, 64, 64, Math.round(ai.x - 32), Math.round(ai.y - 51), 64, 64);
          vctx.restore();
        },
      });
    }
    // Mobs
    for (const mob of state.mobs) {
      yList.push({
        y: mob.y,
        draw: () => this._drawMob(vctx, mob),
      });
    }
    // Player
    yList.push({
      y: p.y,
      draw: () => {
        if (p.meditating) {
          vctx.strokeStyle = `rgba(127,255,212,${0.48 + Math.sin(time * 4) * 0.25})`;
          vctx.lineWidth = 1.5;
          vctx.beginPath();
          vctx.ellipse(p.x, p.y, 18 + Math.sin(time * 4) * 2, 8, 0, 0, Math.PI * 2);
          vctx.stroke();
        }
        this._drawHero(vctx, p, time);
      },
    });

    yList.sort((a, b) => a.y - b.y);
    for (const item of yList) item.draw();

    // ---------- LAYER 4: CANOPY (fades when player walks underneath!) ----------
    for (const pr of zoneMap.props) {
      if (!pr.canopyId) continue;
      const def = getPropDef('trees', pr.canopyId);
      if (!def) continue;
      const dx = Math.abs(p.x - pr.x);
      const dy = pr.y - p.y;
      const under = dx < def.w * 0.52 && dy > 2 && dy < def.h * 0.92;
      drawProp(vctx, 'trees', pr.canopyId, pr.x, pr.y, under ? 0.38 : 1);
    }

    // ---------- LAYER 5: VFX & PROJECTILES ----------
    for (const v of state.vfxAnims) {
      const fIdx = v.loop ? Math.floor(v.t * v.fps) % v.frames : Math.min(v.frames - 1, Math.floor(v.t * v.fps));
      drawVfxFrame(vctx, v.key, fIdx, v.x, v.y, {
        scale: v.scale,
        rotation: v.rotation,
        flipX: v.flipX,
        alpha: v.alpha,
        additive: v.additive,
      });
    }
    for (const pr of state.projectiles) {
      const fIdx = Math.floor(pr.t * 30) % 24;
      drawVfxFrame(vctx, 'sword_qi', fIdx, pr.x, pr.y, {
        scale: 0.38,
        rotation: pr.angle,
        additive: true,
        alpha: 0.96,
      });
    }

    vctx.restore();

    // ---------- LAYER 6: INTERACTIVE GROUND FOG (screen-space offscreen) ----------
    this._renderFog(vctx, state, zoneMap, camX, camY, time);

    // ---------- LAYER 7: LIMINAUT LIGHTING (darkness mask + lantern cone + additive pass) ----------
    this._renderLighting(vctx, state, zoneCfg, zoneMap, camX, camY, time);

    // ---------- LAYER 8: WEATHER (DRIFTING LEAVES / FIREFLIES) ----------
    this._renderWeather(vctx, state, zoneCfg, zoneMap, camX, camY, time, rawDt);

    // ---------- LAYER 9: WORLD UI (mob bars, bitmap digits, NPC names, [E] prompt) ----------
    vctx.save();
    vctx.translate(-camX, -camY);

    // Portal label positioned cleanly below circle so it never overlaps lanterns
    vctx.font = 'bold 8px Georgia, serif';
    vctx.textAlign = 'center';
    vctx.fillStyle = 'rgba(6,12,20,0.82)';
    vctx.fillRect(pt.x - 42, pt.y + 15, 84, 12);
    vctx.fillStyle = '#ffe099';
    vctx.fillText(pt.label, pt.x, pt.y + 24);

    // NPC name tags
    for (const npc of zoneMap.npcs) {
      if (npc.id === 'tieu_hoang' && p.flags.petActive) continue;
      vctx.font = 'bold 8px Georgia, serif';
      vctx.textAlign = 'center';
      vctx.fillStyle = 'rgba(6,12,20,0.78)';
      vctx.fillRect(Math.round(npc.x - 30), Math.round(npc.y - 58), 60, 11);
      vctx.fillStyle = '#ffe099';
      vctx.fillText(npc.name, Math.round(npc.x), Math.round(npc.y - 50));
    }

    // Mob HP bars (skip boss full bar since boss has top-center bar)
    for (const mob of state.mobs) {
      if (mob.state === 'dead' || mob.isBoss) continue;
      if (mob.hp >= mob.maxHp && mob.state !== 'chase' && mob.state !== 'telegraph') continue;
      const bw = 28;
      const bx = Math.round(mob.x - bw / 2);
      const by = Math.round(mob.y - 42);
      vctx.fillStyle = 'rgba(0,0,0,0.75)';
      vctx.fillRect(bx - 1, by - 1, bw + 2, 5);
      vctx.fillStyle = mob.burnT > 0 ? '#f59e0b' : '#dc2626';
      vctx.fillRect(bx, by, Math.round(bw * Math.max(0, mob.hp / mob.maxHp)), 3);
    }

    // Floating bitmap damage numbers
    for (const f of state.floats) {
      const a = Math.min(1, f.life / 0.35);
      drawBitmapDigits(vctx, f.text, f.row, f.x, f.y, f.scale, a);
    }

    // Contextual [E] prompt
    if (interactTarget) {
      const tx = Math.round(interactTarget.x);
      const ty = Math.round(interactTarget.y - (interactTarget.yOff || 46));
      vctx.font = 'bold 8px sans-serif';
      const label = `[E] ${interactTarget.label}`;
      const w = Math.max(48, vctx.measureText(label).width + 10);
      vctx.fillStyle = 'rgba(11,22,33,0.92)';
      vctx.fillRect(Math.round(tx - w / 2), ty - 10, Math.round(w), 13);
      vctx.strokeStyle = '#ffb347';
      vctx.lineWidth = 1;
      vctx.strokeRect(Math.round(tx - w / 2) + 0.5, ty - 9.5, Math.round(w) - 1, 12);
      vctx.fillStyle = '#ffe099';
      vctx.textAlign = 'center';
      vctx.fillText(label, tx, ty - 1);
    }

    vctx.restore();

    // Blit crisp pixel viewport onto display canvas
    const out = canvas.getContext('2d');
    out.imageSmoothingEnabled = false;
    out.clearRect(0, 0, cssW, cssH);
    out.drawImage(this.viewCanvas, 0, 0, this.viewW, this.viewH, 0, 0, cssW, cssH);
  }

  _renderFog(vctx, state, zoneMap, camX, camY, time) {
    const fogImg = assets.images.fog_mist;
    if (!fogImg) return;
    const fctx = this.fogCtx;
    fctx.clearRect(0, 0, this.viewW, this.viewH);
    fctx.globalCompositeOperation = 'source-over';

    const scrollX = Math.floor((time * 9) % 256);
    const scrollY = Math.floor((time * 2.5) % 256);
    const isForest = zoneMap.id === 'forest';
    fctx.globalAlpha = isForest ? (state.reducedMotion ? 0.16 : 0.28) : 0.12;

    const startX = -((camX + scrollX) % 256) - 256;
    const startY = -((camY + scrollY) % 256) - 256;
    for (let y = startY; y < this.viewH + 256; y += 256) {
      for (let x = startX; x < this.viewW + 256; x += 256) {
        fctx.drawImage(fogImg, Math.round(x), Math.round(y));
      }
    }

    // Local biome spirit / demon mist patches
    for (const fz of zoneMap.fogZones || []) {
      const zImg = assets.images[fz.key];
      if (!zImg) continue;
      fctx.globalAlpha = fz.key === 'fog_spirit' ? 0.26 : 0.22;
      fctx.drawImage(zImg, Math.round(fz.x - fz.r - camX), Math.round(fz.y - fz.r - camY), fz.r * 2, fz.r * 2);
    }

    // Disperse mist around player, pet, and lanterns
    fctx.globalCompositeOperation = 'destination-out';
    fctx.globalAlpha = 1;
    const punchFog = (wx, wy, rad) => {
      fctx.drawImage(this.softHole, Math.round(wx - camX - rad), Math.round(wy - camY - rad), rad * 2, rad * 2);
    };
    punchFog(state.player.x, state.player.y - 6, 54);
    if (state.pet.active) punchFog(state.pet.x, state.pet.y - 4, 28);
    for (const pr of zoneMap.props) {
      if (pr.emissive && pr.lightRadius) punchFog(pr.x, pr.y - 8, 42);
    }
    fctx.globalCompositeOperation = 'source-over';
    fctx.globalAlpha = 1;
    vctx.drawImage(this.fogCanvas, 0, 0);
  }

  _renderLighting(vctx, state, zoneCfg, zoneMap, camX, camY, time) {
    const lctx = this.lightCtx;
    lctx.clearRect(0, 0, this.viewW, this.viewH);
    lctx.globalCompositeOperation = 'source-over';
    lctx.fillStyle = `rgba(4, 9, 18, ${zoneCfg.darknessAlpha})`;
    lctx.fillRect(0, 0, this.viewW, this.viewH);

    // Punch holes with destination-out
    lctx.globalCompositeOperation = 'destination-out';
    const radialImg = assets.images.light_radial;
    const coneImg = assets.images.light_cone;
    const p = state.player;
    const flicker = state.reducedMotion ? 1 : 0.96 + Math.sin(time * 7.2) * 0.04;

    const punchRadial = (wx, wy, rad, alpha = 1) => {
      const r = rad * flicker;
      lctx.globalAlpha = alpha;
      if (radialImg) {
        lctx.drawImage(radialImg, Math.round(wx - camX - r), Math.round(wy - camY - r), r * 2, r * 2);
      } else {
        lctx.drawImage(this.softHole, Math.round(wx - camX - r), Math.round(wy - camY - r), r * 2, r * 2);
      }
    };

    // Player personal Linh Đăng ambient glow + directional cone!
    if (state.lanternMode === 'cone' && coneImg) {
      punchRadial(p.x, p.y - 12, zoneCfg.id === 'forest' ? 76 : 92, 0.95);
      lctx.save();
      lctx.globalAlpha = 1;
      lctx.translate(Math.round(p.x - camX), Math.round(p.y - 14 - camY));
      lctx.rotate(p.aimAngle);
      lctx.drawImage(coneImg, -26, -118, 224, 236);
      lctx.restore();
    } else {
      punchRadial(p.x, p.y - 12, zoneCfg.id === 'forest' ? 132 : 148, 1);
    }

    // Emissive world props (lanterns, houses, pavilion, stele, spirit array)
    const additiveLights = [];
    for (const pr of zoneMap.props) {
      if (!pr.emissive || !pr.lightRadius) continue;
      const def = getPropDef(pr.atlas, pr.id);
      const ax = def?.anchor?.x ?? 0;
      const ay = def?.anchor?.y ?? 0;
      const lx = pr.x - ax + (pr.lightOffset?.x ?? ax);
      const ly = pr.y - ay + (pr.lightOffset?.y ?? ay);
      punchRadial(lx, ly, pr.lightRadius, 0.95);
      additiveLights.push({ x: lx, y: ly, r: pr.lightRadius * 0.72, color: pr.lightColor || '#ffb347' });
    }
    for (const le of zoneMap.lightsExtra || []) {
      punchRadial(le.x, le.y, le.radius, 0.85);
      additiveLights.push({ x: le.x, y: le.y, r: le.radius * 0.75, color: le.color || '#ffb347' });
    }
    for (const pr of state.projectiles) {
      punchRadial(pr.x, pr.y, 44, 0.85);
      additiveLights.push({ x: pr.x, y: pr.y, r: 30, color: '#7fffd4' });
    }
    for (const dl of state.dynamicLights) {
      const k = dl.life / dl.maxLife;
      punchRadial(dl.x, dl.y, dl.radius * k, k);
      additiveLights.push({ x: dl.x, y: dl.y, r: dl.radius * 0.8 * k, color: dl.color });
    }

    lctx.globalCompositeOperation = 'source-over';
    lctx.globalAlpha = 1;
    vctx.drawImage(this.lightCanvas, 0, 0);

    // Subtle additive warm / jade color wash
    vctx.save();
    vctx.globalCompositeOperation = 'lighter';
    for (const al of additiveLights) {
      const stamp = al.color === '#7fffd4' ? this.jadeGlow : al.color === '#d49eff' ? this.violetGlow : this.warmGlow;
      vctx.globalAlpha = zoneCfg.id === 'forest' ? 0.16 : 0.13;
      vctx.drawImage(stamp, Math.round(al.x - camX - al.r), Math.round(al.y - camY - al.r), al.r * 2, al.r * 2);
    }
    // Warm tint near player lantern
    if (zoneCfg.id === 'forest') {
      vctx.globalAlpha = 0.08;
      vctx.drawImage(this.warmGlow, Math.round(p.x - camX - 52), Math.round(p.y - 12 - camY - 52), 104, 104);
    }
    vctx.restore();
  }

  _renderWeather(vctx, state, zoneCfg, zoneMap, camX, camY, time, rawDt) {
    if (zoneCfg.ambient === 'leaves') {
      const limit = state.reducedMotion ? 8 : this.leaves.length;
      for (let i = 0; i < limit; i++) {
        const lf = this.leaves[i];
        lf.x = (lf.x + (lf.vx + Math.sin(time + lf.sway) * 8) * rawDt) % zoneMap.width;
        lf.y = (lf.y + lf.vy * rawDt) % zoneMap.height;
        const sx = lf.x - camX;
        const sy = lf.y - camY;
        if (sx < -16 || sy < -16 || sx > this.viewW + 16 || sy > this.viewH + 16) continue;
        const img = assets.images[lf.bamboo ? 'leaf_bamboo' : 'leaf_pine'];
        if (!img) continue;
        const col = Math.floor(time * 5 + lf.phase) % 4;
        vctx.globalAlpha = 0.72;
        vctx.drawImage(img, col * 16, 0, 16, 16, Math.round(sx), Math.round(sy), 12, 12);
      }
      vctx.globalAlpha = 1;
    } else {
      const limit = state.reducedMotion ? 8 : this.fireflies.length;
      for (let i = 0; i < limit; i++) {
        const ff = this.fireflies[i];
        const fx = ff.x + Math.sin(time * 0.9 + ff.phase) * 14 - camX;
        const fy = ff.y + Math.cos(time * 1.1 + ff.phase) * 9 - camY;
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 3 + ff.phase));
        vctx.fillStyle = `rgba(255,224,130,${a})`;
        vctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
      }
    }
  }
}
