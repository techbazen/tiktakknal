// Toegangspunt: kiest tussen startpagina, hoofdscherm (?tv) en spelersscherm (?g=CODE).
import { startTV } from './ui/tv.js';
import { startPlayer } from './ui/play.js';
import { toast } from './ui/common.js';

const P = new URLSearchParams(location.search);
const root = document.getElementById('root');

function landing() {
  root.innerHTML = `<div id="app"><div class="landing"><div class="box panel">
    <div style="font-size:3.4rem">🎆🕛🎉</div>
    <h1 class="logo"><span class="t1">Tik</span> <span class="t2">Tak</span> <span class="t3">Knal!</span></h1>
    <div class="sub">Het oudejaars-raadspel voor de hele familie: van 3 tot 99 jaar.</div>
    <div class="choices">
      <a class="choice panel" href="?tv" style="text-decoration:none;color:inherit"><div class="ic">📺</div><h3>Hoofdscherm</h3><div class="muted">Open dit op de laptop en cast het tabblad naar de TV (Chrome ⋮ → Casten).</div></a>
      <div class="choice panel"><div class="ic">📱</div><h3>Meedoen</h3><div class="muted" style="margin-bottom:10px">Vul de code van de TV in, of scan de QR-code.</div>
        <input class="code-input" id="code" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="ABCDE" style="font-size:1.8rem">
        <button class="btn gold" id="go" style="width:100%;margin-top:10px">Meedoen 🎉</button></div>
    </div></div></div></div>`;
  const go = () => {
    const v = document.getElementById('code').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (v.length === 5) location.href = '?g=' + v; else toast('De code heeft 5 tekens');
  };
  document.getElementById('go').onclick = go;
  document.getElementById('code').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
}

if (P.has('tv')) startTV(root);
else if (P.has('g')) startPlayer(root);
else landing();
