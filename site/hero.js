/* Intro card for visitors from X: who built this, key numbers, follow link. Hidden after the visitor closes it. */
(function () {
  try { if (localStorage.getItem("meller_hero_off") === "1") return; } catch (e) { /* private mode */ }
  var css = ".mh{margin:12px auto 4px;max-width:576px;box-sizing:border-box;width:calc(100% - 24px);padding:22px 18px 18px;border-radius:18px;position:relative;text-align:center;" +
    "background:linear-gradient(135deg,#eef3ff,#f6efff);color:#10202f;font-family:inherit}" +
    "[data-theme=dark] .mh{background:linear-gradient(135deg,#141c33,#1d1631);color:#e9eef8}" +
    ".mh h1{margin:0;font-size:34px;line-height:1.05;font-weight:800;letter-spacing:-.5px}" +
    ".mh p{margin:8px auto 0;max-width:520px;font-size:15px;line-height:1.45;opacity:.8}" +
    ".mh .n{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:18px 0 16px}" +
    ".mh .n b{display:block;font-size:22px;font-weight:800;font-variant-numeric:tabular-nums;color:#4b5bdc}" +
    "[data-theme=dark] .mh .n b{color:#8f9cff}" +
    ".mh .n span{display:block;font-size:11px;letter-spacing:.4px;text-transform:uppercase;opacity:.65;margin-top:2px}" +
    ".mh a.f{display:inline-block;padding:12px 22px;border-radius:999px;background:#10202f;color:#fff;font-weight:700;font-size:15px;text-decoration:none}" +
    "[data-theme=dark] .mh a.f{background:#fff;color:#10202f}" +
    ".mh .x{position:absolute;top:8px;right:10px;width:36px;height:36px;border:0;background:none;font-size:22px;color:inherit;opacity:.5;cursor:pointer}" +
    "@media(max-width:400px){.mh h1{font-size:28px}.mh .n b{font-size:18px}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var box = document.createElement("section"); box.className = "mh";
  box.innerHTML = '<button class="x" type="button" aria-label="Close">×</button>' +
    "<h1>I can't code.<br>Claude Code built my trading bot.</h1>" +
    "<p>Paper money only. Every trade it takes is on this page, wins and losses.</p>" +
    '<div class="n"><div><b id="mh-tr">…</b><span>trades</span></div><div><b id="mh-d">…</b><span>days live</span></div>' +
    "<div><b>126</b><span>coins</span></div><div><b>$0</b><span>servers</span></div></div>" +
    '<a class="f" href="https://x.com/meller_ai" target="_blank" rel="noopener">Follow the experiment on X</a>';
  var main = document.getElementById("main");
  if (!main) return;
  main.parentNode.insertBefore(box, main);
  box.querySelector(".x").addEventListener("click", function () {
    box.remove();
    try { localStorage.setItem("meller_hero_off", "1"); } catch (e) { /* private mode */ }
  });
  fetch("data.json?" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
    var s = d && d.setups;
    if (!s) return;
    var n = s.stats && s.stats.all && s.stats.all.closed;
    if (n) document.getElementById("mh-tr").textContent = Number(n).toLocaleString("en-US");
    if (s.live_since) {
      var a = Date.parse(s.live_since.slice(0, 10) + "T00:00:00Z"), now = new Date();
      var b = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
      document.getElementById("mh-d").textContent = String(Math.round((b - a) / 864e5) + 1);
    }
  }).catch(function () { /* numbers stay as dots */ });
})();
