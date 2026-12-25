/* ============================================================
   HULT alerts, gemensam kod för alla varianter i Streamlabs.
   Varje variant väljer själv typ och längd i sin lilla JS-snutt:
   window.HULT = { type: "sub", seconds: 12, test: 0 };
   ============================================================ */

// ── Konfiguration ────────────────────────────────────────────
var HULT           = window.HULT || {};
var TYPE           = HULT.type || "sub"; // sub, gift, community, donation, bits eller raid
var SIMPLE         = TYPE === "donation" || TYPE === "bits" || TYPE === "raid" || TYPE === "follow";
var ALERT_DURATION = Math.max(4, HULT.seconds || (SIMPLE ? 8 : 12)) * 1000;
var TEST_AMOUNT    = HULT.test || 0; // testa ett antal eller belopp
var TEST_MONTHS    = HULT.test || 0; // testa ett antal månader

var DOT_SIZE       = 1;     // storlek på prickarna, t.ex. 0.7 eller 1.5

var BASE = "https://raw.githubusercontent.com/playshult-dot/milstolpar/main/";
function asset(f) { return BASE + f; }

// ── Teman, färgerna är plockade ur dina wallpapers ───────────
var THEMES = {
  red:    { ac: "#ff4a37", line: "#ffd3cb", hot: "#ffe94d", ink: "#3b0612" },
  yellow: { ac: "#fcb636", line: "#fff0cf", hot: "#6dff5c", ink: "#461503" },
  green:  { ac: "#3bf54c", line: "#d3ffd0", hot: "#5fe9ff", ink: "#04301a" },
  cyan:   { ac: "#3a9fff", line: "#cdeeff", hot: "#e05cff", ink: "#041c4d" },
  purple: { ac: "#6a38ff", line: "#d9cdff", hot: "#ff6fd0", ink: "#13064a" },
  pink:   { ac: "#dc3aff", line: "#f6d0fb", hot: "#ff7a5c", ink: "#2d0548" },
  donation: { ac: "#fcb636", line: "#fff0cf", hot: "#6dff5c", ink: "#000000", bg: "yellow" },
  follow: { ac: "#3a9fff", line: "#cdeeff", hot: "#ff4263", ink: "#041c4d", bg: "cyan" },
  raid:   { ac: "#9146ff", line: "#ffffff", hot: "#9146ff", ink: "#000000", bg: "purple" }, // Twitch-lila och svart
  silver: { ac: "#a9adb5", line: "#ffffff", hot: "#6fd0ff", ink: "#1b1d24", bg: "cyan" }
};

// ── Milstolpar (spark = ikonens stjärnor: x %, y %, vinkel, storlek %, glöd) ───────────────────────────────────────────────
var TIERS = [
  { min:  1, img: "1%20maned.png", theme: "red" },
  { min:  2, img: "2%20maned.png", theme: "silver" },
  { min:  3, img: "3%20maned.png", theme: "purple" },
  { min:  6, img: "6%20maned.png", theme: "yellow",
    spark: [[25.8, 54.2, 28.5, 21, "#fff3b0"], [68.4, 44.6, 9, 21, "#fff3b0"]] },
  { min:  9, img: "9%20maned.png", theme: "green" },
  { min: 12, img: "1%20ar.png",    theme: "cyan",   burst: 90,
    spark: [[46, 44.6, 9, 16, "#2ab4ff"], [73.6, 28, 9, 16, "#2ab4ff"], [29.4, 65, 9, 16, "#2ab4ff"], [73.6, 67.2, 9, 16, "#2ab4ff"]] },
  { min: 18, img: "1.5%20ar.png",  theme: "purple", burst: 90,
    spark: [[21.8, 27, 24, 15, "#2ab4ff"], [82.4, 19.2, 9, 17, "#ffffff"], [40.6, 69.4, 24, 16, "#ffffff"]] },
  { min: 24, img: "2%20ar.png",    theme: "pink",   burst: 120,
    spark: [[38.4, 31.2, 9, 16, "#ff4fb0"], [26.8, 81.2, 24, 16, "#2ab4ff"], [77.8, 72.6, 24, 16, "#ff4fb0"]] },
  { min: 36, img: "3%20ar.png",    theme: "pink",   burst: 190, rainbow: true,
    spark: [[21.8, 27, 24, 15, "#2ab4ff"], [82.4, 19.2, 9, 17, "#ffffff"], [40.6, 69.4, 24, 16, "#ffffff"], [44, 44.2, 9, 14, "#ffffff"], [71.8, 66.8, 9, 15, "#ffffff"]] }
];

// ── Community gift, trappas upp ──────────────────────────────
var GIFTS = [
  { min:  1, theme: "pink" },
  { min:  5, theme: "purple", burst: 90 },
  { min: 10, theme: "red",    burst: 130 },
  { min: 25, theme: "pink",   burst: 240, rainbow: true }
];

// ── Ikoner, ritade i samma stil som H:t ──────────────────────
function gemIcon(a, b, c, d) {
  return '<path class="o" d="M30 18H70L90 42L50 90L10 42Z"/>' +
    '<path fill="' + b + '" d="M30 18H70L90 42L50 90L10 42Z"/>' +
    '<path fill="' + a + '" d="M30 18L34 42H10ZM50 18L34 42H66Z"/><path fill="' + c + '" d="M70 18L90 42H66ZM10 42H34L50 90Z"/>' +
    '<path fill="' + d + '" d="M90 42H66L50 90Z"/><path fill="' + a + '" opacity=".55" d="M34 42H50V90Z"/>' +
    '<path fill="#fff" d="M31 21.5H47L45 25H33L19 39.5H15Z"/>' +
    '<path class="l" d="M10 42H90M30 18L34 42L50 18L66 42L70 18M34 42L50 90L66 42"/>';
}
// ── Donation, bits och raid: en liten, enkel alert ───────────
// burst = antal prickar. Raid har inga.
var DONATIONS = [
  { min:    0, theme: "donation", burst: 40 },
  { min:  250, theme: "donation", burst: 80 },
  { min: 1000, theme: "donation", burst: 140 }
];
// Animerade bits från Tenor. Byt adressen i gif om du vill ha andra.
// Laddar den inte används Twitchs egen gif, och sist den ritade ädelstenen (gem)
var TENOR = "https://media.tenor.com/";
var CHEER_GIF = "https://d3aqoihi2n8ty8.cloudfront.net/actions/cheer/dark/animated/";
var BITS = [
  { min:     1, theme: "silver", burst: 20,  gif: TENOR + "NdtjZXilqeEAAAAj/cheer1-twitch.gif", gem: ["#f4f6fa", "#c3c9d6", "#949db0", "#6d768a"] },
  { min:   100, theme: "purple", burst: 40,  gif: TENOR + "izJVS6Wb-lYAAAAj/bits.gif", gem: ["#e9d0ff", "#b66bff", "#8a35ea", "#5f16b8"] },
  { min:  1000, theme: "green",  burst: 70,  gif: TENOR + "ml0XFsCUgxwAAAAj/twitch-rpx-syria.gif", gem: ["#c4ffef", "#2fe6b4", "#0fb58c", "#06806a"] },
  { min:  5000, theme: "cyan",   burst: 100, gif: TENOR + "pT6HQx4wIogAAAAj/twitch-rpx-syria.gif", gem: ["#c9f0ff", "#3fb4ff", "#1682ee", "#0b55b8"] },
  { min: 10000, theme: "red",    burst: 140, gif: TENOR + "cxAQToMOeykAAAAj/twitch-rpx-syria.gif", gem: ["#ffd0c9", "#ff5a4d", "#e02a30", "#a30f25"] }
];
// Hjärtat till follow
var HEART = '<g transform="translate(-1 -1.5) scale(3.19)"><defs><linearGradient id="hG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8fa6"/><stop offset=".5" stop-color="#ff3f62"/><stop offset="1" stop-color="#c9143f"/></linearGradient><clipPath id="hC"><path d="M16 26.2C8.6 20.8 4.6 16.6 4.6 11.9C4.6 8.3 7.2 5.9 10.3 5.9C12.7 5.9 14.8 7.2 16 9.3C17.2 7.2 19.3 5.9 21.7 5.9C24.8 5.9 27.4 8.3 27.4 11.9C27.4 16.6 23.4 20.8 16 26.2Z"/></clipPath></defs>' +
  '<path d="M16 26.2C8.6 20.8 4.6 16.6 4.6 11.9C4.6 8.3 7.2 5.9 10.3 5.9C12.7 5.9 14.8 7.2 16 9.3C17.2 7.2 19.3 5.9 21.7 5.9C24.8 5.9 27.4 8.3 27.4 11.9C27.4 16.6 23.4 20.8 16 26.2Z" fill="#041c4d" stroke="#041c4d" stroke-width="5.4" stroke-linejoin="round"/><path d="M16 26.2C8.6 20.8 4.6 16.6 4.6 11.9C4.6 8.3 7.2 5.9 10.3 5.9C12.7 5.9 14.8 7.2 16 9.3C17.2 7.2 19.3 5.9 21.7 5.9C24.8 5.9 27.4 8.3 27.4 11.9C27.4 16.6 23.4 20.8 16 26.2Z" fill="url(#hG)" stroke="#ff3f62" stroke-width="1.6" stroke-linejoin="round"/>' +
  '<path d="M28 8C29 17 22 23 13 25L18 30L32 20Z" fill="#a80d33" opacity=".5" clip-path="url(#hC)"/><path d="M8 12.6C7.8 10.3 9 8.9 10.9 8.7" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>';

var BITS_MESSAGE = true; // false = visa inte tittarens meddelande vid bits

// ── Hjälpfunktioner ──────────────────────────────────────────
function $(id) { return document.getElementById(id); }
function text(id) { return $(id) ? $(id).textContent.trim() : ""; }
function pick(list, n) {
  var r = list[0];
  list.forEach(function(x) { if (x.min <= n) r = x; });
  return r;
}
function monthLabel(n) {
  if (n === 1) return "1 MÅNAD";
  if (n === 18) return "1,5 ÅR";
  if (n % 12 === 0) return (n / 12) + " ÅR";
  return n + " MÅNADER";
}

function spaced(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, " "); }

// "kr1,234.50" och "1 234,50 kr" blir båda 1234.5
function toNumber(s) {
  s = s.replace(/[^\d.,]/g, "").replace(/^[.,]+|[.,]+$/g, "");
  var dec = s.match(/[.,](\d{1,2})$/), whole = dec ? s.slice(0, -dec[0].length) : s;
  return parseFloat(whole.replace(/[.,]/g, "") + (dec ? "." + dec[1] : "")) || 0;
}

// Svenska kronor skrivs "50 kr", andra valutor visas som Streamlabs skickar dem
function money(s) {
  if (!/kr|sek/i.test(s)) return s;
  var n = toNumber(s), whole = Math.floor(n), ore = Math.round((n - whole) * 100);
  return spaced(whole) + (ore ? "," + (ore < 10 ? "0" : "") + ore : "") + " kr";
}

function message() {
  var el = $("d-userMessage");
  if (!el || el.textContent.indexOf("{userMessage") !== -1) return null;
  return el.textContent.trim() || el.querySelector("img") ? el : null;
}

// Krymper långa namn så de får plats
function fitName() {
  var el = $("nt"), size = TYPE === "follow" ? 25 : 50, room = TYPE === "follow" ? 330 : 540, min = size * .5;
  el.style.fontSize = size + "px";
  while (el.offsetWidth > room && size > min) { size -= 1; el.style.fontSize = size + "px"; }
}

// Samma stjärna som i ikonerna: 8 långa nålar, 8 korta och en rund kärna
function starPath() {
  var d = "";
  for (var i = 0; i < 16; i++) {
    var a = i * Math.PI / 8, len = i % 2 ? 40 : 98, w = i % 2 ? 3 : 4, x = Math.cos(a), y = Math.sin(a);
    d += "M" + (-y * w).toFixed(1) + " " + (x * w).toFixed(1) + "L" + (x * len).toFixed(1) + " " + (y * len).toFixed(1) +
         "L" + (y * w).toFixed(1) + " " + (-x * w).toFixed(1) + "Z";
  }
  return d;
}

// Ligger exakt ovanpå ikonens egna stjärnor och får dem att blixtra till
function makeSparkles(list) {
  var d = starPath();
  $("tws").innerHTML = (list || []).map(function(p, i) {
    return '<div class="tw" style="left:' + p[0] + "%;top:" + p[1] + "%;width:" + p[3] * 2 + "%;height:" + p[3] * 2 +
      "%;margin:-" + p[3] + "% 0 0 -" + p[3] + "%;--t:" + (2.6 + (i * .37) % 1.1).toFixed(2) +
      "s;--d:" + (.7 + i * .5).toFixed(2) + 's"><svg viewBox="-100 -100 200 200">' +
      '<defs><radialGradient id="g' + i + '"><stop offset="0" stop-color="' + p[4] + '" stop-opacity=".9"/>' +
      '<stop offset="1" stop-color="' + p[4] + '" stop-opacity="0"/></radialGradient></defs>' +
      '<circle r="34" fill="url(#g' + i + ')"/><g transform="rotate(' + p[2] + ')" stroke-linejoin="round">' +
      '<path d="' + d + '" fill="none" stroke="' + p[4] + '" stroke-width="9" opacity=".16"/>' +
      '<path d="' + d + '" fill="none" stroke="' + p[4] + '" stroke-width="4" opacity=".3"/>' +
      '<path d="' + d + '" fill="#fff"/></g><circle r="11" fill="#fff"/></svg></div>';
  }).join("");
}

// ── Stjärnstoft: små lysande prickar som sprids ut och svävar ─
function glowDot(color) {
  var cv = document.createElement("canvas"), c = cv.getContext("2d"), n = parseInt(color.slice(1), 16);
  var rgb = (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255);
  cv.width = cv.height = 64;
  var g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "#fff");
  g.addColorStop(.14, "#fff");
  g.addColorStop(.24, "rgba(" + rgb + ",.85)");
  g.addColorStop(.5, "rgba(" + rgb + ",.22)");
  g.addColorStop(1, "rgba(" + rgb + ",0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  return cv;
}

function burst(n, th, rainbow) {
  if (!n) return;
  var cv = $("fx"), c = cv.getContext("2d"), W = cv.width = innerWidth, H = cv.height = innerHeight;
  var z = parseFloat(getComputedStyle(document.querySelector(".stage")).zoom) || 1;
  var colors = rainbow ? RAINBOW.map(function(k) { return THEMES[k].ac; }) : [th.ac, th.hot, th.line];
  var dots = colors.concat("#ffffff").map(glowDot), parts = [], last = 0;
  var ox = W / 2, oy = 98 * z;

  for (var i = 0; i < n; i++) {
    var a = Math.random() * Math.PI * 2, v = 90 + Math.pow(Math.random(), .7) * 1150, big = Math.random();
    parts.push({ x: 0, y: 0, vx: Math.cos(a) * v * 1.35, vy: Math.sin(a) * v * .8 + 60,
      img: dots[i % dots.length],
      // Mest pyttesmå prickar, några få större
      s: DOT_SIZE * (big > .93 ? 15 + Math.random() * 8 : big > .6 ? 8 + Math.random() * 5 : 4 + Math.random() * 3),
      sway: Math.random() * 6.3, tw: 2 + Math.random() * 5,
      t: -Math.random() * .25, life: 2 + Math.random() * 2.6 });
  }
  function frame(now) {
    var dt = last ? Math.min((now - last) / 1000, .05) : 0, alive = false;
    last = now;
    c.clearRect(0, 0, W, H);
    parts.forEach(function(p) {
      p.t += dt;
      if (p.t >= p.life) return;
      alive = true;
      if (p.t < 0) return;
      // Snabbt ut, bromsar in och svävar sedan sakta
      var drag = Math.exp(-2.9 * dt);
      p.vx *= drag; p.vy *= drag;
      p.x += (p.vx + Math.sin(p.t * 1.3 + p.sway) * 9) * dt;
      p.y += (p.vy + Math.cos(p.t * 1.1 + p.sway) * 7 - 5) * dt;
      var k = Math.min(1, p.t / .15) * Math.min(1, (p.life - p.t) / .9);
      var r = p.s * z * k * (.8 + .2 * Math.sin(p.t * p.tw + p.sway));
      c.globalAlpha = .7 + .3 * Math.sin(p.t * p.tw + p.sway);
      c.drawImage(p.img, ox + p.x * z - r, oy + p.y * z - r, r * 2, r * 2);
    });
    if (alive) requestAnimationFrame(frame); else c.clearRect(0, 0, W, H);
  }
  requestAnimationFrame(frame);
}

// ── Färgskifte för 3 år och 25+ subs, tonar mellan dina wallpapers ─
var RAINBOW = ["pink", "red", "yellow", "green", "cyan", "purple"];

function setColors(th) {
  ["ac", "line", "hot", "ink"].forEach(function(k) { document.body.style.setProperty("--" + k, th[k]); });
}

function rainbowBg(visible) {
  var bg = $("bg"), step = visible / RAINBOW.length;
  RAINBOW.slice(1).forEach(function(k, i) {
    var l = document.createElement("div");
    l.className = "layer";
    l.style.backgroundImage = 'url("' + asset("alert-bg-" + k + ".jpg") + '")';
    bg.appendChild(l);
    later(function() { l.style.opacity = 1; setColors(THEMES[k]); }, step * (i + 1) - 300);
  });
}

// Rensar det som kan ligga kvar från förra alerten
(window.HULT_TIMERS || []).forEach(clearTimeout);
window.HULT_TIMERS = [];
document.body.classList.remove("enter", "exit");
function later(fn, ms) { window.HULT_TIMERS.push(setTimeout(fn, ms)); }

// ── Visa alert ───────────────────────────────────────────────
function show(o) {
  var th = THEMES[o.look.theme], s = document.body.style;
  setColors(th);
  $("bg").style.backgroundImage = 'url("' + asset("alert-bg-" + (th.bg || o.look.theme) + ".jpg") + '")';
  $("aw").classList.toggle("silver", o.look.theme === "silver");
  $("aw").classList.toggle("rainbow", !!o.look.rainbow);

  function drawn(svg) {
    $("lw").classList.add("has-svg");
    $("ic").innerHTML = '<svg viewBox="0 0 100 100">' + svg + "</svg>";
  }
  if (o.svg) drawn(o.svg);
  $("aw").classList.toggle("compact", !!o.compact);
  $("aw").classList.toggle("gif", TYPE === "bits");
  $("aw").classList.toggle("wide", TYPE === "raid");
  $("aw").classList.toggle("follow", TYPE === "follow");
  $("li").onerror = function() {
    if (o.img2) { $("li").src = o.img2; o.img2 = null; }
    else if (o.backup) drawn(o.backup); else $("lw").classList.add("no-img"); };
  if (o.img) $("li").src = o.img;

  $("sl").textContent = o.label || "";
  $("mt").textContent = o.bottom;
  $("mt").setAttribute("data-text", o.bottom);
  $("nt").setAttribute("data-text", o.name);
  if (o.compact) {
    ["edge", "fill"].forEach(function(cls, n) {
      var layer = n ? $("nt").firstElementChild.nextElementSibling : $("nt").firstElementChild;
      if (!layer) layer = $("nt").appendChild(document.createElement("span"));
      layer.className = cls;
      Array.from(o.name).forEach(function(ch, i) {
        var l = document.createElement("i");
        l.textContent = ch;
        l.style.setProperty("--i", i);
        layer.appendChild(l);
      });
    });
  } else {
    $("nt").firstElementChild.textContent = o.name;
  }
  fitName();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitName);
  makeSparkles(o.spark || o.look.spark);

  // Tittarens meddelande, med emotes om Streamlabs skickar med dem
  if (o.message) {
    while (o.message.firstChild) $("msg").appendChild(o.message.firstChild);
    $("msg").style.display = "";
  }

  var visible = ALERT_DURATION - 900;
  if (o.look.rainbow) rainbowBg(visible);
  s.setProperty("--dur", visible / 1000 + "s");
  later(function() { document.body.classList.add("enter"); }, 100);
  later(function() { burst(o.look.burst, th, o.look.rainbow); }, 420);
  later(function() {
    document.body.classList.remove("enter");
    document.body.classList.add("exit");
  }, 100 + visible);
}

// ── Vänta tills Streamlabs har fyllt i variablerna ───────────
var tries = 0;
function start() {
  // Bara variablerna som alerten måste ha, övriga får saknas
  var need = { sub: ["name", "months"], gift: ["gifter"], community: ["gifter", "amount"],
               donation: ["name", "amount"], bits: ["name", "amount"], raid: ["name", "count"], follow: ["name"] }[TYPE];
  var waiting = need.some(function(k) { return text("d-" + k).indexOf("{") !== -1; });
  if (waiting && tries++ < 60) { setTimeout(start, 50); return; }

  // Ej ifylld variabel räknas som tom
  function val(id) { var v = text(id); return v.indexOf("{") === -1 ? v : ""; }

  if (TYPE === "sub") {
    var m = TEST_MONTHS || parseInt(val("d-months")) || 1, tier = pick(TIERS, m);
    show({ look: tier, img: asset(tier.img), label: m > 1 ? "RESUB" : "NY SUB",
           name: val("d-name") || "Okänd", bottom: monthLabel(m) });
  } else if (TYPE === "gift") {
    var from = val("d-gifter") || "Anonym", to = val("d-name");
    show({ look: GIFTS[0], img: asset("alert-present-pink.png"), label: "GIFT SUB", name: from,
           bottom: to && to !== from ? "till " + to : "1 SUB" });
  } else if (TYPE === "donation") {
    var sum = TEST_AMOUNT || toNumber(val("d-amount"));
    show({ compact: true, look: pick(DONATIONS, sum), img: asset("alert-money.png"), name: val("d-name") || "Anonym",
           bottom: "donerade " + (TEST_AMOUNT ? TEST_AMOUNT + " kr" : money(val("d-amount"))) });
  } else if (TYPE === "bits") {
    var bits = TEST_AMOUNT || toNumber(val("d-amount")) || 1, lvl = pick(BITS, bits);
    show({ compact: true, look: lvl, img: lvl.gif, img2: CHEER_GIF + lvl.min + "/4.gif", backup: gemIcon.apply(null, lvl.gem),
           name: val("d-name") || "Anonym", bottom: "cheerade " + spaced(bits) + (bits === 1 ? " bit" : " bits"),
           message: BITS_MESSAGE ? message() : null });
  } else if (TYPE === "follow") {
    show({ compact: true, look: { theme: "follow", burst: 0 }, svg: HEART, name: val("d-name") || "Okänd", bottom: "följer" });
  } else if (TYPE === "raid") {
    var crew = TEST_AMOUNT || toNumber(val("d-count"));
    show({ compact: true, look: { theme: "raid", burst: 0 }, img: asset("alert-raid.gif"), name: val("d-name") || "Okänd",
           bottom: "raidar med " + spaced(crew) + " tittare" });
  } else {
    var n = TEST_AMOUNT || parseInt(val("d-amount")) || 1;
    var look = pick(GIFTS, n);
    show({ look: look, img: asset("alert-present-" + look.theme + ".png"), label: "COMMUNITY GIFT",
           name: val("d-gifter") || "Anonym", bottom: n + (n === 1 ? " SUB" : " SUBS") });
  }
}
document.querySelector(".stage").style.visibility = "visible";
start();
