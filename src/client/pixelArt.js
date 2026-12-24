// Crisp procedural pixel-art tiles, landmarks, and beast sprites for Du-an-1 M1

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

function createBeastCanvas(kind, wounded = false) {
  const { c, ctx } = makeCanvas(64, 64);
  const px = (x, y, w, h, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };

  if (kind === 'wolf' || kind === 'bossWolf') {
    const isBoss = kind === 'bossWolf';
    const furDark = isBoss ? '#161b26' : '#212936';
    const furMid = isBoss ? '#2c3548' : '#3d4a5f';
    const furLight = isBoss ? '#53627e' : '#6b7d97';
    const eye = isBoss ? '#ff334b' : '#ff4d4d';
    const aura = isBoss ? '#8e38ff' : '#c94a4a';

    // Ground shadow
    px(12, 52, 42, 6, 'rgba(0,0,0,0.45)');
    // Back tail
    px(44, 34, 8, 5, furDark);
    px(49, 28, 7, 8, furMid);
    px(52, 24, 5, 6, furLight);
    if (isBoss) px(53, 21, 4, 4, aura);

    // Legs
    px(18, 44, 6, 10, furDark);
    px(25, 45, 5, 9, furMid);
    px(36, 44, 6, 10, furDark);
    px(42, 45, 5, 9, furMid);
    px(17, 52, 6, 2, '#9aa8bd');
    px(35, 52, 6, 2, '#9aa8bd');

    // Torso
    px(16, 30, 30, 16, furDark);
    px(18, 32, 26, 12, furMid);
    px(20, 32, 20, 5, furLight);
    if (isBoss) {
      // Spiked mane
      px(18, 22, 6, 9, furDark);
      px(24, 20, 8, 10, furLight);
      px(31, 24, 7, 7, furMid);
    }

    // Head facing left toward player
    px(8, 22, 18, 15, furDark);
    px(10, 24, 14, 11, furMid);
    px(10, 24, 12, 4, furLight);
    // Ears
    px(16, 15, 5, 8, furDark);
    px(17, 17, 3, 5, '#59333c');
    px(22, 17, 4, 7, furDark);
    // Snout
    px(3, 28, 9, 7, furDark);
    px(4, 29, 7, 4, furMid);
    px(3, 30, 3, 2, '#0d1118');
    // Fangs
    px(6, 34, 2, 2, '#eef2ff');
    px(9, 34, 2, 2, '#eef2ff');
    // Glowing crimson eye
    px(12, 27, 4, 3, eye);
    px(13, 28, 2, 1, '#fff0f0');

    // Wounded scar / arrow notch
    if (wounded) {
      px(28, 35, 6, 2, '#d93848');
      px(30, 37, 4, 2, '#9e1f2f');
      px(32, 28, 2, 7, '#a57c52');
      px(31, 26, 4, 2, '#e2e8f0');
    }

    // Boss crown / spirit glow
    if (isBoss) {
      px(15, 11, 2, 5, '#d49eff');
      px(19, 9, 2, 6, '#ffffff');
      px(23, 12, 2, 4, '#d49eff');
    }
    return c;
  }

  // Night viper snake
  px(14, 52, 36, 5, 'rgba(0,0,0,0.4)');
  px(18, 42, 28, 10, '#10261e');
  px(20, 44, 24, 6, '#1f5e48');
  px(24, 34, 22, 10, '#123328');
  px(26, 36, 18, 6, '#2e8a67');
  // Stripes
  px(22, 45, 3, 4, '#6cf2b4');
  px(30, 45, 3, 4, '#6cf2b4');
  px(38, 45, 3, 4, '#6cf2b4');
  px(28, 37, 3, 4, '#a6ffd8');
  px(36, 37, 3, 4, '#a6ffd8');
  // Neck & head
  px(14, 22, 12, 18, '#10261e');
  px(16, 24, 8, 14, '#247356');
  px(8, 19, 16, 10, '#10261e');
  px(10, 21, 12, 6, '#36a67b');
  // Hood markings
  px(22, 24, 5, 10, '#1f5e48');
  px(24, 26, 2, 6, '#facc15');
  // Eye + forked tongue
  px(12, 22, 3, 2, '#ff4d4d');
  px(5, 25, 4, 1, '#f43f5e');
  px(3, 24, 2, 1, '#f43f5e');
  px(3, 26, 2, 1, '#f43f5e');
  return c;
}

export const BEAST_CACHE = {};

export function getBeastSprite(kind, wounded = false) {
  const key = `${kind}_${wounded ? 1 : 0}`;
  if (!BEAST_CACHE[key]) {
    BEAST_CACHE[key] = createBeastCanvas(kind, wounded);
  }
  return BEAST_CACHE[key];
}

export function drawZoneBackground(ctx, zoneId, worldW, worldH, time) {
  const isVillage = zoneId === 'village';
  const tile = 32;

  // Base terrain grid
  for (let y = 0; y < worldH; y += tile) {
    for (let x = 0; x < worldW; x += tile) {
      const h = (x * 13 + y * 37) % 19;
      if (isVillage) {
        ctx.fillStyle = h < 5 ? '#122126' : h < 12 ? '#15272b' : '#182c30';
      } else {
        ctx.fillStyle = h < 6 ? '#0d1a1f' : h < 13 ? '#102024' : '#132528';
      }
      ctx.fillRect(x, y, tile, tile);

      // Subtle grass/moss pixels
      if (h % 4 === 0) {
        ctx.fillStyle = isVillage ? '#1f3b3b' : '#1b332d';
        ctx.fillRect(x + 6, y + 10, 4, 2);
        ctx.fillRect(x + 8, y + 8, 2, 2);
      }
      if (h % 7 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.03)';
        ctx.fillRect(x + 20, y + 22, 2, 2);
      }
    }
  }

  if (isVillage) {
    // Stone path crossroads leading to houses, spirit stone, and forest portal
    ctx.fillStyle = '#253238';
    ctx.fillRect(420, 220, 120, 240);
    ctx.fillRect(190, 300, 695, 76);
    ctx.fillStyle = '#31424a';
    for (let x = 198; x < 878; x += 28) {
      for (let y = 306; y < 370; y += 22) {
        ctx.fillRect(x, y, 22, 16);
      }
    }
    // Central courtyard circular stone
    ctx.fillStyle = '#2b3c42';
    ctx.beginPath();
    ctx.ellipse(480, 336, 98, 66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(230, 180, 92, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(480, 336, 86, 56, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Small mountain creek along south edge
    ctx.fillStyle = '#0c2638';
    ctx.fillRect(0, 562, worldW, 78);
    ctx.fillStyle = '#18445e';
    for (let x = 0; x < worldW; x += 48) {
      const shift = Math.sin(time * 1.4 + x * 0.05) * 6;
      ctx.fillRect(x + shift, 578, 26, 4);
      ctx.fillRect(x + 14 - shift, 608, 20, 3);
    }
    // Small wooden bridge
    ctx.fillStyle = '#4e3522';
    ctx.fillRect(444, 550, 72, 90);
    ctx.fillStyle = '#6c4930';
    for (let y = 556; y < 632; y += 12) {
      ctx.fillRect(448, y, 64, 8);
    }
    // Herb garden patch near To Nuong
    ctx.fillStyle = '#2c2218';
    ctx.fillRect(365, 458, 72, 50);
    ctx.fillStyle = '#473624';
    for (let r = 0; r < 3; r++) {
      ctx.fillRect(371, 464 + r * 14, 60, 8);
      ctx.fillStyle = '#3ec9a7';
      ctx.fillRect(380, 464 + r * 14, 4, 4);
      ctx.fillRect(400, 464 + r * 14, 4, 4);
      ctx.fillRect(418, 464 + r * 14, 4, 4);
      ctx.fillStyle = '#473624';
    }
  } else {
    // Dirt trail leading from village portal into forest clearing
    ctx.fillStyle = '#202624';
    ctx.fillRect(50, 302, 340, 72);
    ctx.fillStyle = '#1b2121';
    ctx.fillRect(340, 230, 420, 210);
    // Faint blood & struggle mark near awakening spot
    ctx.fillStyle = 'rgba(168, 24, 52, 0.35)';
    ctx.fillRect(218, 336, 18, 8);
    ctx.fillRect(228, 344, 10, 6);
    ctx.fillRect(210, 348, 8, 4);

    // Misty pond
    ctx.fillStyle = '#0e2833';
    ctx.beginPath();
    ctx.ellipse(690, 480, 82, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f4f5c';
    ctx.fillRect(640 + Math.sin(time) * 6, 470, 32, 3);
    ctx.fillRect(685 - Math.sin(time * 0.9) * 5, 490, 26, 3);
  }
}

export function drawLandmark(ctx, ob, time) {
  const { x, y, w, h, kind } = ob;
  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.fillRect(x + 4, y + h - 8, w - 4, 12);

  if (kind === 'house') {
    // Timber cottage with dark slate tile roof & warm lantern windows
    ctx.fillStyle = '#2e241d';
    ctx.fillRect(x + 12, y + 48, w - 24, h - 50);
    ctx.fillStyle = '#47362b';
    ctx.fillRect(x + 16, y + 52, w - 32, h - 58);
    // Glowing warm windows
    ctx.fillStyle = '#f2be63';
    ctx.fillRect(x + 28, y + 66, 22, 18);
    ctx.fillRect(x + w - 50, y + 66, 22, 18);
    ctx.fillStyle = '#47362b';
    ctx.fillRect(x + 38, y + 66, 2, 18);
    ctx.fillRect(x + w - 40, y + 66, 2, 18);
    // Door
    ctx.fillStyle = '#241712';
    ctx.fillRect(x + w / 2 - 12, y + 68, 24, h - 70);
    ctx.fillStyle = '#d99b1c';
    ctx.fillRect(x + w / 2 + 5, y + 84, 3, 3);
    // Curved slate roof
    ctx.fillStyle = '#182430';
    ctx.fillRect(x, y + 26, w, 28);
    ctx.fillStyle = '#243647';
    ctx.fillRect(x + 10, y + 12, w - 20, 18);
    ctx.fillStyle = '#334b61';
    ctx.fillRect(x + 24, y + 4, w - 48, 12);
    // Golden ridge trim
    ctx.fillStyle = '#9c7840';
    ctx.fillRect(x + 18, y + 2, w - 36, 4);
    ctx.fillRect(x - 4, y + 24, 12, 5);
    ctx.fillRect(x + w - 8, y + 24, 12, 5);
  } else if (kind === 'pine') {
    // Trunk
    ctx.fillStyle = '#382519';
    ctx.fillRect(x + w / 2 - 6, y + h - 22, 12, 22);
    // Layered dark jade foliage
    ctx.fillStyle = '#102924';
    ctx.fillRect(x + 8, y + 32, w - 16, 22);
    ctx.fillStyle = '#173c33';
    ctx.fillRect(x + 16, y + 16, w - 32, 22);
    ctx.fillStyle = '#1f5244';
    ctx.fillRect(x + 26, y + 2, w - 52, 20);
    ctx.fillStyle = '#31755f';
    ctx.fillRect(x + 30, y + 4, 14, 4);
  } else if (kind === 'stele') {
    ctx.fillStyle = '#2c3940';
    ctx.fillRect(x + 6, y + 10, w - 12, h - 10);
    ctx.fillStyle = '#40535c';
    ctx.fillRect(x + 10, y + 14, w - 20, h - 18);
    // Glowing rune etchings
    const pulse = 0.45 + 0.35 * Math.sin(time * 2.5);
    ctx.fillStyle = `rgba(126, 249, 200, ${pulse})`;
    ctx.fillRect(x + 20, y + 20, 8, 2);
    ctx.fillRect(x + 22, y + 24, 4, 16);
    ctx.fillRect(x + 18, y + 34, 12, 2);
  } else if (kind === 'spiritStone') {
    const glow = 0.22 + 0.14 * Math.sin(time * 2.2);
    ctx.fillStyle = `rgba(62, 201, 167, ${glow})`;
    ctx.beginPath();
    ctx.ellipse(x + 32, y + 54, 48, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Base pedestal
    ctx.fillStyle = '#2d3b42';
    ctx.fillRect(x + 6, y + 44, 52, 16);
    ctx.fillStyle = '#465a63';
    ctx.fillRect(x + 10, y + 42, 44, 6);
    // Floating jade monolith crystal
    const floatY = Math.round(Math.sin(time * 2.4) * 3);
    ctx.fillStyle = '#15665a';
    ctx.fillRect(x + 20, y + 10 + floatY, 24, 32);
    ctx.fillStyle = '#2bb594';
    ctx.fillRect(x + 24, y + 6 + floatY, 16, 30);
    ctx.fillStyle = '#a8ffe5';
    ctx.fillRect(x + 28, y + 10 + floatY, 6, 18);
  }
  ctx.restore();
}

export function drawLantern(ctx, lx, ly, time) {
  const flicker = 0.26 + Math.sin(time * 6 + lx) * 0.05;
  ctx.fillStyle = `rgba(242, 180, 76, ${flicker})`;
  ctx.beginPath();
  ctx.arc(lx, ly - 10, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2019';
  ctx.fillRect(lx - 2, ly - 14, 4, 24);
  ctx.fillStyle = '#b83c32';
  ctx.fillRect(lx - 6, ly - 20, 12, 10);
  ctx.fillStyle = '#ffd97d';
  ctx.fillRect(lx - 4, ly - 18, 8, 6);
}

export function drawPortal(ctx, portal, time) {
  const pulse = 0.4 + Math.sin(time * 3) * 0.2;
  ctx.save();
  ctx.fillStyle = `rgba(94, 228, 195, ${pulse * 0.35})`;
  ctx.beginPath();
  ctx.ellipse(portal.x, portal.y, 32, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(230, 180, 92, ${0.6 + pulse * 0.4})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(portal.x, portal.y, 26, 14, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffe6a3';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(portal.label, portal.x, portal.y - 24);
  ctx.restore();
}

export function drawHerbNode(ctx, herb, time) {
  const g = 0.5 + 0.3 * Math.sin(time * 3.5 + herb.x);
  ctx.fillStyle = `rgba(110, 242, 182, ${g * 0.35})`;
  ctx.beginPath();
  ctx.arc(herb.x, herb.y - 4, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1f7a52';
  ctx.fillRect(herb.x - 6, herb.y - 2, 12, 4);
  ctx.fillRect(herb.x - 2, herb.y - 10, 4, 10);
  ctx.fillStyle = '#96ffd2';
  ctx.fillRect(herb.x - 4, herb.y - 12, 4, 4);
  ctx.fillRect(herb.x + 2, herb.y - 9, 4, 4);
}
