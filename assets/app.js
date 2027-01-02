(function () {
  "use strict";

  var ALL = window.SERIES || {};
  var ORDER = (window.SERIES_ORDER || Object.keys(ALL)).slice().sort(function (a, b) {
    return (ALL[a].navOrder || 99) - (ALL[b].navOrder || 99);
  });
  var page = document.body.getAttribute("data-page");
  // Records pages are club-wide (records-*.html): ?series=<id> shows one series, otherwise All Time.
  var RECORD_PAGES = /^(records|teamrecords|champions|teamtitles|milestones|seasonms|onthisday|seasoncal|tracks|rivalries|awards|driver|compare|team)$/;
  var REC = { records: "records-drivers.html", teamrecords: "records-teams.html", champions: "records-titles.html", teamtitles: "records-teamtitles.html", milestones: "records-milestones.html", seasonms: "season-milestones.html", onthisday: "on-this-day.html", seasoncal: "season-calendar.html", tracks: "tracks.html", rivalries: "records-rivalries.html", awards: "records-awards.html" };
  var wantSeries = RECORD_PAGES.test(page) ? new URLSearchParams(location.search).get("series") : null;
  var BASE = (wantSeries && ALL[wantSeries] && !ALL[wantSeries].group ? ALL[wantSeries] : null) || ALL[document.body.getAttribute("data-series")] || ALL[ORDER[0]];
  var groupOf = function (x) { return x.group || x.id; };
  // Every season of this series (current + archived), newest first.
  var SEASONS = Object.keys(ALL).map(function (k) { return ALL[k]; })
    .filter(function (x) { return groupOf(x) === groupOf(BASE); })
    .sort(function (a, b) { return (b.season || 0) - (a.season || 0); });
  var wanted = new URLSearchParams(location.search).get("season");
  var S = SEASONS.filter(function (x) { return wanted && String(x.season) === wanted; })[0] || BASE;
  var seasonQuery = function (x) { return x === BASE || !x.season ? "" : "?season=" + x.season; };
  var SCOPE_ALL = RECORD_PAGES.test(page) && BASE.id !== wantSeries;
  var recQuery = SCOPE_ALL ? "" : "?series=" + BASE.id;
  var baseOf = function (x) { return ALL[groupOf(x)] || x; };
  var SHORT = function (x) { return ({ "Tuesday Series": "Tuesday", "Narly Cup": "Narly", "WJF Trophy": "WJF" })[x.navLabel] || x.navLabel; };
  var LABEL = SCOPE_ALL ? "All Time" : BASE.navLabel;
  var RSEASONS = SCOPE_ALL ? Object.keys(ALL).map(function (k) { return ALL[k]; }).sort(function (a, b) {
    return (b.season || 0) - (a.season || 0) || (baseOf(a).navOrder || 99) - (baseOf(b).navOrder || 99);
  }) : SEASONS;
  var uniq = function (l) { return l.filter(function (v, i) { return l.indexOf(v) === i; }); };

  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var team = function (k) { return S.teams[k] || { name: k, colour: "#8C939D" }; };
  var car = function (k) { return S.cars[k] || ""; };
  var LOBBY = { Blue: "#4C8DFF", Red: "#F0524A" };
  var bar = function (c) { return '<span class="bar" style="background:' + c + '"></span>'; };
  var dot = function (c) { return '<span class="dot" style="background:' + c + '"></span>'; };
  // Lap times are compared as numbers (seconds), never as text.
  var secs = function (t) {
    var m = /^(\d+):(\d+(?:\.\d+)?)$/.exec(t || "");
    return m ? Number(m[1]) * 60 + Number(m[2]) : Infinity;
  };
  var $ = function (id) { return document.getElementById(id); };
  // Driver name linking to their profile page.
  var tlink = function (n, label) { return '<a class="plink" href="team.html?name=' + encodeURIComponent(n) + '">' + esc(label || n) + "</a>"; };
  var plink = function (n) { return '<a class="plink" href="driver.html?name=' + encodeURIComponent(n) + '">' + esc(n) + "</a>"; };

  function pill(label, pressed, attrs, colour) {
    return '<button type="button" class="pill" aria-pressed="' + (pressed ? "true" : "false") + '" ' + attrs + ">" +
      (colour ? dot(colour) : "") + esc(label) + "</button>";
  }

  function readHash() {
    var out = {};
    location.hash.replace(/^#/, "").split("&").forEach(function (p) {
      var kv = p.split("=");
      if (kv[0]) out[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || "");
    });
    return out;
  }
  function writeHash(state) {
    var parts = [];
    Object.keys(state).forEach(function (k) {
      if (state[k] && state[k] !== "all") parts.push(k + "=" + encodeURIComponent(state[k]));
    });
    history.replaceState(null, "", parts.length ? "#" + parts.join("&") : location.pathname + location.search);
  }

  /* ---------------- Navigation ---------------- */
  function renderNav() {
    if (page === "home") {
      $("seriesNav").innerHTML = '<a href="index.html" aria-current="page">Home</a>' + ORDER.map(function (id) { return '<a href="' + ALL[id].pages.results + '">' + esc(ALL[id].navLabel) + "</a>"; }).join("");
      return;
    }
    $("seriesNav").innerHTML = '<a href="index.html">Home</a>' + ORDER.map(function (id) {
      var x = ALL[id];
      return '<a href="' + x.pages.results + '"' + (!RECORD_PAGES.test(page) && id === groupOf(S) ? ' aria-current="page"' : "") + ">" + esc(x.navLabel) + "</a>";
    }).join("");
    // An archived season without race results links back to the current season's results.
    // Two rows: results and standings first, then the records pages.
    if (RECORD_PAGES.test(page)) {
      // Records section: its own tabs; Teams' Titles is shown once team championship data exists.
      $("pageNav").innerHTML = [["records", "Driver Records"], ["teamrecords", "Team Records"], ["champions", "Drivers' Titles"], ["teamtitles", "Teams' Titles"], ["milestones", "Milestones"], ["tracks", "Tracks"], ["rivalries", "Rivalries"], ["awards", "Awards"]].map(function (t) {
        return '<a href="' + REC[t[0]] + (t[0] === "seasoncal" || t[0] === "tracks" || t[0] === "rivalries" || t[0] === "awards" ? "" : recQuery) + '"' + (t[0] === page ? ' aria-current="page"' : "") + ">" + t[1] + "</a>";
      }).join("");
      $("pageNav").hidden = true; // records pages are reached from the main menu (Matthew, 14 Dec)
    }
    // Series pages: current-season race results and championship standings only.
    var tabs = RECORD_PAGES.test(page) ? [] : [["results", "Race Results"], ["championship", '<span class="tab-long">Championship </span>Standings'], ["calendar", "Calendar"]].filter(function (t) { return S.pages[t[0]] || BASE.pages[t[0]]; });
    if (!RECORD_PAGES.test(page)) $("pageNav").innerHTML = tabs.length > 1 ? tabs.map(function (t) {
      var href = S.pages[t[0]] ? S.pages[t[0]] + (t[0] === "calendar" ? "" : seasonQuery(S)) : BASE.pages[t[0]];
      return '<a href="' + href + '"' + (t[0] === page ? ' aria-current="page"' : "") + ">" + t[1] + "</a>";
    }).join("") : "";
    if (!RECORD_PAGES.test(page) && tabs.length < 2) $("pageNav").hidden = true;

    // Records pages: All Time / Tuesday / Narly / WJF picker.
    if (RECORD_PAGES.test(page) && page !== "seasoncal" && page !== "seasonms" && page !== "onthisday" && page !== "tracks" && page !== "rivalries" && page !== "awards" && page !== "driver" && page !== "compare" && page !== "team") {
      var sp = $("scopePicker");
      if (!sp) {
        sp = document.createElement("div"); sp.id = "scopePicker"; sp.className = "pills scope";
        sp.setAttribute("role", "group"); sp.setAttribute("aria-label", "Records for");
        $("pageNav").parentNode.insertBefore(sp, $("pageNav").nextSibling);
      }
      sp.innerHTML = '<a class="pill" href="' + REC[page] + '"' + (SCOPE_ALL ? ' aria-current="page"' : "") + ">All Time</a>" +
        ORDER.map(function (id) {
          return '<a class="pill" href="' + REC[page] + "?series=" + id + '"' + (!SCOPE_ALL && id === groupOf(BASE) ? ' aria-current="page"' : "") + ">" + esc(SHORT(ALL[id])) + "</a>";
        }).join("");
    }

    // Season picker: only when this series has more than one season on this page type.
    var box = $("seasons");
    if (box) {
      var list = SEASONS.filter(function (x) { return x.pages[page]; });
      var champName = function (x) { return (x.title || "").replace(/\s*Season \d+\s*/, " ").trim(); };
      box.innerHTML = list.length > 1 ? '<label class="label" for="seasonSelect">Season</label>' +
        '<span class="selectwrap"><span class="selectshown" id="seasonShown" aria-hidden="true">Season ' + S.season + (S === BASE && !S.final ? " · current" : "") + '</span><select id="seasonSelect" class="select" aria-label="Season">' + list.map(function (x) {
          return '<option value="' + x.season + '"' + (x === S ? " selected" : "") + ">Season " + x.season +
            (x === BASE && !x.final ? " · current" : "") + (champName(x) ? " · " + esc(champName(x)) : "") + "</option>";
        }).join("") + "</select></span>" : "";
      box.hidden = list.length < 2;
      var sel = $("seasonSelect");
      if (sel) sel.addEventListener("change", function () {
        var next = SEASONS.filter(function (x) { return String(x.season) === sel.value; })[0];
        if (!next || next === S) return;
        S = next;
        try { history.replaceState(null, "", location.pathname + seasonQuery(S)); } catch (e) {}
        renderNav();
        if (page === "championship") championshipPage();
        var f = $("seasonSelect"); if (f) f.focus();
      });
    }
  }

  /* ---------------- Race results page ---------------- */
  // Provisional note (pending stewards' reviews): series data `provisional: { rounds: [5], text }` – shown on those rounds' results and on the current standings.
  function provNote(show) {
    var box = $("provNote"), eb = $("eyebrow");
    if (!show) { if (box) box.hidden = true; return; }
    if (!box && eb) { box = document.createElement("div"); box.id = "provNote"; box.className = "provnote"; eb.parentNode.insertBefore(box, eb); }
    if (!box) return;
    box.hidden = false;
    box.innerHTML = "<b>Provisional</b><span>" + esc(S.provisional.text || "All results are pending any stewards\u2019 reviews") + "</span>";
  }
  /* Career milestones reached in each race (for the podium on round results): wins, podiums and starts, counted in race order
     (season, round, then Tuesday / Narly / WJF) – the same counts as Driver Records. */
  var MS_CACHE = null;
  function raceMilestones() {
    if (MS_CACHE) return MS_CACHE;
    var races = [];
    Object.keys(ALL).map(function (k) { return ALL[k]; }).forEach(function (x) {
      var season = x.season || 18, gid = groupOf(x);
      if (x.standingsFormat === "archive") {
        if (!x.standings) return;
        var n = 0; x.standings.forEach(function (r) { n = Math.max(n, (r[3] || []).length); });
        for (var i = 0; i < n; i++) {
          var ev = [];
          x.standings.forEach(function (r) {
            var v = String((r[3] || [])[i] == null ? "" : r[3][i]);
            if (!(/^\d/.test(v) || v === "RGQ" || v === "DNF" || v === "CC" || v === "DQ")) return;
            ev.push([r[1], /p1$/.test(v), /p[123]$/.test(v)]);
          });
          races.push({ season: season, round: i + 1, gid: gid, ev: ev });
        }
      } else if (x.rounds) {
        x.rounds.forEach(function (rd) {
          var ev = [], k = 0;
          rd.rows.forEach(function (r) {
            if (r[4] === "DNS") return;
            var cls = r[8] === "c" || r[8] === "l"; if (cls) k++;
            ev.push([r[0], cls && k === 1, cls && k <= 3]);
          });
          races.push({ season: season, round: rd.no, gid: gid, cur: true, ev: ev });
        });
      }
    });
    races.sort(function (a, b) { return a.season - b.season || a.round - b.round || ORDER.indexOf(a.gid) - ORDER.indexOf(b.gid); });
    var c = {}, out = {};
    var ord = function (n) { return n + (n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th"); };
    var big = function (n) { return n === 10 || n % 25 === 0; };
    races.forEach(function (r) {
      r.ev.forEach(function (e) {
        var d = c[e[0]] = c[e[0]] || { st: 0, w: 0, pd: 0, sw: {} };
        d.st++; if (e[1]) { d.w++; d.sw[r.gid] = (d.sw[r.gid] || 0) + 1; } if (e[2]) d.pd++;
        if (!r.cur) return;
        var notes = [];
        if (e[1]) {
          if (d.w === 1) notes.push("First career win");
          else if (big(d.w)) notes.push(ord(d.w) + " career win");
          else if (d.sw[r.gid] === 1) notes.push("First " + ALL[r.gid].navLabel + " win");
        } else if (e[2]) {
          if (d.pd === 1) notes.push("First career podium");
        }
        if (e[2] && d.pd > 1 && big(d.pd) && !(e[1] && d.w === 1)) notes.push(ord(d.pd) + " career podium");
        if (d.st === 50 || d.st % 100 === 0) notes.push(ord(d.st) + " career start");
        if (notes.length) out[r.gid + "|" + r.round + "|" + e[0]] = notes;
      });
    });
    MS_CACHE = out;
    return out;
  }

  function resultsPage() {
    var h = readHash();
    var last = S.rounds[S.rounds.length - 1].no;
    var state = { round: Number(h.round) || last, lobby: h.lobby || "all", team: h.team || "all" };
    var cols = S.hasLobbies ? 8 : 7;

    $("head").innerHTML = "<tr>" +
      '<th scope="col">Pos</th><th scope="col">Driver / Team</th>' +
      (S.hasLobbies ? '<th scope="col">Lobby</th>' : "") +
      '<th scope="col">Car</th><th scope="col" class="r">Race time</th><th scope="col" class="r">To leader</th>' +
      '<th scope="col" class="r">To car ahead</th><th scope="col" class="r">Best lap</th></tr>';

    $("notes").innerHTML =
      '<span class="key"><span class="fl" style="font-size:12px">0:00.000</span>Fastest lap of the race</span>' +
      "<span>Gaps in seconds, as listed in the results</span>" +
      (S.resultNotes || []).map(function (n) { return "<span>" + esc(n) + "</span>"; }).join("") +
      "<span>Positions are overall, even when filtered</span>";
    $("source").textContent = S.source || "";

    function render() {
      var R = S.rounds.filter(function (r) { return r.no === state.round; })[0] || S.rounds[S.rounds.length - 1];
      state.round = R.no;

      var all = R.rows.map(function (x, i) {
        return { pos: i + 1, driver: x[0], tk: x[1], lobby: x[2], car: car(x[3]), time: x[4], toLeader: x[5], toAhead: x[6], best: x[7], status: x[8] };
      });
      var lobbies = S.hasLobbies ? ["Blue", "Red"].filter(function (l) { return all.some(function (r) { return r.lobby === l; }); }) : [];
      var teams = Object.keys(S.teams).filter(function (k) { return all.some(function (r) { return r.tk === k; }); });
      if (state.lobby !== "all" && lobbies.indexOf(state.lobby) < 0) state.lobby = "all";
      if (state.team !== "all" && teams.indexOf(state.team) < 0) state.team = "all";
      writeHash(state);

      var fastest = Infinity;
      all.forEach(function (r) { var v = secs(r.best); if (v < fastest) fastest = v; });
      var winner = all[0];
      var flRow = all.filter(function (r) { return secs(r.best) === fastest; })[0];

      // Round picker: one dropdown (newest round first), with the download button beside it (Matthew, 15 Dec).
      var rbox = $("rounds");
      if (!$("roundSel")) {
        rbox.className = "rsel"; rbox.removeAttribute("role");
        rbox.innerHTML = '<label class="rselbox"><span class="sr">Round</span><select id="roundSel"></select></label>';
        $("roundSel").addEventListener("change", function () { state.round = Number(this.value); render(); });
      }
      $("roundSel").innerHTML = S.rounds.slice().reverse().map(function (r) {
        return '<option value="' + r.no + '"' + (r.no === R.no ? " selected" : "") + ">Round " + r.no + " \u00b7 " + esc(r.short || r.track) + "</option>";
      }).join("");

      $("eyebrow").textContent = S.eyebrow + " · Round " + R.no;
      provNote(!!(S.provisional && (S.provisional.rounds || []).indexOf(R.no) >= 0));
      $("title").textContent = R.track;
      $("meta").textContent = R.lobbies || "";
      $("meta").hidden = !R.lobbies;
      document.title = "Round " + R.no + " · " + R.short + " · " + S.navLabel + " · TB Race Results";

      var wt = team(winner.tk);
      var ft = flRow ? team(flRow.tk) : null;
      var finishers = all.filter(function (r) { return r.status !== "o"; }).length;
      var field = R.entries
        ? '<div class="tile-big">' + R.starters + " of " + R.entries + ' started</div><div class="sub">' + (R.leadLap != null ? R.leadLap + " on the lead lap" : finishers + " classified") + "</div>"
        : '<div class="tile-big">' + finishers + " of " + R.starters + ' finished</div><div class="sub">' + (R.leadLap != null ? R.leadLap + " on the lead lap" : R.starters + " starters") + "</div>";
      // Podium: the top three classified finishers (all lobbies together), with career milestones reached in this race.
      var pod = all.filter(function (r) { return r.status === "c" || r.status === "l"; }).slice(0, 3);
      var podEl = $("podium");
      if (!podEl) { podEl = document.createElement("section"); podEl.id = "podium"; podEl.setAttribute("aria-label", "Podium"); $("tiles").parentNode.insertBefore(podEl, $("tiles")); }
      var MS = raceMilestones(), gid = groupOf(S);
      podEl.innerHTML = pod.length ? '<div class="pod">' + '<div class="podhd">Podium \u00b7 Round ' + R.no + " \u00b7 " + esc(R.short) + '</div><div class="podrow">' +
        [1, 0, 2].map(function (i) {
          var r = pod[i]; if (!r) return "<div></div>";
          var tm = team(r.tk), tn = (window.TEAM_ALIASES || {})[tm.name] || tm.name, lg = TEAM_LOGO[tn], ms = MS[gid + "|" + R.no + "|" + r.driver] || [];
          var p = i + 1;
          return '<div class="podp p' + p + '"><div class="podd"><div class="podlg">' + (lg ? '<img src="assets/teams/' + lg + '.png" alt="' + esc(tn) + '">' : "") + "</div>" +
            '<div class="podnm">' + plink(r.driver) + '</div><div class="podtm">' + bar(tm.colour) + esc(tm.name) + "</div>" + (r.car ? '<div class="podcar">' + esc(r.car) + "</div>" : "") +
            (lobbies.length > 1 && r.lobby ? '<div class="podcar">' + esc(r.lobby) + " lobby</div>" : "") +
            '<div class="podt">' + esc(p === 1 ? r.time : (r.toLeader || r.time)) + '</div><div class="pods">' + (p === 1 ? "Race time" : "To winner") + "</div>" +
            ms.map(function (m) { return '<div class="podms">\u2605 ' + esc(m) + "</div>"; }).join("") +
            '</div><div class="podst">' + p + "<small>" + ["ST", "ND", "RD"][i] + "</small></div></div>";
        }).join("") + "</div></div>" : "";
      podEl.hidden = !pod.length;
      $("tiles").classList.toggle("tiles2", !!pod.length);
      $("tiles").innerHTML = (pod.length ? "" :
        '<div class="tile"><div class="label">Winner</div><div class="tile-big">' + esc(winner.driver) + '</div>' +
        '<div class="sub">' + bar(wt.colour) + esc(wt.name) + ' · <span class="t" style="font-size:13px;color:var(--soft)">' + esc(winner.time) + "</span></div></div>") +
        (flRow ? '<div class="tile"><div class="label">Fastest lap</div><div class="tile-big">' + esc(flRow.driver) + '</div>' +
          '<div class="sub"><span class="fl" style="font-size:13px">' + esc(flRow.best) + "</span>" + esc(ft.name) + "</div></div>" : "") +
        '<div class="tile"><div class="label">Field</div>' + field + "</div>";

      $("lobbyFilter").innerHTML = lobbies.length ? '<span class="label">Lobby</span>' +
        pill("All", state.lobby === "all", 'data-lobby="all"') +
        lobbies.map(function (l) { return pill(l, state.lobby === l, 'data-lobby="' + l + '"', LOBBY[l]); }).join("") : "";
      $("lobbyFilter").hidden = !lobbies.length;
      $("teamFilter").innerHTML = '<span class="label">Team</span>' +
        pill("All teams", state.team === "all", 'data-team="all"') +
        teams.map(function (k) { return pill(team(k).name, state.team === k, 'data-team="' + k + '"', team(k).colour); }).join("");

      var shown = all.filter(function (r) {
        return (state.lobby === "all" || r.lobby === state.lobby) && (state.team === "all" || r.tk === state.team);
      });
      var anyClassified = shown.some(function (r) { return r.status !== "o"; });
      var dividerDone = false;
      var body = shown.map(function (r) {
        var out = r.status === "o";
        var html = "";
        if (out && !dividerDone && anyClassified) html += '<tr class="divider"><td colspan="' + cols + '">Not classified</td></tr>';
        if (out) dividerDone = true;
        var podium = !out && r.pos <= 3;
        var t = team(r.tk);
        var isFL = secs(r.best) === fastest;
        html += '<tr class="' + (podium ? "podium" : out ? "out" : "") + (fadeRowLogo(t) ? " tfrow" : "") + '"' + fadeRowAttr(t) + '>' +
          '<td><span class="chip' + (podium ? " p" + r.pos : out ? " nc" : "") + '">' + r.pos + "</span></td>" +
          '<td class="tfdrv">' + fadeRowLogo(t) + '<div class="driver">' + plink(r.driver) + '</div><div class="sub nowrap">' + bar(t.colour) + esc(t.name) + "</div></td>" +
          (S.hasLobbies ? '<td><div class="sub nowrap">' + bar(LOBBY[r.lobby] || "#8C939D") + esc(r.lobby) + "</div></td>" : "") +
          '<td class="car">' + (esc(r.car) || "—") + "</td>" +
          '<td class="t r" style="color:' + (r.status === "c" ? "var(--soft)" : "var(--dim)") + '">' + esc(r.time) + "</td>" +
          (r.toLeader === "Winner" ? '<td class="r"><span class="winner">Winner</span></td>' : '<td class="t r">' + esc(r.toLeader) + "</td>") +
          '<td class="t r" style="color:var(--dim)">' + esc(r.toAhead) + "</td>" +
          '<td class="r">' + (r.best ? (isFL ? '<span class="fl">' + esc(r.best) + "</span>" : '<span class="t">' + esc(r.best) + "</span>") : '<span class="none">—</span>') + "</td>" +
          "</tr>";
        return html;
      }).join("");
      $("rows").innerHTML = body ||
        '<tr><td colspan="' + cols + '" class="empty">No drivers match these filters in this round.</td></tr>';
    }

    document.addEventListener("click", function (e) {
      var b = e.target.closest("button.pill");
      if (!b) return;
      if (b.dataset.round) { state.round = Number(b.dataset.round); }
      else if (b.dataset.lobby) { state.lobby = b.dataset.lobby; }
      else if (b.dataset.team) { state.team = b.dataset.team; }
      else return;
      render();
    });
    render();
  }

  /* ---------------- Championship page ---------------- */
  function keyHtml(items) {
    return (items || ["swatches", "dropped", "* = DC, scored on finishing position", "– = did not enter"]).map(function (k) {
      if (k === "swatches") return '<span class="key"><span class="swatch" style="background:var(--gold)"></span><span class="swatch" style="background:var(--silver)"></span><span class="swatch" style="background:var(--bronze)"></span>1st / 2nd / 3rd in that round</span>';
      if (k === "dropped") return '<span class="key"><span class="dropped">33</span>Dropped round</span>';
      return "<span>" + esc(k) + "</span>";
    }).join("");
  }

  function roundCell(v) {
    if (/^\d+d\*$/.test(v)) return '<span class="dropped" title="Dropped round">' + v.slice(0, -2) + '</span><span class="t" style="color:var(--dim)" title="DC">*</span>';
    var m = /^(\d+)(p[123])$/.exec(v);
    if (m) return '<span class="rp ' + m[2] + '">' + m[1] + "</span>";
    var md = /^(\d+)(p[123])d$/.exec(v);
    if (md) return '<span class="rp ' + md[2] + ' rp-dropped" title="Dropped round">' + md[1] + "</span>";
    if (/^\d+d$/.test(v)) return '<span class="dropped" title="Dropped round">' + v.slice(0, -1) + "</span>";
    if (v === "DNS" || v === "RGQ" || v === "DNF" || v === "CC" || v === "WTD" || v === "DQ") return '<span class="status">' + v + "</span>";
    if (v === "NP") return '<span class="np" title="Round not run">NP</span>';
    if (v === "NE") return '<span class="np" title="No event">N/E</span>';
    if (v === "–" || v === "") return '<span class="none" title="Did not enter">–</span>';
    return '<span class="t">' + esc(v) + "</span>";
  }

  // Club team for a driver in a given season:
  // 1) a season-specific team (SEASON_TEAMS), 2) the club list (DRIVER_TEAMS),
  // 3) their team in any current series (drivers race for one team in every series).
  function clubTeam(name, season) {
    var CT = window.CLUB_TEAMS || {}, DT = window.DRIVER_TEAMS || {}, ST = (window.SEASON_TEAMS || {})[season] || {};
    // Seasons before TEAMS_FROM_SEASON use only their own season list.
    if (season < (window.TEAMS_FROM_SEASON || 0)) return ST[name] ? { name: ST[name], colour: CT[ST[name]] || "#8C939D" } : null;
    var n = ST[name] || DT[name];
    if (n) return { name: n, colour: CT[n] || "#8C939D" };
    var found = null;
    ORDER.forEach(function (id) {
      var x = ALL[id];
      if (found || !x.standings || !x.teams) return;
      var r = x.standings.filter(function (row) { return row[1] === name; })[0];
      if (r && x.teams[r[2]]) found = x.teams[r[2]];
    });
    return found;
  }

  /* Season 1 style: no points, no champion – finishing places, starts, wins, podiums, win % and podium %. */
  function noPointsPage() {
    var n = S.roundCount, rounds = []; for (var i = 1; i <= n; i++) rounds.push(i);
    $("eyebrow").textContent = S.eyebrow + " · Final results"; provNote(false);
    if ($("h1title")) $("h1title").textContent = "Driver Results";
    $("meta").textContent = S.standingsMeta || "";
    document.title = "Results · " + S.navLabel + " Season " + S.season + " · TB Race Results";
    $("key").innerHTML = keyHtml(S.standingsKey);
    $("rules").textContent = S.standingsRules || "";
    $("source").textContent = S.standingsSource || "";
    $("teamFilter").parentNode.hidden = true;
    var started = function (v) { return /^\d/.test(v) || v === "DNF" || v === "RGQ" || v === "DQ" || v === "CC"; };
    var rows = S.standings.map(function (x) {
      var st = x[3].filter(started).length, w = x[3].filter(function (v) { return /p1$/.test(v); }).length, pd = x[3].filter(function (v) { return /p[123]$/.test(v); }).length;
      return { x: x, starts: st, wins: w, pods: pd, wp: st ? w / st : 0, pp: st ? pd / st : 0 };
    });
    var pct = function (v) { return (Math.round(v * 1000) / 10).toFixed(1) + "%"; };
    var winners = rounds.map(function (r) {
      var w = S.standings.filter(function (x) { return /^1p1$/.test(x[3][r - 1]); }).map(function (x) {
        var t = clubTeam(x[1], S.season), lg = t && t.name && t.name !== "Privateer" ? teamLogo(t.name) : "";
        return esc(x[1]) + (lg ? '<img src="assets/teams/' + lg + '.png" alt="' + esc(t.name) + '" title="' + esc(t.name) + '">' : t && t.colour ? '<i style="background:' + t.colour + '"></i>' : "");
      });
      var nm = S.roundNames && S.roundNames[r - 1];
      return '<div class="tile-row"><span class="rwtrk"><b class="rwno">R' + r + "</b>" + (nm ? '<span class="rwdot"> \u00b7 </span>' + esc(nm) : "") + '</span><span class="rwn">' + (w.join('<span class="rwdot"> / </span>') || "—") + "</span></div>";
    }).join("");
    var most = function (k, label) {
      var best = Math.max.apply(null, rows.map(function (o) { return o[k]; }));
      var who = rows.filter(function (o) { return o[k] === best; }).map(function (o) { return o.x[1]; });
      return '<div class="tile-row"><span>' + label + "</span><span>" + esc(who.slice(0, 2).join(", ")) + (who.length > 2 ? " +" + (who.length - 2) : "") + " · " + best + "</span></div>";
    };
    $("tiles").innerHTML =
      '<div class="tile"><div class="label">No official champion</div><div class="tile-big" style="font-size:20px">No points system in Season 1</div>' +
      '<div class="sub" style="white-space:normal;margin-bottom:6px">Drivers are listed by race starts, sorted by wins, podiums, win %, podium % and then starts.</div>' +
      most("wins", "Most wins") + most("pods", "Most podiums") + most("starts", "Most starts") + "</div>" +
      '<div class="tile rwtile"><div class="label">Round winners</div>' + winners + "</div>";
    var showTeams = !!(window.SEASON_TEAMS || {})[S.season];
    var hasCar = !!(S.carOf || S.seasonCar);
    var carOf = function (nm) { return (S.carOf && S.carOf[nm]) || (S.carOf ? "" : S.seasonCar) || ""; };
    $("head").parentNode.classList.add("compact");
    $("head").innerHTML = "<tr>" +
      '<th scope="col">Pos</th><th scope="col">' + (showTeams ? "Driver / Team" : "Driver") + '</th><th scope="col" class="r">#</th>' + (hasCar ? '<th scope="col">Car</th>' : "") +
      rounds.map(function (r) { return '<th class="c" scope="col">R' + r + "</th>"; }).join("") +
      '<th scope="col" class="r">Starts</th><th scope="col" class="r">Wins</th><th scope="col" class="r">Podiums</th><th scope="col" class="r">Win %</th><th scope="col" class="r">Podium %</th></tr>';
    var cell = function (v) { var m = /^(\d+)(p[123])$/.exec(v); return m ? '<span class="rp ' + m[2] + '">P' + m[1] + "</span>" : /^\d+$/.test(v) ? '<span class="t">P' + v + "</span>" : roundCell(v); };
    $("rows").innerHTML = rows.map(function (o) {
      var x = o.x, p = Number(x[0]), ft = showTeams ? clubTeam(x[1], S.season) : null;
      return '<tr class="' + (p <= 3 ? "podium" : "") + (fadeRowLogo(ft) ? " tfrow" : "") + '"' + fadeRowAttr(ft) + '>' +
        '<td><span class="chip' + (p <= 3 ? " p" + p : "") + '">' + esc(x[0]) + "</span></td>" +
        '<td class="tfdrv">' + fadeRowLogo(ft) + '<div class="driver">' + plink(x[1]) + "</div>" +
          (function (t) { return t ? '<div class="sub nowrap">' + bar(t.colour) + esc(t.name) + "</div>" : ""; })(showTeams ? clubTeam(x[1], S.season) : null) + "</td>" +
        '<td class="t r" style="color:var(--dim)">' + esc(x[2]) + "</td>" +
        (hasCar ? '<td class="car">' + (esc(carOf(x[1])) || "—") + "</td>" : "") +
        x[3].map(function (v) { return '<td class="c">' + cell(v) + "</td>"; }).join("") +
        '<td class="t r">' + o.starts + "</td>" +
        '<td class="t r">' + (o.wins || '<span class="none">0</span>') + "</td>" +
        '<td class="t r">' + (o.pods || '<span class="none">0</span>') + "</td>" +
        '<td class="t r">' + (o.wins ? pct(o.wp) : '<span class="none">0.0%</span>') + "</td>" +
        '<td class="r"><span class="points" style="font-size:18px">' + (o.pods ? pct(o.pp) : '<span class="none">0.0%</span>') + "</span></td></tr>";
    }).join("");
  }

  /* Standings podium (top 3 on 2-1-3 steps) – used on driver standings, current and finished seasons. */
  function teamLogo(name) { var n = (window.TEAM_ALIASES || {})[name] || name; return TEAM_LOGO[n] || ""; }
  // Records leader box with the team's colour fade and logo (single leader only).
  // Standings row: team colour fade from the position cell, faded logo behind the driver name.
  function fadeRowAttr(t) { return t && t.colour && t.name !== "Privateer" ? ' style="--tc:' + t.colour + '"' : ""; }
  function fadeRowLogo(t) { var lg = t && t.name !== "Privateer" ? teamLogo(t.name) : ""; return lg ? '<img class="rbg" src="assets/teams/' + lg + '.png" alt="" aria-hidden="true">' : ""; }
  function fadeTileOpen(col, team) {
    var lg = team ? teamLogo(team) : "";
    return '<div class="tile tfade" style="--tc:' + col + '">' + (lg ? '<img class="tbg" src="assets/teams/' + lg + '.png" alt="" aria-hidden="true"><img class="tlogo" src="assets/teams/' + lg + '.png" alt="" aria-hidden="true">' : "");
  }
  function standingsPodium(head, items) {
    return '<div class="pod spod"><div class="podhd">' + esc(head) + '</div><div class="podrow">' + [1, 0, 2].map(function (i) {
      var d = items[i]; if (!d) return "<div></div>";
      var lg = d.team ? teamLogo(d.team) : "";
      return '<div class="podp p' + (i + 1) + '"><div class="podd"><div class="podlg">' + (lg ? '<img src="assets/teams/' + lg + '.png" alt="' + esc(d.team) + '">' : "") + "</div>" +
        '<div class="podnm">' + plink(d.name) + "</div>" + (d.team ? '<div class="podtm">' + bar(d.colour) + esc(d.team) + "</div>" : "") +
        '<div class="podpts">' + d.pts + " <span>pts</span></div>" + '<div class="pods">' + esc(d.gap) + "</div>" + (d.extra ? '<div class="podcar">' + esc(d.extra) + "</div>" : "") +
        '</div><div class="podst">' + (i + 1) + "<small>" + ["ST", "ND", "RD"][i] + "</small></div></div>";
    }).join("") + "</div></div>";
  }
  function winnerRow(label, name, teamName, colour) {
    var lg = teamName ? teamLogo(teamName) : "";
    label = label.replace(/^(R\d+) \u00b7 /, '<b class="rwno">$1</b><span class="rwdot"> \u00b7 </span>');
    return '<div class="tile-row"><span class="rwtrk">' + label + '</span><span class="rwn">' + esc(name) + (lg ? '<img src="assets/teams/' + lg + '.png" alt="' + esc(teamName) + '" title="' + esc(teamName) + '">' : colour ? '<i style="background:' + colour + '"></i>' : "") + "</span></div>";
  }
  function podiumSlot() {
    var el = $("spodium");
    if (!el) { el = document.createElement("section"); el.id = "spodium"; el.setAttribute("aria-label", "Championship top 3"); $("tiles").parentNode.insertBefore(el, $("tiles")); }
    return el;
  }

  function archivePage() {
    if (S.noPoints) return noPointsPage();
    if ($("h1title")) $("h1title").textContent = "Driver Standings";
    var n = S.roundCount;
    var rounds = []; for (var i = 1; i <= n; i++) rounds.push(i);
    var champ = S.standings[0], second = S.standings[1], third = S.standings[2];
    $("eyebrow").textContent = S.eyebrow + " · Final standings"; provNote(false);
    $("meta").textContent = S.standingsMeta || "";
    document.title = "Championship · " + S.navLabel + " Season " + S.season + " · TB Race Results";
    $("key").innerHTML = keyHtml(S.standingsKey);
    $("rules").textContent = S.standingsRules || "";
    $("source").textContent = S.standingsSource || "";
    $("teamFilter").parentNode.hidden = true;

    // Podium boxes (same style as team standings): champion, 2nd, 3rd – team, points and round wins.
    var showTeamsT = (S.season || 99) >= (window.TEAMS_FROM_SEASON || 0) || !!(window.SEASON_TEAMS || {})[S.season];
    var MEDAL = ["var(--gold)", "var(--silver)", "var(--bronze)"], LBL = ["Champion", "2nd", "3rd"];
    var top3 = [champ, second, third].filter(Boolean);
    podiumSlot().innerHTML = standingsPodium("Final standings \u00b7 GT7 Season " + S.season, top3.map(function (x, i) {
      var t = showTeamsT ? clubTeam(x[1], S.season) : null;
      var w = x[3].filter(function (v) { return /^\d+p1d?$/.test(v); }).length;
      return { name: x[1], team: t ? t.name : "", colour: t ? t.colour : "", pts: x[6], gap: i ? "\u2212" + (champ[6] - x[6]) + " to champion" : "Champion", extra: w + " win" + (w === 1 ? "" : "s") };
    }));
    $("spodium").hidden = false;
    // Round winners (same style as the current season): red round number, silver track, winner + team logo.
    var rwTeams = showTeamsT;
    var noWin = function (r) {
      var c = S.standings.map(function (x) { return x[3][r - 1]; });
      if (c.indexOf("NE") >= 0) return "No event";
      if (c.indexOf("NP") >= 0) return (S.standingsKey || []).some(function (k) { return /no points awarded/i.test(k); }) ? "No points awarded" : "Round not run";
      return "\u2014";
    };
    var rwRows = rounds.map(function (r) {
      var w = S.standings.filter(function (x) { return /^\d+p1d?\*?$/.test(x[3][r - 1] || ""); }).map(function (x) {
        var t = rwTeams ? clubTeam(x[1], S.season) : null, lg = t && t.name && t.name !== "Privateer" ? teamLogo(t.name) : "";
        return esc(x[1]) + (lg ? '<img src="assets/teams/' + lg + '.png" alt="' + esc(t.name) + '" title="' + esc(t.name) + '">' : t && t.colour ? '<i style="background:' + t.colour + '"></i>' : "");
      });
      var nm = S.roundNames && S.roundNames[r - 1];
      return '<div class="tile-row"><span class="rwtrk"><b class="rwno">R' + r + "</b>" + (nm ? '<span class="rwdot"> \u00b7 </span>' + esc(nm) : "") + '</span><span class="rwn">' + (w.length ? w.join('<span class="rwdot"> / </span>') : '<span class="rwnone">' + noWin(r) + "</span>") + "</span></div>";
    });
    $("tiles").innerHTML = '<div class="tile rwtile"><div class="label">Round winners</div>' + rwRows.join("") + "</div>";
    $("tiles").hidden = false;

    var hasPen = S.standings.some(function (x) { return x[7]; });
    var showTeams = (S.season || 99) >= (window.TEAMS_FROM_SEASON || 0) || !!(window.SEASON_TEAMS || {})[S.season];
    // Cars (Season 2 on): one car for everyone (seasonCar) or each driver's car (carOf).
    var hasCar = !!(S.carOf || S.seasonCar);
    var carOf = function (n) { return (S.carOf && S.carOf[n]) || (S.carOf ? "" : S.seasonCar) || ""; };
    $("head").parentNode.classList.add("compact");
    $("head").innerHTML = "<tr>" +
      '<th scope="col">Pos</th><th scope="col">' + (showTeams ? "Driver / Team" : "Driver") + '</th><th scope="col" class="r">#</th>' + (hasCar ? '<th scope="col">Car</th>' : "") +
      rounds.map(function (r) { var nm = S.roundNames && S.roundNames[r - 1]; return '<th class="c" scope="col">' + (nm ? '<abbr title="Round ' + r + " · " + esc(nm) + '" style="text-decoration:none">R' + r + "</abbr>" : "R" + r) + "</th>"; }).join("") +
      '<th scope="col" class="r">Subtotal</th><th scope="col" class="r">Drop</th>' + (hasPen ? '<th scope="col" class="r">Penalty</th>' : "") + '<th scope="col" class="r">Points</th></tr>';
    $("rows").innerHTML = S.standings.map(function (x) {
      var p = Number(x[0]), ft = showTeams ? clubTeam(x[1], S.season) : null;
      return '<tr class="' + (p <= 3 ? "podium" : "") + (fadeRowAttr(ft) ? " tfrow" : "") + '"' + fadeRowAttr(ft) + '>' +
        '<td><span class="chip' + (p <= 3 ? " p" + p : "") + '">' + esc(x[0]) + "</span></td>" +
        '<td class="tfdrv">' + fadeRowLogo(ft) + '<div class="driver' + (p === 1 ? " champion" : "") + '">' + plink(x[1]) + (p === 1 ? ' <span class="crown">Champion</span>' : "") + "</div>" +
          (function (t) { return t ? '<div class="sub nowrap">' + bar(t.colour) + esc(t.name) + "</div>" : ""; })(showTeams ? clubTeam(x[1], S.season) : null) + "</td>" +
        '<td class="t r" style="color:var(--dim)">' + esc(x[2]) + "</td>" +
        (hasCar ? '<td class="car">' + (esc(carOf(x[1])) || "—") + "</td>" : "") +
        x[3].map(function (v) { return '<td class="c">' + roundCell(v) + "</td>"; }).join("") +
        '<td class="t r" style="color:var(--muted)">' + x[4] + "</td>" +
        '<td class="t r" style="color:' + (x[5] ? "var(--red-text)" : "var(--dim)") + '">' + (x[5] ? "−" + Math.abs(x[5]) : "–") + "</td>" +
        (hasPen ? '<td class="t r" style="color:' + (x[7] ? "var(--red-text)" : "var(--dim)") + '">' + (x[7] ? "−" + Math.abs(x[7]) : "–") + "</td>" : "") +
        '<td class="r"><span class="points">' + x[6] + "</span></td></tr>";
    }).join("");
  }

  /* ---------------- Champions page ---------------- */
  // Only finished seasons count; the current season is added once it is complete.
  // All Time "titles won": a count per series, then a "Show seasons" dropdown with a gold link to each title season, grouped by series.
  function titleCounts(won, hash) {
    var by = function (id) { return won.filter(function (x) { return groupOf(x) === id; }).sort(function (a, b) { return b.season - a.season; }); };
    return '<div class="tcount">' + ORDER.map(function (id) { var n = by(id).length; return '<span' + (n ? "" : ' class="zero"') + ">" + esc(SHORT(ALL[id])) + " <b>" + n + "</b></span>"; }).join("") + "</div>" +
      '<details class="tseasons"><summary>Show seasons</summary>' + ORDER.map(function (id) {
        var l = by(id); if (!l.length) return "";
        return '<div class="tsrow"><b>' + esc(SHORT(ALL[id])) + "</b>" + l.map(function (x) { return '<a class="seasontag gold" href="' + baseOf(x).pages.championship + (x === baseOf(x) ? "" : "?season=" + x.season) + (hash || "") + '">S' + x.season + "</a>"; }).join("") + "</div>";
      }).join("") + "</details>";
  }

  // Single-series "seasons won": a "Show seasons" dropdown of gold links.
  function seasonsDrop(won, hash) {
    var l = won.slice().sort(function (a, b) { return b.season - a.season; });
    return '<details class="tseasons solo"><summary>Show seasons</summary><div class="tsrow">' + l.map(function (x) { return '<a class="seasontag gold" href="' + baseOf(x).pages.championship + (x === baseOf(x) ? "" : "?season=" + x.season) + (hash || "") + '">S' + x.season + "</a>"; }).join("") + "</div></details>";
  }

  function championsPage() {
    var done = RSEASONS.filter(function (x) { return x.final && !x.noChampion && x.standings && x.standings.length; });
    var pts = function (x, r) { return x.standingsFormat === "archive" ? r[6] : r[8]; };
    var map = {};
    done.forEach(function (x) {
      var c = x.standings[0];
      var o = map[c[1]] || (map[c[1]] = { name: c[1], seasons: [] });
      o.seasons.push(x.season); o.won = (o.won || []).concat([x]);
    });
    var list = Object.keys(map).map(function (k) { return map[k]; });
    list.forEach(function (o) { o.seasons.sort(function (a, b) { return b - a; }); o.titles = o.seasons.length; o.team = clubTeam(o.name, 99);
      // No club/current team: use the team from the most recent season list that has them (as on Driver Records).
      if (!o.team) { var STL = window.SEASON_TEAMS || {}, CT2 = window.CLUB_TEAMS || {};
        Object.keys(STL).map(Number).sort(function (a, b) { return b - a; }).some(function (k) { var tn = STL[k][o.name]; if (tn) o.team = { name: tn, colour: CT2[tn] || "#8C939D" }; return !!tn; }); } });
    // Most titles first; equal titles: the driver who won their first title earliest ranks higher.
    var first = function (o) { return o.seasons[o.seasons.length - 1]; };
    list.sort(function (a, b) { return b.titles - a.titles || first(a) - first(b) || a.name.localeCompare(b.name); });

    var nums = uniq(done.map(function (x) { return x.season; })).sort(function (a, b) { return a - b; });
    var tag = function (x) { return '<a class="seasontag gold" href="' + baseOf(x).pages.championship + (x === baseOf(x) ? "" : "?season=" + x.season) + '">S' + x.season + (SCOPE_ALL ? " " + esc(SHORT(baseOf(x))) : "") + "</a>"; };
    $("eyebrow").textContent = LABEL + " · Drivers' champions";
    $("meta").textContent = nums.length ? (nums.length > 1 ? "Seasons " + nums[0] + "–" + nums[nums.length - 1] : "Season " + nums[0]) + " · " + done.length + " championships" : "No completed seasons yet";
    document.title = "Drivers' Titles · " + LABEL + " · TB Race Results";
    $("rules").textContent = (SCOPE_ALL ? "All Time counts the driver championships of all three series together. " : "") + "Only completed seasons are counted" + (BASE.final ? "." : "; Season " + (BASE.season || 18) + " will be added when it finishes.") + " Drivers are ranked by titles won; when titles are equal, the driver who won the earliest title ranks higher.";

    if (!list.length) { $("rows").innerHTML = '<tr><td colspan="4" class="empty">No completed seasons on the site yet.</td></tr>'; return; }
    var top = list[0], latest = done[0];
    $("tiles").innerHTML =
      (function () {
        var who = list.filter(function (o) { return o.titles === top.titles; }).map(function (o) { return o.name; });
        var lt = who.length === 1 ? list[0].team : null;
        return (lt && lt.name && lt.name !== "Privateer" ? fadeTileOpen(lt.colour || "#8C939D", lt.name) : '<div class="tile">') + '<div class="label">Most titles</div><div class="tile-big' + (who.length === 1 ? " champion" : "") + '">' + (who.length === 1 ? esc(who[0]) : top.titles + (top.titles === 1 ? " title each" : " titles each")) + '</div><div class="sub" style="white-space:normal">' +
          (who.length === 1 ? top.titles + (top.titles === 1 ? " title" : " titles") : esc(who.slice(0, 3).join(", ")) + (who.length > 3 ? " and " + (who.length - 3) + " more" : "")) + "</div></div>";
      })() +
      (SCOPE_ALL ? (function () {
        // Latest champion in each series.
        var rows = ORDER.map(function (id) { var x = done.filter(function (d) { return groupOf(d) === id; })[0]; if (!x) return ""; var ct = clubTeam(x.standings[0][1], x.season) || {}, clg = ct.name && ct.name !== "Privateer" ? teamLogo(ct.name) : "";
          return '<div class="lcrow lcf" style="--tc:' + (ct.colour || "#8C939D") + '"><span>' + esc(SHORT(ALL[id])) + '</span><b style="color:' + (ct.colour || "#fff") + '">' + plink(x.standings[0][1]) + (clg ? '<img class="lclg" src="assets/teams/' + clg + '.png" alt="' + esc(ct.name) + '" title="' + esc(ct.name) + '">' : "") + "</b>" + '<small>S' + x.season + " · " + pts(x, x.standings[0]) + " pts</small></div>"; }).join("");
        return '<div class="tile"><div class="label">Latest champions</div>' + rows + "</div>";
      })() :
      (function () { var t = clubTeam(latest.standings[0][1], latest.season); return t && t.name && t.name !== "Privateer" ? fadeTileOpen(t.colour || "#8C939D", t.name) : '<div class="tile">'; })() + '<div class="label">Latest champion</div><div class="tile-big" style="color:' + ((clubTeam(latest.standings[0][1], latest.season) || {}).colour || "#fff") + '">' + plink(latest.standings[0][1]) + '</div><div class="sub">Season ' + latest.season + " · " + pts(latest, latest.standings[0]) + " pts</div></div>");

    $("head").innerHTML = '<tr><th scope="col">#</th><th scope="col">Driver</th><th scope="col" class="r">Titles</th><th scope="col">' + (SCOPE_ALL ? "Titles won" : "Seasons won") + "</th></tr>";
    var prev = null, pos = 0;
    $("rows").innerHTML = list.map(function (o, i) {
      var key = o.titles + "|" + first(o);
      if (key !== prev) pos = i + 1; prev = key;
      var tl = fadeRowLogo(o.team);
      return '<tr class="' + (pos === 1 ? "podium" : "") + (tl ? " tfrow" : "") + '"' + (tl ? fadeRowAttr(o.team) : "") + '>' +
        '<td><span class="chip' + (pos <= 3 ? " p" + pos : "") + '">' + pos + "</span></td>" +
        '<td' + (tl ? ' class="tfdrv"' : "") + '>' + tl + '<div class="driver' + (pos === 1 ? " champion" : "") + '">' + plink(o.name) + "</div>" + (o.team ? '<div class="sub nowrap">' + bar(o.team.colour) + esc(o.team.name) + "</div>" : "") + "</td>" +
        '<td class="r"><span class="points">' + o.titles + "</span></td>" +
        '<td class="tagwrap">' + (SCOPE_ALL ? titleCounts(o.won) : seasonsDrop(o.won)) + "</td></tr>";
    }).join("");

    $("head2").innerHTML = '<tr><th scope="col">Season</th><th scope="col">Championship</th><th scope="col">Champion</th><th scope="col" class="r">Points</th><th scope="col">Runner-up</th></tr>';
    $("rows2").innerHTML = done.map(function (x) {
      var c = x.standings[0], r2 = x.standings[1];
      return "<tr>" +
        "<td>" + tag(x) + "</td>" +
        '<td class="car">' + (SCOPE_ALL ? esc(baseOf(x).navLabel) + " · " : "") + esc(x.title.replace(/\s*Season \d+$/, "")) + "</td>" +
        '<td><div class="driver champion">' + plink(c[1]) + "</div></td>" +
        '<td class="t r">' + pts(x, c) + "</td>" +
        '<td class="nowrap" style="font-size:14px;color:var(--muted)">' + (r2 ? esc(r2[1]) + " · " + pts(x, r2) : "—") + "</td></tr>";
    }).join("");
  }

  /* ---------------- Driver records page ---------------- */
  // Starts = rounds actually raced (points scored, or DC / RGQ / DNF / DQ / CC = changed car).
  // Not counted: DNS, WTD (withdrawn), rounds not run (NP) and rounds not entered.
  function archiveStarts(cells) {
    return cells.filter(function (v) { return /^\d/.test(v) || v === "RGQ" || v === "DNF" || v === "CC" || v === "DQ"; }).length;
  }

  // Career totals per driver (starts, wins, podiums, championship points, team) for the seasons in scope – used by Driver Records and Milestones.
  // allSeasons: every season of all three series, whatever series is picked (driver search and profiles).
  function driverRecordsData(allSeasons) {
    var src = allSeasons ? Object.keys(ALL).map(function (k) { return ALL[k]; }).sort(function (a, b) {
      return (b.season || 0) - (a.season || 0) || (baseOf(a).navOrder || 99) - (baseOf(b).navOrder || 99);
    }) : RSEASONS;
    var seasons = src.filter(function (x) { return x.standings; });
    var map = {};
    seasons.slice().reverse().forEach(function (x) { // oldest first, so the newest team wins
      x.standings.forEach(function (r) {
        var name = r[1];
        var o = map[name] || (map[name] = { name: name, starts: 0, wins: 0, podiums: 0, points: 0, seasons: [], team: null });
        var starts, wins, podiums, pts;
        if (x.standingsFormat === "archive") {
          starts = archiveStarts(r[3]);
          wins = r[3].filter(function (v) { return /p1$/.test(v); }).length;
          podiums = r[3].filter(function (v) { return /p[123]$/.test(v); }).length;
          pts = x.noPoints ? 0 : (+r[6] || 0);
        } else {
          starts = r[9]; wins = r[10]; podiums = r[11]; pts = +r[8] || 0;
          var t = x.teams && x.teams[r[2]];
          if (t) o.team = t;
        }
        o.starts += starts; o.wins += wins; o.podiums += podiums; o.points += pts;
        if (starts > 0 && o.seasons.indexOf(x.season || 18) < 0) o.seasons.push(x.season || 18);
      });
    });
    var all = Object.keys(map).map(function (k) { return map[k]; }).filter(function (o) { return o.starts > 0; });
    var TFS = window.TEAMS_FROM_SEASON || 0;
    var teamOK = function (o) { return o.seasons.some(function (n) { return n >= TFS; }); };
    // A driver races for the same team in every series: if this series has no team for them,
    // use their team from another current series.
    all.forEach(function (o) {
      if (o.team || !teamOK(o)) return;
      ORDER.forEach(function (id) {
        var x = ALL[id];
        if (o.team || !x.standings || !x.teams) return;
        var r = x.standings.filter(function (row) { return row[1] === o.name; })[0];
        if (r && x.teams[r[2]]) o.team = x.teams[r[2]];
      });
    });
    var DT = window.DRIVER_TEAMS || {}, CT = window.CLUB_TEAMS || {};
    // The club team list (DRIVER_TEAMS) applies to every season, including drivers who only raced before Season 15.
    all.forEach(function (o) { if (DT[o.name]) o.team = { name: DT[o.name], colour: CT[DT[o.name]] || "#8C939D" }; });
    // Drivers still without a team: use the team from the most recent season they raced that has a team list
    // (a driver who only raced under a team's old name shows that name, e.g. Team RNR). Display only; Team Records use each season's team and count Team RNR as MC Motorsport.
    var STL = window.SEASON_TEAMS || {}, ALI = window.TEAM_ALIASES || {};
    all.forEach(function (o) {
      if (o.team) return;
      var raced = o.seasons.slice().sort(function (a, b) { return b - a; });
      for (var i = 0; i < raced.length; i++) {
        var t = (STL[raced[i]] || {})[o.name];
        if (t) { o.team = { name: t, colour: CT[t] || "#8C939D" }; return; }
      }
    });
    // Race number: the last number each driver used in any series (newest season first; Season 18 from the entry lists in RACE_NUMBERS).
    // #1 is the reigning champion's number for the season after their title, so it is never shown here: the most recent number other than 1 is used.
    var RN = window.RACE_NUMBERS || {}, lastNo = {};
    Object.keys(ALL).map(function (k) { return ALL[k]; })
      .filter(function (x) { return x.standingsFormat === "archive" && x.standings; })
      .sort(function (a, b) { return a.season - b.season; })
      .forEach(function (x) { x.standings.forEach(function (r) { if (r[2] && r[2] !== "1" && archiveStarts(r[3]) > 0) lastNo[r[1]] = r[2]; }); });
    Object.keys(RN).forEach(function (n) { if (String(RN[n]) !== "1") lastNo[n] = String(RN[n]); });
    all.forEach(function (o) { o.no = lastNo[o.name] || ""; });
    // Drivers no longer racing (no Season 18 start): show the team they raced the most races for, across every season and series.
    // Team RSR / Team RNR count with MC Motorsport (shown under the name they last raced under). Privateer only if they never raced for a team.
    (function () {
      var active = {};
      ORDER.forEach(function (id) { (ALL[id].standings || []).forEach(function (r) { if (r[9] > 0) active[r[1]] = true; }); });
      var started = function (v) { v = String(v || ""); return /^\d/.test(v) || v === "RGQ" || v === "DNF" || v === "CC" || v === "DQ"; };
      var ALI2 = window.TEAM_ALIASES || {}, cnt = {}, lastName = {};
      Object.keys(ALL).forEach(function (k) {
        var x = ALL[k]; if (x.standingsFormat !== "archive" || !x.standings) return;
        x.standings.forEach(function (r) {
          if (active[r[1]]) return;
          var n = r[3].filter(started).length; if (!n) return;
          var t = clubTeam(r[1], x.season); if (!t) return;
          var fam = ALI2[t.name] || t.name, c = cnt[r[1]] || (cnt[r[1]] = {}), L = lastName[r[1]] || (lastName[r[1]] = {});
          c[fam] = (c[fam] || 0) + n;
          if (!L[fam] || L[fam].s <= x.season) L[fam] = { s: x.season, name: t.name };
        });
      });
      all.forEach(function (o) {
        var c = cnt[o.name]; if (!c) return;
        var teams = Object.keys(c).filter(function (t) { return t !== "Privateer"; });
        if (!teams.length) { o.team = { name: "Privateer", colour: CT.Privateer || "#8C939D" }; return; }
        teams.sort(function (a, b) { return c[b] - c[a] || lastName[o.name][b].s - lastName[o.name][a].s; });
        var nm = lastName[o.name][teams[0]].name;
        o.team = { name: nm, colour: CT[nm] || CT[ALI2[nm]] || "#8C939D" };
      });
    })();
    all.forEach(function (o) { o.nseasons = o.seasons.length; o.pct = o.starts ? o.wins / o.starts : 0; o.ppct = o.starts ? o.podiums / o.starts : 0; o.seasons.sort(function (a, b) { return b - a; }); });
    return { all: all, seasons: seasons };
  }

  function recordsPage() {
    var DRD = driverRecordsData(), seasons = DRD.seasons, all = DRD.all;

    var nums = uniq(seasons.map(function (x) { return x.season || 18; })).sort(function (a, b) { return a - b; });
    var span = nums.length > 1 ? "Seasons " + nums[0] + "–" + nums[nums.length - 1] : "Season " + nums[0];
    var after = BASE.standingsAfter ? "after Round " + BASE.standingsAfter : "";
    var cur = after ? (nums.length > 1 ? " (Season " + (BASE.season || 18) + " " + after + ")" : " " + after) : "";
    $("eyebrow").textContent = LABEL + " · " + (SCOPE_ALL ? "Driver records, all three series" : "All-time driver records");
    $("meta").textContent = span + cur + " · " + all.length + " drivers";
    document.title = "Driver Records · " + LABEL + " · TB Race Results";
    $("rules").textContent = (SCOPE_ALL ? "All Time adds together every season of all three series (Tuesday Series, Narly Cup and WJF Trophy): " : "Records cover every season of this series on the site: ") + nums.slice().reverse().map(function (n) { return "Season " + n; }).join(", ") + cur + ". Starts count rounds a driver actually raced, including DC, RGQ, DNF, DQ and CC (changed car); DNS, WTD (withdrawn) and rounds that weren't run don't count. Podiums include wins. Win % = wins ÷ starts. Podium % = podiums ÷ starts. Drivers are ranked by wins, then win %, then podiums, then podium %, then starts.";

    var top = function (key) {
      var best = all.slice().sort(function (a, b) { return b[key] - a[key] || b.wins - a.wins || a.name.localeCompare(b.name); });
      var v = best[0][key];
      var who = best.filter(function (o) { return o[key] === v; }).map(function (o) { return o.name; });
      return { v: v, who: who };
    };
    // Leader's name big in their team's colour with the figure underneath; a tie shows the figure big and the names underneath.
    var dcol = function (nm) { var o = all.filter(function (d) { return d.name === nm; })[0]; return o && o.team && o.team.colour || "#fff"; };
    var dteam = function (nm) { var o = all.filter(function (d) { return d.name === nm; })[0]; return o && o.team && o.team.name || ""; };
    var cl = function (nm) { return '<span style="color:' + dcol(nm) + '">' + plink(nm) + "</span>"; };
    var tile = function (label, t, unit) {
      var n = Number(t.v).toLocaleString("en-AU") + " " + unit + (t.v === 1 ? "" : "s");
      if (t.who.length === 1) return fadeTileOpen(dcol(t.who[0]), dteam(t.who[0])) + '<div class="label">' + label + '</div><div class="tile-big" style="color:' + dcol(t.who[0]) + '">' + plink(t.who[0]) + '</div><div class="sub">' + n + "</div></div>";
      return '<div class="tile"><div class="label">' + label + '</div><div class="tile-big">' + n + ' each</div><div class="sub" style="white-space:normal">' +
        "<span>" + t.who.slice(0, 3).map(cl).join(", ") + (t.who.length > 3 ? " and " + (t.who.length - 3) + " more" : "") + "</span></div></div>";
    };
    $("tiles").innerHTML = tile("Most wins", top("wins"), "win") + tile("Most podiums", top("podiums"), "podium") + tile("Most starts", top("starts"), "start");

    var COLS = [["wins", "Wins"], ["podiums", "Podiums"], ["starts", "Starts"], ["pct", "Win %"], ["ppct", "Podium %"], ["nseasons", "Seasons"]];
    var h = readHash();
    var state = { sort: COLS.some(function (c) { return c[0] === h.sort; }) ? h.sort : "wins" };
    var pct = function (v) { return (Math.round(v * 1000) / 10).toFixed(1) + "%"; };

    function render() {
      writeHash(state.sort === "wins" ? {} : state);
      var k = state.sort;
      var rows = all.slice().sort(function (a, b) {
        // Ranking: wins, then win %, then podiums, then podium %, then starts.
        return b[k] - a[k] || b.wins - a.wins || b.pct - a.pct || b.podiums - a.podiums || b.ppct - a.ppct || b.starts - a.starts || a.name.localeCompare(b.name);
      });
      $("head").innerHTML = '<tr><th scope="col">#</th><th scope="col">Driver</th>' +
        COLS.map(function (c) {
          var on = c[0] === k;
          return '<th scope="col" class="r" aria-sort="' + (on ? "descending" : "none") + '"><button type="button" class="sortbtn' + (on ? " on" : "") + '" data-sort="' + c[0] + '">' + c[1] + (on ? " ▾" : "") + "</button></th>";
        }).join("") + "</tr>";
      var prev = null, pos = 0;
      $("rows").innerHTML = rows.map(function (o, i) {
        var key = [o[k], o.wins, o.pct, o.podiums, o.ppct, o.starts].join("|");
        if (key !== prev) pos = i + 1; prev = key;
        var rlg = fadeRowLogo(o.team);
        return "<tr" + (rlg ? ' class="tfrow"' + fadeRowAttr(o.team) : "") + ">" +
          '<td><span class="chip">' + pos + "</span></td>" +
          '<td' + (rlg ? ' class="tfdrv"' : "") + ">" + rlg + '<div class="driver">' + plink(o.name) + (o.no ? ' <span class="rno" title="Last race number used">#' + esc(o.no) + "</span>" : "") + "</div>" + (o.team ? '<div class="sub nowrap">' + bar(o.team.colour) + esc(o.team.name) + "</div>" : "") + "</td>" +
          '<td class="t r' + (k === "wins" ? " hot" : "") + '">' + (o.wins || '<span class="none">0</span>') + "</td>" +
          '<td class="t r' + (k === "podiums" ? " hot" : "") + '">' + (o.podiums || '<span class="none">0</span>') + "</td>" +
          '<td class="t r' + (k === "starts" ? " hot" : "") + '">' + o.starts + "</td>" +
          '<td class="t r' + (k === "pct" ? " hot" : "") + '">' + (o.wins ? pct(o.pct) : '<span class="none">0.0%</span>') + "</td>" +
          '<td class="t r' + (k === "ppct" ? " hot" : "") + '">' + (o.podiums ? pct(o.ppct) : '<span class="none">0.0%</span>') + "</td>" +
          '<td class="t r' + (k === "nseasons" ? " hot" : "") + '" title="Seasons ' + o.seasons.slice().sort(function (a, b) { return a - b; }).join(", ") + '">' + o.nseasons + "</td></tr>";
      }).join("");
    }
    document.addEventListener("click", function (e) {
      var b = e.target.closest("button.sortbtn");
      if (!b) return;
      state.sort = b.dataset.sort;
      render();
    });
    render();
  }

  /* ---------------- Team records page ---------------- */
  // One start per team per round (however many of its drivers raced); every win and
  // top-3 finish by its drivers; titles = this series' driver championships won by its drivers.
  // Each driver counts for the team they raced for in that season. Privateers are left out.
  // Team totals (starts = rounds with a driver starting, wins, podiums, drivers' titles) plus each driver's figures for the team.
  function teamRecordsData(allSeasons) {
    var seasons = (allSeasons ? Object.keys(ALL).map(function (k) { return ALL[k]; }) : RSEASONS).filter(function (x) { return x.standings; });
    var CT = window.CLUB_TEAMS || {}, DT = window.DRIVER_TEAMS || {};
    var started = function (v) { v = String(v || ""); return /^\d/.test(v) || v === "RGQ" || v === "DNF" || v === "CC" || v === "DQ"; };
    var map = {}, rounds = 0, formerly = {};
    var get = function (n) { return map[n] || (map[n] = { name: n, colour: CT[n] || "#8C939D", starts: 0, wins: 0, podiums: 0, titles: 0, seasons: [], drivers: [], ds: {} }); };
    seasons.forEach(function (x) {
      var archive = x.standingsFormat === "archive", ci = archive ? 3 : 4, season = x.season || 18;
      var n = archive ? x.roundCount : (x.standingsAfter || 0);
      var teamOf = function (row) {
        if (archive) { var t = clubTeam(row[1], season); return t && t.name; }
        var st = (window.SEASON_TEAMS || {})[season] || {};
        return DT[row[1]] || st[row[1]] || (x.teams && x.teams[row[2]] ? x.teams[row[2]].name : null);
      };
      for (var r = 0; r < n; r++) {
        var any = false, seen = {};
        x.standings.forEach(function (row) {
          var v = String(row[ci][r] || "");
          if (!started(v)) return;
          any = true;
          var name = teamOf(row);
          // A team's former name counts as the team (e.g. Team RNR became MC Motorsport after Season 8).
          var alias = (window.TEAM_ALIASES || {})[name];
          if (alias) { var fo = (formerly[alias] = formerly[alias] || { names: {}, seasons: [] }); fo.names[name] = Math.min(fo.names[name] || 99, season); if (fo.seasons.indexOf(season) < 0) fo.seasons.push(season); name = alias; }
          if (!name || name === "Privateer") return;
          var o = get(name);
          seen[name] = true;
          if (o.drivers.indexOf(row[1]) < 0) o.drivers.push(row[1]);
          if (o.seasons.indexOf(season) < 0) o.seasons.push(season);
          var dd = o.ds[row[1]] || (o.ds[row[1]] = { name: row[1], starts: 0, wins: 0, podiums: 0, titles: 0, seasons: [] });
          dd.starts++; if (dd.seasons.indexOf(season) < 0) dd.seasons.push(season);
          var m = /^\d+p([123])/.exec(v);
          if (m) { o.podiums++; dd.podiums++; if (m[1] === "1") { o.wins++; dd.wins++; } }
        });
        if (any) rounds++;
        Object.keys(seen).forEach(function (k) { map[k].starts++; });
      }
      if (x.final && !x.noChampion) {
        var champ = teamOf(x.standings[0]);
        if (champ && (window.TEAM_ALIASES || {})[champ]) champ = window.TEAM_ALIASES[champ];
        if (champ && map[champ]) { map[champ].titles++; if (map[champ].ds[x.standings[0][1]]) map[champ].ds[x.standings[0][1]].titles++; }
      }
    });
    var all = Object.keys(map).map(function (k) { return map[k]; }).filter(function (o) { return o.starts > 0; });
    all.forEach(function (o) { o.nseasons = o.seasons.length; o.ndrivers = o.drivers.length; o.pct = o.starts ? o.wins / o.starts : 0; });
    Object.keys(formerly).forEach(function (k) { var f = formerly[k]; var ord = window.TEAM_NAME_ORDER || []; f.list = Object.keys(f.names).sort(function (a, b) { var ia = ord.indexOf(a), ib = ord.indexOf(b); if (ia >= 0 && ib >= 0) return ia - ib; return f.names[a] - f.names[b]; }); });
    return { all: all, rounds: rounds, formerly: formerly, seasons: seasons };
  }

  function teamRecordsPage() {
    // Team records count every season on the site (GT7 Seasons 1–18); team titles count from Season 4 (Teams' Titles page).
    var TRD = teamRecordsData(), seasons = TRD.seasons, all = TRD.all, rounds = TRD.rounds, formerly = TRD.formerly;

    var seasonList = function (l) { l = l.slice().sort(function (a, b) { return a - b; }); return l.length > 1 ? "Seasons " + l.join(", ") : "Season " + l[0]; };
    var nums = uniq(seasons.map(function (x) { return x.season || 18; })).sort(function (a, b) { return a - b; });
    var span = nums.length > 1 ? "Seasons " + nums[0] + "–" + nums[nums.length - 1] : "Season " + nums[0];
    var after = BASE.standingsAfter ? " (Season " + (BASE.season || 18) + " after Round " + BASE.standingsAfter + ")" : "";
    $("eyebrow").textContent = LABEL + " · " + (SCOPE_ALL ? "Team records, all three series" : "All-time team records");
    $("meta").textContent = span + after + " · " + rounds + " rounds · " + all.length + " teams";
    document.title = "Team Records · " + LABEL + " · TB Race Results";
    // Former names, oldest first (e.g. Team RSR, then Team RNR).
    var joinNames = function (l, html) { var w = l.map(function (n) { return html ? "<strong style=\"color:#fff\">" + esc(n) + "</strong>" : esc(n); }); return w.length > 1 ? w.slice(0, -1).join(", ") + " and " + w[w.length - 1] : w[0]; };
    var notes = Object.keys(formerly).map(function (k) {
      var f = formerly[k], until = window.TEAM_ALIAS_UNTIL || {}, last = Math.max.apply(null, f.list.map(function (n) { return until[n] || 0; }).concat(f.seasons));
      var called = f.list.length > 1 ? f.list.slice(0, -1).map(function (n) { return "<strong style=\"color:#fff\">" + esc(n) + "</strong>"; }).join(", ") + ", then <strong style=\"color:#fff\">" + esc(f.list[f.list.length - 1]) + "</strong>," : "<strong style=\"color:#fff\">" + esc(f.list[0]) + "</strong>";
      return "<strong style=\"color:#fff\">" + esc(k) + "</strong> was called " + called + " until the end of Season " + last + ". " + (f.list.length > 1 ? "Their" : esc(f.list[0]) + "\u2019s") + " results are counted here as " + esc(k) + ".";
    });
    var noteBox = $("teamNote");
    if (!noteBox && notes.length) { noteBox = document.createElement("div"); noteBox.id = "teamNote"; $("rules").parentNode.insertBefore(noteBox, $("rules")); }
    if (noteBox) noteBox.innerHTML = notes.join("<br>");
    $("rules").textContent = "Team records cover every season on the site, GT7 Seasons 1\u201318 (team championship titles count from Season 4 \u2013 see Teams\u2019 Titles). " + (SCOPE_ALL ? "All Time adds together all three series: Tuesday Series, Narly Cup and WJF Trophy" : "Records cover every season of this series on the site") + after + ". Starts: one per team for every round in which at least one of its drivers started (including DC, RGQ, DNF, DQ and CC), however many of its drivers raced; DNS, WTD (withdrawn) and rounds that weren't run don't count. Wins and podiums: every win and top-3 finish by the team's drivers, so two drivers on the podium in one round is two podiums. Win % = wins ÷ starts. Drivers' titles = " + (SCOPE_ALL ? "driver championships in all three series" : BASE.navLabel + " driver championships") + " won by the team's drivers. Each driver counts for the team they raced for in that season. Privateers and drivers with no team on record are not included. Teams are ranked by wins, then podiums, then drivers' titles, then starts.";

    var top = function (key) {
      var best = all.slice().sort(function (a, b) { return b[key] - a[key] || b.wins - a.wins || a.name.localeCompare(b.name); });
      var v = best[0][key];
      return { v: v, who: best.filter(function (o) { return o[key] === v; }).map(function (o) { return o.name; }) };
    };
    var tile = function (label, t) {
      return '<div class="tile"><div class="label">' + label + '</div><div class="tile-big">' + t.v + '</div><div class="sub" style="white-space:normal">' + esc(t.who.join(", ")) + "</div></div>";
    };
    $("tiles").innerHTML = all.length ? teamTile("Most wins", top("wins"), "win") + teamTile("Most podiums", top("podiums"), "podium") + teamTile("Most drivers' titles", top("titles"), "title") : "";

    var COLS = [["nseasons", "Seasons"], ["ndrivers", "Drivers"], ["starts", "Starts"], ["wins", "Wins"], ["podiums", "Podiums"], ["pct", "Win %"], ["titles", "Drivers' Titles"]];
    var h = readHash();
    var state = { sort: COLS.some(function (c) { return c[0] === h.sort; }) ? h.sort : "wins" };
    var pct = function (v) { return (Math.round(v * 1000) / 10).toFixed(1) + "%"; };
    var zero = function (v, s) { return v ? s : '<span class="none">' + s + "</span>"; };

    function render() {
      writeHash(state.sort === "wins" ? {} : state);
      var k = state.sort;
      var rows = all.slice().sort(function (a, b) {
        return b[k] - a[k] || b.wins - a.wins || b.podiums - a.podiums || b.titles - a.titles || b.starts - a.starts || a.name.localeCompare(b.name);
      });
      $("head").innerHTML = '<tr><th scope="col">#</th><th scope="col">Team</th>' +
        COLS.map(function (c) {
          var on = c[0] === k;
          return '<th scope="col" class="r" aria-sort="' + (on ? "descending" : "none") + '"><button type="button" class="sortbtn' + (on ? " on" : "") + '" data-sort="' + c[0] + '">' + c[1] + (on ? " ▾" : "") + "</button></th>";
        }).join("") + "</tr>";
      var prev = null, pos = 0;
      $("rows").innerHTML = rows.map(function (o, i) {
        var key = [o[k], o.wins, o.podiums, o.titles, o.starts].join("|");
        if (key !== prev) pos = i + 1; prev = key;
        var td = function (c, html) { return '<td class="t r' + (k === c ? " hot" : "") + '">' + html + "</td>"; };
        var tt = { name: o.name, colour: o.colour }, tlg2 = fadeRowLogo(tt);
        return "<tr" + (tlg2 ? ' class="tfrow"' + fadeRowAttr(tt) : "") + ">" +
          '<td><span class="chip">' + pos + "</span></td>" +
          '<td' + (tlg2 ? ' class="tfdrv"' : "") + ">" + tlg2 + '<div class="driver nowrap"><span class="bar" style="background:' + o.colour + ';margin-right:8px"></span>' + tlink(o.name) + "</div>" +
          (formerly[o.name] ? '<div class="sub nowrap">Previously ' + joinNames(formerly[o.name].list, false) + "</div>" : "") + "</td>" +
          '<td class="t r' + (k === "nseasons" ? " hot" : "") + '" title="Seasons ' + o.seasons.slice().sort(function (a, b) { return a - b; }).join(", ") + '">' + o.nseasons + "</td>" +
          '<td class="t r' + (k === "ndrivers" ? " hot" : "") + '" title="' + esc(o.drivers.slice().sort(function (a, b) { return a.localeCompare(b); }).join(", ")) + '">' + o.ndrivers + "</td>" +
          td("starts", o.starts) + td("wins", zero(o.wins, o.wins)) + td("podiums", zero(o.podiums, o.podiums)) +
          td("pct", zero(o.wins, pct(o.pct))) + td("titles", zero(o.titles, o.titles)) + "</tr>";
      }).join("");
    }
    document.addEventListener("click", function (e) {
      var b = e.target.closest("button.sortbtn");
      if (!b) return;
      state.sort = b.dataset.sort;
      render();
    });
    render();
  }

  var teamClick = null;
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button.pill");
    if (b && b.dataset.team && teamClick && page === "championship") teamClick(b.dataset.team);
  });

  /* ---------------- Team championships ---------------- */
  // Published team championship figures live in data/team-champs.js (TEAM_CHAMPS, keyed by season data id).
  var TC = window.TEAM_CHAMPS || {};
  var CTC = window.CLUB_TEAMS || {};
  var teamColour = function (n) { return CTC[n] || CTC[(window.TEAM_ALIASES || {})[n]] || (window.MANUFACTURER_COLOURS || {})[n] || "#8C939D"; };
  // Leader tile for team pages: the team's name big in its own colour (links to its profile), the figure underneath; a tie shows the figure and the names.
  var teamTile = function (label, t, unit) {
    var n = Number(t.v).toLocaleString("en-AU") + " " + unit + (t.v === 1 ? "" : "s");
    var link = function (nm) { return '<a class="plink" style="color:' + teamColour(nm) + '" href="team.html?name=' + encodeURIComponent(nm) + '">' + esc(nm) + "</a>"; };
    if (t.who.length === 1) return fadeTileOpen(teamColour(t.who[0]), t.who[0]) + '<div class="label">' + label + '</div><div class="tile-big" style="color:' + teamColour(t.who[0]) + '">' + link(t.who[0]) + '</div><div class="sub">' + n + "</div></div>";
    return '<div class="tile"><div class="label">' + label + '</div><div class="tile-big">' + n + ' each</div><div class="sub" style="white-space:normal">' + "<span>" + t.who.map(link).join(", ") + "</span></div></div>";
  };
  var tbar = function (n) { return '<span class="bar" style="background:' + teamColour(n) + ';margin-right:8px"></span>'; };
  // Final order of a team championship: points, then most round wins, then name.
  function tcTable(x, key) {
    var c = TC[key], names = Object.keys(c.teams);
    var tot = function (n) { return c.teams[n].reduce(function (a, b) { return a + b; }, 0); };
    var n = c.teams[names[0]].length, best = [];
    for (var r = 0; r < n; r++) best.push(Math.max.apply(null, names.map(function (t) { return c.teams[t][r]; })));
    var wins = function (t) { return c.teams[t].filter(function (v, r) { return v > 0 && v === best[r]; }).length; };
    return names.map(function (t) { return { name: t, pts: c.teams[t], total: tot(t), wins: wins(t) }; })
      .sort(function (a, b) { return b.total - a.total || b.wins - a.wins || a.name.localeCompare(b.name); });
  }
  // Rounds in which at least one of a team's drivers started (Team Records rule; Team RSR / RNR = MC Motorsport).
  function tcStarts(x) {
    var archive = x.standingsFormat === "archive", ci = archive ? 3 : 4, season = x.season || 18, out = {};
    var n = archive ? x.roundCount : (x.standingsAfter || 0);
    var started = function (v) { v = String(v || ""); return /^\d/.test(v) || v === "RGQ" || v === "DNF" || v === "CC" || v === "DQ"; };
    for (var r = 0; r < n; r++) {
      var seen = {};
      x.standings.forEach(function (row) {
        if (!started(row[ci][r])) return;
        var t = archive ? clubTeam(row[1], season) : (x.teams && x.teams[row[2]]);
        var nm = t && t.name; nm = (window.TEAM_ALIASES || {})[nm] || nm;
        if (nm && nm !== "Privateer") seen[nm] = true;
      });
      Object.keys(seen).forEach(function (k) { out[k] = (out[k] || 0) + 1; });
    }
    return out;
  }

  function teamTitlesPage() {
    var keys = Object.keys(TC).filter(function (k) { return ALL[k] && ALL[k].final && !TC[k].manufacturers && (SCOPE_ALL || groupOf(ALL[k]) === BASE.id); })
      .sort(function (a, b) { return (ALL[b].season || 18) - (ALL[a].season || 18) || (baseOf(ALL[b]).navOrder || 0) - (baseOf(ALL[a]).navOrder || 0); });
    var map = {}, champs = [];
    var get = function (n) { n = (window.TEAM_ALIASES || {})[n] || n; return map[n] || (map[n] = { name: n, entered: 0, list: [], starts: 0, titles: 0, points: 0, won: [], rwins: 0, rpods: 0 }); };
    keys.forEach(function (k) {
      var x = ALL[k], tab = tcTable(x, k).filter(function (t) { return t.name !== "Privateer"; }), st = tcStarts(x);
      champs.push({ key: k, x: x, tab: tab });
      tab[0] && get(tab[0].name).won.push(x);
      if (tab[0]) get(tab[0].name).titles++;
      tab.forEach(function (t) { get(t.name).points += t.total; });
      // Round wins / round podiums: the team's place in each round of the team championship (ties share the place; rounds not run skipped).
      var nr = TC[k].notRun || [];
      for (var r = 0; r < (tab[0] ? tab[0].pts.length : 0); r++) {
        if (nr.indexOf(r + 1) >= 0) continue;
        var vals = tab.map(function (t) { return t.pts[r]; });
        if (!Math.max.apply(null, vals)) continue;
        tab.forEach(function (t) { var v = t.pts[r]; if (v <= 0) return; var place = 1 + vals.filter(function (w) { return w > v; }).length; if (place === 1) get(t.name).rwins++; if (place <= 3) get(t.name).rpods++; });
      }
      // Race wins by the team's drivers in this championship (driver results; Team RSR / RNR count as MC Motorsport).
      if (x.standingsFormat === "archive") x.standings.forEach(function (row) {
        var w = row[3].filter(function (v) { return /^\d+p1d?$/.test(v); }).length; if (!w) return;
        var t = clubTeam(row[1], x.season); var nm = t && ((window.TEAM_ALIASES || {})[t.name] || t.name);
        if (nm && nm !== "Privateer") get(nm).racewins = (get(nm).racewins || 0) + w;
      });
      Object.keys(st).forEach(function (t) {
        if (!st[t]) return;
        var o = get(t); o.entered++; o.starts += st[t]; o.list.push(x);
      });
    });
    var all = Object.keys(map).map(function (k) { return map[k]; }).filter(function (o) { return o.entered || o.points; });
    var nums = keys.map(function (k) { return ALL[k].season || 18; }).filter(function (v, i, l) { return l.indexOf(v) === i; }).sort(function (a, b) { return a - b; });
    var span = nums.length ? (nums.length > 1 ? "Seasons " + nums[0] + "–" + nums[nums.length - 1] : "Season " + nums[0]) : "";
    $("eyebrow").textContent = LABEL + " · Team championship records";
    $("meta").textContent = keys.length ? span + " · " + keys.length + (keys.length === 1 ? " team championship" : " team championships") + " · " + all.length + " teams" : "No team championships on the site yet";
    document.title = "Teams' Titles · " + LABEL + " · TB Race Results";
    var enteredLabel = SCOPE_ALL ? "Series entered" : "Seasons entered";
    var rulesFull = "Team titles cover " + (span ? "GT7 " + span : "the finished seasons") + ", the finished seasons with a team championship \u2013 the club didn\u2019t run one in Seasons 1\u20133. Titles = team championships won. Rounds won = rounds in which the team scored the most team points (a tie counts for each team). Races won = races won by the team's drivers in those championships. " + (SCOPE_ALL ? "Series entered = team championships (one series in one season) in which at least one of the team's drivers started a race. " : "Seasons entered = seasons of the " + BASE.navLabel + " in which at least one of the team's drivers started a race. ") +
      "Points = team championship points: each round a team's best three drivers score, on a points scale set for each series and season (see each season's team standings). Privateers don't count as a team. Team RSR and Team RNR count as MC Motorsport. Starts, wins and podiums are on Team Records. Figures as published by the club.";
    $("rules").textContent = rulesFull;
    if (!all.length) { $("tiles").innerHTML = ""; $("head").innerHTML = ""; $("rows").innerHTML = '<tr><td class="empty">No team championships on the site yet.</td></tr>'; $("head2").innerHTML = ""; $("rows2").innerHTML = ""; return; }
    var top = function (k) { var v = Math.max.apply(null, all.map(function (o) { return o[k]; })); return { v: v, who: all.filter(function (o) { return o[k] === v; }).map(function (o) { return o.name; }) }; };
    var tile = function (label, t) { return '<div class="tile"><div class="label">' + label + '</div><div class="tile-big">' + Number(t.v).toLocaleString("en-AU") + '</div><div class="sub" style="white-space:normal">' + esc(t.who.join(", ")) + "</div></div>"; };
    $("tiles").innerHTML = teamTile("Most team titles", top("titles"), "title") + teamTile("Most team points", top("points"), "point");
    var tag = function (x) { return '<a class="seasontag gold" href="' + baseOf(x).pages.championship + (x === baseOf(x) ? "" : "?season=" + x.season) + '#view=teams">S' + x.season + (SCOPE_ALL ? " " + esc(SHORT(baseOf(x))) : "") + "</a>"; };
    var subList = function (o) {
      if (!SCOPE_ALL) {
        // Compact range, e.g. "S4–S17" or "S4–S7, S9–S17" (the count is in the Seasons entered column).
        var ns = uniq(o.list.map(function (x) { return x.season; })).sort(function (a, b) { return a - b; }), runs = [];
        ns.forEach(function (n) { var r = runs[runs.length - 1]; if (r && n === r[1] + 1) r[1] = n; else runs.push([n, n]); });
        return runs.map(function (r) { return r[0] === r[1] ? "S" + r[0] : "S" + r[0] + "\u2013S" + r[1]; }).join(", ");
      }
      var c = {}; o.list.forEach(function (x) { var s2 = SHORT(baseOf(x)); c[s2] = (c[s2] || 0) + 1; });
      var multi = o.list.length > Object.keys(c).length;
      return ORDER.map(function (id) { return SHORT(ALL[id]); }).filter(function (s2) { return c[s2]; }).map(function (s2) { return multi ? s2 + " " + c[s2] : s2; }).join(" · ");
    };
    // Ranked by titles, then points (like Drivers' Titles): big Titles number, a tag for every title won, then series/seasons entered and points.
    var rows = all.slice().sort(function (a, b) { return b.titles - a.titles || b.points - a.points || a.name.localeCompare(b.name); });
    $("head").innerHTML = '<tr><th scope="col">#</th><th scope="col">Team</th><th scope="col" class="r">Titles</th><th scope="col">Titles won</th><th scope="col" class="r hidesm">Rounds<br>won</th><th scope="col" class="r hidesm">Races<br>won</th><th scope="col" class="r hidesm">' + enteredLabel.replace(" ", "<br>") + '</th><th scope="col" class="r">Points</th></tr>';
    var prev = null, pos = 0;
    $("rows").innerHTML = rows.map(function (o, i) {
      if (o.titles !== prev) pos = i + 1; prev = o.titles;
      var won = o.won.slice().sort(function (a, b) { return b.season - a.season || (baseOf(a).navOrder || 99) - (baseOf(b).navOrder || 99); });
      var ttm = { name: o.name, colour: teamColour(o.name) }, tlgT = fadeRowLogo(ttm);
      return '<tr class="' + (pos <= 3 ? "podium" : "") + (tlgT ? " tfrow ttblock" : "") + '"' + (tlgT ? fadeRowAttr(ttm) : "") + '><td><span class="chip' + (pos <= 3 ? " p" + pos : "") + '">' + pos + "</span></td>" +
        '<td' + (tlgT ? ' class="tfdrv"' : "") + '>' + tlgT + '<div class="driver nowrap' + (pos === 1 && o.titles ? " champion" : "") + '">' + tbar(o.name) + tlink(o.name) + '</div><div class="sub nowrap" style="color:var(--dim)">' + esc(subList(o)) + "</div></td>" +
        '<td class="r"><span class="points">' + (o.titles || '<span class="none">0</span>') + "</span></td>" +
        '<td class="tagwrap">' + (!won.length ? '<span class="none">—</span>' : !SCOPE_ALL ? seasonsDrop(won, "#view=teams") : titleCounts(won, "#view=teams")) + "</td>" +
        '<td class="t r hidesm">' + (o.rwins || '<span class="none">0</span>') + '</td><td class="t r hidesm">' + (o.racewins || '<span class="none">0</span>') + "</td>" +
        '<td class="t r hidesm">' + o.entered + '</td><td class="t r" style="color:var(--muted)">' + Number(o.points).toLocaleString("en-AU") + "</td></tr>";
    }).join("");
    if (SCOPE_ALL) {
      var bySeason = {}; champs.forEach(function (c) { (bySeason[c.x.season] = bySeason[c.x.season] || {})[groupOf(c.x)] = c; });
      $("head2").innerHTML = '<tr><th scope="col">Season</th>' + ORDER.map(function (id) { return '<th scope="col">' + esc(ALL[id].navLabel) + "</th>"; }).join("") + "</tr>";
      $("rows2").innerHTML = Object.keys(bySeason).map(Number).sort(function (a, b) { return b - a; }).map(function (sn) {
        return '<tr class="sgrid"><td><span class="seasontag">S' + sn + "</span></td>" + ORDER.map(function (id) {
          var c = bySeason[sn][id], lab = ' data-label="' + esc(ALL[id].navLabel) + '"'; if (!c) return '<td class="none"' + lab + '>\u2013</td>';
          var w = c.tab[0], r2 = c.tab[1];
          return '<td' + lab + '><a class="sgcell" href="' + baseOf(c.x).pages.championship + (c.x === baseOf(c.x) ? "" : "?season=" + c.x.season) + '#view=teams"><span class="driver nowrap">' + tbar(w.name) + esc((window.TEAM_ALIASES || {})[w.name] ? w.name : w.name) + ' <span class="sgpts">' + w.total + "</span></span>" +
            (r2 ? '<span class="sgrun">2nd ' + esc(r2.name) + " \u00b7 " + r2.total + "</span>" : "") + '<span class="sgtitle">' + esc(c.x.title.replace(/\s*Season \d+$/, "")) + "</span></a></td>";
        }).join("") + "</tr>";
      }).join("");
      return;
    }
    $("head2").innerHTML = '<tr><th scope="col">Season</th><th scope="col">Championship</th><th scope="col">Team champions</th><th scope="col" class="r">Points</th><th scope="col">Runner-up</th></tr>';
    $("rows2").innerHTML = champs.map(function (c) {
      var w = c.tab[0], r2 = c.tab[1];
      return "<tr><td>" + tag(c.x) + '</td><td class="car">' + esc(c.x.title.replace(/\s*Season \d+$/, "")) + '</td><td><div class="driver nowrap">' + tbar(w.name) + esc(w.name) + '</div></td><td class="t r">' + w.total + '</td><td class="nowrap" style="font-size:14px;color:var(--muted)">' + (r2 ? esc(r2.name) + " · " + r2.total : "—") + "</td></tr>";
    }).join("");
  }

  // Drivers / Teams switch on a championship page (only for seasons with a team championship).
  function viewSwitch() {
    var box = $("viewSwitch");
    if (!box) { box = document.createElement("div"); box.id = "viewSwitch"; box.className = "pills"; box.setAttribute("role", "group"); box.setAttribute("aria-label", "Standings"); $("seasons").parentNode.insertBefore(box, $("seasons").nextSibling); }
    var has = !!TC[S.id], view = has && readHash().view === "teams" ? "teams" : "drivers";
    box.hidden = !has;
    box.innerHTML = has ? ['drivers', 'teams'].map(function (v) { return '<button type="button" class="pill" data-view="' + v + '" aria-pressed="' + (v === view) + '">' + (v === "drivers" ? "Drivers" : (TC[S.id].manufacturers ? "Manufacturers" : "Teams")) + "</button>"; }).join("") : "";
    return view;
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-view]"); if (!b || page !== "championship") return;
    try { history.replaceState(null, "", location.pathname + location.search + (b.dataset.view === "teams" ? "#view=teams" : "")); } catch (err) {}
    championshipPage();
  });

  function teamStandingsPage() {
    var c = TC[S.id], all = tcTable(S, S.id), n = all[0].pts.length, rounds = []; for (var i = 1; i <= n; i++) rounds.push(i);
    // Privateers aren't a team: listed below the teams, without a position, and left out of the round places.
    var priv = all.filter(function (t) { return t.name === "Privateer"; }), tab = all.filter(function (t) { return t.name !== "Privateer"; });
    var notRun = c.notRun || [];
    var manu = !!c.manufacturers;
    if ($("h1title")) $("h1title").textContent = manu ? "Manufacturer Standings" : "Team Standings";
    var live = !S.final;
    $("eyebrow").textContent = S.eyebrow + (live ? " · After Round " + n : " · Final standings");
    provNote(!!(live && S.provisional));
    $("meta").textContent = manu ? tab.length + " manufacturers · " + c.scale + "-" + (c.scale - 1) + "-" + (c.scale - 2) + "…0 · as published by the club" : tab.length + " teams · best three drivers score each round · " + c.scale + "-" + (c.scale - 1) + "-" + (c.scale - 2) + "…0";
    document.title = "Team Standings · " + S.navLabel + " Season " + S.season + " · TB Race Results";
    $("teamFilter").parentNode.hidden = true;
    $("key").innerHTML = '<span><span class="rp p1" style="min-width:20px">&nbsp;</span> <span class="rp p2" style="min-width:20px">&nbsp;</span> <span class="rp p3" style="min-width:20px">&nbsp;</span> = top three ' + (manu ? "manufacturers" : "teams") + ' in the round</span>';
    if (manu) { $("rules").textContent = (c.note || "") + " Points as published by the club. Gold, silver and bronze = the top three manufacturers in each round."; }
    else $("rules").textContent = "Each round a team's best three drivers score: " + c.scale + " points for the highest-placed scoring driver, then " + (c.scale - 1) + ", " + (c.scale - 2) + " … down to 0. " + "A DC (disconnected) finish doesn't score team points. " + (c.privateersScore ? "This season Privateers took points places and scored together as \u201cPrivateer\u201d \u2013 shown below the teams without a position; they can\u2019t win the team title or a round, and aren\u2019t a team on the Teams\u2019 Titles page." : "Privateers don't score and don't take a points place.") + " Gold, silver and bronze = the top three teams in each round." + (c.note ? " " + c.note : "");
    $("source").textContent = live ? "Team standings as published by the club after Round " + n + "." : "Team standings as published by the club.";
    var rank = rounds.map(function (r) {
      var vals = tab.map(function (t) { return t.pts[r - 1]; });
      return tab.map(function (t) { var v = t.pts[r - 1]; return v > 0 ? 1 + vals.filter(function (w) { return w > v; }).length : 0; });
    });
    var champ = tab[0];
    // Podium boxes: champions, 2nd, 3rd – points and round wins (round wins = rounds where the team had the best score).
    var MEDAL = ["var(--gold)", "var(--silver)", "var(--bronze)"], LBL = [live ? "Leaders" : (manu ? "Manufacturers' champion" : "Team champions"), "2nd", "3rd"];
    $("tiles").innerHTML = tab.slice(0, 3).map(function (t, i) {
      var w = t.pts.filter(function (v, r) { return notRun.indexOf(r + 1) < 0 && rank[r][tab.indexOf(t)] === 1; }).length;
      return '<div class="tile" style="border-top:3px solid ' + MEDAL[i] + '"><div class="label">' + LBL[i] + '</div><div class="tile-big' + (i ? "" : " champion") + '" style="display:flex;align-items:center;gap:8px"><span class="bar" style="background:' + teamColour(t.name) + ';height:22px"></span>' + esc(t.name) + '</div><div class="sub">' + t.total + " pts · " + w + " round win" + (w === 1 ? "" : "s") + "</div></div>";
    }).join("");
    $("tiles").classList.add("tiles3");
    $("head").parentNode.classList.add("compact");
    $("head").innerHTML = '<tr><th scope="col">Pos</th><th scope="col">' + (manu ? "Manufacturer" : "Team") + '</th>' + rounds.map(function (r) { return '<th class="c" scope="col">R' + r + "</th>"; }).join("") + '<th scope="col" class="r">Gap</th><th scope="col" class="r">Points</th></tr>';
    $("rows").innerHTML = tab.map(function (t, i) {
      var p = i + 1;
      var tlg = manu ? "" : fadeRowLogo({ name: t.name });
      return '<tr class="' + (p <= 3 ? "podium" : "") + (tlg ? " tfrow" : "") + '"' + (tlg ? fadeRowAttr({ name: t.name, colour: teamColour(t.name) }) : "") + '><td><span class="chip' + (p <= 3 ? " p" + p : "") + '">' + p + "</span></td>" +
        '<td class="tfdrv">' + tlg + '<div class="driver nowrap' + (p === 1 ? " champion" : "") + '">' + tbar(t.name) + (manu ? esc(t.name) : tlink((window.TEAM_ALIASES || {})[t.name] || t.name, t.name)) + (p === 1 && !live ? ' <span class="crown">Champions</span>' : "") + "</div></td>" +
        t.pts.map(function (v, r) { var k = rank[r][i]; return '<td class="c">' + (notRun.indexOf(r + 1) >= 0 ? '<span class="np" title="Round not run">NP</span>' : k && k <= 3 ? '<span class="rp p' + k + '">' + v + "</span>" : '<span class="t">' + v + "</span>") + "</td>"; }).join("") +
        '<td class="t r" style="color:var(--muted)">' + (p === 1 ? "–" : "−" + (champ.total - t.total)) + '</td><td class="r"><span class="points">' + t.total + "</span></td></tr>";
    }).join("") + priv.map(function (t) {
      return '<tr class="priv"><td><span class="chip">–</span></td><td><div class="driver nowrap">' + tbar(t.name) + esc(t.name) + ' <span class="sub" style="color:var(--dim)">not a team</span></div></td>' +
        t.pts.map(function (v, r) { return '<td class="c">' + (notRun.indexOf(r + 1) >= 0 ? '<span class="np" title="Round not run">NP</span>' : '<span class="t">' + v + "</span>") + "</td>"; }).join("") +
        '<td class="t r" style="color:var(--muted)">–</td><td class="r"><span class="points">' + t.total + "</span></td></tr>";
    }).join("");
  }

  function championshipPage() {
    teamClick = null;
    if ($("tiles")) { $("tiles").classList.remove("tiles3"); $("tiles").hidden = false; }
    if ($("spodium")) $("spodium").hidden = true;
    if ($("h1title")) $("h1title").textContent = "Driver Standings";
    if (viewSwitch() === "teams") return teamStandingsPage();
    $("teamFilter").parentNode.hidden = false;
    if (S.standingsFormat === "archive") return archivePage();
    var h = readHash();
    var state = { team: h.team || "all" };
    var winners = S.rounds.map(function (r) { return { no: r.no, short: r.short, driver: r.rows[0][0] }; });
    var leader = S.standings[0];
    var tiedWith = S.standings.slice(1).filter(function (x) { return x[8] === leader[8]; }).map(function (x) { return x[1]; });
    var cols = 10 + S.rounds.length;

    $("eyebrow").textContent = S.eyebrow + (S.final ? " · Final standings" : " · After Round " + S.standingsAfter);
    provNote(!!S.provisional);
    $("rules").textContent = S.standingsRules || "";
    $("source").textContent = S.standingsSource || "";
    $("meta").textContent = S.standingsMeta || ((S.seriesLine ? S.seriesLine + " · " : "") + "Each driver's lowest round is dropped");
    document.title = "Championship · " + S.navLabel + (SEASONS.length > 1 ? " Season " + S.season : "") + " · TB Race Results";
    $("key").innerHTML = keyHtml(S.standingsKey);
    $("head").innerHTML = "<tr>" +
      '<th scope="col">Pos</th><th scope="col">Driver / Team</th><th scope="col">Car</th>' +
      S.rounds.map(function (r) {
        return '<th class="c" scope="col"><abbr title="Round ' + r.no + " · " + esc(r.short) + '" style="text-decoration:none">R' + r.no + "</abbr></th>";
      }).join("") +
      '<th scope="col" class="r">Total</th><th scope="col" class="r">Drop</th><th scope="col" class="r">Gap</th>' +
      '<th scope="col" class="r">Starts</th><th scope="col" class="r">Wins</th><th scope="col" class="r">Podiums</th>' +
      '<th scope="col" class="r">Points</th></tr>';

    var top3 = S.standings.slice(0, 3);
    podiumSlot().innerHTML = standingsPodium(S.final ? "Final standings \u00b7 season top 3" : "Championship top 3 \u00b7 after Round " + S.standingsAfter, top3.map(function (x, i) {
      var t = S.teams[x[2]] || { name: "", colour: "#8C939D" };
      var gap = i ? (x[8] === leader[8] ? "Level \u2013 behind on countback" : "\u2212" + (leader[8] - x[8]) + (S.final ? " to champion" : " to leader")) : (tiedWith.length ? (S.final ? "Champion \u2013 ahead on countback" : "Leader \u2013 ahead on countback") : (S.final ? "Season champion" : "Championship leader"));
      return { name: x[1], team: t.name, colour: t.colour, pts: x[8], gap: gap, extra: x[10] + " win" + (x[10] === 1 ? "" : "s") + " \u00b7 " + x[11] + " podium" + (x[11] === 1 ? "" : "s") };
    }));
    $("spodium").hidden = false;
    $("tiles").hidden = false;
    $("tiles").innerHTML =
      '<div class="tile rwtile"><div class="label">Round winners</div>' +
      S.rounds.map(function (r) { var w = r.rows[0], t = S.teams[w[1]] || {}; return winnerRow("R" + r.no + " \u00b7 " + esc(r.short), w[0], t.name, t.colour); }).join("") +
      "</div>";

    var cell = roundCell;

    function render() {
      writeHash(state);
      $("teamFilter").innerHTML = '<span class="label">Team</span>' +
        pill("All teams", state.team === "all", 'data-team="all"') +
        Object.keys(S.teams).map(function (k) { return pill(team(k).name, state.team === k, 'data-team="' + k + '"', team(k).colour); }).join("");

      $("rows").innerHTML = S.standings.filter(function (x) {
        return state.team === "all" || x[2] === state.team;
      }).map(function (x) {
        var p = Number(x[0]);
        var t = team(x[2]);
        return '<tr class="' + (p <= 3 ? "podium" : "") + (fadeRowAttr(t) ? " tfrow" : "") + '"' + fadeRowAttr(t) + '>' +
          '<td><span class="chip' + (p <= 3 ? " p" + p : "") + '">' + esc(x[0]) + "</span></td>" +
          '<td class="tfdrv">' + fadeRowLogo(t) + '<div class="driver' + (p === 1 ? " champion" : "") + '">' + plink(x[1]) + (p === 1 && S.final ? ' <span class="crown">Champion</span>' : "") + '</div><div class="sub nowrap">' + bar(t.colour) + esc(t.name) + "</div></td>" +
          '<td class="car">' + (esc(car(x[3])) || "—") + "</td>" +
          x[4].map(function (v) { return '<td class="c">' + cell(v) + "</td>"; }).join("") +
          '<td class="t r" style="color:var(--muted)">' + x[5] + "</td>" +
          '<td class="t r" style="color:var(--dim)">' + x[6] + "</td>" +
          (x[7] === "Leader" ? '<td class="r"><span class="winner" style="font-size:15px' + (S.final ? ';color:#F2CF5B' : '') + '">' + (S.final ? "Champion" : "Leader") + '</span></td>' : '<td class="t r" style="color:var(--muted)">' + esc(x[7]) + "</td>") +
          '<td class="t r">' + x[9] + "</td>" +
          '<td class="t r">' + (x[10] || '<span class="none">0</span>') + "</td>" +
          '<td class="t r">' + (x[11] || '<span class="none">0</span>') + "</td>" +
          '<td class="r"><span class="points">' + x[8] + "</span></td>" +
          "</tr>";
      }).join("") || '<tr><td colspan="' + cols + '" class="empty">No drivers in this team.</td></tr>';
    }

    teamClick = function (t) { state.team = t; render(); };
    render();
  }

  /* ---------------- Home (club landing page) ---------------- */
  function homePage() {
    // Old WJF Trophy links (index.html#round=…) open the WJF results page.
    if (/(^|[#&])(round|lobby|team)=/.test(location.hash)) { location.replace(ALL["gt3-endurance"].pages.results + location.hash); return; }
    var cur = ORDER.map(function (id) { return ALL[id]; });
    var after = Math.min.apply(null, cur.map(function (x) { return x.standingsAfter || 0; }));
    var season = cur[0].season;
    $("eyebrow").textContent = "Season " + season + (after ? " · after Round " + after : "");
    var CAL = window.CALENDAR, nr = CAL && CAL.season === season ? CAL.rounds.filter(function (r) { return r.no === after + 1; })[0] : null;
    if (nr) {
      var nT = trackOf(nr.track), nL = layoutOf(nr.track, nT), nM = LAYOUT_IMG[nT + "|" + nL] ? nL : "";
      $("next").innerHTML = '<a class="nxmap" href="tracks.html?t=' + encodeURIComponent(nT) + (nM ? "&amp;l=" + encodeURIComponent(nM) : "") + '" aria-label="' + esc(nT) + ' track history">' + trackArt(nT, "nxm", nM) + "</a>" + '<div><div class="k">Next up · Round ' + nr.no + '</div><div class="t">' + esc(nr.track) + '</div></div><div class="d">' + nr.dates.map(function (d, i) {
        var x = cur[i];
        // Once a series has run this round: green box, tick and the winner (top lobby), linking to that round's results.
        var res = x && (x.rounds || []).filter(function (r) { return r.no === nr.no; })[0];
        var win = res && (res.rows.filter(function (y) { return y[5] === "Winner"; })[0] || res.rows[0]);
        if (res) return '<a class="nd done" href="' + x.pages.results + "#round=" + nr.no + '"><small>' + esc(x.navLabel) + '</small><span><span class="ok" aria-label="Done">\u2713</span>' + esc(d) + "</span>" + (win ? '<span class="w">Won by ' + esc(win[0]) + "</span>" : "") + "</a>";
        return '<a class="nd" href="' + (x ? x.pages.results : "#") + '"><small>' + esc(x ? x.navLabel : "") + "</small>" + esc(d) + "</a>";
      }).join("") + "</div>";
    } else $("next").hidden = true;
    var DAY = { "wrx-evo-gr4": "Tuesday", "narly-cup": "Thursday", "gt3-endurance": "Friday" };
    var MEM = { "narly-cup": "In memory of Cav Bennett (NarlyDude71)", "gt3-endurance": "In memory of Wayne Fraser (WJF73)" };
    var SUB = { "wrx-evo-gr4": "WRX V Evo GR4 Trailblazers", "narly-cup": "Trailblazers Narly Cup GT500", "gt3-endurance": "GT3 Endurance Championship" };
    $("cards").innerHTML = cur.map(function (x) {
      var tm = function (k) { return (x.teams && x.teams[k]) || { name: k, colour: "#8C939D" }; };
      var top = (x.standings || []).slice(0, 3);
      var lr = x.rounds && x.rounds.length ? x.rounds[x.rounds.length - 1] : null;
      var past = Object.keys(ALL).map(function (k) { return ALL[k]; }).filter(function (y) { return groupOf(y) === x.id && y.final && !y.noChampion && y.standings && y.standings.length; })
        .sort(function (a, b) { return b.season - a.season; })[0];
      return '<article class="card tbcard"><i class="tbwm" aria-hidden="true"></i><div class="day">' + (DAY[x.id] || "") + "</div><h3>" + esc(x.navLabel) + '</h3><div class="sub2">' + esc(SUB[x.id] || x.title) + "</div>" +
        (MEM[x.id] ? '<div class="mem">' + MEM[x.id] + "</div>" : "") +
        (function () {
          var drv = '<div class="lb">' + top.map(function (r, i) {
          return '<div><span class="p p' + (i + 1) + '">' + esc(r[0]) + '</span><span class="nm"><i style="background:' + tm(r[2]).colour + '"></i>' + esc(r[1]) + '</span><span class="pts">' + r[8] + "</span></div>";
        }).join("") + "</div>";
          var c = (window.TEAM_CHAMPS || {})[x.id];
          if (!c) return drv;
          // Drivers and Teams side by side (current season team standings).
          var TS = { "Roadsick Racing": "Roadsick", "Mad Turtle Racing": "Mad Turtle", "MC Motorsport": "MC", "Triple R Motorsport": "Triple R", "Gerbil Racing Team": "Gerbil" };
          var tt = Object.keys(c.teams).filter(function (t) { return t !== "Privateer"; }).map(function (t) { return [t, c.teams[t].reduce(function (a, b) { return a + b; }, 0)]; })
            .sort(function (a, b) { return b[1] - a[1]; }).slice(0, 3);
          var teams = '<div class="lb">' + tt.map(function (t, i) { return '<div><span class="p p' + (i + 1) + '">' + (i + 1) + '</span><span class="nm"><i style="background:' + ((window.CLUB_TEAMS || {})[t[0]] || "#8C939D") + '"></i>' + esc(TS[t[0]] || t[0]) + '</span><span class="pts">' + t[1] + "</span></div>"; }).join("") + "</div>";
          return '<div class="two"><div><div class="colh">Drivers</div>' + drv + '</div><div><div class="colh">Teams</div>' + teams + "</div></div>";
        })() +
        '<div class="facts">' + (lr ? "Last winner: <b>" + esc(lr.rows[0][0]) + "</b> · " + esc(lr.short) + "<br>" : "") +
        (past ? "Season " + past.season + " champion: <b>" + esc(past.standings[0][1]) + "</b>" : "") + "</div>" +
        '<div class="btns"><a class="pri" href="' + x.pages.results + '">Results</a><a href="' + x.pages.championship + '">Standings</a></div></article>';
    }).join("");
  }

  /* ---------------- Calendar page (one series) ---------------- */
  // Season calendar from data/calendar.js; finished rounds show the winner and link to the results.
  /* ---------------- Driver search (home page and profiles) ---------------- */
  var dsCount = 0;
  // hrefFn(name) → link for a picked driver (default: their profile); label / value optional.
  function driverSearch(where, list, autofocus, hrefFn, label, value) {
    hrefFn = hrefFn || function (n) { return "driver.html?name=" + encodeURIComponent(n); };
    var uid = "ds" + (++dsCount), teamsToo = list.some(function (o) { return o.isTeam; });
    if (!where) return;
    var box = document.createElement("div"); box.className = "dsearch";
    box.innerHTML = '<label class="dslabel" for="' + uid + '">' + esc(label || (teamsToo ? "Find a driver or team" : "Find a driver")) + '</label><div class="dsbox"><svg class="dsicon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>' +
      '<input id="' + uid + '" type="search" autocomplete="off" spellcheck="false" placeholder="' + (teamsToo ? "Type a driver or team name" : "Type a driver’s name") + '" aria-controls="' + uid + 'L" aria-autocomplete="list"><div class="dsres" id="' + uid + 'L" role="listbox" hidden></div></div>';
    where.parentNode.insertBefore(box, where.nextSibling);
    var inp = box.querySelector("input"), res = box.querySelector(".dsres"), sel = 0, hits = [];
    var short = function (n) { return n.replace(" Racing Team", "").replace(" Racing", "").replace(" Motorsport", ""); };
    var hl = function (n, q) { var i = n.toLowerCase().indexOf(q); return i < 0 ? esc(n) : esc(n.slice(0, i)) + "<mark>" + esc(n.slice(i, i + q.length)) + "</mark>" + esc(n.slice(i + q.length)); };
    var draw = function () {
      var q = inp.value.trim().toLowerCase();
      if (!q) { res.hidden = true; res.innerHTML = ""; hits = []; return; }
      hits = list.filter(function (o) { return o.name.toLowerCase().indexOf(q) >= 0 || (o.also && o.also.toLowerCase().indexOf(q) >= 0); })
        .sort(function (a, b) { return (b.name.toLowerCase().indexOf(q) === 0) - (a.name.toLowerCase().indexOf(q) === 0) || b.active - a.active || b.starts - a.starts; }).slice(0, 8);
      sel = 0;
      res.innerHTML = hits.length ? hits.map(function (o, i) {
        return '<a role="option" href="' + (o.isTeam ? "team.html?name=" + encodeURIComponent(o.name) : hrefFn(o.name)) + '"' + (i === sel ? ' class="on" aria-selected="true"' : "") + '><i style="background:' + ((o.team && o.team.colour) || "#8C939D") + '"></i><span class="dsn">' + hl(o.name, q) + "</span><small>" +
          (o.isTeam ? '<span class="dsteam">Team</span>' + (o.also ? "Previously " + esc(o.also) : "") : esc(o.team ? short(o.team.name) : "") + " · " + (o.active ? "Season 18" : o.starts + " starts")) + "</small></a>";
      }).join("") : '<div class="dsnone">No driver found</div>';
      res.hidden = false;
    };
    var mark = function () { [].forEach.call(res.querySelectorAll("a"), function (a, i) { a.className = i === sel ? "on" : ""; a.setAttribute("aria-selected", i === sel ? "true" : "false"); }); };
    inp.addEventListener("input", draw);
    inp.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" && hits.length) { sel = (sel + 1) % hits.length; mark(); e.preventDefault(); }
      else if (e.key === "ArrowUp" && hits.length) { sel = (sel - 1 + hits.length) % hits.length; mark(); e.preventDefault(); }
      else if (e.key === "Enter" && hits[sel]) { location.href = hits[sel].isTeam ? "team.html?name=" + encodeURIComponent(hits[sel].name) : hrefFn(hits[sel].name); }
      else if (e.key === "Escape") { inp.value = ""; draw(); }
    });
    document.addEventListener("click", function (e) { if (!box.contains(e.target)) res.hidden = true; });
    inp.addEventListener("focus", function () { if (inp.value.trim()) draw(); });
    if (value) inp.value = value;
    if (autofocus) inp.focus();
  }
  // TRD (optional): also list the teams (former names searchable too).
  function searchList(DRD, TRD) {
    var active = {};
    ORDER.forEach(function (id) { (ALL[id].standings || []).forEach(function (r) { if (r[9] > 0) active[r[1]] = true; }); });
    var out = DRD.all.map(function (o) { return { name: o.name, team: o.team, starts: o.starts, active: active[o.name] ? 1 : 0 }; });
    if (TRD) TRD.all.forEach(function (t) {
      var f = TRD.formerly[t.name];
      out.push({ name: t.name, isTeam: true, also: f && f.list ? f.list.join(" / ") : "", team: { name: t.name, colour: t.colour }, starts: 100000 + t.starts, active: 1 });
    });
    return out;
  }

  /* ---------------- Driver profile (driver.html?name=…) ---------------- */
  /* Season 18 round by round on driver profiles. */
  function roundByRound(N) {
    var cal = window.CALENDAR || window.SEASON_CALENDAR || null;
    var blocks = ORDER.map(function (id) {
      var x = ALL[id]; if (!x || x.final || !x.rounds) return "";
      var st = (x.standings || []).filter(function (r) { return r[1] === N; })[0];
      if (!st) return "";
      var LOB = { Blue: "#4C8DFF", Red: "#F0524A" };
      var rows = x.rounds.map(function (rd, i) {
        var all = rd.rows, idx = -1;
        all.forEach(function (r, j) { if (r[0] === N) idx = j; });
        var me = idx >= 0 ? all[idx] : null;
        var fastest = Infinity; all.forEach(function (r) { var v = secs(r[7]); if (v < fastest) fastest = v; });
        var cellv = String((st[4] || [])[i] == null ? "–" : st[4][i]);
        var href = x.pages.results + "#round=" + rd.no;
        var pos, res, best = "", lob = "";
        if (me && me[4] === "DNS") me = null;
        if (me) {
          var out = me[8] === "o";
          pos = '<span class="chip' + (!out && idx < 3 ? " p" + (idx + 1) : out ? " nc" : "") + '">' + (idx + 1) + "</span>";
          res = out ? '<span class="status">' + esc(me[4] || "DNF") + "</span>" : idx === 0 ? '<span class="t">' + esc(me[4]) + '</span> <span class="rwin">Win</span>' : '<span class="t">' + esc(me[5] || me[4]) + "</span>";
          best = me[7] ? (secs(me[7]) === fastest ? '<span class="fl" title="Fastest lap of the round">' + esc(me[7]) + "</span>" : '<span class="t">' + esc(me[7]) + "</span>") : "";
          if (x.hasLobbies && me[2]) lob = '<span class="sub nowrap rbrlob">' + bar(LOB[me[2]] || "#8C939D") + esc(me[2]) + "</span>";
        } else {
          pos = '<span class="none">\u2013</span>';
          res = /^(DNS|RGQ|DQ)$/.test(cellv) ? '<span class="status">' + cellv + "</span>" : '<span class="none">Did not enter</span>';
        }
        return '<tr><td class="nowrap rbrrd"><a href="' + href + '">R' + rd.no + '</a></td><td><a class="rbrno" href="' + href + '">R' + rd.no + "</a>" + esc(rd.short) + '</td><td class="c">' + pos + '</td><td><div class="rbrres">' + res + "</div></td>" + (x.hasLobbies ? "<td>" + (lob || '<span class="none">\u2013</span>') + "</td>" : "") + '<td class="r rbrbl">' + (best || '<span class="none">\u2013</span>') + '</td><td class="c rbrpts">' + roundCell(cellv) + "</td></tr>";
      }).join("");
      var left = (x.roundCount || 10) - x.rounds.length;
      return '<div class="rbr"><div class="rbrh"><b>' + esc(x.navLabel) + '</b><span>P' + st[0] + " \u00b7 " + st[8] + " pts" + (left > 0 ? " \u00b7 " + left + (left === 1 ? " round to go" : " rounds to go") : "") + '</span></div><div class="scroll"><table class="pftable rbrt"><thead><tr><th scope="col" class="rbrrd">Rd</th><th scope="col">Track</th><th scope="col" class="c">Pos</th><th scope="col">Result</th>' + (x.hasLobbies ? '<th scope="col">Lobby</th>' : "") + '<th scope="col" class="r rbrbl">Best<span class="rbrlg"> lap</span></th><th scope="col" class="c rbrpts">Points</th></tr></thead><tbody>' + rows + "</tbody></table></div></div>";
    }).join("");
    return blocks ? '<h2 class="section-title">Season 18 round by round</h2><div class="rbrs">' + blocks + '</div><p class="pfnote">Pos = finishing position in the round (all lobbies together). Purple best lap = fastest lap of the round. Struck-out points = dropped round (points are shown on larger screens).</p>' : "";
  }

  /* Head-to-head between every pair of drivers – the same rule as the compare page: every round both drivers started in the same race
     (older seasons by round points, same points don't count; the current season by finishing order). Used by Rivalries and driver profiles. */
  var H2H = null;
  function h2hAll() {
    if (H2H) return H2H;
    var races = [];
    Object.keys(ALL).map(function (k) { return ALL[k]; }).forEach(function (x) {
      var season = x.season || 18, gid = groupOf(x);
      if (x.standingsFormat === "archive") {
        if (!x.standings) return;
        var n = 0; x.standings.forEach(function (r) { n = Math.max(n, (r[3] || []).length); });
        for (var i = 0; i < n; i++) {
          var sc = [];
          x.standings.forEach(function (r) { var v = String((r[3] || [])[i] == null ? "" : r[3][i]); if (/^\d/.test(v)) { var p = parseInt(v, 10); sc.push([r[1], x.noPoints ? -p : p]); } });
          races.push({ season: season, round: i + 1, gid: gid, cur: false, sc: sc });
        }
      } else if (x.rounds) {
        x.rounds.forEach(function (rd) {
          var sc = [];
          rd.rows.forEach(function (y, i) { if (y[8] !== "o") sc.push([y[0], -i]); });
          races.push({ season: season, round: rd.no, gid: gid, cur: true, sc: sc });
        });
      }
    });
    races.sort(function (a, b) { return a.season - b.season || a.round - b.round || ORDER.indexOf(a.gid) - ORDER.indexOf(b.gid); });
    var P = {};
    races.forEach(function (r) {
      var sc = r.sc;
      for (var i = 0; i < sc.length; i++) for (var j = i + 1; j < sc.length; j++) {
        if (sc[i][1] === sc[j][1] || sc[i][0] === sc[j][0]) continue;
        var u = sc[i], v = sc[j]; if (u[0] > v[0]) { var t = u; u = v; v = t; }
        var k = u[0] + "\u0001" + v[0], h = P[k] || (P[k] = { A: u[0], B: v[0], n: 0, a: 0, cn: 0, ca: 0, g: {}, last: [] });
        var aw = u[1] > v[1];
        h.n++; if (aw) h.a++;
        var g = h.g[r.gid] || (h.g[r.gid] = [0, 0]); g[aw ? 0 : 1]++;
        if (r.cur) { h.cn++; if (aw) h.ca++; }
        h.last.push(aw ? 1 : 0); if (h.last.length > 5) h.last.shift();
      }
    });
    var act = {};
    ORDER.forEach(function (id) { (ALL[id].standings || []).forEach(function (r) { if (r[9] > 0) act[r[1]] = 1; }); });
    H2H = { pairs: Object.keys(P).map(function (k) { var h = P[k]; h.b = h.n - h.a; h.cb = h.cn - h.ca; return h; }), active: act };
    return H2H;
  }
  var RIVAL_MIN = 50;
  var rvClose = function (x, y) { return Math.abs(x.a - x.b) / x.n - Math.abs(y.a - y.b) / y.n || y.n - x.n; };
  var rvLogo = function (n, cls) { var t = clubTeam(n, BASE.season || 18); var lg = t && t.name && t.name !== "Privateer" ? teamLogo(t.name) : ""; return lg ? '<img class="' + cls + '" src="assets/teams/' + lg + '.png" alt="' + esc(t.name) + '" title="' + esc(t.name) + '">' : ""; };
  var rvColour = function (n) { return ((clubTeam(n, BASE.season || 18) || {}).colour) || "#8C939D"; };
  var rvBar = function (a, b, ca, cb) { var pa = a + b ? a / (a + b) * 100 : 50; return '<div class="rvbar"><span style="width:' + pa + "%;background:" + ca + '"></span><span style="width:' + (100 - pa) + "%;background:" + (cb === ca ? "#C9CDD3" : cb) + '"></span></div>'; };
  var rvCur = function (h) { return h.cn ? "S" + (BASE.season || 18) + " " + h.ca + "–" + h.cb : "Not met in S" + (BASE.season || 18); };

  /* Rivalries page (Records): closest head-to-heads between current drivers. */
  function rivalriesPage() {
    var D = h2hAll(), act = D.active, S = BASE.season || 18;
    var live = D.pairs.filter(function (h) { return act[h.A] && act[h.B]; });
    var close = live.filter(function (h) { return h.n >= RIVAL_MIN; }).sort(rvClose);
    var tname = function (n) { return ((clubTeam(n, S) || {}).name) || "Privateer"; };
    var cmp = function (h) { return "compare.html?a=" + encodeURIComponent(h.A) + "&b=" + encodeURIComponent(h.B); };
    var nm = function (n, right) { var c = rvColour(n), lg = rvLogo(n, "rvlg2"), bar = '<i style="background:' + c + '"></i>'; return '<span class="rvnm' + (right ? " r" : "") + '">' + (right ? "" : bar + lg) + plink(n) + (right ? lg + bar : "") + "</span>"; };
    var row = function (h) {
      return '<tr><td>' + nm(h.A) + '</td><td class="rvrec"><a href="' + cmp(h) + '" title="Full head to head"><div class="rvnums"><span>' + h.a + "</span><span>" + h.b + "</span></div>" + rvBar(h.a, h.b, rvColour(h.A), rvColour(h.B)) + "</a></td><td>" + nm(h.B, true) +
        '</td><td class="rvm hidesm">' + h.n + ' races</td><td class="rvm hidesm">' + rvCur(h) + "</td></tr>";
    };
    var html = "";
    var top = close[0];
    if (top) {
      var lead = top.a === top.b ? "dead level" : (top.a > top.b ? top.A : top.B) + " has the edge";
      var ca = rvColour(top.A), cb = rvColour(top.B);
      html += '<div class="rvhero rvsplitbg" style="--ca:' + ca + ";--cb:" + cb + '"><div class="rveb">The closest rivalry in the club</div>' +
        '<div class="rvvs"><div class="rvdn">' + plink(top.A) + '<small>' + rvLogo(top.A, "rvhlg") + esc(tname(top.A)) + '</small></div><div class="rvsc">' + top.a + "<i>–</i>" + top.b + '</div><div class="rvdn r">' + plink(top.B) + '<small>' + esc(tname(top.B)) + rvLogo(top.B, "rvhlg") + "</small></div></div>" +
        rvBar(top.a, top.b, ca, cb) + '<div class="rvsub">' + top.n + " races together · " + (top.a === top.b ? "dead level" : "separated by " + Math.abs(top.a - top.b) + " · " + lead) + "</div>" +
        '<div class="rvsplit">' + ORDER.map(function (id) { var g = top.g[id]; return g ? "<div><b>" + g[0] + "–" + g[1] + "</b><span>" + esc(SHORT(ALL[id])) + "</span></div>" : ""; }).join("") +
        "<div><b>" + (top.cn ? top.ca + "–" + top.cb : "–") + "</b><span>GT7 Season " + S + "</span></div>" +
        '<div><span>Last ' + top.last.length + '</span><div class="rvl5">' + top.last.map(function (w) { var n = w ? top.A : top.B; return '<i style="background:' + (w ? ca : (cb === ca ? "#C9CDD3" : cb)) + '" title="' + esc(n) + ' ahead">' + esc(n.charAt(0).toUpperCase()) + "</i>"; }).join("") + "</div></div></div>" +
        '<a class="rvfull" href="' + cmp(top) + '">Full head to head →</a></div>';
    }
    html += '<h2 class="section-title">Closest rivalries</h2><p class="mssub">Current drivers with ' + RIVAL_MIN + "+ races together · closest record first</p>" +
      '<div class="scroll"><table class="rvt"><tbody>' + close.slice(0, 10).map(row).join("") + "</tbody></table></div>";
    var season = live.filter(function (h) { return h.cn >= 10; }).sort(function (x, y) { return Math.abs(x.ca - x.cb) - Math.abs(y.ca - y.cb) || y.cn - x.cn; }).slice(0, 4);
    if (season.length) html += '<h2 class="section-title">Closest this season</h2><p class="mssub">GT7 Season ' + S + " · 10+ races together</p>" + '<div class="rvcards">' + season.map(function (h) {
      return '<a class="rvc" href="' + cmp(h) + '"><div class="rvcp"><span style="color:' + rvColour(h.A) + '">' + esc(h.A) + '</span><span style="color:' + rvColour(h.B) + '">' + esc(h.B) + '</span></div><div class="rvcs">' + h.ca + "<i>–</i>" + h.cb + '</div><div class="rvcf">' + h.cn + " races · all-time " + h.a + "–" + h.b + "</div></a>";
    }).join("") + "</div>";
    html += '<h2 class="section-title">Most races together</h2><p class="mssub">Current drivers</p><div class="scroll"><table class="rvt"><tbody>' + live.slice().sort(function (x, y) { return y.n - x.n; }).slice(0, 5).map(row).join("") + "</tbody></table></div>";
    html += '<p class="pfnote">Counted as on the compare page: every round both drivers started in the same race and finished with a result – older seasons by round points (same points don’t count), GT7 Season ' + S + " by finishing order. Current drivers = racing in GT7 Season " + S + ". Tap a record for the full head to head.</p>";
    $("riv").innerHTML = html;
  }

  /* Season Awards (Records). Current season: worked out from the race results. Older seasons: from the championship sheets
     (places from podium markers / points, as in Recent form). Average finish and Mr Consistent need 10+ finishes. */
  function awardsPlaces(x) {
    // Per round: { name: place } for an archive season (null where the place isn't known).
    var season = x.season, nR = x.roundCount || 0, out = [];
    (x.standings || []).forEach(function (r) { nR = Math.max(nR, (r[3] || []).length); });
    for (var i = 0; i < nR; i++) {
      var cs = (x.standings || []).map(function (q) { return [q[1], String((q[3] || [])[i] == null ? "" : q[3][i])]; });
      var pv = function (re) { var c = cs.filter(function (c) { return re.test(c[1]); })[0]; return c ? parseInt(c[1], 10) : null; };
      var w1 = pv(/p1/), w2 = pv(/p2/), w3 = pv(/p3/), ok = w1 && (w2 == null || w2 === w1 - 2) && (w3 == null || w3 === w1 - 4);
      var rd = {};
      cs.forEach(function (c) {
        var m = /p([123])/.exec(c[1]), v = parseInt(c[1], 10), pl = null;
        if (m) pl = +m[1]; else if (!/^\d/.test(c[1])) return;
        else if (x.noPoints) pl = v; else if (season >= 11) pl = v > 0 && v <= 40 ? 44 - v : null; else if (ok && w1 - 1 - v >= 4) pl = w1 - 1 - v;
        rd[c[0]] = pl;
      });
      out.push(rd);
    }
    return out;
  }
  function awardsPage() {
    var CUR = BASE.season || 18, MIN = 10, CAL = window.CALENDAR || {};
    var seasons = {}; Object.keys(ALL).forEach(function (k) { var x = ALL[k]; if (x.standings && x.standings.length) seasons[x.season || CUR] = 1; });
    var list = Object.keys(seasons).map(Number).sort(function (a, b) { return b - a; });
    var want = parseInt(new URLSearchParams(location.search).get("season"), 10), SEA = seasons[want] ? want : CUR;
    var isCur = SEA === CUR;
    var ofSeason = function (n) { return ORDER.map(function (id) { return n === CUR ? ALL[id] : ALL[id + "-s" + n]; }).filter(function (x) { return x && x.standings && x.standings.length; }); };
    var XS = ofSeason(SEA);
    var total = isCur ? ((CAL.rounds || []).length || 10) : Math.max.apply(null, XS.map(function (x) { return x.roundCount || 10; }));
    var after = isCur ? Math.min.apply(null, XS.map(function (x) { return x.standingsAfter || 0; })) : total;
    var final = !isCur || (after >= total && !XS.some(function (x) { return x.provisional; }));
    var noPts = XS.every(function (x) { return x.noPoints; });
    var secs = function (t) { var m = /^(?:(\d+):)?(\d+):(\d+\.\d+)$/.exec(t || ""); return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) : null; };
    var gap = function (t) { var m = /^\+(?:(\d+):)?(\d+\.\d+)$/.exec(t || ""); return m ? (+(m[1] || 0)) * 60 + (+m[2]) : null; };
    var avg = function (a) { return a.reduce(function (x, y) { return x + y; }, 0) / a.length; };
    var sd = function (a) { var m = avg(a); return Math.sqrt(avg(a.map(function (v) { return (v - m) * (v - m); }))); };
    var D = {}, races = 0, closest = null;
    var dr = function (n) { return D[n] || (D[n] = { n: n, st: 0, w: 0, pd: 0, fl: 0, pts: 0, pos: [], h1: [], h2: [], team: null }); };
    var placesOf = function (n) {
      // { name: [places] } for season n (for Most improved).
      var o = {};
      ofSeason(n).forEach(function (x) {
        if (x.standingsFormat === "archive") awardsPlaces(x).forEach(function (rd) { Object.keys(rd).forEach(function (k) { if (rd[k]) (o[k] = o[k] || []).push(rd[k]); }); });
        else (x.rounds || []).forEach(function (rd) { var k = 0; rd.rows.forEach(function (r) { if (r[8] === "c" || r[8] === "l") { k++; (o[r[0]] = o[r[0]] || []).push(k); } }); });
      });
      return o;
    };
    XS.forEach(function (x) {
      var half = Math.ceil((x.roundCount || total) / 2);
      if (x.standingsFormat === "archive") {
        var P = awardsPlaces(x); races += P.length;
        x.standings.forEach(function (r) {
          var cells = r[3] || [], st = archiveStarts(cells); if (!st) return;
          var d = dr(r[1]); d.st += st; d.team = clubTeam(r[1], SEA) || d.team;
          d.w += cells.filter(function (v) { return /p1/.test(v); }).length; d.pd += cells.filter(function (v) { return /p[123]/.test(v); }).length;
          if (!x.noPoints) d.pts += +r[6] || 0;
          P.forEach(function (rd, i) { var pl = rd[r[1]]; if (pl) { d.pos.push(pl); (i < half ? d.h1 : d.h2).push(pl); } });
        });
      } else {
        x.standings.forEach(function (r) { if (r[9] > 0) dr(r[1]).pts += +r[8] || 0; });
        (x.rounds || []).forEach(function (rd) {
          races++;
          var best = null, k = 0, cls = [];
          rd.rows.forEach(function (r) { var b = secs(r[7]); if (b && (!best || b < best[1])) best = [r[0], b]; });
          if (best) dr(best[0]).fl++;
          rd.rows.forEach(function (r) {
            if (r[4] === "DNS") return;
            var d = dr(r[0]); d.st++; d.team = x.teams[r[1]] || d.team;
            if (r[8] === "o") return;
            k++; cls.push(r); d.pos.push(k); (rd.no <= half ? d.h1 : d.h2).push(k);
            if (k === 1) d.w++; if (k <= 3) d.pd++;
          });
          if (cls[1]) { var gv = gap(cls[1][5]); if (gv != null && (!closest || gv < closest.g)) closest = { g: gv, a: cls[0][0], b: cls[1][0], s: x.navLabel, r: rd.no, t: rd.short, ta: x.teams[cls[0][1]] }; }
        });
      }
    });
    var prev = SEA > 1 ? placesOf(SEA - 1) : {}, ever = {};
    Object.keys(ALL).map(function (k) { return ALL[k]; }).forEach(function (x) { if (x.standingsFormat === "archive" && x.standings && (x.season || CUR) < SEA) x.standings.forEach(function (r) { if (archiveStarts(r[3] || [])) ever[r[1]] = 1; }); });
    var L = Object.keys(D).map(function (n) { return D[n]; });
    var top = function (f, filt) { return L.filter(filt || function () { return true; }).sort(f); };
    var col = function (t) { return (t && t.colour) || "#8C939D"; };
    var tlogo = function (t) { var n = t && ((window.TEAM_ALIASES || {})[t.name] || t.name); return n && TEAM_LOGO[n] ? TEAM_LOGO[n] : ""; };
    var rest = function (arr, f) { return arr.slice(1, 3).map(function (d) { return "<b>" + esc(d.n) + "</b> " + f(d); }).join(" · "); };
    var card = function (k, name, team, stat, sub, ru, gold, teamLine) {
      var lg = tlogo(team);
      var tc = team && team.colour ? team.colour : "";
      return '<div class="awc' + (gold ? " gold" : "") + (tc ? ' tcol" style="--tc:' + tc : "") + '">' + (lg ? '<img class="lg" src="assets/teams/' + lg + '.png" alt="" aria-hidden="true">' : "") + '<div class="k">' + k + '</div><div class="who"><i style="background:' + col(team) + '"></i>' + (teamLine ? esc(name) : plink(name)) + '</div><div class="tm">' + esc(teamLine || (team ? team.name : "")) + '</div><div class="st">' + stat + "<small>" + sub + "</small></div>" + (ru ? '<div class="ru">' + ru + "</div>" : "") + "</div>";
    };
    // Shared award: every tied driver shown with team colour and logo (26 Dec).
    var cardTie = function (k, list, stat, sub) {
      var shown = list.slice(0, 3), more = list.length - shown.length;
      var cols = shown.map(function (d) { return d.team && d.team.colour ? d.team.colour : "#8C939D"; });
      var bg = cols.map(function (c, i) { var x = shown.length === 1 ? 100 : Math.round(i * 100 / (shown.length - 1)); return "radial-gradient(300px 200px at " + x + "% 0%, color-mix(in srgb, " + c + " 24%, transparent), transparent 72%)"; }).join(", ");
      return '<div class="awc awtie" style="background:' + bg + ', var(--panel);border-color:color-mix(in srgb, ' + cols[0] + ' 30%, var(--border))"><div class="k">' + k + ' <span class="awshared">Shared</span></div>' +
        shown.map(function (d) { var lg = tlogo(d.team); return '<div class="awone">' + (lg ? '<img src="assets/teams/' + lg + '.png" alt="" aria-hidden="true">' : '<i style="background:' + col(d.team) + '"></i>') + '<div><div class="who">' + plink(d.n) + '</div><div class="tm">' + esc(d.team ? d.team.name : "") + "</div></div></div>"; }).join("") +
        '<div class="st">' + stat + "<small>" + sub + (more > 0 ? " · +" + more + " more" : "") + "</small></div></div>";
    };
    var f1 = function (v) { return v.toFixed(1); };
    var teamOf = function (x, r) { return x.standingsFormat === "archive" ? clubTeam(r[1], SEA) : x.teams[r[2]]; };
    var ptsOf = function (x, r) { return x.standingsFormat === "archive" ? +r[6] || 0 : +r[8] || 0; };
    var html = '<div class="pills awseas" role="group" aria-label="Season"><label class="label" for="awSeason">Season</label><span class="selectwrap"><span class="selectshown" aria-hidden="true">Season ' + SEA + (isCur && !final ? " \u00b7 current" : "") + '</span><select id="awSeason" class="select" aria-label="Season">' +
      list.map(function (n) { return '<option value="' + n + '"' + (n === SEA ? " selected" : "") + ">Season " + n + (n === CUR && !final ? " \u00b7 current" : "") + "</option>"; }).join("") + "</select></span></div>" +
      '<p class="lead">The best of GT7 Season ' + SEA + " across all three series.</p>" +
      '<div class="awpv' + (final ? " fin" : "") + '">' + (final ? "Final · GT7 Season " + SEA : "Preview · after Round " + after + " · final after Round " + total) + "</div>";
    // Champions
    html += '<div class="awsec">' + (final ? "Champions" : "Championship leaders") + '</div><div class="awchamps">' + XS.map(function (x) {
      var st = x.standings, l = st[0], t = teamOf(x, l), lbl = esc(baseOf(x).navLabel);
      if (x.noPoints) return card(lbl, l[1], t, x.noChampion ? "–" : "1st", x.noChampion ? "no championship – GT7 Season 1 had no points" : "", st.slice(1, 3).map(function (r) { return "<b>" + esc(r[1]) + "</b>"; }).join(" · "), true);
      var g2 = st[1] ? ptsOf(x, l) - ptsOf(x, st[1]) : 0;
      var won = final || x.final || x.standingsFormat === "archive";   // this series' season is finished
      return card(lbl, l[1], t, ptsOf(x, l), "pts" + (st[1] ? " · " + (g2 ? (won ? "won by " : "leads by ") + g2 : (won ? "won on countback" : "ahead on countback")) : ""), st.slice(1, 3).map(function (r) { return "<b>" + esc(r[1]) + "</b> " + ptsOf(x, r); }).join(" · "), true);
    }).join("") + "</div>";
    // Driver awards
    var cards = [];
    var w = top(function (a, b) { return b.w - a.w || b.pd - a.pd; });
    if (w[0] && w[0].w) cards.push(card("Most wins", w[0].n, w[0].team, w[0].w, "wins from " + w[0].st + " races", rest(w, function (d) { return d.w; })));
    var pd = top(function (a, b) { return b.pd - a.pd || b.w - a.w; });
    if (pd[0] && pd[0].pd) cards.push(card("Most podiums", pd[0].n, pd[0].team, pd[0].pd, "podiums" + (pd[0].pd === pd[0].pos.length && pd[0].pd === pd[0].st ? " – every race he finished" : " from " + pd[0].st + " races"), rest(pd, function (d) { return d.pd; })));
    if (!noPts) { var pm = top(function (a, b) { return b.pts - a.pts; }); if (pm[0] && pm[0].pts) cards.push(card("Points machine", pm[0].n, pm[0].team, pm[0].pts.toLocaleString("en-AU"), "championship points, all series", rest(pm, function (d) { return d.pts.toLocaleString("en-AU"); }))); }
    if (isCur) { var fl = top(function (a, b) { return b.fl - a.fl || b.w - a.w; }); if (fl[0] && fl[0].fl) cards.push(card("Fastest laps", fl[0].n, fl[0].team, fl[0].fl, "fastest laps", rest(fl, function (d) { return d.fl; }))); }
    var q = function (d) { return d.pos.length >= MIN; };
    var av = top(function (a, b) { return avg(a.pos) - avg(b.pos); }, q);
    if (av[0]) cards.push(card("Best average finish", av[0].n, av[0].team, f1(avg(av[0].pos)), "average finish · " + av[0].pos.length + " races", MIN + "+ finishes · " + rest(av, function (d) { return f1(avg(d.pos)); })));
    var cn = top(function (a, b) { return sd(a.pos) - sd(b.pos); }, q);
    if (cn[0]) cards.push(card("Mr Consistent", cn[0].n, cn[0].team, "±" + f1(sd(cn[0].pos)), "places · never far from his average", MIN + "+ finishes · " + rest(cn, function (d) { return "±" + f1(sd(d.pos)); })));
    var im = top(function (a, b) { return (avg(a.pos) - avg(prev[a.n])) - (avg(b.pos) - avg(prev[b.n])); }, function (d) { return d.pos.length >= 8 && prev[d.n] && prev[d.n].length >= 8; });
    if (im[0] && avg(im[0].pos) < avg(prev[im[0].n])) cards.push(card("Most improved", im[0].n, im[0].team, f1(avg(prev[im[0].n])) + " → " + f1(avg(im[0].pos)), "average finish, S" + (SEA - 1) + " → S" + SEA, rest(im, function (d) { return f1(avg(prev[d.n])) + " → " + f1(avg(d.pos)); })));
    var hh = Math.ceil(total / 2);
    var sf = top(function (a, b) { return (avg(a.h2) - avg(a.h1)) - (avg(b.h2) - avg(b.h1)); }, function (d) { return d.h1.length >= 4 && d.h2.length >= 4; });
    if (sf[0] && avg(sf[0].h2) < avg(sf[0].h1)) cards.push(card("Strongest finish to the season", sf[0].n, sf[0].team, f1(avg(sf[0].h1)) + " → " + f1(avg(sf[0].h2)), "average finish, R1–" + hh + " → R" + (hh + 1) + "–" + total, rest(sf, function (d) { return f1(avg(d.h1)) + " → " + f1(avg(d.h2)); })));
    var ir = top(function (a, b) { return b.st - a.st; }), irTop = ir.filter(function (d) { return ir[0] && d.st === ir[0].st; });
    if (ir[0]) cards.push(irTop.length > 1 ? cardTie("Iron Man", irTop, ir[0].st + " / " + races, "races started each") : card("Iron Man", ir[0].n, ir[0].team, ir[0].st + " / " + races, "races started", rest(ir, function (d) { return d.st; })));
    if (SEA > 1) { var rk = top(function (a, b) { return b.pd - a.pd || b.w - a.w || avg(a.pos.length ? a.pos : [99]) - avg(b.pos.length ? b.pos : [99]); }, function (d) { return !ever[d.n] && d.st >= 3; });
      if (rk[0]) { var rkPd = rk[0].pd > 0, rkA = function (d) { return d.pos.length ? f1(avg(d.pos)) : "\u2013"; };
        cards.push(card("Rookie of the season", rk[0].n, rk[0].team, rkPd ? rk[0].pd : rkA(rk[0]), rkPd ? "podium" + (rk[0].pd === 1 ? "" : "s") + " in his first season" : "average finish in his first season", rest(rk, function (d) { return rkPd ? d.pd + " podium" + (d.pd === 1 ? "" : "s") : rkA(d) + " avg"; }))); } }
    if (closest) cards.push(card("Closest finish", closest.a, closest.ta, closest.g.toFixed(3) + "s", esc(closest.s) + " R" + closest.r + " · " + esc(closest.t), "", false, "beat " + closest.b));
    // Closest title fight: smallest gap between 1st and 2nd in any series
    var tf = XS.filter(function (x) { return !x.noPoints && x.standings[1]; }).map(function (x) { var a = x.standings[0], b = x.standings[1]; return { x: x, a: a, b: b, g: ptsOf(x, a) - ptsOf(x, b) }; }).sort(function (p, q2) { return p.g - q2.g; });
    if (tf[0]) { var T0 = tf[0]; cards.push(card("Closest title fight" + (final ? "" : " so far"), T0.a[1], teamOf(T0.x, T0.a), T0.g ? "by " + T0.g : "Level", (T0.g ? (T0.g === 1 ? "point" : "points") : "on points – decided on countback") + " · " + esc(baseOf(T0.x).navLabel), "over <b>" + esc(T0.b[1]) + "</b>" + (tf[1] ? " · next closest: " + esc(baseOf(tf[1].x).navLabel) + " by " + tf[1].g : ""))); }
    html += '<div class="awsec">Driver awards · all three series</div><div class="awgrid">' + cards.join("") + "</div>";
    // Team of the season
    var tt = {};
    XS.forEach(function (x) { var tc = TC[isCur ? groupOf(x) : x.id]; if (!tc || tc.manufacturers) return; Object.keys(tc.teams || {}).forEach(function (n) { tt[n] = (tt[n] || 0) + (tc.teams[n] || []).reduce(function (a, b) { return a + (+b || 0); }, 0); }); });
    var tl = Object.keys(tt).sort(function (a, b) { return tt[b] - tt[a]; });
    if (tl[0]) { var tm0 = { name: tl[0], colour: (CTC[tl[0]] || "#8C939D") };
      html += '<div class="awsec">Team award</div><div class="awgrid">' + card("Team of the season", tl[0], tm0, tt[tl[0]], "team points", tl.slice(1, 3).map(function (n) { return "<b>" + esc(n) + "</b> " + tt[n]; }).join(" · "), true, "all three series combined") + "</div>"; }
    html += '<p class="pfnote">' + (isCur ? "All awards use GT7 Season " + SEA + " race results from all three series. Fastest laps = quickest best lap in each race (all lobbies together). " :
      "Worked out from GT7 Season " + SEA + "’s championship results: wins and podiums from the podium markers, other places " + (SEA === 1 ? "as listed on the sheets" : SEA < 11 ? "from the points scored in each round (drivers level on points share the place; rounds the club scored differently are left out)" : "from the points (44 − points)") + ". Fastest laps and closest finish need race times, which older seasons don’t have. ") +
      "Average finish and Mr Consistent need " + MIN + "+ finishes; RGQ, DNF, DC and DNS don’t count as finishes. Points machine = championship points across all three series (after drops). Most improved compares average finish with the season before (8+ finishes in each). Strongest finish compares the first and second half of the season (4+ finishes in each). Rookie = first season in the club. Team of the season = team points across all three series" + (tl.length ? "" : " (team championships start in GT7 Season 4)") + ".</p>";
    $("aw").innerHTML = html;
    document.title = "Season " + SEA + " Awards · TB Race Results";
    $("awSeason").addEventListener("change", function () { var n = +this.value; location.href = "records-awards.html" + (n === CUR ? "" : "?season=" + n); });
  }

  /* Biggest rivals on driver profiles (active drivers). */
  function rivalsBox(N) {
    var D = h2hAll(), act = D.active;
    var mine = D.pairs.filter(function (h) { return (h.A === N || h.B === N) && act[h.A] && act[h.B]; }).map(function (h) {
      var me = h.A === N; return { o: me ? h.B : h.A, w: me ? h.a : h.b, l: me ? h.b : h.a, n: h.n, cw: me ? h.ca : h.cb, cl: me ? h.cb : h.ca, cn: h.cn, A: h.A, B: h.B };
    });
    var th = RIVAL_MIN, c = mine.filter(function (m) { return m.n >= th; });
    if (c.length < 3) { th = 20; c = mine.filter(function (m) { return m.n >= th; }); }
    if (!c.length) return "";
    c.sort(function (x, y) { return Math.abs(x.w - x.l) / x.n - Math.abs(y.w - y.l) / y.n || y.n - x.n; });
    var most = mine.slice().sort(function (x, y) { return y.n - x.n; })[0], S = BASE.season || 18, my = rvColour(N);
    var rows = c.slice(0, 3).map(function (m) {
      var oc = rvColour(m.o), lead = m.w > m.l ? N + " leads" : m.w < m.l ? m.o + " leads" : "Level";
      var ot = clubTeam(m.o, S), olg = ot && ot.name && ot.name !== "Privateer" ? teamLogo(ot.name) : "";
      return '<div class="rvpr"><div class="rvpo"><i style="background:' + oc + '"></i>' + plink(m.o) + (olg ? '<img class="rvlg" src="assets/teams/' + olg + '.png" alt="' + esc(ot.name) + '" title="' + esc(ot.name) + '">' : "") + "<small>" + esc(lead) + '</small></div><a class="rvpb" href="compare.html?a=' + encodeURIComponent(N) + "&b=" + encodeURIComponent(m.o) + '" title="Full head to head"><div class="rvnums"><span>' + m.w + "</span><em>W – L</em><span>" + m.l + "</span></div>" + rvBar(m.w, m.l, my, oc) +
        '</a><div class="rvpm"><b>' + m.n + "</b> races · " + (m.cn ? "S" + S + " " + m.cw + "–" + m.cl : "not met in S" + S) + "</div></div>";
    }).join("");
    return '<div class="rvp"><div class="rfh"><b>Biggest rivals</b><span>Closest head-to-head records · current drivers, ' + th + "+ races together</span></div>" + rows +
      '<div class="rvpft"><span>Most races against: ' + plink(most.o) + " · " + most.n + " races · " + most.w + "–" + most.l + '</span><a href="records-rivalries.html">All rivalries →</a></div></div>';
  }

  /* Recent form on driver profiles: the driver's last 10 entries in any series and season, newest on the right. */
  function recentForm(N, listOnly) {
    var gi = function (x) { var i = ORDER.indexOf(groupOf(x)); return i < 0 ? 9 : i; };
    var list = [];
    Object.keys(ALL).map(function (k) { return ALL[k]; }).forEach(function (x) {
      var season = x.season || 18;
      if (x.standingsFormat === "archive") {
        var r = (x.standings || []).filter(function (r) { return r[1] === N; })[0];
        if (!r) return;
        // Seasons 2–10 scored on a sliding scale: the winner got (finishers or starters) + 6, 2nd 2 less, 3rd 4 less, then 1 less per place,
        // so place = winner's points − 1 − points. Drivers level on points in a round share a place ("=12"); rounds the club scored differently stay "Fin".
        var scale = function (i) {
          var cs = (x.standings || []).map(function (q) { return String((q[3] || [])[i] == null ? "" : q[3][i]); });
          var pv = function (re) { var c = cs.filter(function (c) { return re.test(c); })[0]; return c ? parseInt(c, 10) : null; };
          var W = pv(/p1/), P2 = pv(/p2/), P3 = pv(/p3/);
          if (!W || (P2 != null && P2 !== W - 2) || (P3 != null && P3 !== W - 4)) return null;
          var n = {}; cs.forEach(function (c) { if (/^\d/.test(c) && !/p[123]/.test(c)) { var v = parseInt(c, 10); n[v] = (n[v] || 0) + 1; } });
          return { W: W, n: n };
        };
        (r[3] || []).forEach(function (c, i) {
          c = String(c == null ? "" : c).trim();
          var m = /p([123])/.exec(c), v = parseInt(c, 10), res, tie = false;
          if (m) res = +m[1];
          else if (/^(DNS|DNF|DQ|RGQ|CC)$/.test(c)) res = c;
          else if (/^\d/.test(c)) {
            if (x.noPoints) res = v;
            else if (season >= 11) res = v > 0 && v <= 40 ? 44 - v : "Fin";
            else { var sc = scale(i), pl = sc ? sc.W - 1 - v : 0; if (pl >= 4) { res = pl; tie = sc.n[v] > 1; } else res = "Fin"; }
          }
          else return;
          var nm = x.roundNames ? x.roundNames[i] : "";
          list.push({ x: x, season: season, round: i + 1, res: res, tie: tie, track: nm ? trackOf(nm) : "Round " + (i + 1), href: baseOf(x).pages.championship + seasonQuery(x) });
        });
      } else if (x.rounds) {
        var st = (x.standings || []).filter(function (r) { return r[1] === N; })[0];
        x.rounds.forEach(function (rd, i) {
          var k = 0, j = 0, res = null, gp = 0;
          rd.rows.forEach(function (r) {
            var fin = r[8] === "c" || r[8] === "l";
            if (fin) k++;
            if (r[4] !== "DNS") j++;
            if (r[0] === N && res === null) { res = r[4] === "DNS" ? "DNS" : fin ? k : (/^(DNF|DQ|RGQ|DNS)$/.test(r[4]) ? r[4] : "DNF"); if (!fin && r[4] !== "DNS") gp = j; }
          });
          var cv = st ? String((st[4] || [])[i] || "") : "", pv = parseInt(cv, 10);
          // Classified results use the standings points (all lobbies together; DC = scored on finishing position).
          if (res !== null && /^\d/.test(cv) && pv > 0) res = pv >= 45 ? 1 : pv === 43 ? 2 : pv === 41 ? 3 : 44 - pv;
          if (res === null && /^(DNS|RGQ|DQ)$/.test(cv)) res = cv;
          if (res === null) return;
          list.push({ x: x, season: season, round: rd.no, res: res, gp: typeof res === "string" && res !== "DNS" ? gp : 0, track: trackOf(rd.track || rd.short), href: x.pages.results + "#round=" + rd.no });
        });
      }
    });
    if (!list.length) return listOnly ? [] : "";
    list.sort(function (a, b) { return a.season - b.season || a.round - b.round || gi(a.x) - gi(b.x); });
    var L = list.slice(-10);
    if (listOnly) return L;
    var places = L.filter(function (e) { return typeof e.res === "number"; }).map(function (e) { return e.res; });
    var cnt = function (t) { return L.filter(function (e) { return e.res === t; }).length; };
    var items = L.map(function (e) {
      var n = typeof e.res === "number", cls = n ? (e.res === 1 ? " w" : e.res === 2 ? " s" : e.res === 3 ? " b" : "") : e.res === "Fin" ? " u" : " x";
      var tip = "GT7 Season " + e.season + " · " + e.x.navLabel + " Round " + e.round + " · " + e.track + (e.res === "Fin" ? " · finished (place not on record)" : e.gp ? " · listed " + e.gp + " in the in-game result" : e.tie ? " · level on points with another driver, so the place is shared" : "");
      return '<a class="rfi" href="' + e.href + '" title="' + esc(tip) + '"><span class="rfc' + cls + '">' + (e.tie ? "=" : "") + esc(String(e.res)) + (e.gp ? '<small class="rfgp">(' + e.gp + ")</small>" : "") + '</span><span class="rfl">' + esc(SHORT(baseOf(e.x))) + " S" + e.season + "<br>" + esc(e.track) + "</span></a>";
    }).join("");
    var sum = [];
    var unk = L.some(function (e) { return e.res === "Fin"; });
    if (places.length && !unk) sum.push("Average finish <b>" + (places.reduce(function (a, b) { return a + b; }, 0) / places.length).toFixed(1) + "</b>");
    sum.push("Wins <b>" + cnt(1) + "</b>", "Podiums <b>" + L.filter(function (e) { return e.res === 1 || e.res === 2 || e.res === 3; }).length + "</b>");
    if (!L.some(function (e) { return e.res === "Fin"; })) sum.push("Top 5s <b>" + places.filter(function (p) { return p <= 5; }).length + "</b>");
    [["DNS", "Did not start"], ["DNF", "Did not finish"], ["DQ", "Disqualified"], ["RGQ", "RGQ"]].forEach(function (d) { var c = cnt(d[0]); if (c) sum.push(d[1] + " <b>" + c + "</b>"); });
    return '<div class="rform"><div class="rfh"><b>Recent form</b><span>Last ' + L.length + " race" + (L.length === 1 ? "" : "s") + " · all series · newest on the right</span></div>" +
      '<div class="rfs">' + items + '</div><div class="rfsum">' + sum.map(function (t) { return "<span>" + t + "</span>"; }).join("") + "</div>" +
      (L.some(function (e) { return e.res === "Fin"; }) ? '<p class="rfnote">Fin = finished; the place isn\u2019t on record for that round.</p>' : "") + (L.some(function (e) { return e.tie || (e.season < 11 && e.season > 1 && typeof e.res === "number" && e.res > 3); }) ? '<p class="rfnote">Places before GT7 Season 11 are worked out from the points scored' + (L.some(function (e) { return e.tie; }) ? '; = means level on points with another driver.' : '.') + '</p>' : "") + "</div>";
  }

  // Hall of Fame inductees (profile band). Inaugural class, GT7 Season 18.
  var HOF = { "NarlyDude71": { cls: "the inaugural class", s: 18, mem: true }, "WJF73": { cls: "the inaugural class", s: 18, mem: true }, "Fly-balding072": { cls: "the inaugural class", s: 18, mem: true } };
  var HOF_SEAL = '<svg class="hfseal" viewBox="0 0 100 100" aria-label="Inaugural Class 2026"><defs><linearGradient id="hfgg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF2B8"/><stop offset=".45" stop-color="#FFE68A"/><stop offset="1" stop-color="#D9A21A"/></linearGradient><path id="arc" d="M 20 50 A 30 30 0 0 1 80 50"/></defs><circle cx="50" cy="50" r="47" fill="#17140A" stroke="url(#hfgg)" stroke-width="2"/><circle cx="50" cy="50" r="42" fill="none" stroke="url(#hfgg)" stroke-width=".8" opacity=".6"/><g fill="url(#hfgg)" opacity=".9"><ellipse cx="13.3" cy="61.8" rx="3.2" ry="7" transform="rotate(255 13.3 61.8)"/><ellipse cx="15.8" cy="68.7" rx="3.2" ry="7" transform="rotate(244 15.8 68.7)"/><ellipse cx="19.7" cy="74.9" rx="3.2" ry="7" transform="rotate(233 19.7 74.9)"/><ellipse cx="24.6" cy="80.2" rx="3.2" ry="7" transform="rotate(222 24.6 80.2)"/><ellipse cx="30.4" cy="84.6" rx="3.2" ry="7" transform="rotate(211 30.4 84.6)"/><ellipse cx="37.0" cy="87.7" rx="3.2" ry="7" transform="rotate(200 37.0 87.7)"/><ellipse cx="86.7" cy="61.8" rx="3.2" ry="7" transform="rotate(105 86.7 61.8)"/><ellipse cx="84.2" cy="68.7" rx="3.2" ry="7" transform="rotate(116 84.2 68.7)"/><ellipse cx="80.3" cy="74.9" rx="3.2" ry="7" transform="rotate(127 80.3 74.9)"/><ellipse cx="75.4" cy="80.2" rx="3.2" ry="7" transform="rotate(138 75.4 80.2)"/><ellipse cx="69.6" cy="84.6" rx="3.2" ry="7" transform="rotate(149 69.6 84.6)"/><ellipse cx="63.0" cy="87.7" rx="3.2" ry="7" transform="rotate(160 63.0 87.7)"/></g><text font-family="Barlow Condensed" font-weight="700" font-size="10.5" letter-spacing="1.6" fill="url(#hfgg)"><textPath href="#arc" startOffset="50%" text-anchor="middle">INAUGURAL</textPath></text><text x="50" y="64" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="16" fill="url(#hfgg)">★</text><text x="50" y="77" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="11" letter-spacing="1" fill="url(#hfgg)">2026</text></svg>';
  function driverPage() {
    var q = new URLSearchParams(location.search).get("name") || "";
    var DRD = driverRecordsData(true), all = DRD.all;
    var o = all.filter(function (d) { return d.name === q; })[0] || all.filter(function (d) { return d.name.toLowerCase() === q.toLowerCase(); })[0];
    driverSearch($("profileTop"), searchList(DRD, teamRecordsData(true)), !o);
    if (!o && !q) {
      // Driver profiles landing: a tile per driver, A–Z (Season 18 drivers, or everyone).
      var cur18 = {}; ORDER.forEach(function (id) { (ALL[id].standings || []).forEach(function (r) { if (r[9] > 0) cur18[r[1]] = 1; }); });
      // Best race finish and how many times: podium markers on every sheet; other places from the 45-scale points (Season 11 on) and the Season 18 race results.
      var place = {};
      var addP = function (n, p) { if (!p || p < 1) return; var o2 = place[n] = place[n] || {}; o2[p] = (o2[p] || 0) + 1; };
      Object.keys(ALL).map(function (k) { return ALL[k]; }).forEach(function (x) {
        if (x.standingsFormat === "archive") {
          // Season 1 lists places; Seasons 2–10 places are worked out from the round points (winner's points − 1 − points, checked per round); Season 11 on = 44 − points.
          var nR = 0; (x.standings || []).forEach(function (r) { nR = Math.max(nR, (r[3] || []).length); });
          var W = [];
          for (var i = 0; i < nR; i++) {
            var cs = (x.standings || []).map(function (q) { return String((q[3] || [])[i] == null ? "" : q[3][i]); });
            var pv = function (re) { var c = cs.filter(function (c) { return re.test(c); })[0]; return c ? parseInt(c, 10) : null; };
            var w1 = pv(/p1/), w2 = pv(/p2/), w3 = pv(/p3/);
            W[i] = w1 && (w2 == null || w2 === w1 - 2) && (w3 == null || w3 === w1 - 4) ? w1 : null;
          }
          (x.standings || []).forEach(function (r) { (r[3] || []).forEach(function (c, i) {
            c = String(c); var m = /p([123])/.exec(c), v = parseInt(c, 10);
            if (m) addP(r[1], +m[1]);
            else if (!/^\d/.test(c)) return;
            else if (x.noPoints) addP(r[1], v);
            else if ((x.season || 0) >= 11) { if (v > 0 && v <= 40) addP(r[1], 44 - v); }
            else if (W[i] && W[i] - 1 - v >= 4) addP(r[1], W[i] - 1 - v);
          }); });
        } else if (x.rounds) {
          x.rounds.forEach(function (rd) { var k = 0; rd.rows.forEach(function (r) { if (r[8] === "c" || r[8] === "l") { k++; addP(r[0], k); } }); });
        }
      });
      var ord2 = function (n) { return n + (n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th"); };
      var hexA = function (h, a) { h = h.replace("#", ""); return "rgba(" + parseInt(h.slice(0, 2), 16) + "," + parseInt(h.slice(2, 4), 16) + "," + parseInt(h.slice(4, 6), 16) + "," + a + ")"; };
      var tile = function (d) {
        var t = d.team || { name: "Privateer", colour: "#8C939D" }, pl = place[d.name] || {}, bp = Math.min.apply(null, Object.keys(pl).map(Number).concat([Infinity]));
        return '<a class="dvtile" href="driver.html?name=' + encodeURIComponent(d.name) + '" style="background:linear-gradient(135deg,' + hexA(t.colour, .42) + " 0%," + hexA(t.colour, .12) + " 45%,rgba(255,255,255,.02) 100%)\">" + (function () { var tn = (window.TEAM_ALIASES || {})[t.name] || t.name; return TEAM_LOGO[tn] ? '<img class="dvbg" src="assets/teams/' + TEAM_LOGO[tn] + '.png" alt="" aria-hidden="true">' : ""; })() +
          '<div class="dvn">' + esc(d.name) + '</div><div class="dvt">' + esc(t.name) + "</div>" +
          '<div class="dvs"><span>Race starts<b>' + d.starts + "</b></span><span>Best finish<b" + (bp === 1 ? ' class="gold"' : "") + ">" + (bp < Infinity ? ord2(bp) + ' <small>×' + pl[bp] + "</small>" : "–") + "</b></span></div></a>";
      };
      var sorted = all.slice().sort(function (a, b) { return a.name.toLowerCase().localeCompare(b.name.toLowerCase()); });
      var draw = function (mode) {
        var l = mode === "all" ? sorted : sorted.filter(function (d) { return cur18[d.name]; });
        $("dvgrid").innerHTML = l.map(tile).join("");
        $("dvcount").textContent = l.length + " drivers";
        document.querySelectorAll(".dvtab").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-m") === mode ? "true" : "false"); });
      };
      $("profile").innerHTML = '<div class="eyebrow">Profiles</div><h1>Driver profiles</h1><p class="meta">Every driver, A–Z. Tap a driver to open their profile.</p>' +
        '<div class="dvbar"><div class="scope"><button type="button" class="dvtab" data-m="s18">Season 18</button><button type="button" class="dvtab" data-m="all">All drivers</button></div><span class="meta" id="dvcount"></span></div><div class="dvgrid" id="dvgrid"></div>' +
        '<p class="pfnote">Race starts are career starts across all three series. Best finish is the driver’s best race result and how many times they’ve achieved it. Places before GT7 Season 11 are worked out from the points scored in each round.</p>';
      document.querySelectorAll(".dvtab").forEach(function (b) { b.addEventListener("click", function () { draw(b.getAttribute("data-m")); }); });
      draw("s18");
      document.title = "Driver profiles · TB Race Results"; return;
    }
    if (!o) {
      $("profile").innerHTML = '<h1>Driver not found</h1><p class="meta">' + (q ? "There’s no driver called “" + esc(q) + "” on the site. " : "") + 'Search for a driver above, or browse <a href="records-drivers.html">Driver Records</a>.</p>';
      document.title = "Driver profile · TB Race Results"; return;
    }
    var N = o.name, fmt = function (n) { return Number(n).toLocaleString("en-AU"); };
    var active = false;
    ORDER.forEach(function (id) { (ALL[id].standings || []).forEach(function (r) { if (r[1] === N && r[9] > 0) active = true; }); });
    var rows = [];
    Object.keys(ALL).map(function (k) { return ALL[k]; }).filter(function (x) { return x.standings; }).forEach(function (x) {
      var r = x.standings.filter(function (y) { return y[1] === N; })[0]; if (!r) return;
      var arch = x.standingsFormat === "archive", st, w, pd, pts, tm;
      if (arch) { st = archiveStarts(r[3]); w = r[3].filter(function (v) { return /p1$/.test(v); }).length; pd = r[3].filter(function (v) { return /p[123]$/.test(v); }).length; pts = x.noPoints ? null : (+r[6] || 0); tm = clubTeam(N, x.season); }
      else { st = r[9]; w = r[10]; pd = r[11]; pts = +r[8] || 0; tm = x.teams && x.teams[r[2]]; }
      if (!st) return;
      var fin = !!x.final || arch;
      rows.push({ x: x, season: x.season || 18, pos: parseInt(r[0], 10), field: x.standings.length, st: st, w: w, pd: pd, pts: pts, team: tm, fin: fin, champ: fin && !x.noChampion && String(r[0]) === "1" });
    });
    rows.sort(function (a, b) { return b.season - a.season || (baseOf(a.x).navOrder || 99) - (baseOf(b.x).navOrder || 99); });
    var titles = rows.filter(function (r) { return r.champ; });
    var t = o.team || { name: "Privateer", colour: "#8C939D" };
    document.title = N + " · Driver profile · TB Race Results";
    var ms = function (key, step, unit) {
      var v = o[key], next = (Math.floor(v / step) + 1) * step, cur = Math.floor(v / step) * step;
      var first = !all.some(function (d) { return d[key] >= next; });
      var bits = [];
      if (cur >= step) bits.push("In the <b>" + fmt(cur) + " " + unit + " club</b>");
      if (active) bits.push("<b>" + fmt(next - v) + "</b> to the " + fmt(next) + " club" + (first ? " – no one there yet" : ""));
      return bits.length ? '<div class="pfms"><span class="pfmk">' + (unit === "starts" ? "Starts" : "Points") + "</span>" + bits.join(" · ") + "</div>" : "";
    };
    var ord = function (n) { return n + (n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th"); };
    var series = ORDER.map(function (id) {
      var rs = rows.filter(function (r) { return groupOf(r.x) === id; });
      if (!rs.length) return "";
      var fins = rs.filter(function (r) { return r.fin && !r.x.noChampion; }).map(function (r) { return r.pos; });
      var nt = rs.filter(function (r) { return r.champ; }).length;
      var best = nt ? "Champion" + (nt > 1 ? " ×" + nt : "") : fins.length ? ord(Math.min.apply(null, fins)) : "–";
      var sum = function (k) { return rs.reduce(function (a, r) { return a + r[k]; }, 0); };
      return '<div class="pfser"><h3>' + esc(ALL[id].navLabel) + "</h3><p>Seasons<b>" + rs.length + "</b></p><p>Starts<b>" + sum("st") + "</b></p><p>Wins · Podiums<b>" + sum("w") + " · " + sum("pd") + "</b></p><p>Best season<b" + (nt ? ' class="gold"' : "") + ">" + best + "</b></p></div>";
    }).join("");
    var trs = rows.map(function (r) {
      var b = baseOf(r.x), href = b.pages.championship + seasonQuery(r.x);
      var cls = r.pos === 1 && r.fin && !r.x.noChampion ? " g" : r.pos === 2 ? " s" : r.pos === 3 ? " b" : "";
      var rlg = fadeRowLogo(r.team), rcls = (r.champ ? "pfchamp" : r.fin ? "" : "pfnow") + (rlg ? " tfrow" : "");
      return "<tr" + (rcls.trim() ? ' class="' + rcls.trim() + '"' : "") + (rlg ? fadeRowAttr(r.team) : "") + '><td class="nowrap"><a href="' + href + '">Season ' + r.season + "</a>" + (r.fin ? "" : '<span class="pfcur">in progress</span>') + "</td>" +
        '<td><div class="nowrap">' + esc(b.navLabel) + (r.champ ? ' <span class="crown">Champion</span>' : "") + '</div><div class="sub">' + esc((r.x.title || "").replace(/\s*Season \d+\s*/, " ").trim()) + "</div></td>" +
        '<td class="nowrap' + (rlg ? " tfdrv" : "") + '">' + rlg + (r.team ? bar(r.team.colour) + esc(r.team.name) : '<span class="none">–</span>') + "</td>" +
        '<td class="nowrap"><span class="pfpos' + cls + '">' + r.pos + '</span> <span class="pfof">of ' + r.field + "</span>" + (r.fin ? "" : '<div class="pfprog">Season in progress \u00b7 after Round ' + (r.x.standingsAfter || "?") + "</div>") + "</td>" +
        '<td class="r">' + r.st + '</td><td class="r">' + r.w + '</td><td class="r">' + r.pd + '</td><td class="r">' + (r.pts == null ? "–" : fmt(r.pts)) + "</td></tr>";
    }).join("");
    $("profile").innerHTML =
      '<div class="eyebrow">Driver profile</div>' +
      '<div class="pfhead pfteamhd" style="--tc:' + t.colour + '">' + (function () { var tn = (window.TEAM_ALIASES || {})[t.name] || t.name; return TEAM_LOGO[tn] ? '<img class="pfbg" src="assets/teams/' + TEAM_LOGO[tn] + '.png" alt="" aria-hidden="true">' : ""; })() + '<div class="pfleft">' + (function () { var tn = (window.TEAM_ALIASES || {})[t.name] || t.name; return TEAM_LOGO[tn] ? '<a class="pflogo" href="team.html?name=' + encodeURIComponent(tn) + '"><img class="tplogo" src="assets/teams/' + TEAM_LOGO[tn] + '.png" alt="' + esc(tn) + ' logo"></a>' : ""; })() + '<div class="pfno" style="background:' + t.colour + '">' + esc(o.no || "–") + '</div></div><div><h1>' + esc(N) + '</h1><div class="pfteam">' + bar(t.colour) + (t.name === "Privateer" ? esc(t.name) : tlink((window.TEAM_ALIASES || {})[t.name] || t.name, t.name)) + (active ? '<span class="pflive">Racing in Season 18</span>' : '<span class="pfold">Last raced Season ' + o.seasons[0] + "</span>") + "</div>" +
        '<a class="cmpbtn" href="compare.html?a=' + encodeURIComponent(N) + '"><span aria-hidden="true">\u21c4</span> Compare with another driver</a>' +
        '<br><button type="button" class="sharebtn" id="cardBtn" style="--tc:' + t.colour + '"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14"/></svg><span>Download ' + (TRIBUTE[N] ? "tribute" : "driver") + ' card</span></button><div class="dlmsg" id="cardMsg"></div></div></div>' +
      (HOF[N] ? '<a class="hfband" href="hall-of-fame.html">' + HOF_SEAL + '<div><b>Hall of Fame</b><span>Inducted in ' + HOF[N].cls + " \u00b7 GT7 Season " + HOF[N].s + (HOF[N].mem ? " \u00b7 In memory" : "") + '</span></div><em>View Hall of Fame \u2192</em></a>' : "") +
      '<div class="pftiles"><div><b>' + o.starts + "</b><span>Starts</span></div><div><b>" + o.wins + "</b><span>Wins</span></div><div><b>" + o.podiums + "</b><span>Podiums</span></div><div><b>" + titles.length + "</b><span>Titles</span></div><div><b>" + fmt(o.points) + "</b><span>Points</span></div><div><b>" + o.seasons.length + "</b><span>Seasons</span></div></div>" +
      ms("starts", 100, "starts") + ms("points", 1000, "points") +
      (active ? recentForm(N) + rivalsBox(N) : "") +
      '<div class="pfsers">' + series + "</div>" +
      roundByRound(N) +
      '<h2 class="section-title">Season by season</h2><div class="scroll"><table class="pftable"><thead><tr><th scope="col">Season</th><th scope="col">Series</th><th scope="col">Team</th><th scope="col">Finish</th><th scope="col" class="r">Starts</th><th scope="col" class="r">Wins</th><th scope="col" class="r">Podiums</th><th scope="col" class="r">Points</th></tr></thead><tbody>' + trs + "</tbody></table></div>" +
      '<p class="pfnote">Starts, wins and podiums are counted as on Driver Records. Points are each season’s championship points (after drops and penalties; Season 1 had no points). Finish = championship position out of the drivers in that season’s standings; for the current season it\u2019s the position so far, after the latest round. Teams are from each season’s team list.</p>';
    // Driver card (Download button): season card for current drivers, career card for everyone else, tribute card for Cav and Wayne.
    $("cardBtn").addEventListener("click", function () {
      var btn = $("cardBtn"), lbl = btn.querySelector("span"), was = lbl.textContent;
      btn.disabled = true; lbl.textContent = "Making image…"; $("cardMsg").textContent = "";
      var cur = rows.filter(function (r) { return !r.fin; }), ser = {}, seasonsRaced = rows.map(function (r) { return r.season; });
      rows.forEach(function (r) { var id = groupOf(r.x), z = ser[id] = ser[id] || { st: 0, w: 0, pd: 0, best: null, champ: 0 }; z.st += r.st; z.w += r.w; z.pd += r.pd;
        if (r.champ) z.champ++; if (r.fin && !r.x.noChampion && (!z.best || r.pos < z.best.pos || (r.pos === z.best.pos && r.season > z.best.season))) z.best = { pos: r.pos, season: r.season }; });
      var boxes = active ? cur.map(function (r) {
        var st = r.x.standings, lead = +st[0][8], second = st[1] ? +st[1][8] : lead;
        return { k: ALL[groupOf(r.x)].navLabel, big: "P" + r.pos, sub: fmt(r.pts) + " pts · " + (r.pos === 1 ? (lead - second ? "leads by " + (lead - second) : "level on points") : (lead - r.pts ? (lead - r.pts) + " behind" : "level on points")) };
      }) : ORDER.filter(function (id) { return ser[id]; }).map(function (id) { var z = ser[id];
        return { k: ALL[id].navLabel, big: z.champ ? "Champion" + (z.champ > 1 ? " ×" + z.champ : "") : z.best ? "P" + z.best.pos : "–", sub: z.champ ? "" : z.best ? "GT7 Season " + z.best.season : "" };
      });
      var nextSt = (Math.floor(o.starts / 100) + 1) * 100, lo = Math.min.apply(null, seasonsRaced), hi = Math.max.apply(null, seasonsRaced);
      var data = {
        name: N, no: o.no || "", team: t, logo: TEAM_LOGO[(window.TEAM_ALIASES || {})[t.name] || t.name] || "", active: active,
        eyebrow: active ? "GT7 Season " + (BASE.season || 18) + " · after Round " + Math.max.apply(null, cur.map(function (r) { return r.x.standingsAfter || 0; }).concat([0])) : "Career card · GT7 Season" + (lo === hi ? " " + lo : "s " + lo + "–" + hi),
        stats: [[o.starts, "Starts"], [o.wins, "Wins"], [o.podiums, "Podiums"], [titles.length, "Titles"], [fmt(o.points), "Points"]],
        boxesLabel: active ? "This season" : "Best season", boxes: boxes.slice(0, 3),
        form: recentForm(N, true), formLabel: "Last " + "10 races",
        series: ORDER.filter(function (id) { return ser[id]; }).map(function (id) { return [ALL[id].navLabel.replace(/ Series$| Cup$| Trophy$/, ""), ser[id].st, ser[id].w, ser[id].pd]; }),
        foot: o.seasons.length + " season" + (o.seasons.length === 1 ? "" : "s") + (active ? " · " + fmt(nextSt - o.starts) + " start" + (nextSt - o.starts === 1 ? "" : "s") + " to the " + fmt(nextSt) + " club" : " · last raced GT7 Season " + hi),
        facts: { span: lo === hi ? "GT7 S" + lo : "GT7 S" + lo + "–S" + hi, spanL: lo === hi ? "season" : "seasons", starts: o.starts, series: ORDER.filter(function (id) { return ser[id]; }).map(function (id) { return ALL[id].navLabel.replace(/ Series$| Cup$| Trophy$/, ""); }) }
      };
      if (data.form.length) { var fs = data.form.map(function (e) { return e.season; }); if (!active) data.formLabel = "Last " + data.form.length + " races (GT7 S" + Math.min.apply(null, fs) + (Math.min.apply(null, fs) === Math.max.apply(null, fs) ? "" : "–S" + Math.max.apply(null, fs)) + ")"; else data.formLabel = "Last " + data.form.length + " races"; }
      driverCardImage(data).then(function () { lbl.textContent = was; btn.disabled = false; })
        .catch(function () { lbl.textContent = was; btn.disabled = false; $("cardMsg").textContent = "Couldn’t make the image – please try again."; });
    });
  }

  /* Tribute drivers: their card is an "In memory" card (same words as the tribute panels on the Narly Cup and WJF pages). */
  var TRIBUTE = {
    "NarlyDude71": { mono: "#71", k: "Always in the race", real: "Cav Bennett", trophy: "Narly Cup", text: "A Trailblazers Original and the very first Mad Turtle recruit. Laid back and loyal as they come, a loving husband and devoted dad, and always loving life in his Jaguar Gr3.", tags: [["Trailblazers Original"], ["Turtle for life", "#34C46E"], ["Jaguar Gr3"]], sign: "Laid back, loyal, always one of us.", glow: "52,196,110" },
    "WJF73": { mono: "WJF|73", k: "Forever on the grid", real: "Wayne Fraser", trophy: "WJF Trophy", quote: "“Hello Hello”", qsub: "— Wayne, every race night", text: "A Trailblazers Original who drove for Triple R Motorsport. A Star Trek fan through and through, and never happier than in his Hyundai Gr3.", tags: [["Trailblazers Original"], ["Triple R Motorsport", "#F0524A"], ["Hyundai Gr3"]], sign: "Out among the stars, Wayne. Still boldly going.", glow: "120,140,255", stars: true }
  };
  function driverCardImage(d) {
    var W = 1080, H = 1350, SC = 2, COND = "'Barlow Condensed', 'Arial Narrow', sans-serif", BODY = "'Barlow', system-ui, sans-serif";
    var trib = TRIBUTE[d.name];
    var load = function (src) { return new Promise(function (res) { if (!src) return res(null); var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; }); };
    return Promise.all([
      document.fonts && document.fonts.load ? Promise.all(["700 50px 'Barlow Condensed'", "600 16px 'Barlow Condensed'", "400 16px 'Barlow'", "500 16px 'Barlow'", "italic 500 16px 'Barlow'"].map(function (f) { return document.fonts.load(f).catch(function () {}); })) : null,
      load("assets/logo.png"), load(d.logo ? "assets/teams/" + d.logo + ".png" + (d.logo === "triple-r" ? "?v=2" : "") : "")
    ]).then(function (got) {
      var logo = got[1], tlogo = got[2];
      var cv = document.createElement("canvas"); cv.width = W * SC; cv.height = H * SC;
      var g = cv.getContext("2d"); g.scale(SC, SC);
      var hex = function (h, a) { h = (h || "#8C939D").replace("#", ""); return "rgba(" + parseInt(h.slice(0, 2), 16) + "," + parseInt(h.slice(2, 4), 16) + "," + parseInt(h.slice(4, 6), 16) + "," + a + ")"; };
      var light = function (h) { h = (h || "#8C939D").replace("#", ""); var r = parseInt(h.slice(0, 2), 16), gg = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); return (0.299 * r + 0.587 * gg + 0.114 * b) > 150; };
      var sp = function (px) { try { g.letterSpacing = px + "px"; } catch (e) {} };
      var txt = function (t, x, y, font, col, al, ls) { g.font = font; g.fillStyle = col; g.textAlign = al || "left"; g.textBaseline = "alphabetic"; sp(ls || 0); g.fillText(t, x, y); sp(0); };
      var meas = function (t, font, ls) { g.font = font; sp(ls || 0); var w = g.measureText(t).width; sp(0); return w; };
      var rr = function (x, y, w, h, r, fill, stroke) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.5; g.stroke(); } };
      var img = function (im, x, y, h, alpha, maxW) { if (!im) return 0; var w = im.naturalWidth / im.naturalHeight * h; if (maxW && w > maxW) { h = h * maxW / w; w = maxW; } g.save(); g.globalAlpha = alpha == null ? 1 : alpha; g.drawImage(im, x, y, w, h); g.restore(); return w; };
      var rad = function (x, y, r, col) { var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
      var wrap = function (t, font, maxW) { var words = t.split(" "), lines = [], cur = ""; g.font = font; words.forEach(function (w) { var tr = cur ? cur + " " + w : w; if (g.measureText(tr).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tr; }); if (cur) lines.push(cur); return lines; };
      var col = d.team.colour || "#8C939D";
      g.fillStyle = "#0A0B0E"; g.fillRect(0, 0, W, H);
      var site = /github\.io$|\.[a-z]{2,}$/.test(location.hostname) ? location.hostname : "trailblazers-esports.github.io";
      var header = function (sub) { if (logo) { g.save(); g.beginPath(); g.arc(96, 80, 32, 0, Math.PI * 2); g.clip(); g.drawImage(logo, 64, 48, 64, 64); g.restore(); } txt("TRAILBLAZERS eSPORTS RACING", 144, 78, "700 26px " + COND, "#fff", "left", 1); txt(sub, 144, 104, "600 15px " + COND, "#9aa1ab", "left", 4.5); };
      if (trib) {
        rad(540, 490, 640, "rgba(" + trib.glow + ",0.14)");
        if (trib.stars) { for (var i = 0; i < 70; i++) { var sx = (i * 397 % 1000) / 1000 * W, sy = (i * 619 % 1000) / 1000 * H, sr = (i % 3) * .5 + .6; g.fillStyle = "rgba(230,235,255," + (0.35 + (i % 4) * .15) + ")"; g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill(); } }
        if (tlogo) { var lw = 660, lh = tlogo.naturalHeight / tlogo.naturalWidth * lw; g.save(); g.globalAlpha = .07; g.drawImage(tlogo, (W - lw) / 2, 560 - lh / 2, lw, lh); g.restore(); }
        header("IN MEMORY");
        g.beginPath(); g.arc(540, 290, 90, 0, Math.PI * 2); g.lineWidth = 3; g.strokeStyle = "rgba(195,200,207,.6)"; g.shadowColor = "rgba(195,200,207,.25)"; g.shadowBlur = 40; g.stroke(); g.shadowBlur = 0;
        var mono = trib.mono.split("|"); if (mono.length === 1) txt(mono[0], 540, 313, "700 64px " + COND, "#D5DAE0", "center"); else { txt(mono[0], 540, 285, "700 50px " + COND, "#D5DAE0", "center"); txt(mono[1], 540, 333, "700 50px " + COND, "#D5DAE0", "center"); }
        var y = 440; txt(trib.k.toUpperCase(), 540, y, "700 22px " + COND, "#C3C8CF", "center", 7.5);
        var nf = 110; while (meas(d.name.toUpperCase(), "700 " + nf + "px " + COND) > 940 && nf > 60) nf -= 4;
        y += 110; txt(d.name.toUpperCase(), 540, y, "700 " + nf + "px " + COND, "#fff", "center");
        y += 58; txt(trib.real + " · " + d.team.name, 540, y, "500 34px " + BODY, "#D5DAE0", "center");
        if (trib.quote) { y += 76; txt(trib.quote, 540, y, "italic 600 46px " + COND, "#fff", "center"); y += 38; txt(trib.qsub.toUpperCase(), 540, y, "500 18px " + COND, "#9aa1ab", "center", 3.6); }
        y += 64; var para = wrap("The " + trib.trophy + " carries his name. " + trib.text, "400 27px " + BODY, 820);
        para.forEach(function (l, k) { txt(l, 540, y + k * 40, "400 27px " + BODY, "#B8BEC6", "center"); });
        y += para.length * 40 + 30;
        var tf = "700 18px " + COND, tw = trib.tags.map(function (tg) { return meas(tg[0].toUpperCase(), tf, 2.9) + 36 + (tg[1] ? 21 : 0); }), tot = tw.reduce(function (a, b) { return a + b; }, 0) + (tw.length - 1) * 12, tx = 540 - tot / 2;
        trib.tags.forEach(function (tg, k) { rr(tx, y, tw[k], 44, 22, null, "rgba(255,255,255,.22)"); var ix = tx + 18; if (tg[1]) { g.fillStyle = tg[1]; g.beginPath(); g.arc(ix + 5, y + 22, 5.5, 0, Math.PI * 2); g.fill(); ix += 21; } txt(tg[0].toUpperCase(), ix, y + 29, tf, "#D5DAE0", "left", 2.9); tx += tw[k] + 12; });
        g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(64, H - 176, W - 128, 1);
        var f = d.facts, parts = [[f.span, f.spanL.toUpperCase()], [String(f.starts), "STARTS"], [f.series.length > 2 ? String(f.series.length) : f.series.join(" & ").toUpperCase(), f.series.length > 2 ? "SERIES" : ""]];
        var pw = parts.map(function (pp) { return meas(pp[0], "700 30px " + COND) + (pp[1] ? 8 + meas(pp[1], "600 22px " + COND, 3) : 0); }), ptot = pw.reduce(function (a, b) { return a + b; }, 0) + 44 * (parts.length - 1), px = 540 - ptot / 2;
        parts.forEach(function (pp, k) { txt(pp[0], px, H - 124, "700 30px " + COND, "#fff"); if (pp[1]) txt(pp[1], px + meas(pp[0], "700 30px " + COND) + 8, H - 124, "600 22px " + COND, "#9aa1ab", "left", 3); px += pw[k] + 44; });
        txt(trib.sign, 540, H - 72, "italic 500 28px " + BODY, "#C3C8CF", "center");
        txt("Trailblazers eSports Racing", 64, H - 30, "500 17px " + BODY, "#6d737d"); txt(site, W - 64, H - 30, "500 17px " + BODY, "#6d737d", "right");
      } else {
        rad(W, 0, 900, hex(col, .18)); rad(0, H, 700, hex(col, .07));
        if (tlogo) { var wl = 470, hl = tlogo.naturalHeight / tlogo.naturalWidth * wl; g.save(); g.globalAlpha = .06; g.drawImage(tlogo, W - wl + 60, 110, wl, hl); g.restore(); }
        header(d.active ? "DRIVER CARD" : "DRIVER PROFILE");
        txt(d.eyebrow.toUpperCase(), 64, 215, "700 22px " + COND, light(col) ? col : "#F0605A", "left", 6.6);
        var bw = 0;
        if (d.no) { var nw = Math.max(150, meas(String(d.no), "700 84px " + COND) + 40); rr(64, 238, nw, 130, 18, col); txt(String(d.no), 64 + nw / 2, 333, "700 84px " + COND, light(col) ? "#111" : "#fff", "center"); bw = nw + 26; }
        var nx = 64 + bw, nmax = W - 64 - nx, nsz = 104; while (meas(d.name.toUpperCase(), "700 " + nsz + "px " + COND) > nmax && nsz > 48) nsz -= 4;
        txt(d.name.toUpperCase(), nx, 318, "700 " + nsz + "px " + COND, "#fff");
        var lw2 = tlogo ? img(tlogo, nx, 334, 46, 1, 120) + 14 : 0; if (!tlogo) { g.fillStyle = col; g.fillRect(nx, 338, 4, 34); lw2 = 16; }
        txt(d.team.name, nx + lw2, 368, "500 28px " + BODY, "#C9CDD3");
        var sw = (W - 128 - 4 * 14) / 5;
        d.stats.forEach(function (st, k) { var x = 64 + k * (sw + 14); rr(x, 420, sw, 112, 16, "rgba(255,255,255,.035)", "rgba(255,255,255,.12)"); var vf = 52; while (meas(String(st[0]), "700 " + vf + "px " + COND) > sw - 36 && vf > 30) vf -= 2; txt(String(st[0]), x + 18, 482, "700 " + vf + "px " + COND, "#fff"); txt(st[1].toUpperCase(), x + 18, 512, "700 15px " + COND, "#9aa1ab", "left", 3); });
        var y2 = 590;
        if (d.boxes.length) {
          txt(d.boxesLabel.toUpperCase(), 64, y2, "700 18px " + COND, "#9aa1ab", "left", 5);
          var n = d.boxes.length, bw2 = (W - 128 - (n - 1) * 14) / n;
          d.boxes.forEach(function (b, k) { var x = 64 + k * (bw2 + 14), yy = y2 + 16; var gr = g.createLinearGradient(x, yy, x + bw2, yy + 116); gr.addColorStop(0, hex(col, .13)); gr.addColorStop(1, "rgba(255,255,255,.02)"); rr(x, yy, bw2, 116, 16, gr, hex(col, .38));
            txt(b.k.toUpperCase(), x + 22, yy + 36, "700 17px " + COND, light(col) ? col : "#F0605A", "left", 3.4);
            var bf = n === 3 ? 44 : 54; txt(b.big, x + 22, yy + 94, "700 " + bf + "px " + COND, "#fff"); var bx = x + 22 + meas(b.big, "700 " + bf + "px " + COND) + 10;
            if (b.sub) { var sf = n === 3 ? 20 : 26, subT = b.sub; while (meas(subT, "600 " + sf + "px " + COND) > x + bw2 - 16 - bx && sf > 14) sf -= 1; txt(subT, bx, yy + 94, "600 " + sf + "px " + COND, "#C9CDD3"); } });
          y2 += 180;
        }
        if (d.form.length) {
          txt(d.formLabel.toUpperCase(), 64, y2, "700 18px " + COND, "#9aa1ab", "left", 5);
          var cw = (W - 128 - 9 * 10) / 10;
          d.form.forEach(function (e, k) { var x = 64 + k * (cw + 10), yy = y2 + 16, num = typeof e.res === "number", fill = num ? (e.res === 1 ? "#F2CF5B" : e.res === 2 ? "#D5DAE0" : e.res === 3 ? "#C98B55" : "#23262C") : e.res === "Fin" ? "#23262C" : "#3a1d1d";
            rr(x, yy, cw, 70, 12, fill); var tc = num && e.res <= 3 ? "#111" : num || e.res === "Fin" ? "#fff" : "#f08a85"; var tt = (e.tie ? "=" : "") + e.res;
            txt(String(tt), x + cw / 2, yy + (e.gp ? 40 : 46), (num ? "700 34px " : "700 20px ") + COND, tc, "center"); if (e.gp) txt("(" + e.gp + ")", x + cw / 2, yy + 60, "600 15px " + COND, tc, "center"); });
          y2 += 136;
        }
        if (d.series.length) {
          txt("CAREER BY SERIES", 64, y2, "700 18px " + COND, "#9aa1ab", "left", 5);
          d.series.forEach(function (z, k) { var yy = y2 + 16 + k * 66; rr(64, yy, W - 128, 56, 14, "rgba(255,255,255,.03)", "rgba(255,255,255,.12)");
            txt(z[0].toUpperCase(), 88, yy + 37, "700 22px " + COND, "#C9CDD3", "left", 3); var x = 330;
            [[z[1], z[1] === 1 ? "start" : "starts"], [z[2], z[2] === 1 ? "win" : "wins"], [z[3], z[3] === 1 ? "podium" : "podiums"]].forEach(function (q) { txt(String(q[0]), x, yy + 38, "700 26px " + COND, "#fff"); x += meas(String(q[0]), "700 26px " + COND) + 6; txt(q[1], x, yy + 38, "600 18px " + COND, "#9aa1ab", "left", 1); x += meas(q[1], "600 18px " + COND, 1) + 34; }); });
        }
        txt(d.foot, 64, H - 44, "500 20px " + BODY, "#7d848f"); txt(site, W - 64, H - 44, "500 20px " + BODY, "#7d848f", "right");
      }
      var file = d.name.replace(/[^A-Za-z0-9]+/g, "-") + (trib ? "-tribute-card.png" : "-driver-card.png");
      return new Promise(function (res, rej) {
        cv.toBlob(function (blob) {
          if (!blob) return rej(new Error("no image"));
          var fl = null; try { fl = new File([blob], file, { type: "image/png" }); } catch (e) {}
          var touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
          if (touch && fl && navigator.canShare && navigator.canShare({ files: [fl] })) navigator.share({ files: [fl], title: d.name }).then(res, function (e) { if (e && e.name === "AbortError") res(); else save(); });
          else save();
          function save() { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); res(); }
        }, "image/png");
      });
    });
  }

  /* ---------------- Driver comparison (compare.html?a=…&b=…) ---------------- */
  function comparePage() {
    var P = new URLSearchParams(location.search), qa = P.get("a") || "", qb = P.get("b") || "";
    var DRD = driverRecordsData(true), all = DRD.all, list = searchList(DRD);
    var find = function (q) { return q ? (all.filter(function (d) { return d.name === q; })[0] || all.filter(function (d) { return d.name.toLowerCase() === q.toLowerCase(); })[0]) : null; };
    var A = find(qa), B = find(qb);
    var url = function (a, b) { var u = []; if (a) u.push("a=" + encodeURIComponent(a)); if (b) u.push("b=" + encodeURIComponent(b)); return "compare.html" + (u.length ? "?" + u.join("&") : ""); };
    var fmt = function (n) { return Number(n).toLocaleString("en-AU"); };
    document.title = (A && B ? A.name + " vs " + B.name + " · " : "") + "Head to head · TB Race Results";
    // Pickers: one search box per side (choosing a driver keeps the other one).
    var pick = function (side, cur, other) {
      var wrap = document.createElement("div"); wrap.className = "cmppick";
      $("cmpPick").appendChild(wrap);
      var anchor = document.createElement("div"); wrap.appendChild(anchor);
      driverSearch(anchor, list.filter(function (o) { return !other || o.name !== other.name; }), false, function (n) { return side === "a" ? url(n, other && other.name) : url(other && other.name, n); },
        side === "a" ? "Driver 1" : "Driver 2", cur ? cur.name : "");
    };
    pick("a", A, B); pick("b", B, A);
    if (!A || !B) {
      $("cmp").innerHTML = '<p class="meta">' + ((qa && !A) || (qb && !B) ? "One of those drivers isn’t on the site. " : "") + "Pick two drivers to compare their careers – starts, wins, podiums, points and titles – and how often each finished ahead when they raced together.</p>";
      return;
    }
    // Per-driver totals by series + titles.
    var stats = function (o) {
      var s = { ser: {}, titles: 0 };
      Object.keys(ALL).map(function (k) { return ALL[k]; }).filter(function (x) { return x.standings; }).forEach(function (x) {
        var r = x.standings.filter(function (y) { return y[1] === o.name; })[0]; if (!r) return;
        var arch = x.standingsFormat === "archive", st, w, pd;
        if (arch) { st = archiveStarts(r[3]); w = r[3].filter(function (v) { return /p1$/.test(v); }).length; pd = r[3].filter(function (v) { return /p[123]$/.test(v); }).length; }
        else { st = r[9]; w = r[10]; pd = r[11]; }
        if (!st) return;
        var id = groupOf(x), q = s.ser[id] || (s.ser[id] = { st: 0, w: 0, pd: 0, t: 0 });
        q.st += st; q.w += w; q.pd += pd;
        if ((x.final || arch) && !x.noChampion && String(r[0]) === "1") { q.t++; s.titles++; }
      });
      return s;
    };
    var SA = stats(A), SB = stats(B);
    // Head to head: every round both drivers started in the same race.
    var hh = { n: 0, a: 0, b: 0 }, hl = [];
    Object.keys(ALL).map(function (k) { return ALL[k]; }).forEach(function (x) {
      if (x.standingsFormat === "archive") {
        if (!x.standings) return;
        var ra = x.standings.filter(function (y) { return y[1] === A.name; })[0], rb = x.standings.filter(function (y) { return y[1] === B.name; })[0];
        if (!ra || !rb) return;
        ra[3].forEach(function (v, i) {
          var w = rb[3][i]; if (!/^\d/.test(v) || !/^\d/.test(w)) return;
          var pa = parseInt(v, 10), pb = parseInt(w, 10); if (pa === pb) return;
          hh.n++; var aw = x.noPoints ? pa < pb : pa > pb; if (aw) hh.a++; else hh.b++;
          hl.push({ s: x.season || 0, r: i + 1, x: x, t: (x.roundNames || [])[i] || "", aw: aw });
        });
      } else {
        (x.rounds || []).forEach(function (rd) {
          var ia = -1, ib = -1;
          rd.rows.forEach(function (y, i) { if (y[0] === A.name && y[8] !== "o") ia = i; if (y[0] === B.name && y[8] !== "o") ib = i; });
          if (ia < 0 || ib < 0) return;
          hh.n++; if (ia < ib) hh.a++; else hh.b++;
          hl.push({ s: x.season || 18, r: rd.no, x: x, t: rd.track || rd.short || "", aw: ia < ib });
        });
      }
    });
    // Last 5 races together: oldest to latest, box in the winner's team colour with their initial(s).
    var last5 = function () {
      hl.sort(function (p, q) { return p.s - q.s || p.r - q.r || ORDER.indexOf(groupOf(p.x)) - ORDER.indexOf(groupOf(q.x)); });
      var L = hl.slice(-5), ta = (A.team || {}).colour || "#8C939D", tb = (B.team || {}).colour || "#8C939D";
      if (tb === ta) tb = "#C9CDD3";
      var same = A.name.charAt(0).toUpperCase() === B.name.charAt(0).toUpperCase();
      var ini = function (n) { return same ? n.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() : n.charAt(0).toUpperCase(); };
      return '<div class="cmpl5"><div class="cmpl5h">Last ' + L.length + ' races together <small>oldest to latest</small></div><div class="cmpl5r">' + L.map(function (e, i) {
        var n = e.aw ? A.name : B.name, c = e.aw ? ta : tb;
        return '<div class="l5"><i style="background:' + c + '" title="' + esc(n) + ' ahead · ' + esc(e.t) + '">' + esc(ini(n)) + '</i><small>S' + e.s + ' ' + esc(SHORT(e.x)) + ' R' + e.r + '</small>' + (i === L.length - 1 ? '<em>Latest</em>' : '') + '</div>';
      }).join('') + '</div></div>';
    };
    var head = function (o, side) {
      var t = o.team || { name: "Privateer", colour: "#8C939D" };
      var lg = t.name && t.name !== "Privateer" ? teamLogo(t.name) : "";
      return '<a class="cmph ' + side + (lg ? " cmphf" : "") + '" style="--tc:' + t.colour + '" href="driver.html?name=' + encodeURIComponent(o.name) + '">' +
        (lg ? '<img class="tbg" src="assets/teams/' + lg + '.png" alt="" aria-hidden="true"><img class="tlogo" src="assets/teams/' + lg + '.png" alt="" aria-hidden="true">' : "") +
        '<div class="pfno" style="background:' + t.colour + '">'  + esc(o.no || "–") + '</div><div class="cmphn"><div class="cmpn">' + esc(o.name) + '</div><div class="cmpt">' + bar(t.colour) + esc(t.name) + " · " + o.seasons.length + " season" + (o.seasons.length > 1 ? "s" : "") + "</div></div></a>";
    };
    var pct = function (a, b) { return b ? Math.round(a / b * 1000) / 10 : 0; };
    var line = function (l, a, b, isPct) {
      var t = a + b, wa = t ? a / t * 100 : 50, f = function (v) { return isPct ? v.toFixed(1) + "%" : fmt(v); };
      return '<div class="cmpr"><div class="cmpv' + (a > b ? " w" : "") + '">' + f(a) + '</div><div class="cmpm"><div class="cmpl">' + l + '</div><div class="cmpb"><span style="width:' + wa + '%"></span></div></div><div class="cmpv r' + (b > a ? " w" : "") + '">' + f(b) + "</div></div>";
    };
    var c = function (x, y) { return '<span' + (x > y ? ' class="w"' : "") + ">" + x + "</span>"; };
    var ser = ORDER.map(function (id) {
      var a = SA.ser[id] || { st: 0, w: 0, pd: 0, t: 0 }, b = SB.ser[id] || { st: 0, w: 0, pd: 0, t: 0 };
      return '<div class="cmps"><div class="cmpsv">' + c(a.st, b.st) + " · " + c(a.w, b.w) + " · " + c(a.pd, b.pd) + " · " + c(a.t, b.t) + '</div><div class="cmpsn">' + esc(ALL[id].navLabel) + '</div><div class="cmpsv r">' + c(b.st, a.st) + " · " + c(b.w, a.w) + " · " + c(b.pd, a.pd) + " · " + c(b.t, a.t) + "</div></div>";
    }).join("");
    var hexOf = function (o) { var m = /#[0-9A-Fa-f]{6}/.exec(o.team && o.team.colour || ""); return m ? m[0] : "#8C939D"; };
    var ca = hexOf(A), cb = hexOf(B);
    if (ca.toLowerCase() === cb.toLowerCase()) cb = "#5B6270";
    $("cmp").style.setProperty("--ca", ca); $("cmp").style.setProperty("--cb", cb);
    $("cmp").innerHTML =
      '<div class="cmpheads">' + head(A, "left") + '<div class="cmpvs">VS</div>' + head(B, "right") + "</div>" +
      '<div class="cmpbox"><h2 class="cmph2">Career</h2>' +
        line("Starts", A.starts, B.starts) + line("Wins", A.wins, B.wins) + line("Podiums", A.podiums, B.podiums) + line("Points", A.points, B.points) + line("Titles", SA.titles, SB.titles) +
        line("Win %", pct(A.wins, A.starts), pct(B.wins, B.starts), true) + line("Podium %", pct(A.podiums, A.starts), pct(B.podiums, B.starts), true) + "</div>" +
      '<div class="cmpbox"><h2 class="cmph2">When they’ve raced each other</h2>' +
        (hh.n ? '<div class="cmphh"><div><b>' + hh.a + "</b><small>" + esc(A.name) + ' finished ahead</small></div><div class="mid">' + hh.n + " race" + (hh.n > 1 ? "s" : "") + '<br>together</div><div class="r"><b>' + hh.b + "</b><small>" + esc(B.name) + ' finished ahead</small></div></div><div class="cmpb big"><span style="width:' + (hh.a / hh.n * 100) + '%"></span></div>' + last5()
          : '<p class="meta">They haven’t started the same race yet.</p>') + "</div>" +
      '<div class="cmpbox"><h2 class="cmph2">By series <small>starts · wins · podiums · titles</small></h2>' + ser + "</div>" +
      '<p class="pfnote">Counted as on Driver Records. “Finished ahead” compares every round both drivers started in the same race (for older seasons, by round points; same points don’t count). Gold = the better figure.</p>';
  }

  /* ---------------- Download image (race results + driver / team standings pages only) ----------------
     Draws a club-styled PNG of what the visitor is looking at, on their own device with the browser's
     built-in canvas – nothing is uploaded or stored and no outside code is loaded. */
  function dlButton() {
    if ((page !== "results" && page !== "championship") || !$("eyebrow") || $("dlWrap")) return;
    var w = document.createElement("div"); w.id = "dlWrap"; w.className = "dlwrap";
    w.innerHTML = '<button type="button" class="dlbtn" id="dlBtn"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14"/></svg><span>Download image</span></button><span class="dlmsg" id="dlMsg" role="status"></span>';
    var LBL = 'Download<span class="dlx"> image</span>';
    w.querySelector("#dlBtn span").innerHTML = LBL;
    if (page === "results" && $("roundSel")) $("rounds").appendChild(w); else $("eyebrow").parentNode.insertBefore(w, $("eyebrow"));
    $("dlBtn").addEventListener("click", function () {
      var btn = $("dlBtn"), msg = $("dlMsg"), lbl = btn.querySelector("span");
      btn.disabled = true; lbl.textContent = "Making image…"; msg.textContent = "";
      makeCard().then(function () { lbl.innerHTML = LBL; btn.disabled = false; })
        .catch(function () { lbl.innerHTML = LBL; btn.disabled = false; msg.textContent = "Couldn’t make the image – please try again."; });
    });
  }

  function makeCard() {
    var C = { bg: "#0B0C0E", panel: "#101215", head: "#15171B", line: "#1C1F24", border: "#1F2227", text: "#E8E9EB", soft: "#C9CDD3", muted: "#A9AEB5", dim: "#8E949D", red: "#D7261E", redT: "#F0605A", gold: "#D4AF37", silver: "#C3C8CF", bronze: "#C9884F", fl: "#E3CCFF", flBg: "rgba(150,90,255,.28)" };
    var COND = "'Barlow Condensed', 'Arial Narrow', sans-serif", BODY = "'Barlow', system-ui, sans-serif", MONO = "'JetBrains Mono', ui-monospace, monospace";
    var W = 1200, PAD = 46, SC = 2;
    var colourOf = function (t) { var c = t && t.colour || "#8C939D"; var m = /#[0-9A-Fa-f]{6}/.exec(c); return m ? m[0] : "#8C939D"; };
    var teamByName = function (n) { var c = (window.CLUB_TEAMS || {})[n] || (window.MANUFACTURER_COLOURS || {})[n]; return { name: n, colour: c || "#8C939D" }; };
    var secs = function (t) { var m = /^(?:(\d+):)?(\d+):(\d+\.\d+)$/.exec(t || ""); return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) : Infinity; };
    var spec;   // { file, eyebrow, title, meta, badge, cols, rows, foot }
    var view = page === "championship" && TC[S.id] && readHash().view === "teams" ? "teams" : page === "championship" ? "drivers" : "results";
    var finalSeason = !!S.final || S.standingsFormat === "archive";
    var stdBadge = finalSeason ? { t: "Final standings", k: "final" } : S.provisional ? { t: "Provisional", s: (S.provisional.text || "Pending stewards’ reviews"), k: "prov" } : { t: "Official", k: "off" };
    var safe = function (s) { return String(s).replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
    var tag = S.navLabel.replace(/\s+/g, "") + "-S" + (S.season || 18);
    // Cell helpers: {t: text, st: "p1|p2|p3|drop|dim|fl|win|bold", font}
    var roundCell = function (v) {
      v = String(v); var m = /^(\d+)(p[123])?(d)?(\*)?$/.exec(v);
      if (!m) return { t: v, st: "dim", small: true };
      return { t: m[1] + (m[4] ? "*" : ""), st: m[3] ? "drop" : m[2] || "" };
    };
    if (view === "results") {
      var h = readHash(), R = S.rounds.filter(function (r) { return r.no === (Number(h.round) || S.rounds[S.rounds.length - 1].no); })[0] || S.rounds[S.rounds.length - 1];
      var best = Math.min.apply(null, R.rows.map(function (x) { return secs(x[7]); }));
      var prov = S.provisional && (S.provisional.rounds || []).indexOf(R.no) >= 0;
      var cols = [{ l: "Pos", w: 64, k: "pos" }, { l: "Driver / Team", w: 300, k: "drv" }];
      if (S.hasLobbies) cols.push({ l: "Lobby", w: 90 });
      cols = cols.concat([{ l: "Car", w: 0 }, { l: "Race time", w: 150, a: "r" }, { l: "To leader", w: 120, a: "r" }, { l: "To car ahead", w: 130, a: "r" }, { l: "Best lap", w: 116, a: "r" }]);
      spec = {
        file: tag + "-R" + R.no + "-" + safe(R.short || R.track) + (prov ? "-Provisional" : "-Official") + "-Result.png",
        eyebrow: S.eyebrow + " · Round " + R.no, title: R.track,
        meta: R.entries + " entries · " + R.starters + " starters" + (R.leadLap ? " · " + R.leadLap + " on the lead lap" : R.finishers ? " · " + R.finishers + " finishers" : ""),
        badge: prov ? { t: "Provisional", s: S.provisional.text || "Results pending stewards’ reviews", k: "prov" } : { t: "Official Result", k: "off" },
        cols: cols,
        rows: R.rows.map(function (x, i) {
          var out = x[8] === "o", t = S.teams[x[1]], c = [{ pos: i + 1, out: out }, { name: x[0], team: t }];
          if (S.hasLobbies) c.push({ t: x[2] || "", lobby: x[2] });
          c.push({ t: car(x[3]) || "–", st: "soft" });
          c.push({ t: x[4], font: "mono" });
          c.push(x[5] === "Winner" ? { t: "WINNER", st: "win" } : { t: x[5], font: "mono" });
          c.push({ t: x[6], font: "mono", st: "dim" });
          c.push({ t: x[7], font: "mono", st: secs(x[7]) === best ? "fl" : "" });
          return { cells: c, out: out, pod: !out && i < 3 };
        }),
        foot: "Gaps in seconds, as listed in the results. Purple = fastest lap of the race." + (S.resultNotes && S.resultNotes.length ? " " + S.resultNotes.join(" · ") + "." : "")
      };
    } else if (view === "drivers") {
      var arch = S.standingsFormat === "archive", st = S.standings, n = arch ? (S.roundCount || st[0][3].length) : S.rounds.length;
      var after = arch || S.final ? "Final standings" : "After Round " + S.standingsAfter;
      var dcols = [{ l: "Pos", w: 64, k: "pos" }, { l: "Driver / Team", w: 0, k: "drv" }];
      for (var i = 1; i <= n; i++) dcols.push({ l: "R" + i, w: n > 8 ? 54 : 62, a: "c" });
      dcols = dcols.concat(S.noPoints ? [{ l: "Starts", w: 76, a: "r" }, { l: "Wins", w: 66, a: "r" }, { l: "Podiums", w: 90, a: "r" }] : arch ? [{ l: "Total", w: 76, a: "r" }, { l: "Drop", w: 64, a: "r" }, { l: "Points", w: 86, a: "r" }] : [{ l: "Total", w: 72, a: "r" }, { l: "Drop", w: 62, a: "r" }, { l: "Gap", w: S.final && !S.noChampion ? 96 : 64, a: "r" }, { l: "Points", w: 86, a: "r" }]);
      spec = {
        file: tag + "-Driver-Standings-" + (arch ? "Final" : "after-R" + S.standingsAfter) + ".png",
        champTag: !!(arch || S.final) && !S.noChampion,
        eyebrow: S.eyebrow + " · " + after, title: "Championship Standings",
        meta: S.noPoints ? "No points system this season" : "Each driver's lowest round is dropped",
        badge: stdBadge, cols: dcols,
        rows: st.map(function (r) {
          var pos = parseInt(r[0], 10), t = arch ? clubTeam(r[1], S.season) : S.teams[r[2]];
          var c = [{ pos: isNaN(pos) ? r[0] : pos }, { name: r[1], team: t }].concat((arch ? r[3] : r[4]).map(roundCell));
          if (S.noPoints) c = c.concat([{ t: String(archiveStarts(r[3])), font: "mono", st: "dim" }, { t: String(r[3].filter(function (v) { return /p1$/.test(v); }).length), font: "mono" }, { t: String(r[3].filter(function (v) { return /p[123]$/.test(v); }).length), st: "pts" }]);
          else if (arch) c = c.concat([{ t: String(r[4]), font: "mono", st: "dim" }, { t: String(r[5] || 0), font: "mono", st: "dim" }, { t: String(r[6]), st: "pts" }]);
          else c = c.concat([{ t: String(r[5]), font: "mono", st: "dim" }, { t: String(r[6] || 0), font: "mono", st: "dim" }, (r[7] === "Leader" && S.final && !S.noChampion ? { t: "CHAMPION", st: "champ" } : { t: r[7] === "Leader" ? "–" : String(r[7]), font: "mono", st: "dim" }), { t: String(r[8]), st: "pts" }]);
          return { cells: c, pod: pos <= 3 };
        }),
        foot: S.noPoints ? "Finishing position in each round. No points system and no official champion this season \u2013 sorted by wins, then podiums. \u2013 = did not enter." : "Gold / silver / bronze = 1st / 2nd / 3rd in that round. Struck out = dropped round. * = DC, scored on finishing position. – = did not enter."
      };
    } else {
      var tc = TC[S.id], all = tcTable(S, S.id), m = all[0].pts.length, notRun = tc.notRun || [];
      var tab = all.filter(function (t) { return t.name !== "Privateer"; }), priv = all.filter(function (t) { return t.name === "Privateer"; });
      var rank = []; for (var r = 0; r < m; r++) { (function (r) { var vals = tab.map(function (t) { return t.pts[r]; }); rank.push(function (v) { return v > 0 ? 1 + vals.filter(function (w) { return w > v; }).length : 0; }); })(r); }
      var tcols = [{ l: "Pos", w: 64, k: "pos" }, { l: tc.manufacturers ? "Manufacturer" : "Team", w: 0, k: "drv" }];
      for (var j = 1; j <= m; j++) tcols.push({ l: "R" + j, w: m > 8 ? 56 : 64, a: "c" });
      tcols = tcols.concat([{ l: "Gap", w: 70, a: "r" }, { l: "Points", w: 90, a: "r" }]);
      var L = tab[0].total;
      var trow = function (t, i, isPriv) {
        return { pod: !isPriv && i < 3, cells: [{ pos: isPriv ? "–" : i + 1 }, { name: t.name, team: teamByName(t.name), sub: isPriv ? "not a team" : "" }].concat(t.pts.map(function (v, r) {
          if (notRun.indexOf(r + 1) >= 0) return { t: "NP", st: "dim", small: true };
          var k = isPriv ? 0 : rank[r](v); return { t: String(v), st: k && k <= 3 ? "p" + k : "" };
        })).concat([{ t: isPriv || !i ? "–" : "-" + (L - t.total), font: "mono", st: "dim" }, { t: String(t.total), st: "pts" }]) };
      };
      spec = {
        champTag: finalSeason, champWord: "CHAMPIONS",
        file: tag + "-Team-Standings-" + (finalSeason ? "Final" : "after-R" + m) + ".png",
        eyebrow: S.eyebrow + " · " + (finalSeason ? "Final standings" : "After Round " + m), title: tc.manufacturers ? "Manufacturer Standings" : "Team Standings",
        meta: tc.manufacturers ? "Manufacturers' championship" : "Each team's best three drivers score every round · " + tc.scale + "-" + (tc.scale - 1) + "-" + (tc.scale - 2) + "… down to 0",
        badge: stdBadge, cols: tcols,
        rows: tab.map(function (t, i) { return trow(t, i, false); }).concat(priv.map(function (t) { return trow(t, 0, true); })),
        foot: tc.manufacturers ? "Points as published by the club. Gold / silver / bronze = top three in that round." : "Team points by finishing order among each team's best three drivers (Privateers skipped). A DC doesn't score team points. Gold / silver / bronze = top three teams in that round."
      };
    }
    var TLOGO = {};
    return Promise.all([
      document.fonts && document.fonts.load ? Promise.all(["700 50px 'Barlow Condensed'", "600 16px 'Barlow'", "500 16px 'Barlow'", "500 15px 'JetBrains Mono'"].map(function (f) { return document.fonts.load(f).catch(function () {}); })) : null,
      new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = "assets/logo.png"; })
    ].concat((function () {
      // Team logos for the faint logo behind each name (same as the tables on the page).
      var seen = {};
      spec.rows.forEach(function (row) { var v = row.cells[1], t = v && v.team; if (t && t.name && t.name !== "Privateer" && !v.sub && teamLogo(t.name)) seen[t.name] = teamLogo(t.name); });
      return Object.keys(seen).map(function (n) { return new Promise(function (res) { var im = new Image(); im.onload = function () { TLOGO[n] = im; res(); }; im.onerror = function () { res(); }; im.src = "assets/teams/" + seen[n] + ".png"; }); });
    })())).then(function (got) { return drawCard(spec, got[1]); });

    function drawCard(sp, logo) {
      sp.eyebrow = sp.eyebrow.replace(/(^|[^\w])(?:GT7 )?Season (\d+)/, "$1GT7 Season $2");
      // Lay out columns: fixed widths, the flexible one (w: 0) takes what's left.
      var inner = W - PAD * 2, fixed = sp.cols.reduce(function (a, c) { return a + c.w; }, 0), flex = sp.cols.filter(function (c) { return !c.w; }).length;
      var x = PAD; sp.cols.forEach(function (c) { c.x = x; c.ww = c.w || Math.max(120, (inner - fixed) / (flex || 1)); x += c.ww; });
      var ROW = 50, HEAD = 42, top = 0;
      var cv = document.createElement("canvas"), g = cv.getContext("2d");
      var meas = function (font, t) { g.font = font; return g.measureText(t).width; };
      var wrap = function (font, t, maxW) { var words = String(t).split(" "), lines = [], cur = ""; words.forEach(function (w) { var tryL = cur ? cur + " " + w : w; if (meas(font, tryL) > maxW && cur) { lines.push(cur); cur = w; } else cur = tryL; }); if (cur) lines.push(cur); return lines; };
      var titleFont = "700 50px " + COND, footFont = "400 13px " + BODY;
      var titleLines = wrap(titleFont, sp.title.toUpperCase(), inner);
      var footLines = wrap(footFont, sp.foot, inner - 330);
      var tableTop = 6 + 38 + 70 + 26 + 10 + titleLines.length * 54 + 36;
      var H = tableTop + HEAD + sp.rows.length * ROW + 24 + Math.max(2, footLines.length) * 19 + 34;
      SC = Math.max(2, Math.min(4, Math.floor(Math.sqrt(16000000 / (W * H)) * 100) / 100)); // hi-res, capped under phone canvas limits (~16.7MP)
      cv.width = Math.round(W * SC); cv.height = Math.round(H * SC); g.scale(SC, SC);
      var rr = function (x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
      var text = function (t, x, y, font, col, align, ls) { g.font = font; g.fillStyle = col; g.textAlign = align || "left"; g.textBaseline = "middle"; if (ls && "letterSpacing" in g) g.letterSpacing = ls; g.fillText(t, x, y); if ("letterSpacing" in g) g.letterSpacing = "0px"; };
      var fit = function (t, font, maxW) { if (meas(font, t) <= maxW) return t; while (t.length > 1 && meas(font, t + "…") > maxW) t = t.slice(0, -1); return t + "…"; };
      // Background + red stripe + glow
      g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
      var grd = g.createRadialGradient(W * 0.85, -60, 0, W * 0.85, -60, 700); grd.addColorStop(0, "rgba(215,38,30,.22)"); grd.addColorStop(1, "rgba(215,38,30,0)"); g.fillStyle = grd; g.fillRect(0, 0, W, 600);
      g.fillStyle = C.red; g.fillRect(0, 0, W, 6);
      // Header: logo + club name, badge on the right
      var hy = 6 + 38 + 31;
      if (logo) { g.save(); g.beginPath(); g.arc(PAD + 31, hy, 31, 0, Math.PI * 2); g.clip(); g.drawImage(logo, PAD, hy - 31, 62, 62); g.restore(); }
      text("TRAILBLAZERS eSPORTS RACING", PAD + 76, hy - 11, "700 22px " + COND, C.text, "left", "1.6px");
      text("RESULTS & STATISTICS", PAD + 76, hy + 14, "700 14px " + COND, C.redT, "left", "2.8px");
      var b = sp.badge, bx = W - PAD;
      if (b) {
        var bt = b.t.toUpperCase(), bw = Math.max(meas("700 14px " + COND, bt) + 2.2 * bt.length, b.s ? meas("400 13px " + BODY, b.s) : 0) + 30, bh = b.s ? 52 : 36, by = hy - bh / 2;
        var bc = b.k === "prov" ? "#E0A33A" : b.k === "off" ? C.red : "#4A4F58";
        rr(bx - bw, by, bw, bh, 8); g.fillStyle = b.k === "prov" ? "rgba(224,163,58,.10)" : b.k === "off" ? "rgba(215,38,30,.10)" : "rgba(255,255,255,.04)"; g.fill(); g.lineWidth = 1.5; g.strokeStyle = bc; g.stroke();
        text(bt, bx - 15, by + (b.s ? 17 : bh / 2), "700 14px " + COND, b.k === "prov" ? "#F2C46B" : "#fff", "right", "2.2px");
        if (b.s) text(b.s, bx - 15, by + 36, "400 13px " + BODY, "#D9C9A8", "right");
      }
      // Eyebrow, title, meta
      var ey = 6 + 38 + 70 + 13;
      text(fit(sp.eyebrow.toUpperCase(), "700 15px " + COND, inner * 0.92), PAD, ey, "700 15px " + COND, C.redT, "left", "2.1px");
      var ty = ey + 23 + 27; titleLines.forEach(function (l, i) { text(l, PAD, ty + i * 54, titleFont, C.text); });
      text(sp.meta, PAD, ty + (titleLines.length - 1) * 54 + 44, "400 16px " + BODY, C.muted);
      // Table panel
      top = tableTop; var th = HEAD + sp.rows.length * ROW;
      rr(PAD - 16, top, inner + 32, th, 12); g.fillStyle = C.panel; g.fill(); g.strokeStyle = C.border; g.lineWidth = 1; g.stroke();
      g.save(); rr(PAD - 16, top, inner + 32, th, 12); g.clip();
      g.fillStyle = C.head; g.fillRect(PAD - 16, top, inner + 32, HEAD);
      sp.cols.forEach(function (c) { var ax = c.a === "r" ? c.x + c.ww - 8 : c.a === "c" ? c.x + c.ww / 2 : c.x + (c.k === "pos" ? 4 : 8); text(c.l.toUpperCase(), ax, top + HEAD / 2, "700 12px " + COND, C.dim, c.a === "r" ? "right" : c.a === "c" ? "center" : "left", "1.2px"); });
      sp.rows.forEach(function (row, ri) {
        var y = top + HEAD + ri * ROW, cy = y + ROW / 2;
        if (row.pod) { g.fillStyle = "#13161B"; g.fillRect(PAD - 16, y, inner + 32, ROW); }
        if (row.out) { g.fillStyle = "#0D0E11"; g.fillRect(PAD - 16, y, inner + 32, ROW); }
        if (ri) { g.fillStyle = C.line; g.fillRect(PAD - 16, y, inner + 32, 1); }
        // Faint team colour corner (outline + soft fade) and faint logo behind the name.
        var dv = row.cells[1], dt = dv && dv.team, dlg = dt && TLOGO[dt.name];
        if (dlg && !dv.sub) {
          var hx = colourOf(dt), rgb = [1, 3, 5].map(function (k) { return parseInt(hx.substr(k, 2), 16); }).join(","), x0 = PAD - 16;
          var rad = function (a) { return "rgba(" + rgb + "," + a + ")"; };
          g.save(); g.beginPath(); g.rect(x0, y, inner + 32, ROW); g.clip();
          g.translate(x0, y); g.scale(1, (ROW * 1.4) / 260);
          var fg = g.createRadialGradient(0, 0, 0, 0, 0, 260); fg.addColorStop(0, rad(0.16)); fg.addColorStop(1, rad(0)); g.fillStyle = fg; g.fillRect(0, 0, 260, 260);
          g.restore();
          var tg = g.createLinearGradient(x0, 0, x0 + 330, 0); tg.addColorStop(0, rad(0.7)); tg.addColorStop(0.35, rad(0.35)); tg.addColorStop(1, rad(0));
          g.fillStyle = tg; g.fillRect(x0, y, 330, 1.5);
          var lg2 = g.createLinearGradient(0, y, 0, y + ROW); lg2.addColorStop(0, rad(0.7)); lg2.addColorStop(1, rad(0.25));
          g.fillStyle = lg2; g.fillRect(x0, y, 1.5, ROW);
          var dc = sp.cols[1];
          if (dc) {
            var lh = ROW * 1.5, lw = dlg.width * lh / dlg.height, maxW = dc.ww * 0.7;
            if (lw > maxW) { lh = lh * maxW / lw; lw = maxW; }
            g.save(); g.beginPath(); g.rect(dc.x, y + 1, dc.ww, ROW - 1); g.clip();
            g.globalAlpha = /\/mc\.png$/.test(dlg.src) ? 0.08 : 0.13;
            g.drawImage(dlg, dc.x + dc.ww - 4 - lw, cy - lh / 2, lw, lh);
            g.restore();
          }
        }
        row.cells.forEach(function (v, ci) {
          var c = sp.cols[ci]; if (!c) return;
          if (c.k === "pos") {
            var p = v.pos, cc = p === 1 ? C.gold : p === 2 ? C.silver : p === 3 ? C.bronze : null;
            if (row.pod === false && (p === 1 || p === 2 || p === 3) && v.out) cc = null;
            rr(c.x + 4, cy - 16, 32, 32, 6);
            if (v.out) { g.setLineDash([3, 3]); g.strokeStyle = "#4A4F58"; g.stroke(); g.setLineDash([]); }
            else if (cc && row.pod) { g.fillStyle = cc; g.fill(); }
            else { g.fillStyle = "#1D2026"; g.fill(); g.strokeStyle = "#2C3038"; g.stroke(); }
            text(String(p), c.x + 20, cy + 1, "700 17px " + COND, cc && row.pod && !v.out ? "#141210" : v.out ? C.dim : C.text, "center");
            return;
          }
          if (c.k === "drv") {
            var tcol = colourOf(v.team), nameW = c.ww - 16;
            var tn = (v.team ? (v.team.name === v.name ? "" : v.team.name) : "Privateer") + (v.sub ? " · " + v.sub : "");
            var isChamp = sp.champTag && String(row.cells[0].pos) === "1", cw = sp.champWord || "CHAMPION";
            var tagW = isChamp ? meas("700 10px " + COND, cw) + 1.6 * cw.length + 14 : 0;
            var drawTag = function (nx, ny) { rr(nx, ny - 8, tagW, 16, 3); g.strokeStyle = "rgba(242,207,91,.75)"; g.lineWidth = 1; g.stroke(); text(cw, nx + tagW / 2 + 1, ny + 0.5, "700 10px " + COND, "#F2CF5B", "center", "1.6px"); };
            if (!tn) {
              g.fillStyle = tcol; rr(c.x + 8, cy - 8, 4, 16, 2); g.fill();
              var sn = fit(v.name, "600 16px " + BODY, nameW - 12 - (isChamp ? tagW + 8 : 0));
              text(sn, c.x + 18, cy, "600 16px " + BODY, isChamp ? "#F2CF5B" : "#F2F3F5");
              if (isChamp) drawTag(c.x + 18 + meas("600 16px " + BODY, sn) + 8, cy);
              return;
            }
            var shownName = fit(v.name, "600 16px " + BODY, nameW - (isChamp ? tagW + 8 : 0));
            text(shownName, c.x + 8, cy - 9, "600 16px " + BODY, row.out ? C.dim : isChamp ? "#F2CF5B" : "#F2F3F5");
            if (isChamp) drawTag(c.x + 8 + meas("600 16px " + BODY, shownName) + 8, cy - 9);
            g.fillStyle = tcol; rr(c.x + 8, cy + 4, 4, 12, 2); g.fill();
            text(fit(tn, "400 13px " + BODY, nameW - 12), c.x + 18, cy + 10, "400 13px " + BODY, C.muted);
            return;
          }
          var ax = c.a === "r" ? c.x + c.ww - 8 : c.a === "c" ? c.x + c.ww / 2 : c.x + 8, al = c.a === "r" ? "right" : c.a === "c" ? "center" : "left";
          if (v.lobby) { g.fillStyle = v.lobby === "Red" ? "#E5483F" : "#3C7BF0"; rr(c.x + 8, cy - 7, 4, 14, 2); g.fill(); text(v.lobby, c.x + 18, cy, "400 14px " + BODY, C.soft); return; }
          var f = v.font === "mono" ? "500 14px " + MONO : v.st === "pts" ? "700 19px " + COND : v.st === "win" || v.st === "champ" ? "700 15px " + COND : v.small ? "600 12px " + COND : "500 15px " + BODY;
          var t = fit(String(v.t), f, c.ww - 12);
          if (/^p[123]$/.test(v.st)) {
            var w2 = Math.max(38, meas("600 14px " + MONO, t) + 14), pc = v.st === "p1" ? C.gold : v.st === "p2" ? C.silver : C.bronze;
            rr(ax - (al === "center" ? w2 / 2 : al === "right" ? w2 : 0), cy - 13, w2, 26, 6); g.fillStyle = pc; g.fill();
            text(t, al === "center" ? ax : al === "right" ? ax - w2 / 2 : ax + w2 / 2, cy + 1, "600 14px " + MONO, "#141210", "center"); return;
          }
          if (v.st === "fl") { var w3 = meas(f, t) + 14; rr(ax - w3, cy - 12, w3, 24, 4); g.fillStyle = C.flBg; g.fill(); text(t, ax - 7, cy + 1, f, C.fl, "right"); return; }
          var col = v.st === "dim" ? C.dim : v.st === "soft" ? C.soft : v.st === "drop" ? "#7D838C" : v.st === "champ" ? "#F2CF5B" : v.st === "pts" || v.st === "win" ? "#fff" : C.text;
          text(t, ax, cy + 1, v.st === "drop" ? "500 14px " + MONO : /^\d/.test(t) && c.a === "c" ? "500 14px " + MONO : f, col, al, v.st === "win" || v.st === "champ" ? "1.2px" : null);
          if (v.st === "drop") { var dw = meas("500 14px " + MONO, t); var x0 = al === "center" ? ax - dw / 2 : al === "right" ? ax - dw : ax; g.fillStyle = "#7D838C"; g.fillRect(x0 - 1, cy, dw + 2, 1.5); }
        });
      });
      g.restore();
      // Footer
      var fy = top + th + 24;
      footLines.forEach(function (l, i) { text(l, PAD, fy + i * 19, footFont, C.dim); });
      text((/github\.io$|\.[a-z]{2,}$/.test(location.hostname) ? location.hostname : "trailblazers-esports.github.io"), W - PAD, fy, "400 13px " + BODY, C.soft, "right");
      return new Promise(function (res, rej) {
        cv.toBlob(function (blob) {
          if (!blob) return rej(new Error("no image"));
          var file = null; try { file = new File([blob], sp.file, { type: "image/png" }); } catch (e) {}
          var touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
          if (touch && file && navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file], title: sp.title }).then(res, function (e) { if (e && e.name === "AbortError") res(); else save(); });
          } else save();
          function save() {
            var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = sp.file; document.body.appendChild(a); a.click();
            setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); res();
          }
        }, "image/png");
      });
    }
  }

  /* ---------------- Team profile (team.html?name=…) ---------------- */
  var TEAM_BADGE = { "Roadsick Racing": "RR", "Mad Turtle Racing": "MT", "MC Motorsport": "MC", "Triple R Motorsport": "RRR", "Gerbil Racing Team": "GRT" };
  var TEAM_LOGO = { "Mad Turtle Racing": "mad-turtle", "Roadsick Racing": "roadsick", "Triple R Motorsport": "triple-r", "MC Motorsport": "mc", "Gerbil Racing Team": "gerbil" };
  function teamPage() {
    var q = new URLSearchParams(location.search).get("name") || "";
    var ALI = window.TEAM_ALIASES || {}, nm = ALI[q] || q;
    var TRD = teamRecordsData(true), all = TRD.all;
    var o = all.filter(function (t) { return t.name === nm; })[0] || all.filter(function (t) { return t.name.toLowerCase() === nm.toLowerCase(); })[0];
    driverSearch($("profileTop"), searchList(driverRecordsData(true), TRD), !o);
    if (!o && !q) {
      // Team profiles landing: a card per team.
      var cur = {}; ORDER.forEach(function (id) { var x = ALL[id]; (x.standings || []).forEach(function (r) { var t = x.teams[r[2]]; if (t && r[9] > 0) { var tn = ALI[t.name] || t.name; (cur[tn] = cur[tn] || {})[r[1]] = 1; } }); });
      $("profile").innerHTML = '<div class="eyebrow">Profiles</div><h1>Team profiles</h1><p class="meta">Every club team \u2013 titles, wins, line-ups and history.</p><div class="tmgrid">' +
        (function () {
          // Team titles per team (finished seasons with a team championship), for the ranking and the gold line.
          var TT = {};
          Object.keys(ALL).forEach(function (k) { var x = ALL[k], c = TC[x.id]; if (!c || c.manufacturers || !x.final) return;
            var tab = tcTable(x, x.id).filter(function (t) { return t.name !== "Privateer"; }); if (tab[0]) { var w = ALI[tab[0].name] || tab[0].name; TT[w] = (TT[w] || 0) + 1; } });
          all.forEach(function (t) { t.tt = TT[t.name] || 0; });
          return all.slice().sort(function (a, b) { return b.tt - a.tt || b.titles - a.titles || b.wins - a.wins; });
        })().map(function (t) {
          var badge = TEAM_BADGE[t.name] || t.name.split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 3), n = Object.keys(cur[t.name] || {}).length, f = TRD.formerly[t.name];
          return '<a class="tmcard" href="team.html?name=' + encodeURIComponent(t.name) + '" style="--tc:' + t.colour + '">' + (TEAM_LOGO[t.name] ? '<img class="dvbg" src="assets/teams/' + TEAM_LOGO[t.name] + '.png" alt="" aria-hidden="true">' : "") + '<div class="tmslot">' + (TEAM_LOGO[t.name] ? '<img class="tplogo sm" src="assets/teams/' + TEAM_LOGO[t.name] + '.png" alt="">' : '<div class="pfno tpbadge" style="background:' + t.colour + '">' + esc(badge) + '</div>') + '</div><div><div class="tmn">' + esc(t.name) + '</div><div class="tmtt' + (t.tt ? "" : " none") + '"><svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 2h12v3h3v3a5 5 0 0 1-5 5h-.3A6 6 0 0 1 13 15.9V19h4v3H7v-3h4v-3.1A6 6 0 0 1 8.3 13H8a5 5 0 0 1-5-5V5h3V2Zm0 5H5v1a3 3 0 0 0 1 2.2V7Zm12 0v3.2A3 3 0 0 0 19 8V7h-1Z"/></svg>' + t.tt + " team title" + (t.tt === 1 ? "" : "s") + '</div><div class="tms">' + t.wins + " race wins \u00b7 " + t.titles + " drivers\u2019 titles</div>" +
            '<div class="tms">' + (n ? n + " drivers in Season 18" : "Not racing in Season 18") + (f && f.list ? " \u00b7 previously " + f.list.map(esc).join(" / ") : "") + "</div></div></a>";
        }).join("") + "</div>";
      document.title = "Team profiles · TB Race Results"; return;
    }
    if (!o) {
      $("profile").innerHTML = '<h1>Team not found</h1><p class="meta">' + (q ? "There’s no team called “" + esc(q) + "” on the site. " : "") + 'Search above, or browse <a href="records-teams.html">Team Records</a>.</p>';
      document.title = "Team profile · TB Race Results"; return;
    }
    var T = o.name, fmt = function (n) { return Number(n).toLocaleString("en-AU"); };
    document.title = T + " · Team profile · TB Race Results";
    // Season 18 line-up (drivers who've started for the team this season).
    var line = {}, RN = window.RACE_NUMBERS || {};
    ORDER.forEach(function (id) { var x = ALL[id]; (x.standings || []).forEach(function (r) { var t = x.teams[r[2]]; if (t && t.name === T && r[9] > 0) line[r[1]] = true; }); });
    var lineup = Object.keys(line).sort(function (a, b) { return ((o.ds[b] || {}).starts || 0) - ((o.ds[a] || {}).starts || 0); });
    // Team championship history: position in each season/series with team data (Privateers aren't a team).
    var grid = {}, titles = 0, live = {};
    Object.keys(ALL).map(function (k) { return ALL[k]; }).forEach(function (x) {
      var c = TC[x.id]; if (!c) return;
      var season = x.season || 18, id = groupOf(x), cell = { t: "–" };
      if (!c.manufacturers) {
        var tab = tcTable(x, x.id).filter(function (t) { return t.name !== "Privateer"; }).map(function (t) { return ALI[t.name] || t.name; });
        var i = tab.indexOf(T);
        if (i >= 0) { cell = { t: i + 1, live: !x.final }; if (i === 0 && x.final) titles++; }
      } else cell = { t: "–", note: "Manufacturers" };
      (grid[season] = grid[season] || {})[id] = cell;
    });
    var ord = function (n) { return n + (n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th"); };
    var gs = Object.keys(grid).map(Number).sort(function (a, b) { return b - a; });
    var gridHtml = gs.length ? '<div class="scroll"><table class="tpgrid"><thead><tr><th scope="col">Season</th>' + ORDER.map(function (id) { return '<th scope="col"><span class="lg">' + esc(ALL[id].navLabel) + '</span><span class="sm">' + esc(SHORT(ALL[id])) + "</span></th>"; }).join("") + "</tr></thead><tbody>" +
      gs.map(function (sn) {
        return '<tr><td class="nowrap">Season ' + sn + "</td>" + ORDER.map(function (id) {
          var c = (grid[sn] || {})[id];
          if (!c || c.t === "–") return '<td class="none" title="' + (c && c.note ? c.note + " championship" : "No team result") + '">–</td>';
          return '<td><span class="tppos' + (c.t <= 3 ? " g" + c.t : "") + '">' + ord(c.t) + (c.live ? '<span class="tpast" title="Season in progress">*</span>' : "") + "</span></td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody></table></div>" : '<p class="meta">No team championship results for this team.</p>';
    // Top drivers for the team.
    var ds = Object.keys(o.ds).map(function (k) { return o.ds[k]; }).sort(function (a, b) { return b.starts - a.starts || b.wins - a.wins; });
    var range = function (l) { l = l.slice().sort(function (a, b) { return a - b; }); return l[0] === l[l.length - 1] ? "Season " + l[0] : "Seasons " + l[0] + "–" + l[l.length - 1]; };
    var topHtml = '<div class="scroll"><table class="tpdrv"><thead><tr><th scope="col">Driver</th><th scope="col" class="r">Starts</th><th scope="col" class="r">Wins</th><th scope="col" class="r">Podiums</th><th scope="col" class="r">Titles</th></tr></thead><tbody>' +
      ds.map(function (d, i) {
        return "<tr" + (i >= 10 ? ' class="tpmore" hidden' : "") + "><td>" + plink(d.name) + '<div class="sub">' + range(d.seasons) + (line[d.name] ? ' <span class="nowrap">· <span style="color:#34C46E">current</span></span>' : "") + '</div></td><td class="r">' + d.starts + '</td><td class="r">' + d.wins + '</td><td class="r">' + d.podiums + '</td><td class="r' + (d.titles ? " gold" : "") + '">' + d.titles + "</td></tr>";
      }).join("") + "</tbody></table></div>" + (ds.length > 10 ? '<button type="button" class="tpall" id="tpall" aria-expanded="false">Show all ' + ds.length + " drivers</button>" : "");
    var form = TRD.formerly[T], first = Math.min.apply(null, o.seasons);
    var badge = TEAM_BADGE[T] || T.split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 3);
    $("profile").innerHTML =
      '<div class="eyebrow">Team profile</div>' +
      '<div class="pfhead">' + (TEAM_LOGO[T] ? '<img class="tplogo" src="assets/teams/' + TEAM_LOGO[T] + '.png" alt="' + esc(T) + ' logo">' : '<div class="pfno tpbadge" style="background:' + o.colour + '">' + esc(badge) + '</div>') + '<div><h1>' + esc(T) + '</h1><div class="pfteam">Racing since Season ' + first + " · " + o.drivers.length + " drivers" + (lineup.length ? " · " + lineup.length + " in Season 18" : "") + "</div>" +
        (form && form.list ? '<div class="pfteam" style="margin-top:2px">Previously ' + form.list.map(esc).join(" and ") + "</div>" : "") + "</div></div>" +
      '<div class="pftiles tpfade' + (titles > 0 ? " tphl" : "") + '" style="--tc:' + o.colour + '"><div><b class="gold">' + titles + "</b><span>Team titles</span></div><div><b>" + o.titles + "</b><span>Drivers' titles</span></div><div><b>" + o.wins + "</b><span>Race wins</span></div><div><b>" + o.podiums + "</b><span>Podiums</span></div><div><b>" + o.starts + "</b><span>Starts</span></div><div><b>" + o.seasons.length + "</b><span>Seasons</span></div></div>" +
      (lineup.length ? '<h2 class="section-title">Season 18 line-up</h2><div class="tpline">' + lineup.map(function (n) { return '<a href="driver.html?name=' + encodeURIComponent(n) + '">' + (RN[n] != null ? '<b style="background:' + o.colour + '">' + esc(RN[n]) + "</b>" : "") + esc(n) + "</a>"; }).join("") + "</div>" : "") +
      '<div class="tptwo"><div><h2 class="section-title">Team championship history</h2>' + gridHtml + '</div><div><h2 class="section-title">Drivers for the team</h2>' + topHtml + "</div></div>" +
      '<p class="pfnote">Starts = rounds in which at least one of the team’s drivers started; wins, podiums and drivers’ titles are counted for the team the driver raced for in that season, as on Team Records' + (form ? " (" + form.list.map(esc).join(" and ") + " counted as " + esc(T) + ")" : "") + ". Team titles and positions are from the team championships (from Season 4). * Season in progress. Driver figures are only those for this team.</p>";
    var btn = $("tpall");
    if (btn) btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      document.querySelectorAll(".tpmore").forEach(function (r) { r.hidden = open; });
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      btn.textContent = open ? "Show all " + ds.length + " drivers" : "Show top 10 only";
    });
  }

  /* ---------------- Track history (tracks.html, tracks.html?t=…) ---------------- */
  var TRACK_RULES = [
    [/tokyo/i, "Tokyo Expressway"], [/monza/i, "Monza"], [/sardegna/i, "Sardegna"], [/interlagos/i, "Interlagos"],
    [/watkins/i, "Watkins Glen"], [/panorama|bathurst/i, "Mount Panorama"], [/trial mountain/i, "Trial Mountain"],
    [/spa/i, "Spa-Francorchamps"], [/suzuka/i, "Suzuka"], [/kyoto/i, "Kyoto Driving Park"], [/brands/i, "Brands Hatch"],
    [/le mans|sarthe|24 heures/i, "24 Heures du Mans"], [/alsace/i, "Alsace"], [/catalunya/i, "Catalunya"], [/red bull/i, "Red Bull Ring"],
    [/st\.? croix/i, "St Croix"], [/dragon trail/i, "Dragon Trail"], [/n[uü]rburgring/i, "Nürburgring"],
    [/gilles|villeneuve/i, "Circuit Gilles-Villeneuve"], [/yas marina|abu dhabi/i, "Yas Marina"], [/blue moon/i, "Blue Moon Bay"],
    [/sugo/i, "Sugo"], [/road atlanta|michelin raceway/i, "Road Atlanta"], [/autopolis/i, "Autopolis"], [/autumn ring/i, "Autumn Ring"],
    [/deep forest/i, "Deep Forest"], [/fuji/i, "Fuji"], [/daytona/i, "Daytona"], [/laguna/i, "Laguna Seca"], [/goodwood/i, "Goodwood"],
    [/lago maggiore/i, "Lago Maggiore"], [/high speed ring/i, "High Speed Ring"], [/grand valley/i, "Grand Valley"], [/willow/i, "Willow Springs"], [/barcelona/i, "Catalunya"]
  ];
  var trackOf = function (nm) { for (var i = 0; i < TRACK_RULES.length; i++) if (TRACK_RULES[i][0].test(nm)) return TRACK_RULES[i][1]; return nm; };
  // Layout within a track ("" = the track's only layout). Naming variants across seasons are merged.
  var LAYOUT_RULES = {
    "Tokyo Expressway": [[/east.*counter/i, "East Counterclockwise"], [/east/i, "East Clockwise"], [/south.*counter|inner/i, "South Counterclockwise"], [/south/i, "South Clockwise"]],
    "St Croix": [[/\b([ABC])\b.*reverse/i, "Layout $1 Reverse"], [/\b([ABC])\b/i, "Layout $1"]],
    "Kyoto Driving Park": [[/(yamagiwa|\+).*miyabi.*reverse/i, "Yamagiwa + Miyabi Reverse"], [/(yamagiwa|\+).*miyabi/i, "Yamagiwa + Miyabi"], [/miyabi.*reverse/i, "Miyabi Reverse"], [/miyabi/i, "Miyabi"], [/reverse/i, "Yamagiwa Reverse"], [/./, "Yamagiwa"]],
    "Dragon Trail": [[/gardens.*reverse/i, "Gardens Reverse"], [/gardens/i, "Gardens"], [/seaside.*reverse/i, "Seaside Reverse"], [/./, "Seaside"]],
    "Autopolis": [[/short/i, "Shortcut Course"], [/./, "Full Course"]],
    "Catalunya": [[/national/i, "National"], [/no chicane/i, "GP No Chicane"], [/./, "GP"]],
    "24 Heures du Mans": [[/no chicane/i, "No Chicane"], [/./, "Full Circuit"]],
    "Monza": [[/no chicane/i, "No Chicane"], [/./, "Full Circuit"]],
    "Nürburgring": [[/24|endurance/i, "24h"], [/sprint/i, "Sprint"], [/nordschleife/i, "Nordschleife"], [/./, "GP"]],
    "Spa-Francorchamps": [[/24h/i, "24h Layout"], [/./, "Full Circuit"]],
    "Fuji": [[/short|no chicane/i, "Short Course"], [/./, "Full Course"]],
    "Watkins Glen": [[/short/i, "Short Course"], [/./, "Long Course"]],
    "Alsace": [[/reverse/i, "Village Reverse"], [/./, "Village"]],
    "Grand Valley": [[/south.*reverse|reverse.*south/i, "South Reverse"], [/south/i, "South"], [/reverse/i, "Highway 1 Reverse"], [/./, "Highway 1"]],
    "Lago Maggiore": [[/west.*reverse|reverse.*west/i, "West Reverse"], [/west/i, "West"], [/east.*reverse|reverse.*east/i, "East Reverse"], [/east/i, "East"], [/cent(re|er).*reverse|reverse.*cent(re|er)/i, "Centre Reverse"], [/cent(re|er)/i, "Centre"], [/reverse/i, "Full Course Reverse"], [/./, "Full Course"]],
    "Sardegna": [[/a reverse/i, "Road Track A Reverse"], [/b reverse/i, "Road Track B Reverse"], [/c reverse/i, "Road Track C Reverse"], [/\bB\b/, "Road Track B"], [/\bC\b/, "Road Track C"], [/./, "Road Track A"]],
    "Deep Forest": [[/reverse/i, "Reverse"], [/./, "Forward"]],
    "Brands Hatch": [[/indy/i, "Indy Circuit"], [/./, "Grand Prix"]],
    "High Speed Ring": [[/reverse/i, "Reverse"], [/./, "Forward"]],
    "Blue Moon Bay": [[/infield b.*reverse/i, "Infield B Reverse"], [/infield b/i, "Infield B"], [/reverse/i, "Infield A Reverse"], [/./, "Infield A"]]
  };
  var layoutOf = function (nm, t) { var r = LAYOUT_RULES[t || trackOf(nm)]; if (!r) return ""; for (var i = 0; i < r.length; i++) { var m = r[i][0].exec(nm); if (m) return r[i][1].replace("$1", (m[1] || "").toUpperCase()); } return ""; };
  // Track layout images (assets/tracks/<slug>.png) – add a slug here as each image arrives.
  var TRACK_IMG = { "Sugo": "sugo", "Fuji": "fuji", "Circuit Gilles-Villeneuve": "gilles-villeneuve", "Laguna Seca": "laguna-seca", "Willow Springs": "willow-springs", "Yas Marina": "yas-marina", "Daytona": "daytona", "Sardegna": "sardegna", "24 Heures du Mans": "le-mans", "High Speed Ring": "high-speed-ring", "Road Atlanta": "road-atlanta", "Kyoto Driving Park": "kyoto", "Grand Valley": "grand-valley", "Mount Panorama": "mount-panorama", "Watkins Glen": "watkins-glen", "Suzuka": "suzuka", "Dragon Trail": "dragon-trail", "Deep Forest": "deep-forest", "Alsace": "alsace", "Lago Maggiore": "lago-maggiore", "Interlagos": "interlagos", "Monza": "monza", "Autopolis": "autopolis", "Blue Moon Bay": "blue-moon-bay", "Brands Hatch": "brands-hatch", "Catalunya": "catalunya", "St Croix": "st-croix", "Spa-Francorchamps": "spa", "Tokyo Expressway": "tokyo", "Trial Mountain": "trial-mountain", "Red Bull Ring": "red-bull-ring", "Nürburgring": "nurburgring" };
  // Country of each track (fictional GT7 tracks use the country GT7 places them in). Flags: assets/flags (flag-icons, MIT).
  var TRACK_CC = { "Monza": "it", "Sardegna": "it", "Lago Maggiore": "it", "Interlagos": "br", "Watkins Glen": "us", "Mount Panorama": "au",
    "Trial Mountain": "us", "Spa-Francorchamps": "be", "Suzuka": "jp", "Kyoto Driving Park": "jp", "Brands Hatch": "gb", "24 Heures du Mans": "fr",
    "Alsace": "fr", "Catalunya": "es", "Red Bull Ring": "at", "St Croix": "fr", "Dragon Trail": "hr", "Nürburgring": "de",
    "Circuit Gilles-Villeneuve": "ca", "Yas Marina": "ae", "Blue Moon Bay": "us", "Sugo": "jp", "Road Atlanta": "us", "Autopolis": "jp",
    "Autumn Ring": "jp", "Deep Forest": "ch", "Fuji": "jp", "Daytona": "us", "Laguna Seca": "us", "Goodwood": "gb", "High Speed Ring": "jp",
    "Grand Valley": "us", "Willow Springs": "us", "Tokyo Expressway": "jp" };
  var CC_NAME = { it: "Italy", br: "Brazil", us: "United States", au: "Australia", be: "Belgium", jp: "Japan", gb: "United Kingdom", fr: "France", es: "Spain", at: "Austria", hr: "Croatia", de: "Germany", ca: "Canada", ae: "United Arab Emirates", ch: "Switzerland" };
  var trackFlag = function (t) { var c = TRACK_CC[t]; return c ? '<img class="trflag" src="assets/flags/' + c + '.svg" alt="' + CC_NAME[c] + '" title="' + CC_NAME[c] + '" width="24" height="18">' : ""; };
  // Layout-specific maps ("Track|Layout" -> slug); a layout without one uses the track's map.
  var LAYOUT_IMG = { "Tokyo Expressway|South Counterclockwise": "tokyo-south-ccw", "Tokyo Expressway|South Clockwise": "tokyo-south-cw", "Tokyo Expressway|East Clockwise": "tokyo-east-cw", "Tokyo Expressway|East Counterclockwise": "tokyo-east-ccw", "Spa-Francorchamps|Full Circuit": "spa", "Spa-Francorchamps|24h Layout": "spa", "Dragon Trail|Seaside": "dragon-seaside", "Dragon Trail|Seaside Reverse": "dragon-seaside-rev", "Dragon Trail|Gardens": "dragon-gardens", "Dragon Trail|Gardens Reverse": "dragon-gardens-rev", "Fuji|Full Course": "fuji-full", "Fuji|Short Course": "fuji-short", "St Croix|Layout A": "stcroix-a", "St Croix|Layout A Reverse": "stcroix-a-rev", "St Croix|Layout B": "stcroix-b", "St Croix|Layout B Reverse": "stcroix-b-rev", "St Croix|Layout C": "stcroix-c", "St Croix|Layout C Reverse": "stcroix-c-rev", "Autopolis|Full Course": "autopolis-full", "Autopolis|Shortcut Course": "autopolis-short", "Monza|Full Circuit": "monza-full", "Monza|No Chicane": "monza-nochicane", "24 Heures du Mans|Full Circuit": "lemans-full", "24 Heures du Mans|No Chicane": "lemans-nochicane", "Brands Hatch|Grand Prix": "brands-hatch", "Brands Hatch|Indy Circuit": "brands-hatch-indy", "Watkins Glen|Long Course": "watkins-long", "Watkins Glen|Short Course": "watkins-short", "Nürburgring|GP": "nurb-gp", "Nürburgring|Sprint": "nurb-sprint", "Nürburgring|24h": "nurb-24h", "Nürburgring|Nordschleife": "nurb-nordschleife", "Sardegna|Road Track A": "sardegna-a", "Sardegna|Road Track A Reverse": "sardegna-a-rev", "Sardegna|Road Track B": "sardegna-b", "Sardegna|Road Track B Reverse": "sardegna-b-rev", "Sardegna|Road Track C": "sardegna-c", "Sardegna|Road Track C Reverse": "sardegna-c-rev", "Kyoto Driving Park|Miyabi": "kyoto-miyabi", "Kyoto Driving Park|Yamagiwa": "kyoto-yamagiwa", "Kyoto Driving Park|Yamagiwa Reverse": "kyoto-yamagiwa-rev", "Kyoto Driving Park|Yamagiwa + Miyabi": "kyoto-ym", "Kyoto Driving Park|Yamagiwa + Miyabi Reverse": "kyoto-ym-rev", "Catalunya|GP": "catalunya-gp", "Catalunya|GP No Chicane": "catalunya-gp-nochicane", "Grand Valley|Highway 1": "gv-highway1", "Grand Valley|Highway 1 Reverse": "gv-highway1-rev", "Grand Valley|South": "gv-south", "Grand Valley|South Reverse": "gv-south-rev", "Lago Maggiore|Full Course": "lago-full", "Lago Maggiore|Full Course Reverse": "lago-full-rev", "Lago Maggiore|West": "lago-west", "Lago Maggiore|West Reverse": "lago-west-rev", "Lago Maggiore|East": "lago-east", "Lago Maggiore|East Reverse": "lago-east-rev", "Alsace|Village": "alsace-village", "Alsace|Village Reverse": "alsace-village-rev", "Deep Forest|Forward": "deep-forest", "Deep Forest|Reverse": "deep-forest-rev", "Blue Moon Bay|Infield A": "blue-moon-bay", "Blue Moon Bay|Infield A Reverse": "blue-moon-bay-rev", "Catalunya|National": "catalunya-national", "Blue Moon Bay|Infield B": "blue-moon-bay-b", "Blue Moon Bay|Infield B Reverse": "blue-moon-bay-b-rev", "High Speed Ring|Forward": "high-speed-ring", "High Speed Ring|Reverse": "high-speed-ring-rev", "Lago Maggiore|Centre": "lago-centre", "Lago Maggiore|Centre Reverse": "lago-centre-rev" };
  var trackArt = function (t, cls, lay) {
    // A layout of a multi-layout track only shows its own map, so missing maps are easy to spot.
    if (lay && !LAYOUT_IMG[t + "|" + lay]) return '<div class="' + cls + ' noimg needmap"><span>Map needed</span></div>';
    var k = (lay && LAYOUT_IMG[t + "|" + lay]) || TRACK_IMG[t];
    if (k) return '<div class="' + cls + '"><img src="assets/tracks/' + k + '.png" alt="' + esc(t) + ' track layout" loading="lazy"></div>';
    var ini = t.replace(/[^A-Za-z ]/g, "").split(/\s+/).filter(Boolean).map(function (w) { return w[0]; }).join("").slice(0, 3).toUpperCase();
    return '<div class="' + cls + ' noimg"><span>' + esc(ini) + "</span></div>";
  };
  function trackEvents() {
    var ev = [];
    Object.keys(ALL).map(function (k) { return ALL[k]; }).forEach(function (x) {
      var gid = groupOf(x), season = x.season || 18;
      if (x.standingsFormat === "archive" && x.roundNames) {
        x.roundNames.forEach(function (nm, i) {
          if (!nm) return;
          var pod = [null, null, null], run = false;
          (x.standings || []).forEach(function (r) {
            var c = String((r[3] || [])[i] || ""), m = /p([123])d?\*?$/.exec(c);
            if (m && !pod[+m[1] - 1]) pod[+m[1] - 1] = r[1];
            if (/^\d/.test(c) || /^(RGQ|DNF|DQ|CC)$/.test(c)) run = true;
          });
          ev.push({ x: x, gid: gid, season: season, round: i + 1, name: nm, track: trackOf(nm), layout: layoutOf(nm), date: x.roundDates ? x.roundDates[i] : "", pod: pod, run: run && !!pod[0] });
        });
      } else if (x.rounds) {
        x.rounds.forEach(function (rd) {
          var fin = rd.rows.filter(function (r) { return r[8] !== "o"; }), best = null;
          rd.rows.forEach(function (r) { if (r[7] && (!best || secs(r[7]) < secs(best[7]))) best = r; });
          ev.push({ x: x, gid: gid, season: season, round: rd.no, name: rd.track || rd.short, track: trackOf(rd.track || rd.short), layout: layoutOf(rd.track || rd.short), pod: [0, 1, 2].map(function (j) { return fin[j] ? fin[j][0] : null; }), run: true, fl: best ? [best[0], best[7]] : null, cur: true });
        });
      }
    });
    return ev;
  }
  function tracksPage() {
    var ev = trackEvents(), q = new URLSearchParams(location.search).get("t");
    var tcol = function (n, s) { return ((clubTeam(n, s) || {}).colour) || "#fff"; };
    // Leader tile: one leader gets the team fade + logos; a tie stacks each driver with a small logo over a fade in each team's colour (26 Dec).
    var leadTile = function (label, lead, sub) {
      var tm = lead.map(function (w) { var c = clubTeam(w.n, w.s) || {}; return { n: w.n, col: c.colour || "#8C939D", team: c.name && c.name !== "Privateer" ? c.name : "" }; });
      if (tm.length === 1) return fadeTileOpen(tm[0].col, tm[0].team) + '<div class="label">' + esc(label) + '</div><div class="tile-big"><span style="color:' + tm[0].col + '">' + plink(tm[0].n) + '</span></div><div class="sub">' + sub + "</div></div>";
      var stops = tm.map(function (t, i) { return "color-mix(in srgb, " + t.col + " 22%, transparent) " + Math.round(i * 100 / (tm.length - 1)) + "%"; }).join(", ");
      return '<div class="tile ttie" style="--tie:linear-gradient(90deg, ' + stops + ')"><div class="label">' + esc(label) + ' <span class="tiecount">' + tm.length + "-way tie</span></div>" +
        '<div class="tielist">' + tm.map(function (t) { var lg = t.team ? teamLogo(t.team) : ""; return '<div class="tieone">' + (lg ? '<img src="assets/teams/' + lg + '.png" alt="" aria-hidden="true">' : '<i style="background:' + t.col + '"></i>') + '<span style="color:' + t.col + '">' + plink(t.n) + "</span></div>"; }).join("") + '</div><div class="sub">' + sub + "</div></div>";
    };
    var who = function (n, s) { return n ? '<span style="color:' + tcol(n, s) + '">' + plink(n) + "</span>" : '<span class="none">–</span>'; };
    var seasonsOf = function (l) { return uniq(l.map(function (e) { return e.season; })).sort(function (a, b) { return a - b; }); };
    var known = seasonsOf(ev);
    var CAL = window.CALENDAR, upcoming = CAL ? CAL.rounds.filter(function (r) { return !r.tbc && r.no > Math.max.apply(null, ev.filter(function (e) { return e.cur; }).map(function (e) { return e.round; }).concat([0])); }) : [];
    var groups = {};
    ev.forEach(function (e) { (groups[e.track] = groups[e.track] || []).push(e); });
    upcoming.forEach(function (r) { var t = trackOf(r.track); groups[t] = groups[t] || []; });
    var tally = function (l) { var w = {}; l.forEach(function (e) { if (e.run && e.pod[0]) { var k = e.pod[0]; w[k] = w[k] || { n: k, c: 0, s: e.season }; w[k].c++; w[k].s = Math.max(w[k].s, e.season); } }); return Object.keys(w).map(function (k) { return w[k]; }).sort(function (a, b) { return b.c - a.c || b.s - a.s; }); };
    // Leader(s) at a track for one series: everyone level on the most wins.
    var seriesTop = function (l, id) {
      var t = tally(l.filter(function (e) { return e.gid === id; }));
      return t.length ? t.filter(function (w) { return w.c === t[0].c; }) : [];
    };
    var seriesRows = function (l, cls) {
      return '<div class="' + cls + '">' + ORDER.map(function (id) {
        var top = seriesTop(l, id), races = l.filter(function (e) { return e.gid === id && e.run; }).length;
        return '<div class="tsr"><span class="tsl">' + esc(SHORT(ALL[id])) + "</span>" +
          (top.length ? '<span class="tsn">' + '<b style="color:' + tcol(top[0].n, top[0].s) + '" title="' + esc(top.map(function (w) { return w.n; }).join(", ")) + '">' + esc(top[0].n) + "</b>" + '</span><span class="tsc">' + (top.length > 1 ? '<span class="tst">+' + (top.length - 1) + " tied</span> " : "") + "\u00d7" + top[0].c + "</span>"
            : '<span class="tsn none">' + (races ? "\u2013" : "Not raced") + '</span><span class="tsc"></span>') + "</div>";
      }).join("") + "</div>";
    };
    // A round = one visit to the track (all three series race it); races = the series races actually run.
    var roundsOf = function (l) { return uniq(l.map(function (e) { return e.season + "-" + e.round; })).length; };
    var rr = function (l, run) { var n = roundsOf(l); return n + " round" + (n === 1 ? "" : "s") + " \u00b7 " + run + " race" + (run === 1 ? "" : "s"); };
    var note = '<p class="pfnote">Every track raced from GT7 Season 2 to Season 18, from the club’s calendars. All three series race the same track each round. The current season counts each round once it’s raced.</p>';
    if (!q) {
      var list = Object.keys(groups).map(function (t) { var l = groups[t], run = l.filter(function (e) { return e.run; }); return { t: t, l: l, run: run, top: tally(l)[0], last: l.reduce(function (m, e) { return Math.max(m, e.season); }, 0), next: upcoming.filter(function (r) { return trackOf(r.track) === t; })[0] }; })
        .sort(function (a, b) { return roundsOf(b.l) - roundsOf(a.l) || b.run.length - a.run.length || b.last - a.last || a.t.localeCompare(b.t); });
      var most = list[0], wins = tally(ev)[0];
      document.title = "Track History · TB Race Results";
      $("tiles").innerHTML = ""; $("tiles").hidden = true;
      var lastRun = function (l) { return l.filter(function (e) { return e.run; }).reduce(function (m, e) { return Math.max(m, e.season); }, 0); };
      // Flag colours per country for the track banners (26 Dec).
      var FLAGC = { it: ["#009246", "#ffffff", "#ce2b37"], be: ["#000000", "#ffd90c", "#f31830"], jp: ["#ffffff", "#bc002d", "#ffffff"], us: ["#192f5d", "#ffffff", "#bd3d44"], es: ["#ad1519", "#c8b100", "#ad1519"], fr: ["#000091", "#ffffff", "#e1000f"], gb: ["#012169", "#ffffff", "#c8102e"], de: ["#000000", "#dd0000", "#ffcc00"], at: ["#c8102e", "#ffffff", "#c8102e"], au: ["#00008b", "#ffffff", "#c8102e"], br: ["#309e3a", "#f8e509", "#002776"], ca: ["#d52b1e", "#ffffff", "#d52b1e"], ch: ["#da291c", "#ffffff", "#da291c"], ae: ["#00732f", "#ffffff", "#000000"], hr: ["#ff0000", "#ffffff", "#171796"] };
      var flagStyle = function (t) { var m = /flags\/(\w+)\.svg/.exec(trackFlag(t)), c = FLAGC[m && m[1]] || ["#E12D23", "#E12D23", "#E12D23"];
        var a = function (x) { return x === "#ffffff" ? "12%" : "34%"; }, b = c.filter(function (x) { return x !== "#ffffff" && x !== "#000000"; })[0] || "#E12D23";
        return "--f1:" + c[0] + ";--f2:" + c[1] + ";--f3:" + c[2] + ";--a1:" + a(c[0]) + ";--a2:" + a(c[1]) + ";--a3:" + a(c[2]) + ";--fb:" + b; };
      var tile = function (o, lay, lg, mostRaced) {
        var l = lay ? o.l.filter(function (e) { return e.layout === lay; }) : o.l, run = l.filter(function (e) { return e.run; }),
          next = upcoming.filter(function (r) { return trackOf(r.track) === o.t && (!lay || layoutOf(r.track, o.t) === lay); })[0], nm = lay || o.t;
        return '<a class="trcard" href="tracks.html?t=' + encodeURIComponent(o.t) + (lay ? "&amp;l=" + encodeURIComponent(lay) : "") + '">' + trackArt(o.t, "trart", lay).replace('class="trart"', 'class="trart' + (mostRaced ? ' trmost' : '') + '"') + '<div class="trbody"><div class="trn' + (lg ? " long" : "") + '">' + (lay ? "" : trackFlag(o.t)) + "<span>" + esc(nm).replace(/-/g, "‑") + "</span></div>" +
          '<div class="trm">' + (run.length ? rr(l, run.length) + '<div class="trlast">Last raced S' + lastRun(l) + "</div>" : "Not raced yet") + "</div>" +
          (run.length ? '<div class="trw">Most wins</div>' + seriesRows(l, "tsrows") : "") +
          (next ? '<div class="trnext">Next up · Round ' + next.no + "</div>" : "") + "</div></a>";
      };
      $("trk").innerHTML = list.map(function (o) {
        var lays = {}; o.l.forEach(function (e) { (lays[e.layout] = lays[e.layout] || []).push(e); });
        upcoming.forEach(function (r) { if (trackOf(r.track) === o.t) { var k = layoutOf(r.track, o.t); lays[k] = lays[k] || []; } });
        var keys = Object.keys(lays).sort(function (a, b) { return roundsOf(lays[b]) - roundsOf(lays[a]) || lays[b].filter(function (e) { return e.run; }).length - lays[a].filter(function (e) { return e.run; }).length || lastRun(lays[b]) - lastRun(lays[a]) || a.localeCompare(b); });
        var single = keys.length === 1; // only one layout raced so far (e.g. Brands Hatch Indy stored but never raced) -> plain track tile
        var topR = single ? 0 : roundsOf(lays[keys[0]]), tied = keys.filter(function (k) { return roundsOf(lays[k]) === topR; }).length;
        var chips = (o.run.length ? rr(o.l, o.run.length).split(" · ").map(function (x) { return "<span><b>" + x + "</b></span>"; }).join("") : "<span>Not raced yet</span>") + "<span><b>" + keys.length + " layout" + (keys.length === 1 ? "" : "s") + "</b></span>" + (lastRun(o.l) ? "<span>Last visit <b>S" + lastRun(o.l) + "</b></span>" : "");
        var fsrc = (/src="([^"]+)"/.exec(trackFlag(o.t)) || [])[1];
        return '<h2 class="trhead thb" style="' + flagStyle(o.t) + '">' + (fsrc ? '<img class="fbg" src="' + fsrc + '" alt="" aria-hidden="true">' : "") + '<a href="tracks.html?t=' + encodeURIComponent(o.t) + '">' + trackFlag(o.t).replace('class="trflag"', 'class="trflag bigflag"') + "<span" + (o.t.length > 15 ? ' class="thlong"' : "") + ">" + esc(o.t).replace(/-/g, "\u2011") + "</span></a><small class=\"thchips\">" + chips + "</small></h2>" +
          '<div class="trgrid" style="' + flagStyle(o.t) + '">' + (single ? tile(o, "", o.t.length > 14) : keys.map(function (k) { return tile(o, k || o.t, keys.some(function (z) { return z.length > 14; }), topR > 1 && tied < keys.length && roundsOf(lays[k]) === topR); }).join("")) + "</div>";
      }).join("") + note;
      return;
    }
    $("tiles").hidden = false;
    var T = trackOf(q), LQ = new URLSearchParams(location.search).get("l") || "", l = (groups[T] || []).filter(function (e) { return !LQ || e.layout === LQ; }).slice().sort(function (a, b) { return b.season - a.season || b.round - a.round || ORDER.indexOf(a.gid) - ORDER.indexOf(b.gid); });
    document.title = T + (LQ ? " " + LQ : "") + " · Track History · TB Race Results";
    $("h1title").innerHTML = trackFlag(T) + esc(T) + (LQ ? '<span class="trlay">' + esc(LQ) + "</span>" : "");
    var run = l.filter(function (e) { return e.run; }), tl = tally(l), allLays = uniq((groups[T] || []).map(function (e) { return e.layout; }).filter(Boolean)), layouts = LQ ? [] : allLays;
    var nx = upcoming.filter(function (r) { return trackOf(r.track) === T && (!LQ || layoutOf(r.track, T) === LQ); })[0];
    var fls = l.filter(function (e) { return e.fl; }).sort(function (a, b) { return secs(a.fl[1]) - secs(b.fl[1]); });
    $("tiles").innerHTML = '<div class="tile"><div class="label">Raced here</div><div class="tile-big">' + roundsOf(l) + " round" + (roundsOf(l) === 1 ? "" : "s") + " \u2013 " + run.length + " race" + (run.length === 1 ? "" : "s") + '</div><div class="sub">' + (seasonsOf(l).length ? "GT7 Season" + (seasonsOf(l).length > 1 ? "s " : " ") + seasonsOf(l).join(", ") : "") + "</div></div>" +
      (tl[0] ? (function () { var lead = tl.filter(function (w) { return w.c === tl[0].c; }); return leadTile("Most wins here", lead, tl[0].c + " win" + (tl[0].c === 1 ? "" : "s") + (lead.length > 1 ? " each" : "") + " \u00b7 " + tl.length + " different winners"); })() : "") +
      (nx ? '<div class="tile"><div class="label">Next visit</div><div class="tile-big">Round ' + nx.no + '</div><div class="sub">' + esc(nx.dates.join(" · ")) + "</div></div>" : fls[0] ? '<div class="tile"><div class="label">Fastest lap on record</div><div class="tile-big"><span class="fl">' + esc(fls[0].fl[1]) + '</span></div><div class="sub">' + esc(fls[0].fl[0]) + " · S" + fls[0].season + " " + esc(ALL[fls[0].gid].navLabel) + "</div></div>" : "");
    var rows = l.map(function (e) {
      var b = baseOf(e.x), href = e.cur ? b.pages.results + "#round=" + e.round : b.pages.championship + seasonQuery(e.x);
      return "<tr><td class=\"nowrap\"><a href=\"" + href + '">S' + e.season + " R" + e.round + "</a>" + "" + '</td><td class="nowrap">' + esc(ALL[e.gid].navLabel) + (layouts.length > 1 ? '<div class="sub">' + esc(e.layout || e.name) + "</div>" : "") + "</td>" +
        (e.run ? "<td>" + who(e.pod[0], e.season) + "</td><td class=\"hidesm\">" + who(e.pod[1], e.season) + "</td><td class=\"hidesm\">" + who(e.pod[2], e.season) + "</td>" : '<td colspan="3"><span class="none">Not run</span></td>') + "</tr>";
    }).join("");
    $("trk").innerHTML = (LQ && LAYOUT_IMG[T + "|" + LQ] ? trackArt(T, "trhero", LQ) : "") + (run.length ? '<h2 class="section-title">Most wins by series</h2>' + '<div class="tsbig">' + ORDER.map(function (id) {
        var top = seriesTop(l, id), races = l.filter(function (e) { return e.gid === id && e.run; }).length;
        if (top.length) return leadTile(ALL[id].navLabel, top, top[0].c + " win" + (top[0].c === 1 ? "" : "s") + (top.length > 1 ? " each" : "") + " \u00b7 " + races + " race" + (races === 1 ? "" : "s") + " here");
        return '<div class="tile"><div class="label">' + esc(ALL[id].navLabel) + "</div>" + '<div class="tile-big none">\u2013</div><div class="sub">' + (races ? races + " races here" : "Not raced here yet") + "</div></div>";
      }).join("") + "</div>" : "") + (layouts.length > 1 ? '<p class="meta">Layouts raced: ' + layouts.map(function (k) { return '<a href="tracks.html?t=' + encodeURIComponent(T) + "&amp;l=" + encodeURIComponent(k) + '">' + esc(k) + "</a>"; }).join(" · ") + "</p>" : "") +
      '<h2 class="section-title">Every race here</h2><div class="scroll"><table class="pftable"><thead><tr><th scope="col">Round</th><th scope="col">Series</th><th scope="col">Winner</th><th scope="col" class="hidesm">2nd</th><th scope="col" class="hidesm">3rd</th></tr></thead><tbody>' + (rows || '<tr><td colspan="5" class="none">Not raced yet in the seasons on the site.</td></tr>') + "</tbody></table></div>" +
      (tl.length ? '<h2 class="section-title">Winners here</h2><div class="trwin">' + tl.map(function (w) { return '<span><span class="bar" style="background:' + tcol(w.n, w.s) + '"></span>' + plink(w.n) + " <b>×" + w.c + "</b></span>"; }).join("") + "</div>" : "") +
      '<p style="margin-top:18px">' + (LQ && allLays.length > 1 ? '<a class="cmpbtn" href="tracks.html?t=' + encodeURIComponent(T) + '">← All ' + esc(T) + " layouts</a> " : "") + '<a class="cmpbtn" href="tracks.html">← All tracks</a></p>' + note;
  }

  /* ---------------- Milestones (starts clubs every 100, points clubs every 1,000) ---------------- */

  // Career milestones reached in each season (all three series combined, career totals).
  var SMS_CACHE = null;
  function seasonMilestones() {
    if (SMS_CACHE) return SMS_CACHE;
    var races = [];
    Object.keys(ALL).map(function (k) { return ALL[k]; }).forEach(function (x) {
      var season = x.season || 18, gid = groupOf(x), arch = x.standingsFormat === "archive";
      var pts = {};   // driver -> [points per round]
      if (!x.noPoints && x.standings) x.standings.forEach(function (r) {
        var cells = (arch ? r[3] : r[4]) || [];
        pts[r[1]] = cells.map(function (v) { var m = String(v == null ? "" : v).match(/^(\d+)/); return m ? +m[1] : 0; });
      });
      var fin = {};
      if (!x.noPoints && x.standings) x.standings.forEach(function (r) { fin[r[1]] = +(arch ? r[6] : r[8]) || 0; });
      if (arch) {
        if (!x.standings) return;
        var n = 0; x.standings.forEach(function (r) { n = Math.max(n, (r[3] || []).length); });
        for (var i = 0; i < n; i++) {
          var ev = [];
          x.standings.forEach(function (r) {
            var v = String((r[3] || [])[i] == null ? "" : r[3][i]);
            if (!(/^\d/.test(v) || v === "RGQ" || v === "DNF" || v === "CC" || v === "DQ")) return;
            ev.push([r[1], /p1$/.test(v), /p[123]$/.test(v), (pts[r[1]] || [])[i] || 0]);
          });
          races.push({ season: season, round: i + 1, gid: gid, ev: ev, fin: fin });
        }
      } else if (x.rounds) {
        x.rounds.forEach(function (rd) {
          var ev = [], k = 0;
          rd.rows.forEach(function (r) {
            if (r[4] === "DNS") return;
            var cls = r[8] === "c" || r[8] === "l"; if (cls) k++;
            ev.push([r[0], cls && k === 1, cls && k <= 3, (pts[r[0]] || [])[rd.no - 1] || 0]);
          });
          races.push({ season: season, round: rd.no, gid: gid, ev: ev, fin: fin });
        });
      }
    });
    races.sort(function (a, b) { return a.season - b.season || a.round - b.round || ORDER.indexOf(a.gid) - ORDER.indexOf(b.gid); });
    var ms = function (n) { return n === 1 || n === 10 || n === 25 || n === 50 || n === 75 || (n >= 100 && n % 25 === 0); };
    var c = {}, out = {}, prior = {}, run = {}, seasonFin = {}, curSea = null;
    var closeSeason = function () { Object.keys(seasonFin).forEach(function (d) { prior[d] = (prior[d] || 0) + seasonFin[d]; }); run = {}; seasonFin = {}; };
    races.forEach(function (r) {
      if (r.season !== curSea) {
        if (curSea !== null) closeSeason();
        curSea = r.season;
        races.filter(function (q) { return q.season === curSea; }).forEach(function (q) { if (q.__seen) return; });
        // season totals after drops, per driver, all series
        var seen = {};
        races.forEach(function (q) { if (q.season !== curSea || seen[q.gid]) return; seen[q.gid] = 1; Object.keys(q.fin).forEach(function (d) { seasonFin[d] = (seasonFin[d] || 0) + q.fin[d]; }); });
      }
      var L = out[r.season] = out[r.season] || [];
      var at = { gid: r.gid, round: r.round };
      r.ev.forEach(function (e) {
        var d = c[e[0]] = c[e[0]] || { st: 0, w: 0, pd: 0 };
        d.st++; if (ms(d.st)) L.push({ name: e[0], kind: "starts", n: d.st, at: at });
        if (e[1]) { d.w++; if (ms(d.w)) L.push({ name: e[0], kind: "wins", n: d.w, at: at }); }
        if (e[2]) { d.pd++; if (ms(d.pd)) L.push({ name: e[0], kind: "podiums", n: d.pd, at: at }); }
        if (e[3]) {
          var p0 = (prior[e[0]] || 0) + (run[e[0]] || 0); run[e[0]] = (run[e[0]] || 0) + e[3]; var p1 = p0 + e[3];
          for (var t = Math.floor(p0 / 1000) + 1; t * 1000 <= p1; t++)
            if ((prior[e[0]] || 0) + (seasonFin[e[0]] || 0) >= t * 1000) L.push({ name: e[0], kind: "points", n: t * 1000, at: at });
        }
      });
    });
    SMS_CACHE = out; return out;
  }
  function seasonMsPage() {
    (function () {
      var SMS = seasonMilestones(), seas = Object.keys(SMS).map(Number).sort(function (a, b) { return b - a; });
      var q = +(new URLSearchParams(location.search).get("msseason") || seas[0]);
      $("eyebrow").textContent = "Seasons · GT7 Seasons " + seas[seas.length - 1] + "\u2013" + seas[0];
      $("meta").textContent = "Career milestones reached each season · all three series combined · updated after every round";
      document.title = "Milestones by Season · GT7 Season " + q + " · TB Race Results";
      if ($("rules")) $("rules").textContent = "Career milestones count each driver\u2019s whole career across the Tuesday Series, Narly Cup and WJF Trophy. Starts, wins and podiums: 1st, 10th, 25th, 50th, 75th, 100th, then every 25th. Points clubs: every 1,000 career championship points (after drops) \u2013 GT7 Season 1 had no points. Within a round number the series are counted Tuesday, then Narly, then WJF."; if (seas.indexOf(q) < 0) q = seas[0];
      var L = SMS[q] || [];
      var ordn = function (n) { return n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : n % 10 === 1 ? "st" : n % 10 === 2 ? "nd" : n % 10 === 3 ? "rd" : "th"); };
      var SER = { "wrx-evo-gr4": "Tuesday", "narly-cup": "Narly", "gt3-endurance": "WJF" };
      var where = function (m) { return (SER[m.at.gid] || (ALL[m.at.gid] || {}).navLabel || "") + " R" + m.at.round; };
      var tm = function (m) { return clubTeam(m.name, q) || { name: "", colour: "#8C939D" }; };
      var unit = { starts: "career start", wins: "career win", podiums: "career podium" };
      var firstTxt = { starts: "First race", wins: "First win", podiums: "First podium" };
      var score = function (m) { return m.kind === "points" ? -1 : m.kind === "wins" ? (m.n === 1 ? 900 : 1000 + m.n) : m.n >= 100 ? (m.kind === "podiums" ? 600 : 300) + m.n : -1; };
      var head = L.filter(function (m) { return score(m) > 0; }).sort(function (a, b) { return score(b) - score(a); }).slice(0, 6);
      var isHead = function (m) { return head.indexOf(m) >= 0; };
      var big = function (m) {
        var t = tm(m), lg = t.name && t.name !== "Privateer" ? teamLogo(t.name) : "";
        return '<div class="smb" style="--tc:' + t.colour + '">' + (lg ? '<img class="tbg" src="assets/teams/' + lg + '.png" alt="" aria-hidden="true">' : "") +
          '<div class="smbn">' + (m.n === 1 ? firstTxt[m.kind] : ordn(m.n)) + '</div><div class="smbu">' + (m.n === 1 ? "&nbsp;" : unit[m.kind]) + '</div>' +
          '<div class="smnm"><span class="bar" style="background:' + t.colour + '"></span>' + plink(m.name) + '</div><div class="smw">' + esc(t.name || "") + (t.name ? " · " : "") + where(m) + "</div></div>";
      };
      var row = function (m, label, sub) {
        var t = tm(m), lg = t.name && t.name !== "Privateer" ? teamLogo(t.name) : "";
        return '<div class="smr" style="--tc:' + t.colour + '">' + (lg ? '<img class="smlg" src="assets/teams/' + lg + '.png" alt="" aria-hidden="true">' : "") + '<div class="smrn' + (m.n === 1 && m.kind !== "points" ? " f" : "") + '">' + label + '</div><div><div class="smnm"><span class="bar" style="background:' + t.colour + '"></span>' + plink(m.name) + '</div><div class="smw">' + sub + "</div></div></div>";
      };
      var sect = function (title, list, fn) { return list.length ? '<h3 class="smh">' + title + '</h3><div class="smgrid">' + list.map(fn).join("") + "</div>" : ""; };
      var by = function (k) { return L.filter(function (m) { return m.kind === k && !isHead(m) && !(k === "starts" && m.n === 1); }).sort(function (a, b) { return b.n - a.n; }); };
      var firsts = L.filter(function (m) { return m.kind === "starts" && m.n === 1; });
      var html = '<div class="pills awseas" role="group" aria-label="Season"><label class="label" for="msSeason">Season</label><span class="selectwrap"><span class="selectshown" aria-hidden="true">GT7 Season ' + q + '</span><select id="msSeason" class="select" aria-label="Season">' +
        seas.map(function (n) { return '<option value="' + n + '"' + (n === q ? " selected" : "") + ">GT7 Season " + n + "</option>"; }).join("") + "</select></span></div>" +
        '<p class="mssub"><b>' + L.length + "</b> career milestones reached in GT7 Season " + q + " · career totals across all three series</p>" +
        (head.length ? '<h3 class="smh">Headline milestones</h3><div class="smbig">' + head.map(big).join("") + "</div>" : "") +
        sect("Points Clubs Joined", by("points"), function (m) { return row(m, Number(m.n).toLocaleString("en-AU"), "joined the " + Number(m.n).toLocaleString("en-AU") + " club · " + where(m)); }) +
        sect("Wins", by("wins"), function (m) { return row(m, m.n === 1 ? "First win" : ordn(m.n), (m.n === 1 ? "" : "career win · ") + where(m)); }) +
        sect("Podiums", by("podiums"), function (m) { return row(m, m.n === 1 ? "First podium" : ordn(m.n), (m.n === 1 ? "" : "career podium · ") + where(m)); }) +
        sect("Starts", by("starts"), function (m) { return row(m, ordn(m.n), "career start · " + where(m)); }) +
        (firsts.length ? '<h3 class="smh">First race</h3><p class="smfirst">' + firsts.map(function (m) { var t = tm(m); return '<span><span class="bar" style="background:' + t.colour + '"></span>' + plink(m.name) + ' <em>' + where(m) + "</em></span>"; }).join("") + "</p>" : "");
      $("bySeason").innerHTML = html;
      $("msSeason").addEventListener("change", function () { var u = new URLSearchParams(location.search); u.set("msseason", this.value); location.href = "season-milestones.html?" + u.toString(); });
    })();
  }
  function milestonesPage() {
    var DRD = driverRecordsData(), all = DRD.all, seasons = DRD.seasons;
    var active = {};
    ORDER.forEach(function (id) { (ALL[id].standings || []).forEach(function (r) { if (r[9] > 0) active[r[1]] = true; }); });
    var nums = uniq(seasons.map(function (x) { return x.season || 18; })).sort(function (a, b) { return a - b; });
    $("eyebrow").textContent = "Records · " + LABEL + " · Seasons " + nums[0] + "–" + nums[nums.length - 1];
    $("meta").textContent = "Career starts and points" + (SCOPE_ALL ? " across all three series" : " in the " + BASE.navLabel) + " · updated after every round";
    document.title = "Milestones · " + LABEL + " · TB Race Results";
    var fmt = function (n) { return Number(n).toLocaleString("en-AU"); };
    var bar = function (o) { return '<span class="bar" style="background:' + ((o.team && o.team.colour) || "#8C939D") + '"></span>'; };
    var KINDS = [["starts", 100, "starts"], ["points", 1000, "points"]];
    // Closing in: current drivers nearest their next club.
    var near = [];
    KINDS.forEach(function (k) {
      near = near.concat(all.filter(function (o) { return active[o.name] && o[k[0]] > 0; }).map(function (o) {
        var next = (Math.floor(o[k[0]] / k[1]) + 1) * k[1];
        return { o: o, k: k, next: next, go: next - o[k[0]], pct: Math.round((o[k[0]] - (next - k[1])) / k[1] * 100) };
      }).sort(function (a, b) { return a.go - b.go; }).slice(0, 4));
    });
    var leader = function (key) { return all.slice().sort(function (a, b) { return b[key] - a[key]; })[0]; };
    var LS = leader("starts"), LP = leader("points");
    var firstClub = function (L, step, unit) {
      var next = (Math.floor(L[unit] / step) + 1) * step;
      return { next: next, go: next - L[unit] };
    };
    var msOpen = function (o) { return o.team && o.team.name && o.team.name !== "Privateer" ? fadeTileOpen(o.team.colour || "#8C939D", o.team.name) : '<div class="tile">'; };
    var fs = firstClub(LS, 100, "starts"), fp = firstClub(LP, 1000, "points");
    $("tiles").innerHTML =
      msOpen(LS) + '<div class="label">Most starts</div><div class="tile-big" style="color:' + ((LS.team && LS.team.colour) || "#fff") + '">' + plink(LS.name) + '</div><div class="sub">' + fmt(LS.starts) + " starts" + (active[LS.name] ? " · " + fs.go + " from the " + fmt(fs.next) + " club – no one there yet" : "") + "</div></div>" +
      msOpen(LP) + '<div class="label">Most points</div><div class="tile-big" style="color:' + ((LP.team && LP.team.colour) || "#fff") + '">' + plink(LP.name) + '</div><div class="sub">' + fmt(LP.points) + " points · in the " + fmt(Math.floor(LP.points / 1000) * 1000) + " club</div></div>";
    $("near").innerHTML = near.length ? near.map(function (n) {
      return '<div class="ms"><div class="num">' + fmt(n.go) + '<small>to go</small></div><div class="msb"><div class="who">' + bar(n.o) + plink(n.o.name) + '</div><div class="what">' + fmt(n.next) + " " + n.k[2] + " club · on " + fmt(n.o[n.k[0]]) + '</div><div class="prog"><i style="width:' + n.pct + '%"></i></div></div></div>';
    }).join("") : '<div class="none">No current drivers yet.</div>';
    var clubs = function (key, step, unit) {
      var top = Math.floor(Math.max.apply(null, all.map(function (o) { return o[key]; })) / step) * step, h = "";
      for (var m = top; m >= step; m -= step) {
        var ds = all.filter(function (o) { return o[key] >= m && o[key] < m + step; }).sort(function (a, b) { return b[key] - a[key]; });
        if (!ds.length) continue;
        var total = all.filter(function (o) { return o[key] >= m; }).length;
        h += '<div class="club"><div class="ch"><span class="cn">' + fmt(m) + '</span><span class="cl">' + unit + ' club</span><span class="cc">' + total + " Member" + (total > 1 ? "s" : "") + '</span></div><div class="cd">' +
          ds.map(function (o) { return '<span class="dp' + (active[o.name] ? "" : " old") + '" title="' + (active[o.name] ? "Racing this season" : "Not racing this season") + '">' + bar(o) + plink(o.name) + " <b>" + fmt(o[key]) + "</b></span>"; }).join("") + "</div></div>";
      }
      return h || '<div class="none">No one yet.</div>';
    };
    $("clubsStarts").innerHTML = clubs("starts", 100, "starts");
    $("clubsPoints").innerHTML = clubs("points", 1000, "points");
    $("rules").textContent = "Starts are counted as on Driver Records (classified finishes, RGQ, DNF, CC and DQ; not DNS). Points are each season's championship points added together (after drops and penalties; GT7 Season 1 had no points). Seasons 2–10 used the field-size points system and Seasons 11–18 score 45 for a win, so recent seasons add more points. Each driver is shown in their highest club; faded = not racing this season." + (SCOPE_ALL ? " All Time adds the three series together." : "");

  }

  /* ---------------- Season calendar (all three series) ---------------- */
  function seasonCalPage() {
    var CAL = window.CALENDAR;
    document.title = "Season Calendar · TB Race Results";
    if (!CAL) { $("cal").innerHTML = '<div class="none">The calendar for this season isn’t on the site yet.</div>'; return; }
    var ids = ORDER.slice(0, 3), DAYS = ["Tuesday", "Thursday", "Friday"];
    var byNo = ids.map(function (id) { var m = {}; (ALL[id].rounds || []).forEach(function (r) { m[r.no] = r; }); return m; });
    var allDone = function (no) { return byNo.every(function (m) { return m[no]; }); };
    var next = CAL.rounds.filter(function (r) { return !allDone(r.no); })[0];
    var doneRounds = CAL.rounds.filter(function (r) { return allDone(r.no); }).length;
    var races = byNo.reduce(function (a, m) { return a + Object.keys(m).length; }, 0);
    var last = CAL.rounds[CAL.rounds.length - 1];
    $("eyebrow").textContent = "Season " + CAL.season + " · All three series";
    $("meta").textContent = "Same track for all three series each round · " + ids.map(function (id, i) { return ALL[id].navLabel + " (" + DAYS[i] + ")"; }).join(", ");
    $("tiles").innerHTML =
      (next ? '<div class="tile calnexttile"><div class="label">Next up · Round ' + next.no + '</div><div class="tile-big">' + esc(next.track) + '</div><div class="sub">' + next.dates.map(esc).join(" · ") + "</div></div>" :
        '<div class="tile"><div class="label">Season</div><div class="tile-big">Complete</div></div>') +
      '<div class="tile"><div class="label">Rounds completed</div><div class="tile-big">' + doneRounds + " of " + CAL.rounds.length + '</div><div class="sub">' + races + " races run across the three series</div></div>" +
      '<div class="tile"><div class="label">Final round · Round ' + last.no + '</div><div class="tile-big">' + esc(last.track) + (last.tbc ? ' <span class="tbc">TBC</span>' : "") + '</div><div class="sub">' + last.dates.map(esc).join(" · ") + "</div></div>";
    $("cal").innerHTML = '<div class="calhead"><span>Round</span><span>Track</span>' + DAYS.map(function (d) { return "<span>" + d + "</span>"; }).join("") + "</div>" +
      CAL.rounds.map(function (r) {
        var isNext = next && r.no === next.no;
        var cells = ids.map(function (id, i) {
          var x = ALL[id], res = byNo[i][r.no];
          if (res) {
            var w = res.rows.filter(function (y) { return y[5] === "Winner"; })[0] || res.rows[0], t = x.teams[w[1]] || { colour: "#8C939D" };
            return '<a class="cs done" href="' + x.pages.results + "#round=" + r.no + '"><span class="sn">' + esc(x.navLabel) + '</span><span class="dt"><span class="ok" aria-label="Done">✓</span>' + esc(r.dates[i]) + '</span><span class="wn"><span class="bar" style="background:' + t.colour + '"></span>' + esc(w[0]) + "</span></a>";
          }
          return '<div class="cs"><span class="sn">' + esc(x.navLabel) + '</span><span class="dt">' + esc(r.dates[i]) + "</span></div>";
        }).join("");
        return '<div class="cr' + (isNext ? " nx" : "") + '"><div class="rn">Rd<b>' + r.no + '</b></div><div class="tk">' + esc(r.track) + (r.tbc ? ' <span class="tbc" title="Track still to be decided by the club">TBC</span>' : "") + (isNext ? "<small>Next up</small>" : "") + "</div>" + cells + "</div>";
      }).join("");
    $("rules").textContent = "✓ = raced – the winner is shown (top lobby when there are two); tap for the results." + ((window.CALENDAR.rounds || []).some(function (r) { return r.tbc; }) ? " TBC = the club is still choosing the track." : "");
  }

  function calendarPage() {
    var CAL = window.CALENDAR, DI = { "wrx-evo-gr4": 0, "narly-cup": 1, "gt3-endurance": 2 }, di = DI[BASE.id] || 0;
    var DAYS = ["Tuesdays", "Thursdays", "Fridays"];
    $("eyebrow").textContent = BASE.eyebrow || BASE.title;
    document.title = "Calendar · " + BASE.navLabel + " · TB Race Results";
    if (!CAL || CAL.season !== BASE.season) { $("rows").innerHTML = '<tr><td class="empty">The calendar for this season isn\u2019t on the site yet.</td></tr>'; return; }
    var done = BASE.rounds || [];
    var byNo = {}; done.forEach(function (r) { byNo[r.no] = r; });
    var next = CAL.rounds.filter(function (r) { return !byNo[r.no]; })[0];
    $("title").textContent = "Season " + CAL.season + " Calendar";
    $("meta").textContent = CAL.rounds.length + " rounds · " + DAYS[di] + " · " + done.length + " of " + CAL.rounds.length + " completed";
    // Flags, maps and team colours (28 Dec).
    var tkOf = function (r) { return trackOf(r.track); };
    var flagSrc = function (r) { return (/src="([^"]+)"/.exec(trackFlag(tkOf(r))) || [])[1]; };
    var smallFlag = function (r) { var f = flagSrc(r); return f ? '<img class="calflag" src="' + f + '" alt="" aria-hidden="true">' : ""; };
    var mapOf = function (r) { var t = tkOf(r), lay = layoutOf(r.track, t); return trackArt(t, "calmap", lay).replace("Map needed", ""); };
    var wTeam = function (x) { return BASE.teams[x[1]] || { colour: "#8C939D", name: "" }; };
    var wLogo = function (t) { var lg = t.name && t.name !== "Privateer" ? teamLogo(t.name) : ""; return lg ? '<img class="callg" src="assets/teams/' + lg + '.png" alt="" aria-hidden="true">' : '<span class="bar" style="background:' + t.colour + ';margin-right:8px"></span>'; };
    var winners = function (r) {
      var w = r.rows.filter(function (x) { return x[5] === "Winner"; });
      return (w.length ? w : [r.rows[0]]).map(function (x) {
        var t = wTeam(x);
        return '<div class="driver nowrap calw">' + wLogo(t) + '<span style="color:' + t.colour + '">' + esc(x[0]) + "</span>" + (w.length > 1 && x[2] ? ' <span style="color:var(--dim);font-size:13px">(' + esc(x[2]) + ")</span>" : "") + "</div>";
      }).join("");
    };
    var last = CAL.rounds[CAL.rounds.length - 1], champ = BASE.final && BASE.standings && BASE.standings[0];
    var champTile = "";
    if (champ) { var ct = BASE.teams[champ[2]] || { colour: "#8C939D", name: "" }, by = BASE.standings[1] ? champ[8] - BASE.standings[1][8] : 0;
      champTile = fadeTileOpen(ct.colour, ct.name !== "Privateer" ? ct.name : "") + '<div class="label">Season champion</div><div class="tile-big"><span style="color:' + ct.colour + '">' + plink(champ[1]) + '</span></div><div class="sub">' + champ[8] + " points" + (by > 0 ? " \u00b7 won by " + by : "") + "</div></div>"; }
    $("tiles").innerHTML =
      (next ? '<div class="tile calnexttile"><div class="label">Next up · Round ' + next.no + '</div><div class="tile-big">' + smallFlag(next) + esc(next.track) + '</div><div class="sub">' + esc(next.dates[di]) + "</div></div>" :
        champTile || '<div class="tile"><div class="label">Season</div><div class="tile-big">Complete</div></div>') +
      '<div class="tile"><div class="label">Rounds completed</div><div class="tile-big">' + done.length + " / " + CAL.rounds.length + '</div><div class="sub">' + (CAL.rounds.length - done.length ? (CAL.rounds.length - done.length) + " to go" : "Season complete") + "</div></div>" +
      '<div class="tile"><div class="label">Final round</div><div class="tile-big">' + smallFlag(last) + esc(last.track) + (last.tbc ? ' <span class="tbc">TBC</span>' : "") + '</div><div class="sub">' + esc(last.dates[di]) + "</div></div>";
    $("head").innerHTML = '<tr><th scope="col">Rd</th><th scope="col">Date</th><th scope="col">Track</th><th scope="col" class="calc">Winner</th><th scope="col" class="r calc"></th></tr>';
    $("rows").innerHTML = CAL.rounds.map(function (r) {
      var res = byNo[r.no], isNext = next && r.no === next.no;
      return '<tr class="' + (isNext ? "calnext" : res ? "" : "calfuture") + '">' +
        '<td><span class="chip' + (isNext ? " calchip" : "") + '">' + r.no + "</span></td>" +
        '<td class="nowrap">' + esc(r.dates[di]) + "</td>" +
        '<td class="caltk">' + (flagSrc(r) ? '<img class="calfbg" src="' + flagSrc(r) + '" alt="" aria-hidden="true">' : "") + mapOf(r) + '<div class="caltx"><div class="driver">' + smallFlag(r) + esc(r.track) + (r.tbc ? ' <span class="tbc" title="Track still to be decided by the club">TBC</span>' : "") + "</div>" +
          (res ? '<div class="calm"><a href="' + BASE.pages.results + "#round=" + r.no + '">' + res.rows.filter(function (x) { return x[5] === "Winner"; }).concat(res.rows.slice(0, 1)).filter(function (x, i, l) { return l.indexOf(x) === i; }).slice(0, 2).map(function (x) { var t = wTeam(x); return wLogo(t) + '<span style="color:' + t.colour + '">' + esc(x[0]) + "</span>"; }).join(" · ") + " \u2192</a></div>" : isNext ? '<div class="calm nx">Next up</div>' : "") + "</div></td>" +
        '<td class="calc">' + (res ? winners(res) : isNext ? '<span class="winner" style="color:var(--red-text)">Next up</span>' : '<span class="none">—</span>') + "</td>" +
        '<td class="r calc">' + (res ? '<a class="seasontag" href="' + BASE.pages.results + "#round=" + r.no + '">Results</a>' : "") + "</td></tr>";
    }).join("");
    $("rules").textContent = "Same track for all three series each round." + ((window.CALENDAR.rounds || []).some(function (r) { return r.tbc; }) ? " TBC = the club is still choosing the track." : "") + " Tuesday Series races on Tuesdays, the Narly Cup on Thursdays and the WJF Trophy on Fridays. Winners and results appear once each round is added to the site.";
  }


  /* ---------------- On This Day (29 Dec) ---------------- */
  function otdPage() {
    var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var MONL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    var WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    var SIDX = { "wrx-evo-gr4": 0, "narly-cup": 1, "gt3-endurance": 2 }, CALD = window.CALENDAR;
    var parse = function (d, y) { var m = /(\d{1,2}) (\w{3})(?: (\d{4}))?/.exec(d || ""); if (!m) return null; var mo = MON.indexOf(m[2]); return mo < 0 ? null : new Date(+(m[3] || y), mo, +m[1]); };
    var races = [];
    Object.keys(ALL).map(function (k) { return ALL[k]; }).forEach(function (x) {
      var gid = groupOf(x), season = x.season || 18;
      if (x.standingsFormat === "archive") {
        if (!x.standings) return;
        var n = 0; x.standings.forEach(function (r) { n = Math.max(n, (r[3] || []).length); });
        for (var i = 0; i < n; i++) {
          var st = [], pod = [null, null, null];
          x.standings.forEach(function (r) { var c = String((r[3] || [])[i] == null ? "" : r[3][i]), m = /p([123])d?\*?$/.exec(c);
            if (/^\d/.test(c) || /^(RGQ|DNF|DQ|CC)$/.test(c)) st.push(r[1]); if (m && !pod[+m[1] - 1]) pod[+m[1] - 1] = r[1]; });
          if (!st.length) continue;
          races.push({ x: x, gid: gid, season: season, round: i + 1, track: x.roundNames ? x.roundNames[i] : "", dt: x.roundDates ? parse(x.roundDates[i]) : null, st: st, pod: pod, cur: false });
        }
      } else if (x.rounds) {
        x.rounds.forEach(function (rd) {
          var fin = rd.rows.filter(function (r) { return r[8] === "c" || r[8] === "l"; }), cr = CALD && CALD.rounds[rd.no - 1];
          races.push({ x: x, gid: gid, season: season, round: rd.no, track: rd.track || rd.short, dt: cr && SIDX[gid] != null ? parse(cr.dates[SIDX[gid]], 2026) : null,
            st: rd.rows.filter(function (r) { return r[4] !== "DNS"; }).map(function (r) { return r[0]; }), pod: [0, 1, 2].map(function (j) { return fin[j] ? fin[j][0] : null; }), cur: true });
        });
      }
    });
    races.sort(function (a, b) { return a.season - b.season || ((a.dt && b.dt) ? a.dt - b.dt : 0) || a.round - b.round || ORDER.indexOf(a.gid) - ORDER.indexOf(b.gid); });
    // Career milestones, worked out in race order (Seasons 1–2 count towards totals even without dates).
    var lv = function (n) { return n === 10 || n === 25 || n === 50 || n === 75 || (n >= 100 && n % 25 === 0); }, C = {};
    races.forEach(function (r) {
      r.ms = [];
      r.st.forEach(function (d) {
        var c = C[d] = C[d] || { s: 0, w: 0, p: 0 }, pi = r.pod.indexOf(d); c.s++;
        if (c.s === 1) r.ms.push({ d: d, big: false, n: "1st", t: "First career race" }); else if (lv(c.s)) r.ms.push({ d: d, big: true, n: c.s, k: c.s, t: c.s + "th career start" });
        if (pi === 0) { c.w++; if (c.w === 1) r.ms.push({ d: d, big: true, n: "1st", k: 1000, t: "First career win" }); else if (lv(c.w)) r.ms.push({ d: d, big: true, n: c.w, k: c.w * 3, t: c.w + "th career win" }); }
        if (pi >= 0) { c.p++; if (c.p === 1 && pi !== 0) r.ms.push({ d: d, big: false, n: "1st", t: "First podium" }); else if (c.p > 1 && lv(c.p)) r.ms.push({ d: d, big: true, n: c.p, k: c.p * 2, t: c.p + "th career podium" }); }
      });
    });
    var dated = races.filter(function (r) { return r.dt; }), byDay = {};
    var key = function (d) { return (d.getMonth() + 1) + "-" + d.getDate(); };
    dated.forEach(function (r) { (byDay[key(r.dt)] = byDay[key(r.dt)] || []).push(r); });
    var withDates = Object.keys(dated.reduce(function (o, r) { o[r.season] = 1; return o; }, {})).map(Number).sort(function (a, b) { return a - b; });
    // Which day: ?d=MM-DD, otherwise today.
    var q = /^(\d{1,2})-(\d{1,2})$/.exec(new URLSearchParams(location.search).get("d") || ""), now = new Date();
    var day = q ? new Date(2024, +q[1] - 1, +q[2]) : new Date(2024, now.getMonth(), now.getDate());
    var shift = function (d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; };
    var href = function (d) { return "on-this-day.html?d=" + (d.getMonth() + 1) + "-" + d.getDate(); };
    var short = function (d) { return d.getDate() + " " + MON[d.getMonth()]; };
    var long = function (d) { return d.getDate() + " " + MONL[d.getMonth()]; };
    var full = function (d) { return WD[d.getDay()] + " " + d.getDate() + " " + MON[d.getMonth()] + " " + d.getFullYear(); };
    var team = function (n, s) { return clubTeam(n, s) || { colour: "#8C939D", name: "" }; };
    var lgOf = function (t) { var lg = t.name && t.name !== "Privateer" ? teamLogo(t.name) : ""; return lg ? "assets/teams/" + lg + ".png" : ""; };
    var smLg = function (t) { var l = lgOf(t); return l ? '<img class="olg" src="' + l + '" alt="" aria-hidden="true">' : '<i style="background:' + t.colour + '"></i>'; };
    var bgLg = function (t) { var l = lgOf(t); return l ? '<img class="obg" src="' + l + '" alt="" aria-hidden="true">' : ""; };
    var nm = function (n, s) { var t = team(n, s); return '<span class="nm">' + smLg(t) + '<span style="color:' + t.colour + '">' + plink(n) + "</span></span>"; };
    var resHref = function (r) { var b = baseOf(r.x); return r.cur ? b.pages.results + "#round=" + r.round : b.pages.championship + seasonQuery(r.x); };
    var card = function (r) {
      return '<article class="otdc"><div class="ohd">' + esc(full(r.dt)) + '</div><div class="otl"><span class="ser">' + esc(ALL[r.gid].navLabel) + '</span><span class="rd">GT7 S' + r.season + " · Round " + r.round + "</span></div>" +
        "<h3>" + esc(r.track || "Round " + r.round) + '</h3><div class="pod">' + r.pod.map(function (d, i) { var t = team(d, r.season); return d ? '<div class="pp p' + (i + 1) + '" style="--c:' + t.colour + '">' + bgLg(t) + '<span class="pos">' + (i + 1) + "</span>" + nm(d, r.season) + '<span class="tn">' + esc(t.name || "") + "</span></div>" : ""; }).join("") +
        '</div><div class="oft"><span>' + r.st.length + ' starters</span><a href="' + resHref(r) + '">Full result →</a></div></article>';
    };
    var msBlock = function (list, title, withDate) {
      var big = [], small = [];
      list.forEach(function (r) { r.ms.forEach(function (m) { (m.big ? big : small).push({ m: m, r: r }); }); });
      if (!big.length && !small.length) return "";
      big.sort(function (a, b) { return b.m.k - a.m.k; });
      return '<div class="otdms"><div class="wh">' + title + '</div>' + (big.length ? '<div class="msg">' + big.slice(0, 6).map(function (o) { var t = team(o.m.d, o.r.season);
          return '<div class="m" style="--c:' + t.colour + '">' + bgLg(t) + '<b>' + o.m.n + '</b><div><div class="mn">' + smLg(t) + '<span style="color:' + t.colour + '">' + plink(o.m.d) + '</span></div><div class="mt2">' + esc(t.name || "") + '</div><div class="md">' + esc(o.m.t) + " · " + esc(ALL[o.r.gid].navLabel) + " at " + esc(trackOf(o.r.track || "")) + " · " + (withDate ? esc(short(o.r.dt) + " ") : "") + o.r.dt.getFullYear() + "</div></div></div>"; }).join("") + "</div>" : "") +
        (small.length || big.length > 6 ? '<div class="otdfirst">' + small.concat(big.slice(6)).map(function (o) { var t = team(o.m.d, o.r.season), fp = o.m.t === "First podium", fr = o.m.t === "First career race";
          var lab = fr ? "First race" : fp ? "First podium" : o.m.t.replace(/^(\d+th) career /, "$1 ");
          return '<div class="fc ' + (fr ? "frace" : fp ? "fpod" : "fbig") + '" style="--c:' + t.colour + '">' + bgLg(t) + '<span class="fi">' + (fr ? "🏁" : fp ? "🏆" : "★") + '</span><div><div class="fl">' + esc(lab) + '</div><div class="mn">' + smLg(t) + '<span style="color:' + t.colour + '">' + plink(o.m.d) + '</span></div><div class="md">' + esc(ALL[o.r.gid].navLabel) + " · " + (withDate ? esc(short(o.r.dt) + " ") : "") + o.r.dt.getFullYear() + "</div></div></div>"; }).join("") + "</div>" : "") + "</div>";
    };
    var weekLine = function (r) {
      var top = r.ms.filter(function (m) { return m.big; }).sort(function (a, b) { return b.k - a.k; })[0];
      return '<a href="' + resHref(r) + '"><span class="d">' + esc(short(r.dt) + " " + r.dt.getFullYear()) + '</span><span class="s">' + esc(ALL[r.gid].navLabel) + " · S" + r.season + " R" + r.round + '</span><span class="w">' + (r.pod[0] ? '<span class="wn">' + smLg(team(r.pod[0], r.season)) + '<span style="color:' + team(r.pod[0], r.season).colour + '">' + esc(r.pod[0]) + "</span></span>" : "") + " won at " + esc(trackOf(r.track || "")) +
        (top ? ' <i class="mt">★ ' + esc(top.d) + "’s " + esc(top.t.replace(" career", "").replace("First", "first")) + "</i>" : "") + "</span></a>";
    };
    var today = byDay[key(day)] || [];
    today.sort(function (a, b) { return b.dt - a.dt; });
    var html = '<div class="otdnav2"><div class="otdpick"><span>' + esc(long(day)) + '</span></div><div class="row"><a class="btn" href="' + href(shift(day, -1)) + '">‹ ' + esc(short(shift(day, -1))) + '</a><a class="btn today" href="on-this-day.html">Today</a><a class="btn" href="' + href(shift(day, 1)) + '">' + esc(short(shift(day, 1))) + " ›</a></div></div>";
    if (today.length) {
      var yrs = today.map(function (r) { return r.dt.getFullYear(); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort();
      var nms = today.reduce(function (n, r) { return n + r.ms.length; }, 0);
      html += '<div class="otdsum"><b>' + today.length + " race" + (today.length === 1 ? "" : "s") + "</b> on " + esc(long(day)) + " · " + yrs.join(", ").replace(/, (\d+)$/, " and $1") + (nms ? " · <b>" + nms + " milestone" + (nms === 1 ? "" : "s") + "</b>" : "") + "</div>";
      var wc = {}; today.forEach(function (r) { if (r.pod[0]) wc[r.pod[0]] = (wc[r.pod[0]] || 0) + 1; });
      var multi = Object.keys(wc).filter(function (d) { return wc[d] > 1; })[0], fw = null;
      today.forEach(function (r) { r.ms.forEach(function (m) { if (m.t === "First career win" && !fw) fw = { m: m, r: r }; }); });
      if (multi) html += '<div class="otdfact"><b>' + wc[multi] + '</b><span><em>' + esc(multi) + "</em> has won " + wc[multi] + " of the " + today.length + " races run on " + esc(long(day)) + "</span></div>";
      html += msBlock(today, "Milestones on " + esc(long(day)), false);
      html += '<div class="otdgrid' + (today.length > 2 ? " g3" : "") + '">' + today.map(card).join("") + "</div>";
    } else {
      var back = 0, fwd = 0, prev = null, next = null;
      for (var b = 1; b <= 366 && !prev; b++) if (byDay[key(shift(day, -b))]) { prev = shift(day, -b); back = b; }
      for (var f = 1; f <= 366 && !next; f++) if (byDay[key(shift(day, f))]) { next = shift(day, f); fwd = f; }
      var winter = prev && next, a1 = prev ? shift(prev, 1) : null, a2 = next ? shift(next, -1) : null;
      var xmas = winter && [shift(day, -back), shift(day, fwd)].length && (function () { for (var z = -back; z <= fwd; z++) { var t = shift(day, z); if (t.getMonth() === 11 && t.getDate() === 25) return true; } return false; })();
      html += '<div class="otdquiet"><div class="qi">🏁</div><div><b>No racing on ' + esc(long(day)) + "</b><span>" + (xmas ? "It’s the summer break – " : "") + (a1 && a2 && fwd + back > 2 ? "no race on record has been run between " + esc(long(a1)) + " and " + esc(long(a2)) + "." : "No race on record was run on this date.") + "</span></div></div>";
      if (next) html += '<div class="otdfact"><b>' + fwd + '</b><span>day' + (fwd === 1 ? "" : "s") + ' until the next date with racing history – <em><a href="' + href(next) + '">' + esc(long(next)) + "</a></em></span></div>";
      var near = [];
      if (prev) near = near.concat(byDay[key(prev)].slice().sort(function (a, b) { return b.dt - a.dt; }).slice(0, 1));
      if (next) near = near.concat(byDay[key(next)].slice().sort(function (a, b) { return b.dt - a.dt; }).slice(-1));
      if (near.length) html += '<div class="wh2">Nearest race days</div><div class="otdgrid">' + near.map(card).join("") + "</div>";
      html += msBlock(near, "Milestones on those days", true);
    }
    var wk = [];
    for (var w = -3; w <= 3; w++) if (w) wk = wk.concat(byDay[key(shift(day, w))] || []);
    wk.sort(function (a, b) { return (a.dt.getMonth() * 40 + a.dt.getDate()) - (b.dt.getMonth() * 40 + b.dt.getDate()) || a.dt - b.dt; });
    if (wk.length) html += '<div class="otdweek"><div class="wh">Also this week in history</div>' + wk.slice(0, 8).map(weekLine).join("") + "</div>";
    else if (dated.length) { var last = dated.slice().sort(function (a, b) { return b.dt - a.dt; })[0]; html += '<div class="otdweek"><div class="wh">Most recent race day</div>' + weekLine(last) + "</div>"; }
    html += '<p class="note">Race dates are on the site for GT7 Seasons ' + withDates[0] + "–" + withDates[withDates.length - 1] + ". Earlier seasons will be added when their calendars are found.</p>";
    $("otd").innerHTML = html;
  }
  /* ---------------- Game label (GT7) ---------------- */
  // Every season on the site so far is a Gran Turismo 7 season: show "GT7 Season N" / "GT7 S17" everywhere.
  // When seasons from another game are added, give those seasons their own label here.
  var GAME = "GT7";
  function gameLabels(root) {
    var walk = function (n) {
      if (n.nodeType === 3) {
        var t = n.nodeValue, out = t.replace(/\b(Seasons?) (?=\d)/g, function (m, w, off, str) { return str.slice(Math.max(0, off - GAME.length - 1), off) === GAME + " " ? m : GAME + " " + m; });
        if (out !== t) n.nodeValue = out;
      } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(n.nodeName)) {
        if (n.classList && n.classList.contains("seasontag") && !n.querySelector(".gamelbl") && /^S\d/.test(n.textContent)) n.insertAdjacentHTML("afterbegin", '<span class="gamelbl">' + GAME + "</span>");
        n.childNodes.forEach(walk);
      }
    };
    walk(root);
  }
  var mainEl = document.querySelector("main");
  if (mainEl && window.MutationObserver) {
    var mo = new MutationObserver(function () { mo.disconnect(); gameLabels(mainEl); mo.observe(mainEl, { childList: true, subtree: true, characterData: true }); });
    mo.observe(mainEl, { childList: true, subtree: true, characterData: true });
  }

  renderNav();
  if (page === "calendar") calendarPage();
  if (page === "home") homePage();
  if (page === "results") resultsPage();
  if (page === "championship") championshipPage();
  if (page === "records") recordsPage();
  if (page === "teamrecords") teamRecordsPage();
  if (page === "champions") championsPage();
  if (page === "teamtitles") teamTitlesPage();
  /* "Last updated" line – set UPDATED on every publish. */
  // Each series keeps its own last-updated time (its results/standings pages); the home page shows "home".
  // Race results: update that series AND home (with a note). Other site changes: update home only (no note).
  var UPDATES = {
    "home": { when: "2026-12-29T01:45:00+10:00", what: "" },
    "wrx-evo-gr4": { when: "2026-12-10T12:15:00+10:00", what: "Season 18 complete – final standings" },
    "narly-cup": { when: "2026-12-12T23:00:00+10:00", what: "Season 18 complete – final standings" },
    "gt3-endurance": { when: "2026-12-12T23:00:00+10:00", what: "Season 18 complete – final standings" }
  };
  var UPDATED = (page === "home" ? UPDATES.home : S === BASE && !S.final ? UPDATES[groupOf(S)] : null) || {}; // past seasons: none
  (function () {
    var m = document.querySelector("main"); if (!m || !UPDATED.when) return;
    var d = new Date(UPDATED.when), now = new Date();
    var day = function (x) { return new Date(x.toLocaleString("en-US", { timeZone: "Australia/Brisbane" })).toDateString(); };
    var diff = Math.round((new Date(day(now)) - new Date(day(d))) / 864e5);
    var rel = diff === 0 ? "Today" : diff === 1 ? "Yesterday" : d.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short", timeZone: "Australia/Brisbane" });
    var time = d.toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit", timeZone: "Australia/Brisbane" }).replace(" ", "").toLowerCase();
    var eb = $("eyebrow");
    if (eb && /^(home|results|championship)$/.test(page)) {
      // Joined to the red heading line: "GT7 SEASON 18 · AFTER ROUND 7 · ● UPDATED TODAY, 2:00PM"
      var tag = function () {
        if (eb.querySelector(".updeb")) return;
        var sp = document.createElement("span"); sp.className = "updeb";
        sp.innerHTML = '<span class="upddot"></span>Updated ' + esc(rel) + ", " + esc(time);
        if (UPDATED.what) sp.title = UPDATED.what;
        eb.appendChild(sp);
      };
      tag(); new MutationObserver(tag).observe(eb, { childList: true });
      if (UPDATED.what) { var w = document.createElement("div"); w.className = "updnote"; w.textContent = UPDATED.what; eb.parentNode.insertBefore(w, eb.nextSibling); }
    }
  })();
  if (page === "milestones") milestonesPage();
  if (page === "seasonms") seasonMsPage();
  if (page === "onthisday") otdPage();
  if (page === "seasoncal") seasonCalPage();
  if (page === "driver") driverPage();
  if (page === "compare") comparePage();
  if (page === "team") teamPage();
  if (page === "tracks") tracksPage();
  if (page === "rivalries") rivalriesPage();
  if (page === "awards") awardsPage();

  /* Site menu: button at the top left of the header opens a panel with the records pages and the calendar. */
  (function () {
    var hw = document.querySelector(".site-header .wrap"); if (!hw) return;
    var REC = [["records-drivers.html", "Driver Records", "Wins, podiums and starts"], ["records-teams.html", "Team Records", "How each team stacks up"],
      ["records-titles.html", "Drivers' Titles", "Every champion, season by season"], ["records-teamtitles.html", "Teams' Titles", "Team champions and team points"],
      ["records-milestones.html", "Milestones", "Starts and points clubs"], ["tracks.html", "Track History", "Every winner at every track"], ["records-awards.html", "Season Awards", "The best of GT7 Season " + ((window.CALENDAR || {}).season || 18)]];
    var here = location.pathname.split("/").pop() || "index.html";
    var item = function (r) { return '<a href="' + r[0] + '"' + (here === r[0] ? ' aria-current="page"' : "") + "><b>" + esc(r[1]) + "</b><span>" + esc(r[2]) + "</span></a>"; };
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "menubtn"; btn.setAttribute("aria-label", "Open menu"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "sitemenu");
    btn.innerHTML = '<span class="mbl"><span></span><span></span><span></span></span><span class="mbt">Menu</span>';
    hw.insertBefore(btn, hw.firstChild);
    var panel = document.createElement("div");
    panel.id = "sitemenu"; panel.className = "sitemenu"; panel.hidden = true;
    panel.innerHTML = '<div class="smshade" data-close></div><nav class="smpanel" aria-label="Site menu"><div class="smtop"><span>Menu</span><button type="button" class="smclose" aria-label="Close menu" data-close>&times;</button></div>' +
      '<div class="smsec">Drivers</div>' + [["driver.html", "Driver Profiles", "Every driver, past and present"], ["records-drivers.html", "Driver Records", "Wins, podiums and starts"],
        ["records-titles.html", "Drivers' Titles", "Every champion, season by season"], ["records-milestones.html", "Milestones", "Starts and points clubs"],
        ["records-rivalries.html", "Rivalries", "The closest head-to-heads in the club"], ["compare.html", "Head to Head", "Compare any two drivers"]].map(item).join("") + '<div class="smsoon" aria-disabled="true"><b>Hall of Fame <em>Coming soon</em></b><span>The club\u2019s greatest drivers</span></div>' +
      '<div class="smsec">Teams</div>' + [["team.html", "Team Profiles", "Every team\u2019s history and line-up"], ["records-teams.html", "Team Records", "How each team stacks up"],
        ["records-teamtitles.html", "Teams' Titles", "Team champions and team points"]].map(item).join("") +
      '<div class="smsec">Seasons</div>' + [["season-calendar.html", "Season " + ((window.CALENDAR || {}).season || 18) + " Calendar", "Every round, all three series"],
        ["records-awards.html", "Season Awards", "The best of GT7 Season " + ((window.CALENDAR || {}).season || 18)], ["season-milestones.html", "Milestones by Season", "Every career milestone, season by season"], ["tracks.html", "Track History", "Every winner at every track"]].map(item).join("") + item(["on-this-day.html", "On This Day", "Races run on this date in past seasons"]) +
"</nav>";
    document.body.appendChild(panel);
    var open = function (on) { panel.hidden = !on; btn.setAttribute("aria-expanded", on ? "true" : "false"); document.documentElement.classList.toggle("smopen", on); if (on) panel.querySelector(".smpanel a").focus(); else btn.focus(); };
    btn.addEventListener("click", function () { open(panel.hidden); });
    panel.addEventListener("click", function (e) { if (e.target.hasAttribute("data-close")) open(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) open(false); });
  })();

  /* Back-to-top button: appears once the visitor has scrolled down a long page. */
  (function () {
    var b = document.createElement("button");
    b.type = "button"; b.className = "totop"; b.setAttribute("aria-label", "Back to top"); b.title = "Back to top";
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 5l-7 7m7-7l7 7M12 5v14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    b.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    document.body.appendChild(b);
    var tick = function () { b.classList.toggle("show", window.scrollY > 700); };
    window.addEventListener("scroll", tick, { passive: true }); tick();
  })();
  /* Back button (bottom left, like back-to-top): goes to the previous page on the site. Shown only when the visitor came from another
     page of this site (useful in the home-screen app, which has no browser back button); not on the home page. */
  (function () {
    var fromSite = false;
    try { fromSite = !!document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1; } catch (e) {}
    if (!fromSite || page === "home") return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "goback"; b.setAttribute("aria-label", "Back"); b.title = "Back";
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M19 12H5m7-7l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    b.addEventListener("click", function () { history.back(); });
    document.body.appendChild(b);
  })();
  dlButton();
  if (page === "home") driverSearch(document.querySelector(".sub3"), searchList(driverRecordsData(true), teamRecordsData(true)));

  /* ---------------- Discord buttons (home page + bottom of every page) ---------------- */
  // Set DISCORD_URL to the server's invite link (never-expiring) to switch the buttons on; until then they show "Coming soon".
  var DISCORD_URL = "https://discord.gg/Q8rEMF6YvH";
  (function discord() {
    var main = document.querySelector("main"); if (!main) return;
    var icon = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-4.5 3.5V17H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm4 6.2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm4 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm4 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z"/></svg>';
    var soon = DISCORD_URL ? "" : '<span class="dcsoon">Coming soon</span>';
    var btn = function (cls, inner) {
      return DISCORD_URL ? '<a class="' + cls + '" href="' + DISCORD_URL + '" target="_blank" rel="noopener">' + inner + "</a>"
        : '<span class="' + cls + ' off" aria-disabled="true" title="Discord link coming soon">' + inner + "</span>";
    };
    if (page === "home") {
      var sub = document.querySelector(".dsearch") || document.querySelector(".sub3");
      if (sub && !document.querySelector(".dcbtn")) sub.insertAdjacentHTML("afterend", '<div class="dcwrap">' + btn("dcbtn", icon + "Join us on Discord<small>Chat, race briefings and results</small>") + soon + "</div>");
    }
    if (!document.querySelector(".dcfoot")) {
      var f = document.createElement("section"); f.className = "dcfoot"; f.setAttribute("aria-label", "Discord");
      f.innerHTML = "<div><b>Race with us</b><span class=\"dctx\">Join the Trailblazers Discord for race nights, briefings and lobby details.</span></div><div class=\"dcact\">" + btn("dcgo", icon + "Join on Discord") + soon + "</div>";
      main.appendChild(f);
    }
  })();

  if (mainEl) gameLabels(mainEl);
})();

