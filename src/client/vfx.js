import { createFrame, clearFrame, createFx, composite } from '../../.agents/skills/pixelfx/src/core/index.js';
import * as swordSlash from '../../.agents/skills/pixelfx/src/fx/melee/sword-slash.js';
import * as clawSwipe from '../../.agents/skills/pixelfx/src/fx/melee/claw-swipe.js';
import * as doubleSlash from '../../.agents/skills/pixelfx/src/fx/melee/double-slash.js';
import * as flamePillar from '../../.agents/skills/pixelfx/src/fx/fire/flame-pillar.js';
import * as spiritFlame from '../../.agents/skills/pixelfx/src/fx/fire/spirit-flame.js';
import * as lightningStrike from '../../.agents/skills/pixelfx/src/fx/lightning/lightning-strike.js';
import * as stormCloud from '../../.agents/skills/pixelfx/src/fx/lightning/storm-cloud.js';
import * as healingBloom from '../../.agents/skills/pixelfx/src/fx/nature/healing-bloom.js';
import * as divineShield from '../../.agents/skills/pixelfx/src/fx/holy/divine-shield.js';
import * as holyPillar from '../../.agents/skills/pixelfx/src/fx/holy/holy-pillar.js';
import * as runeCircle from '../../.agents/skills/pixelfx/src/fx/arcane/rune-circle.js';
import * as spellCharge from '../../.agents/skills/pixelfx/src/fx/arcane/spell-charge.js';
import * as critHit from '../../.agents/skills/pixelfx/src/fx/impacts/crit-hit.js';
import * as hitSpark from '../../.agents/skills/pixelfx/src/fx/impacts/hit-spark.js';
import * as shieldBlock from '../../.agents/skills/pixelfx/src/fx/impacts/shield-block.js';
import * as levelUp from '../../.agents/skills/pixelfx/src/fx/ui/level-up.js';
import * as lootBeam from '../../.agents/skills/pixelfx/src/fx/pickups/loot-beam.js';
import * as rain from '../../.agents/skills/pixelfx/src/fx/weather/rain.js';
import * as fireflies from '../../.agents/skills/pixelfx/src/fx/weather/fireflies.js';

export const FX_MODULES = {
  swordSlash,
  clawSwipe,
  doubleSlash,
  flamePillar,
  spiritFlame,
  lightningStrike,
  stormCloud,
  healingBloom,
  divineShield,
  holyPillar,
  runeCircle,
  spellCharge,
  critHit,
  hitSpark,
  shieldBlock,
  levelUp,
  lootBeam,
  rain,
  fireflies,
};

export const XIANXIA_PALETTES = {
  sword: ['#0b1c2c', '#1d4e78', '#4ea8de', '#a8e6ff', '#ffffff'],
  jadeFlame: ['#052018', '#0d5a42', '#1fb884', '#7ef9c8', '#e8fff7', '#ffffff'],
  purpleLightning: ['#1a0a2e', '#4a1d7a', '#9345f0', '#d49eff', '#fff5ff', '#ffffff'],
  goldBreakthrough: ['#2b1a00', '#7a4b00', '#d99b1c', '#ffe07d', '#fff9d6', '#ffffff'],
  woodHeal: ['#0d2612', '#22632b', '#4eb84d', '#a8f08f', '#f0ffe6'],
  crimsonClaw: ['#1a050b', '#520c1f', '#a81834', '#f25c66', '#ffd6d6'],
  iceBlue: ['#071829', '#164b75', '#38a3d1', '#9eeeff', '#f0fcff', '#ffffff'],
};

export class PixelVfxLayer {
  constructor(width, height) {
    this.w = width;
    this.h = height;
    this.frame = createFrame(width, height);
    this.off = document.createElement('canvas');
    this.off.width = width;
    this.off.height = height;
    this.offCtx = this.off.getContext('2d');
    this.img = this.offCtx.createImageData(width, height);
    this.instances = [];
    this.reducedMotion = false;
  }

  setReducedMotion(flag) {
    this.reducedMotion = Boolean(flag);
  }

  clear() {
    this.instances = [];
  }

  spawn(key, opts = {}) {
    const mod = FX_MODULES[key];
    if (!mod) return null;
    const { layer = 'front', fxLayer, tag = '', ...rest } = opts;
    const cleanOpts = { ...rest };
    if (typeof cleanOpts.palette === 'string') {
      cleanOpts.palette = XIANXIA_PALETTES[cleanOpts.palette];
    }
    if (cleanOpts.palette === undefined || cleanOpts.palette === null) {
      delete cleanOpts.palette;
    }
    cleanOpts.light = this.reducedMotion ? (cleanOpts.light ?? 1) * 0.32 : cleanOpts.light ?? 1;

    try {
      const fx = createFx(mod, cleanOpts);
      this.instances.push({ key, fx, layer, fxLayer, tag });
      return fx;
    } catch (err) {
      console.error('[VFX spawn]', key, err);
      return null;
    }
  }

  stopTag(tag) {
    for (const item of this.instances) {
      if (item.tag === tag) item.fx.stop();
    }
  }

  hasTag(tag) {
    return this.instances.some((item) => item.tag === tag && !item.fx.done());
  }

  update(dt) {
    const step = Math.min(0.05, Math.max(0.001, dt));
    const alive = [];
    for (const item of this.instances) {
      try {
        item.fx.update(step);
        if (!item.fx.done()) alive.push(item);
      } catch (err) {
        console.error('[VFX update]', item.key, err);
      }
    }
    this.instances = alive;
  }

  drawTo(ctx, targetW, targetH, layerFilter = null) {
    if (this.instances.length === 0) return;
    clearFrame(this.frame);
    let drew = false;
    for (const item of this.instances) {
      if (layerFilter && item.layer !== layerFilter) continue;
      try {
        item.fx.draw(this.frame, item.fxLayer);
        drew = true;
      } catch (err) {
        console.error('[VFX draw]', item.key, err);
      }
    }
    if (!drew) return;
    composite(this.frame, this.img.data, null, this.reducedMotion ? 0.35 : 0.95);
    this.offCtx.putImageData(this.img, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.off, 0, 0, targetW, targetH);
    ctx.restore();
  }
}
