// Realtime verbinding tussen hoofdscherm en telefoons via een publieke MQTT-broker.
// Alles wat over de lijn gaat is versleuteld (AES-GCM) met een sleutel die uit de
// spelcode wordt afgeleid; de topicnaam is een hash, dus de code zelf staat nergens.
import mqtt from 'mqtt';

export const BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://test.mosquitto.org:8081/mqtt'
];

const enc = new TextEncoder();
const dec = new TextDecoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');

export async function deriveRoom(code) {
  code = String(code).toUpperCase().trim();
  const h = await crypto.subtle.digest('SHA-256', enc.encode('tiktakknal-room:' + code));
  const topic = 'ttk/v1/' + hex(h).slice(0, 32);
  const base = await crypto.subtle.importKey('raw', enc.encode('tiktakknal:' + code), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: enc.encode('tiktakknal-salt-v1'), iterations: 60000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  return { topic, key };
}

async function seal(key, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj))));
  const out = new Uint8Array(12 + ct.length);
  out.set(iv, 0); out.set(ct, 12);
  return out;
}

async function unseal(key, buf) {
  const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  if (u.length < 13) return null;
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12));
  return JSON.parse(dec.decode(pt));
}

export function pickBrokerUrl(index, override) {
  if (override) return override;
  const i = Math.max(0, Math.min(BROKERS.length - 1, Number(index) || 0));
  return BROKERS[i];
}

export class Room {
  /**
   * role: 'host' | 'player'
   * handlers: onState(state, packet), onCmd(cmd), onPresence(dev, online), onClock(now), onStatus(status), onReply(msg), onHost(online)
   */
  constructor({ code, dev, role, url, ...handlers }) {
    Object.assign(this, { code: String(code).toUpperCase(), dev, role, url, h: handlers });
    this.status = 'idle';
    this.pendingState = null;
    this.publishing = false;
  }

  setStatus(s) {
    if (this.waking) { if (s === 'online') this.waking = false; else if (s === 'offline') s = 'connecting'; }
    if (this.status !== s) { this.status = s; this.h.onStatus?.(s); }
  }

  async connect(timeoutMs = 9000) {
    this.room = await deriveRoom(this.code);
    const T = this.room.topic;
    this.T = T;
    const empty = new Uint8Array(0);
    const will = this.role === 'player'
      ? { topic: `${T}/p/${this.dev}`, payload: empty, qos: 1, retain: true }
      : { topic: `${T}/h`, payload: empty, qos: 1, retain: true };
    this.setStatus('connecting');
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        try { this.client.end(true); } catch { /* */ }
        this.setStatus('failed');
        reject(new Error('timeout'));
      }, timeoutMs);
      const client = mqtt.connect(this.url, {
        clientId: 'ttk_' + this.dev.slice(0, 12) + '_' + Math.random().toString(16).slice(2, 8),
        keepalive: this.role === 'host' ? 20 : 45, reconnectPeriod: 2500, connectTimeout: 8000, clean: true, protocolVersion: 4, will
      });
      this.client = client;
      client.on('connect', () => {
        this.setStatus('online');
        const subs = this.role === 'host'
          ? [`${T}/c`, `${T}/p/+`]
          : [`${T}/s`, `${T}/k`, `${T}/h`, `${T}/r/${this.dev}`];
        client.subscribe(subs, { qos: 1 });
        if (this.role === 'player') client.publish(`${T}/p/${this.dev}`, '1', { qos: 1, retain: true });
        else client.publish(`${T}/h`, '1', { qos: 1, retain: true });
        if (this.role === 'host' && this.lastState) this.publishState(this.lastState);
        if (!settled) { settled = true; clearTimeout(timer); resolve(this); }
      });
      client.on('reconnect', () => this.setStatus('connecting'));
      client.on('offline', () => this.setStatus('offline'));
      client.on('close', () => { if (this.status === 'online') this.setStatus('offline'); });
      client.on('error', () => { /* mqtt.js probeert zelf opnieuw */ });
      client.on('message', (topic, payload, packet) => this.onMessage(topic, payload, packet));
    });
  }

  // Meld dat dit toestel er (weer) is
  announce() { if (this.status === 'online') this.client.publish(`${this.T}/p/${this.dev}`, '1', { qos: 1, retain: true }); }

  // Na de slaapstand is de verbinding vaak dood zonder dat het toestel dat weet: meteen opnieuw verbinden
  wake(sleptMs) {
    if (!this.client || (this.client.connected && sleptMs < 8000)) return;
    this.waking = true;
    this.setStatus('connecting');
    try { this.client.end(true); this.client.reconnect(); } catch { this.waking = false; }
  }

  async onMessage(topic, payload, packet) {
    const T = this.T;
    try {
      if (topic.startsWith(`${T}/p/`)) {
        const dev = topic.slice(`${T}/p/`.length);
        this.h.onPresence?.(dev, payload && payload.length > 0);
        return;
      }
      if (topic === `${T}/h`) { this.h.onHost?.(payload && payload.length > 0); return; }
      if (!payload || !payload.length) return;
      const msg = await unseal(this.room.key, payload);
      if (!msg) return;
      if (topic === `${T}/s`) this.h.onState?.(msg, { retained: !!packet?.retain });
      else if (topic === `${T}/c`) this.h.onCmd?.(msg);
      else if (topic === `${T}/k`) this.h.onClock?.(msg.now);
      else if (topic === `${T}/r/${this.dev}`) this.h.onReply?.(msg);
    } catch (e) {
      // verkeerde sleutel of kapotte boodschap: negeren
    }
  }

  // Alleen de laatste stand telt: snelle updates worden samengevoegd.
  async publishState(state) {
    this.lastState = state;
    if (!this.client || this.status !== 'online') return;
    if (this.publishing) { this.pendingState = state; return; }
    this.publishing = true;
    try {
      const data = await seal(this.room.key, state);
      await new Promise(res => this.client.publish(`${this.T}/s`, data, { qos: 1, retain: true }, () => res()));
    } finally {
      this.publishing = false;
      if (this.pendingState) { const s = this.pendingState; this.pendingState = null; this.publishState(s); }
    }
  }

  async publishClock(now = Date.now()) {
    if (!this.client || this.status !== 'online') return;
    this.client.publish(`${this.T}/k`, await seal(this.room.key, { now }), { qos: 0 });
  }

  async reply(dev, msg) {
    if (!this.client) return;
    this.client.publish(`${this.T}/r/${dev}`, await seal(this.room.key, msg), { qos: 1 });
  }

  async send(cmd) {
    if (!this.client) return;
    this.client.publish(`${this.T}/c`, await seal(this.room.key, cmd), { qos: 1 });
  }

  async clearRetained() {
    if (!this.client) return;
    this.client.publish(`${this.T}/s`, new Uint8Array(0), { qos: 1, retain: true });
  }

  close() {
    try {
      if (this.role === 'player' && this.client) this.client.publish(`${this.T}/p/${this.dev}`, new Uint8Array(0), { qos: 1, retain: true });
      this.client?.end(false);
    } catch { /* */ }
  }
}

// Host: probeer de brokers op volgorde en neem de eerste die werkt.
export async function connectHost({ code, dev, override, ...handlers }) {
  const urls = override ? [override] : BROKERS;
  let lastErr;
  for (let i = 0; i < urls.length; i++) {
    const room = new Room({ code, dev, role: 'host', url: urls[i], ...handlers });
    try {
      await room.connect();
      room.brokerIndex = override ? 0 : i;
      return room;
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('geen verbinding');
}
