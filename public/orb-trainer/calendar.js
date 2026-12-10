/* ORB Replay Trainer: date picker. Shows only dates we have data for. Exposes window.ORB_CAL.open(onPick). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  // Same ?v= as this script tag in index.html, so calendar.json busts with the page assets.
  var ASSET_V = (function () {
    var src = (document.currentScript && document.currentScript.src) || "";
    var m = /[?&]v=([^&#]+)/.exec(src);
    return m ? decodeURIComponent(m[1]) : "20261210a";
  })();
  function withV(u) { return u + (u.indexOf("?") >= 0 ? "&" : "?") + "v=" + encodeURIComponent(ASSET_V); }
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var cal = null, full = null, pool = "deep", ym = null, onPick = null, dlg = null, footDefault = null;
  var POOLS = { deep: "SPY", spx: "SPX" };

  function keys(p) { return Object.keys(cal[p]).sort(); }
  function lastYM(p) { var k = keys(p); var d = k[k.length - 1]; return { y: +d.slice(0, 4), m: +d.slice(5, 7) - 1 }; }
  function firstYM(p) { var d = keys(p)[0]; return { y: +d.slice(0, 4), m: +d.slice(5, 7) - 1 }; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(y, m, d) { return y + "-" + pad(m + 1) + "-" + pad(d); }
  function monthHas(p, y, m) { var pre = y + "-" + pad(m + 1); return keys(p).some(function (k) { return k.indexOf(pre) === 0; }); }
  function cmpYM(a, b) { return (a.y - b.y) * 12 + (a.m - b.m); }

  function build() {
    dlg = $("calDlg");
    footDefault = $("calFoot").textContent;
    $("calClose").addEventListener("click", close);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
    document.querySelectorAll("#calTabs [data-pool]").forEach(function (b) { b.addEventListener("click", function () { setPool(b.getAttribute("data-pool")); }); });
    $("calPrev").addEventListener("click", function () { step(-1); });
    $("calNext").addEventListener("click", function () { step(1); });
    $("calMonth").addEventListener("change", function () { ym = { y: ym.y, m: +$("calMonth").value }; draw(); });
    $("calYear").addEventListener("change", function () {
      var y = +$("calYear").value, m = ym.m;
      if (!monthHas(pool, y, m)) { for (var i = 0; i < 12; i++) if (monthHas(pool, y, i)) { m = i; break; } }
      ym = { y: y, m: m }; draw();
    });
    $("calGrid").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-id]"); if (!b) return;
      var pick = { id: b.getAttribute("data-id"), date: b.getAttribute("data-date"), pool: pool };
      close(); if (onPick) onPick(pick);
    });
  }
  // Move to the previous/next month that has data (so the SPY pool never shows an empty month).
  function step(dir) {
    var lo = firstYM(pool), hi = lastYM(pool), c = { y: ym.y, m: ym.m };
    for (var i = 0; i < 240; i++) {
      c.m += dir; if (c.m < 0) { c.m = 11; c.y--; } if (c.m > 11) { c.m = 0; c.y++; }
      if (cmpYM(c, lo) < 0 || cmpYM(c, hi) > 0) return;
      if (monthHas(pool, c.y, c.m)) { ym = c; draw(); return; }
    }
  }
  function setPool(p) { if (!cal[p]) return; pool = p; ym = lastYM(p); draw(); }
  function draw() {
    document.querySelectorAll("#calTabs [data-pool]").forEach(function (b) { var on = b.getAttribute("data-pool") === pool; b.setAttribute("aria-selected", on ? "true" : "false"); b.classList.toggle("on", on); });
    var ks = keys(pool), years = [];
    ks.forEach(function (k) { var y = +k.slice(0, 4); if (years.indexOf(y) < 0) years.push(y); });
    $("calYear").innerHTML = years.map(function (y) { return "<option value='" + y + "'" + (y === ym.y ? " selected" : "") + ">" + y + "</option>"; }).join("");
    $("calMonth").innerHTML = MONTHS.map(function (n, i) { var has = monthHas(pool, ym.y, i); return "<option value='" + i + "'" + (i === ym.m ? " selected" : "") + (has ? "" : " disabled") + ">" + n + (has ? "" : " (no data)") + "</option>"; }).join("");
    var lo = firstYM(pool), hi = lastYM(pool);
    $("calPrev").disabled = cmpYM(ym, lo) <= 0; $("calNext").disabled = cmpYM(ym, hi) >= 0;
    // Mon–Fri grid
    var first = new Date(Date.UTC(ym.y, ym.m, 1)), days = new Date(Date.UTC(ym.y, ym.m + 1, 0)).getUTCDate();
    var html = ["Mon", "Tue", "Wed", "Thu", "Fri"].map(function (d) { return "<div class='cal-wd'>" + d + "</div>"; }).join("");
    var wd = first.getUTCDay(); // 0 Sun
    var lead = wd === 0 || wd === 6 ? 0 : wd - 1, n = 0;
    for (var i = 0; i < lead; i++) html += "<div class='cal-blank'></div>";
    for (var d = 1; d <= days; d++) {
      var w = new Date(Date.UTC(ym.y, ym.m, d)).getUTCDay(); if (w === 0 || w === 6) continue;
      var k = iso(ym.y, ym.m, d), id = cal[pool][k];
      if (id) { n++; html += "<button type='button' class='cal-day' data-id='" + id + "' data-date='" + k + "' aria-label='" + k + "'>" + d + "</button>"; }
      else html += "<button type='button' class='cal-day off' disabled aria-label='" + k + " no data'>" + d + "</button>";
    }
    $("calGrid").innerHTML = html;
    $("calInfo").textContent = n + " playable day" + (n === 1 ? "" : "s") + " in " + MONTHS[ym.m] + " " + ym.y + " · " + POOLS[pool] + ": " + ks.length + " days, " + ks[0] + " to " + ks[ks.length - 1] + ".";
  }
  function close() { if (dlg && dlg.open) dlg.close(); }
  function open(cb, opt) {
    var startPool = typeof opt === "string" || opt == null ? opt : opt.pool;
    var source = opt && typeof opt === "object" ? opt.calendar : null;
    var tabs = opt && typeof opt === "object" ? opt.tabs : null;
    var foot = opt && typeof opt === "object" ? opt.foot : null;
    onPick = cb;
    var go = function (data) {
      cal = data;
      if (!dlg) build();
      document.querySelectorAll("#calTabs [data-pool]").forEach(function (b) {
        var show = !tabs || tabs.indexOf(b.getAttribute("data-pool")) >= 0;
        b.hidden = !show;
      });
      $("calFoot").textContent = foot || footDefault;
      pool = startPool && cal[startPool] ? startPool : (cal.deep ? "deep" : Object.keys(cal)[0]);
      ym = lastYM(pool); draw();
      if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute("open", "");
    };
    if (source) return go(source);
    if (full) return go(full);
    fetch(withV("data/calendar.json"), { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { full = j; go(full); })
      .catch(function (e) { alert("Couldn't load the calendar (" + e.message + ")."); });
  }
  window.ORB_CAL = { open: open };
})();
