// Kleine hulpfuncties voor de schermen.
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function store(key, val) {
  try {
    if (val === undefined) { const v = localStorage.getItem('ttk_' + key); return v ? JSON.parse(v) : null; }
    if (val === null) localStorage.removeItem('ttk_' + key);
    else localStorage.setItem('ttk_' + key, JSON.stringify(val));
  } catch { return null; }
}

export function deviceId() {
  let id = store('dev');
  if (!id) { id = 'd' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); store('dev', id); }
  return id;
}

export function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3); }

let toastTimer;
export function toast(msg, ms = 2600) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.display = 'none'; }, ms);
}

// Alleen opnieuw tekenen als de HTML echt veranderd is (voorkomt flikkeren).
export function patch(el, html) {
  if (!el) return false;
  if (el.__html === html) return false;
  el.__html = html;
  el.innerHTML = html;
  return true;
}

// Scherm aan houden: alleen zolang het nodig is, want het scherm is de grootste stroomverbruiker.
let wakeLock = null, wantAwake = false;
export async function setAwake(on) {
  wantAwake = !!on;
  try {
    if (wantAwake) {
      if (!('wakeLock' in navigator) || wakeLock || document.visibilityState !== 'visible') return;
      const l = await navigator.wakeLock.request('screen');
      if (!wantAwake || wakeLock) { l.release(); return; }
      wakeLock = l;
      l.addEventListener('release', () => { if (wakeLock === l) wakeLock = null; });
    } else if (wakeLock) { const l = wakeLock; wakeLock = null; await l.release(); }
  } catch { /* niet ondersteund */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && wantAwake) setAwake(true); });

export function params() { return new URLSearchParams(location.search); }

export function teamStyle(t) { return t ? `--tc:${t.color}` : ''; }

export function fmtSecs(s) { s = Math.max(0, Math.ceil(s)); return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s); }

export function dieFaceHTML(v) {
  if (v === 0) return '<div class="pips"></div><div class="zero">0</div>';
  const on = v === 1 ? [4] : [0, 8];
  return '<div class="pips">' + Array.from({ length: 9 }, (_, i) => `<div class="pip ${on.includes(i) ? 'on' : ''}"></div>`).join('') + '</div>';
}

export function joinNames(arr) {
  if (arr.length <= 1) return arr.join('');
  return arr.slice(0, -1).join(', ') + ' en ' + arr[arr.length - 1];
}
