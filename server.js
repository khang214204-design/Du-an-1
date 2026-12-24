import express from 'express';
import http from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, WebSocket } from 'ws';
import { WORLD_W, WORLD_H, ZONES, REALMS, AVATARS } from './src/shared/gameData.js';

const root = dirname(fileURLToPath(import.meta.url));
const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

const players = new Map();
const chatHistory = [];
let nextId = 1;

function cleanText(raw, maxLen) {
  return String(raw ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, maxLen);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : lo));
}

function publicPlayer(p) {
  return {
    id: p.id,
    name: p.name,
    avatarId: p.avatarId,
    zone: p.zone,
    x: p.x,
    y: p.y,
    dir: p.dir,
    moving: p.moving,
    realm: p.realm,
    realmName: (REALMS[p.realm] || REALMS[0]).name,
    meditating: p.meditating,
    lc: p.lc,
  };
}

function send(ws, payload) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastZone(zone, payload, exceptId = null) {
  for (const p of players.values()) {
    if (p.zone === zone && p.id !== exceptId) send(p.ws, payload);
  }
}

function broadcastAll(payload) {
  for (const p of players.values()) {
    send(p.ws, payload);
  }
}

app.use(express.static(resolve(root, 'public')));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, online: players.size });
});

app.get('*', (_req, res) => {
  res.sendFile(resolve(root, 'public/index.html'));
});

wss.on('connection', (ws) => {
  const id = `p${nextId++}`;
  const player = {
    id,
    ws,
    joined: false,
    name: 'Vô Danh',
    avatarId: 'wuxia_blue',
    zone: 'village',
    x: 480,
    y: 410,
    dir: 'S',
    moving: false,
    realm: 0,
    meditating: false,
    lc: 98,
    lastChatAt: 0,
  };
  players.set(id, player);

  ws.on('message', (buf) => {
    let msg;
    try {
      msg = JSON.parse(String(buf));
    } catch {
      return;
    }
    if (!msg || typeof msg.type !== 'string') return;

    if (msg.type === 'join') {
      const name = cleanText(msg.name, 14) || `Đạo Hữu ${id.slice(1)}`;
      const validAvatar = AVATARS.some((a) => a.id === msg.avatarId) ? msg.avatarId : 'wuxia_blue';
      const validZone = ZONES[msg.zone] ? msg.zone : 'forest';
      player.joined = true;
      player.name = name;
      player.avatarId = validAvatar;
      player.zone = validZone;
      player.x = clamp(Number(msg.x), 48, WORLD_W - 48);
      player.y = clamp(Number(msg.y), 64, WORLD_H - 40);
      player.realm = clamp(Math.floor(Number(msg.realm) || 0), 0, REALMS.length - 1);
      player.lc = clamp(Math.floor(Number(msg.lc) || 98), 1, 99999);

      const zonePeers = [];
      for (const peer of players.values()) {
        if (peer.joined && peer.zone === player.zone && peer.id !== player.id) {
          zonePeers.push(publicPlayer(peer));
        }
      }

      send(ws, {
        type: 'welcome',
        id: player.id,
        online: [...players.values()].filter((p) => p.joined).length,
        peers: zonePeers,
        chat: chatHistory.slice(-18),
      });

      broadcastAll({ type: 'online', count: [...players.values()].filter((p) => p.joined).length });
      broadcastZone(player.zone, { type: 'peer_join', peer: publicPlayer(player) }, player.id);

      const notice = {
        id: `sys-${Date.now()}-${id}`,
        system: true,
        text: `Thiên Ngoại Khách [${player.name}] đã hiện thân tại ${ZONES[player.zone].name}.`,
        ts: Date.now(),
      };
      chatHistory.push(notice);
      if (chatHistory.length > 40) chatHistory.shift();
      broadcastAll({ type: 'chat', msg: notice });
      return;
    }

    if (!player.joined) return;

    if (msg.type === 'move') {
      player.x = clamp(Number(msg.x), 40, WORLD_W - 40);
      player.y = clamp(Number(msg.y), 64, WORLD_H - 34);
      if (['S', 'E', 'N', 'W'].includes(msg.dir)) player.dir = msg.dir;
      player.moving = Boolean(msg.moving);
      player.meditating = Boolean(msg.meditating);
      broadcastZone(player.zone, { type: 'peer_move', peer: publicPlayer(player) }, player.id);
      return;
    }

    if (msg.type === 'zone') {
      const targetZone = ZONES[msg.zone] ? msg.zone : null;
      if (!targetZone || targetZone === player.zone) return;
      const oldZone = player.zone;
      broadcastZone(oldZone, { type: 'peer_leave', id: player.id }, player.id);
      player.zone = targetZone;
      player.x = clamp(Number(msg.x), 48, WORLD_W - 48);
      player.y = clamp(Number(msg.y), 64, WORLD_H - 40);
      player.meditating = false;

      const zonePeers = [];
      for (const peer of players.values()) {
        if (peer.joined && peer.zone === targetZone && peer.id !== player.id) {
          zonePeers.push(publicPlayer(peer));
        }
      }
      send(ws, { type: 'zone_snapshot', zone: targetZone, peers: zonePeers });
      broadcastZone(targetZone, { type: 'peer_join', peer: publicPlayer(player) }, player.id);
      return;
    }

    if (msg.type === 'status') {
      player.realm = clamp(Math.floor(Number(msg.realm) || 0), 0, REALMS.length - 1);
      player.meditating = Boolean(msg.meditating);
      player.lc = clamp(Math.floor(Number(msg.lc) || 98), 1, 99999);
      broadcastZone(player.zone, { type: 'peer_move', peer: publicPlayer(player) }, player.id);
      if (msg.announce) {
        const text = cleanText(msg.announce, 120);
        if (text) {
          const item = { id: `ann-${Date.now()}-${id}`, system: true, text, ts: Date.now() };
          chatHistory.push(item);
          if (chatHistory.length > 40) chatHistory.shift();
          broadcastAll({ type: 'chat', msg: item });
        }
      }
      return;
    }

    if (msg.type === 'chat') {
      const now = Date.now();
      if (now - player.lastChatAt < 700) return;
      const text = cleanText(msg.text, 140);
      if (!text) return;
      player.lastChatAt = now;
      const item = {
        id: `m-${now}-${id}`,
        system: false,
        senderId: player.id,
        sender: player.name,
        realmName: (REALMS[player.realm] || REALMS[0]).name,
        text,
        ts: now,
      };
      chatHistory.push(item);
      if (chatHistory.length > 40) chatHistory.shift();
      broadcastAll({ type: 'chat', msg: item });
    }
  });

  ws.on('close', () => {
    const wasJoined = player.joined;
    const oldZone = player.zone;
    players.delete(id);
    if (wasJoined) {
      broadcastZone(oldZone, { type: 'peer_leave', id });
      broadcastAll({ type: 'online', count: [...players.values()].filter((p) => p.joined).length });
    }
  });
});

const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

server.listen(port, host, () => {
  console.log(`Pham Tran Van Dao M1 listening at http://localhost:${port}`);
});
