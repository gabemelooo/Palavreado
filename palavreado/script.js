const MODES = [{ k: "singular", name: "Singular", n: 1, t: 6 }, { k: "dueto", name: "Dueto", n: 2, t: 7 }, { k: "quarteto", name: "Quarteto", n: 4, t: 9 }];
const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const $ = id => document.getElementById(id);
const VALID = new Set(D.split(" ").concat(W.map(norm)));
const root = document.documentElement;
const IC = {
  win: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  retry: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v4.5h4.5"/></svg>'
};
let M = 0, B = [], G = [], T = [], K = [], cur, pos, over, busy;
let S = {}; MODES.forEach(m => S[m.k] = { p: 0, w: 0, s: 0, m: 0 });
try { const x = JSON.parse(localStorage.getItem("palavreado2") || "null"); if (x) Object.assign(S, x) } catch (e) { }
const save = () => { try { localStorage.setItem("palavreado2", JSON.stringify(S)) } catch (e) { } };
/* tema */
const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
function setTheme(t) { root.dataset.theme = t; $("tb").classList.toggle("dk", t === "dark"); try { localStorage.setItem("palavreado-theme", t) } catch (e) { } }
try { const t = localStorage.getItem("palavreado-theme"); if (t) root.dataset.theme = t } catch (e) { }
$("tb").classList.toggle("dk", isDark());
$("tb").onclick = () => setTheme(isDark() ? "light" : "dark");
const bd = $("bd");
function mkKb() {
  const kb = $("kb"), n = MODES[M].n; kb.innerHTML = "";
  ["qwertyuiop", "asdfghjkl", "*zxcvbnm<"].forEach(l => {
    const d = document.createElement("div"); d.className = "kr";
    [...l].forEach(ch => {
      const b = document.createElement("button"); b.className = "k";
      if (ch == "*") { b.textContent = "Enter"; b.classList.add("w"); b.dataset.k = "Enter" }
      else if (ch == "<") { b.textContent = "⌫"; b.classList.add("w"); b.dataset.k = "Backspace" }
      else { b.textContent = ch; b.dataset.k = ch; if (n > 1) b.insertAdjacentHTML("beforeend", '<span class="ks">' + "<i></i>".repeat(n) + "</span>") }
      b.onmousedown = e => e.preventDefault();
      b.onclick = () => press(b.dataset.k); d.appendChild(b)
    });
    kb.appendChild(d)
  });
}
function newGame(i) {
  if (i !== undefined) M = i;
  const m = MODES[M], pool = [...W].sort(() => Math.random() - .5).slice(0, m.n);
  B = pool.map(w => ({ w, n: norm(w), done: false, row: -1 }));
  G = []; K = B.map(() => ({})); cur = ["", "", "", "", ""]; pos = 0; over = false; busy = false;
  document.querySelectorAll("#seg button").forEach((b, j) => b.classList.toggle("on", j === M));
  document.querySelector("#seg i").style.transform = "translateX(" + M * 100 + "%)";
  bd.className = "boards m" + m.n; bd.style.animation = "none"; void bd.offsetWidth; bd.style.animation = "";
  bd.innerHTML = ""; T = [];
  B.forEach((x, b) => {
    const el = document.createElement("div"); el.className = "board"; T[b] = [];
    for (let r = 0; r < m.t; r++) {
      const row = document.createElement("div"); row.className = "row"; T[b][r] = [];
      for (let c = 0; c < 5; c++) { const t = document.createElement("div"); t.className = "t"; t.dataset.b = b; t.dataset.r = r; t.dataset.c = c; T[b][r][c] = t; row.appendChild(t) }
      el.appendChild(row)
    }
    bd.appendChild(el)
  });
  mkKb(); paint();
}
function paint() {
  const r = G.length; if (r >= MODES[M].t) return;
  B.forEach((x, b) => {
    if (x.done) return;
    for (let c = 0; c < 5; c++) { const t = T[b][r][c]; t.textContent = cur[c]; t.classList.add("act"); t.classList.toggle("sel", c === pos) }
  });
}
function toast(m) { const t = $("toast"); t.textContent = m; t.classList.add("s"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("s"), 1500) }
function press(k) {
  if (over || busy) return;
  if (k === "Enter") return submit();
  if (k === "Backspace") { if (cur[pos]) cur[pos] = ""; else if (pos > 0) { pos--; cur[pos] = "" } return paint() }
  if (k === "ArrowLeft") { pos = Math.max(0, pos - 1); return paint() }
  if (k === "ArrowRight" || k === "Space") { pos = Math.min(4, pos + 1); return paint() }
  if (/^[a-z]$/.test(k)) {
    cur[pos] = k; const r = G.length;
    B.forEach((x, b) => { if (x.done) return; const t = T[b][r][pos]; t.classList.remove("pop"); void t.offsetWidth; t.classList.add("pop") });
    if (pos < 4) pos++; paint();
  }
}
function ev(g, a) {
  const r = Array(5).fill("no"), p = {};
  for (let i = 0; i < 5; i++) { if (g[i] === a[i]) r[i] = "ok"; else p[a[i]] = (p[a[i]] || 0) + 1 }
  for (let i = 0; i < 5; i++)if (r[i] !== "ok" && p[g[i]] > 0) { r[i] = "pre"; p[g[i]]-- }
  return r
}
function submit() {
  const r = G.length;
  const bad = cur.some(x => !x) ? "Preencha as 5 letras" : (VALID.has(cur.join("")) ? "" : "Palavra não encontrada");
  if (bad) {
    B.forEach((x, b) => { if (x.done) return; const row = T[b][r][0].parentNode; row.classList.remove("shake"); void row.offsetWidth; row.classList.add("shake") });
    return toast(bad)
  }
  const g = cur.join(""), rank = { no: 1, pre: 2, ok: 3 }, won = [];
  G.push(g); busy = true;
  B.forEach((x, b) => {
    if (x.done) return;
    const res = ev(g, x.n);
    for (let c = 0; c < 5; c++) {
      const t = T[b][r][c]; t.classList.remove("sel", "act", "pop"); t.style.setProperty("--d", c * .22 + "s"); t.classList.add("rev", res[c]);
      const l = g[c]; if (!K[b][l] || rank[res[c]] > rank[K[b][l]]) K[b][l] = res[c]
    }
    if (g === x.n) { x.done = true; x.row = r; won.push(b) }
  });
  cur = ["", "", "", "", ""]; pos = 0;
  if (G.length < MODES[M].t) paint();
  setTimeout(() => {
    keys();
    won.forEach(b => { for (let c = 0; c < 5; c++) { const t = T[b][r][c]; t.classList.remove("rev"); t.style.setProperty("--j", c * .09 + "s"); t.classList.add("jump") } bd.children[b].classList.add("done") });
    const all = B.every(x => x.done);
    if (all || G.length >= MODES[M].t) { over = true; setTimeout(() => finish(all), all ? 900 : 500) }
    else busy = false;
  }, 1500);
}
function keys() {
  const n = MODES[M].n;
  document.querySelectorAll(".k").forEach(b => {
    const l = b.dataset.k; if (l.length > 1) return;
    if (n === 1) { b.dataset.s = K[0][l] || "" }
    else b.querySelectorAll(".ks i").forEach((s, i) => { s.className = K[i][l] || "" });
  });
}
function confetti() {
  const cs = ["var(--ok)", "var(--pre)", "var(--accent)", "#f4b4c4", "#f6c89a"];
  for (let i = 0; i < 48; i++) {
    const d = document.createElement("div"); d.className = "cf";
    d.style.left = Math.random() * 100 + "vw"; d.style.background = cs[i % 5];
    d.style.setProperty("--x", (Math.random() * 160 - 80) + "px"); d.style.setProperty("--t", (1.6 + Math.random() * 1.4) + "s");
    d.style.animationDelay = Math.random() * .5 + "s"; document.body.appendChild(d); setTimeout(() => d.remove(), 3800)
  }
}
function dlg(title, msg, btn, fn, o) {
  o = o || {}; const s = S[MODES[M].k];
  $("dbg").innerHTML = o.badge ? '<div class="badge ' + o.badge + '">' + (o.badge === "win" ? IC.win : IC.retry) + '</div>' : "";
  $("dt").textContent = title; $("dm").innerHTML = msg;
  $("ds").style.display = o.stats === false ? "none" : "";
  $("ds").innerHTML = [["Jogos", s.p], ["Vitórias", s.p ? Math.round(100 * s.w / s.p) + "%" : "0%"], ["Sequência", s.s], ["Melhor", s.m]].map(a => "<div><b>" + a[1] + "</b><span>" + a[0] + "</span></div>").join("");
  $("db").innerHTML = btn; $("db").onclick = () => { $("dlg").close(); fn() };
  $("dlg").showModal();
}
function finish(win) {
  const s = S[MODES[M].k]; s.p++;
  if (win) { s.w++; s.s++; s.m = Math.max(s.m, s.s) } else s.s = 0;
  save();
  const retry = IC.retry + "Tentar novamente";
  if (win) { confetti(); dlg("Muito bem!", "<p>Você acertou " + (B.length > 1 ? "todas as palavras " : "a palavra ") + "em " + G.length + (G.length === 1 ? " tentativa.</p>" : " tentativas.</p>"), retry, () => newGame(), { badge: "win" }) }
  else dlg("Quase lá!", "<p>As palavras eram:</p>" + B.filter(x => !x.done).map(x => "<span class='chip'>" + x.w + "</span>").join(""), retry, () => newGame(), { badge: "lose" });
}
bd.addEventListener("click", e => {
  const t = e.target.closest(".t"); if (!t || over || busy || +t.dataset.r !== G.length || B[+t.dataset.b].done) return;
  pos = +t.dataset.c; paint();
});
document.querySelectorAll("#seg button").forEach((b, i) => b.onclick = () => { if (i !== M) newGame(i) });
document.addEventListener("click", e => { const b = e.target.closest("button"); if (b && !b.closest("dialog")) b.blur() });
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || $("dlg").open) return;
  if (e.key === " ") { e.preventDefault(); return press("Space") }
  if (["Enter", "Backspace", "ArrowLeft", "ArrowRight"].includes(e.key)) { e.preventDefault(); press(e.key) }
  else if (e.key.length === 1) { const k = norm(e.key); if (/^[a-z]$/.test(k)) press(k) }
});
$("sb").onclick = () => dlg("Estatísticas · " + MODES[M].name, "", "Fechar", () => { });
$("hb").onclick = () => dlg("Como jogar", '<p>Descubra a palavra em 6 tentativas (Singular), 7 (Dueto, 2 palavras) ou 9 (Quarteto, 4 palavras). Cada palpite vale para todos os tabuleiros.</p><div class="lg"><span class="lt ok">A</span>Letra certa no lugar certo</div><div class="lg"><span class="lt pre">B</span>Letra existe, mas em outro lugar</div><div class="lg"><span class="lt no">C</span>Letra não está na palavra</div><p>Toque em uma casa para escolher onde digitar. Use as setas ← → ou a barra de espaço para avançar.</p>', "Entendi", () => { }, { stats: false });
newGame(0);
