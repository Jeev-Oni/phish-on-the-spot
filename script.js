/* Game engine: the week, answering, explanations and results.
   It knows nothing about how each app looks. That lives in apps/. */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const icon = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const fill = html => html.replaceAll("{name}", () => esc(state.name));

const KEY = "phish-on-the-spot-week";
const byId = id => id === "practice" ? PRACTICE : SCENARIOS.find(s => s.id === id);

/* state.answers[id] = { phish, checked, ms, clue }
   phish    true when the player said phishing
   checked  they looked at a link, file or sender before answering
   ms       time spent looking before answering
   clue     the "at" of the part they chose; missing until they choose */
let state = null;
let practice = null; // answers for the guide's practice email, never saved
try { state = JSON.parse(sessionStorage.getItem(KEY)); } catch {}
if (!state?.age) state = null; // a game from before the age question can't be saved
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

const answerOf = s => s === PRACTICE ? practice : state.answers[s.id];
const finished = s => !!answerOf(s)?.clue;
const correct = s => finished(s) && answerOf(s).phish === s.isPhishing;

const listOf = r => (r.ids || TESTS[state.order[r.test]]).map(byId);
const roundOf = s => ROUNDS.find(r => listOf(r).includes(s));
const required = ROUNDS.filter(r => !r.bonus);
const roundDone = r => listOf(r).every(finished);
const current = () => required.find(r => !roundDone(r));
const isOpen = r => r.bonus ? !current() : required.indexOf(r) <= (current() ? required.indexOf(current()) : required.length);
const canReview = r => r.ids || !current(); // test answers stay hidden until the end
const count = (list, ok = correct) => list.filter(ok).length;
// Wrong answers from Monday to Friday in one app. That is always 6 messages: 5 on its own day and 1 on Friday.
const wrongIn = app => count(required.slice(1).flatMap(listOf), s => s.app === app && !correct(s));
const go = hash => { if (location.hash === "#" + hash) route(); else location.hash = hash; };

/* ---------- The wallet ---------- */

const peso = n => "₱" + n.toLocaleString("en-US");
const priceOf = s => s.isPhishing ? WALLET.scam : WALLET.doubt;
// Test messages are counted only when the week is over. Before that, the wallet would give their answers away.
const mistakes = () => required.filter(r => canReview(r)).flatMap(listOf).filter(s => finished(s) && !correct(s));
const money = () => mistakes().reduce((left, s) => left - priceOf(s), WALLET.start);

let shownMoney = null, walletRun = 0;
function showWallet(answered) {
  const now = money(), was = shownMoney ?? now, run = ++walletRun, lost = was - now;
  const r = answered && roundOf(answered), saved = r && !r.bonus && answered.isPhishing && correct(answered);
  shownMoney = now;
  const boxes = [...document.querySelectorAll(".wallet")];
  const write = n => boxes.forEach(b => b.querySelector("b").textContent = peso(n));
  boxes.forEach(b => {
    b.className = "wallet"; void b.offsetWidth; // so the same animation can play again
    b.setAttribute("aria-label", "Wallet: " + peso(now));
    b.innerHTML = `${icon("wallet")}<b></b>${lost > 0 ? `<em>−${peso(lost)}</em>` : saved ? `<em>${peso(WALLET.scam)} safe</em>` : ""}`;
    if (lost > 0) b.classList.add("lost"); else if (saved) b.classList.add("safe");
  });
  write(now);
  if (lost > 0 && !calm()) {
    const t0 = performance.now(), tick = t => {
      if (run !== walletRun) return;
      const k = Math.min(1, Math.max(0, (t - t0 - 500) / 900));
      write(Math.round((was - lost * k) / 10) * 10);
      if (k < 1) requestAnimationFrame(tick);
    };
    write(was); requestAnimationFrame(tick);
  }
  if (lost > 0 || saved) setTimeout(() => run === walletRun && boxes.forEach(b => { b.className = "wallet"; b.querySelector("em").remove(); }), 3000);
}

/* ---------- Time spent reading ---------- */

let reading = null, since = 0;
function clock(s) {
  if (reading) state.time[reading] = (state.time[reading] || 0) + Date.now() - since;
  reading = s && !answerOf(s) && s !== PRACTICE && !document.hidden ? s.id : null;
  since = Date.now();
}

/* ---------- Screens ---------- */

let shown = null; // the message on screen

// Many people double-click everything. The second click would press whatever just appeared in the same place.
let drawn = 0;
document.addEventListener("click", ev => {
  if (ev.isTrusted && ev.timeStamp - drawn < 400) { ev.preventDefault(); ev.stopPropagation(); }
}, true);

function route() {
  Morning.stop();
  drawn = performance.now();
  const answered = fresh; // explain() clears it
  let [page, id] = location.hash.slice(1).split("/");
  if (!state) page = "start";
  else {
    const now = current();
    const r = ROUNDS.find(x => x.id === id), s = SCENARIOS.find(x => x.id === id), sr = s && roundOf(s);
    const home = () => { page = now ? "day" : "results"; id = now?.id; };
    if (page === "practice") id = "practice";
    else if (page === "day" || page === "app") { if (!r || !isOpen(r) || (page === "app" && !r.app)) home(); }
    else if (page === "m") {
      if (!sr || !isOpen(sr)) home();
      else if (finished(s) && !canReview(sr)) id = listOf(sr).find(x => !finished(x))?.id || home() || id;
    }
    else if (page === "results") { if (now) home(); }
    else page = "start";
  }

  // Keep the address in step when the player was sent somewhere else
  const at = "#" + (["m", "day", "app"].includes(page) ? `${page}/${id}` : page);
  if (location.hash !== at) history.replaceState(null, "", at);

  const msg = page === "m" || page === "practice" ? byId(id) : null;
  clock(msg); if (state) save();
  shown = msg; redraw = null;
  document.body.dataset.page = page;
  $("start").hidden = page !== "start";
  $("game").hidden = page === "start";
  $("status").hidden = true;
  $("resume").hidden = !state;
  if (page === "start") { document.body.dataset.app = ""; window.scrollTo(0, 0); return; }

  const round = msg ? (msg === PRACTICE ? null : roundOf(msg)) : ROUNDS.find(r => r.id === id);
  document.body.dataset.app = msg ? msg.app : page === "app" ? round.app : "";
  showWeek(round);
  if (msg) showMessage(msg, round);
  else if (page === "app") showApp(round);
  else if (page === "day") showDay(round);
  else showResults();
  showWallet(answered);
  if (page === "day" || page === "results") Sheet.sync();
  window.scrollTo(0, 0);
}

function showWeek(round) {
  const now = current();
  $("week").innerHTML = required.map(r => {
    const done = roundDone(r), here = r === (round || now);
    const inner = `<span>${r.day.slice(0, 3)}${done ? `<i aria-hidden="true"> ✓</i>` : ""}</span><small>${r.short}</small>`;
    const label = `${r.day}, ${r.title}${done ? ", done" : ""}`;
    const to = r === now ? `day/${r.id}` : done && r.app ? `app/${r.id}` : "";
    return `<li class="${here ? "here" : ""} ${done ? "done" : ""}">${to
      ? `<a href="#${to}" aria-label="${label}" title="${r.title}"${here ? ` aria-current="step"` : ""}>${inner}</a>`
      : `<span class="day" aria-label="${label}" title="${r.title}">${inner}</span>`}</li>`;
  }).join("");
}

function showDay(r) {
  const list = listOf(r), n = count(list, finished), prev = required[required.indexOf(r) - 1];
  const last = prev && prev.app ? `<p class="last">${prev.day}: ${count(listOf(prev))} of ${listOf(prev).length} right. You have ${peso(money())} left.</p>`
    : prev && prev.test != null ? `<p class="last">Warm-up saved. From today, you'll see an explanation after every answer, and mistakes cost money.</p>` : "";
  $("panel").innerHTML = `<section class="daycard">
    ${n ? "" : last}
    <h1>${r.day}</h1>
    <p>${esc(r.story)}</p>
    <button class="btn" id="open">${n && n < list.length ? "Continue" : r.button}</button>
  </section>`;
  $("open").onclick = () => go(r.app ? "app/" + r.id : "m/" + list.find(s => !finished(s)).id);
  // The first time a day opens, show the night passing
  if (!r.bonus && state.arrived !== r.id) { state.arrived = r.id; save(); Morning.play(r); }
}

const appbar = (app, right, back) => `<header class="appbar">${back ? `<a class="back" href="#${back}" aria-label="Back">${icon("back")}<span>Back</span></a>` : ""}${icon(app.icon)}<b>${app.name}</b><span class="count">${right}</span><span class="wallet" role="img"></span></header>`;

function showApp(r) {
  const app = APPS[r.app], list = listOf(r), n = count(list, finished);
  $("panel").innerHTML = `${appbar(app, `${n} of ${list.length} checked`)}
    <div class="screen ${r.app}">${app.home(list)}</div>
    ${n === list.length ? `<div class="next"><button class="btn" id="onward">${afterText(r)}</button></div>` : ""}`;
  if ($("onward")) $("onward").onclick = () => onward(r);
}

const afterText = r => current() && !r.bonus && required.indexOf(current()) === required.indexOf(r) + 1 ? `Finish ${r.day}` : current() ? "Continue the week" : "See results";
const onward = () => go(current() ? "day/" + current().id : "results");

/* Used by the apps to show how an answered message went */
const badge = s => finished(s) ? `<span class="res ${correct(s) ? "good" : "bad"}">${correct(s) ? "✓ Correct" : "✕ Missed"}</span>` : "";

function showMessage(s, round) {
  const app = APPS[s.app], a = answerOf(s), step = !a ? "ask" : !a.clue ? "clue" : "review";
  const list = !round ? [s] : round.app ? listOf(round) : [s];
  const all = round ? listOf(round) : [s], ok = correct(s);
  const context = `<b>What you know</b><p>${esc(s.context)}</p>`;
  const back = !round ? "" : round.app ? "app/" + round.id : canReview(round) ? "results" : "";

  $("panel").innerHTML = `${appbar(app, round ? `<i>${round.title}: </i>${all.indexOf(s) + 1} of ${all.length}` : "Practice", back)}
    <div class="screen ${s.app}" data-step="${step}">
    ${step === "review" ? `<section class="verdict ${ok ? "good" : "bad"}" id="verdict" tabindex="-1">
      <div><h2>${ok ? "✓ Correct." : "✕ Not quite."} This ${app.one} is ${s.isPhishing ? "phishing" : "legit"}.</h2>
      ${!ok && s.loss ? `<p class="loss"><b>You lost ${peso(priceOf(s))}.</b> ${esc(s.loss)}</p>` : ""}</div>
      <p>${esc(s.explanation)} ${clueFeedback(s, a, ok)}</p></section>` : ""}
    <div class="sheet" id="sheet">
      ${step === "review" ? `<div class="known">${context}</div>` : ""}
      <div class="msg" id="msg">
        ${app.open(s, list)}
      </div>
      ${step === "review" ? `<ol class="notes" id="notes" aria-live="polite"></ol>` : ""}
      <svg class="lines" id="lines" aria-hidden="true"></svg>
    </div>
    ${step === "review" ? `<div class="after"><section class="tip" id="tip"><h2>If this happens to you</h2><p>${esc(s.tip)}</p></section>
      ${round ? `<div class="next"><button class="prev" id="prev" aria-label="Previous note" title="Previous note" hidden>${icon("back")}</button><button class="btn unread" id="more" hidden></button><button class="btn" id="onward">${nextText(s, round)}</button></div>` : ""}</div>` : ""}
    </div>
    ${step === "ask" ? `<section class="ask" id="ask" aria-label="Your answer">
        <div class="known">${context}</div>
        <h2>Is this ${app.one} phishing?</h2>
        <div class="pick"><button class="bad" data-answer="1">Phishing</button><button class="good" data-answer="0">Legit</button></div>
      </section>`
    : step === "clue" ? `<form class="ask clue" id="ask" aria-label="Your clue">
        <h2 id="clueQ" tabindex="-1">You said ${a.phish ? "phishing. What gave it away?" : "legit. What convinced you?"}</h2>
        <div role="radiogroup" aria-labelledby="clueQ" id="parts"></div>
        <div class="pick"><button type="button" class="btn ghost" id="change">Change answer</button><button class="btn" id="confirm" disabled>Confirm</button></div>
      </form>` : ""}`;

  if (step !== "ask") {
    openEverything();
    s.notes.forEach(n => {
      const el = region(n.at);
      el.classList.add("part");
      if (el.nextSibling?.nodeName === "BR") el.nextSibling.remove(); // each clue gets its own row, so this would leave an empty one
    });
  }
  if (step === "ask") $("ask").querySelectorAll("[data-answer]").forEach(b => b.onclick = () => answer(s, b.dataset.answer === "1"));
  if (step === "clue") { pickClue(s); $("change").onclick = () => change(s); }
  fitSheet();
  if (step === "review") {
    explain(s);
    if ($("onward")) $("onward").onclick = () => { const n = nextOf(s, round); n ? go("m/" + n.id) : onward(); };
  }
}

function clueFeedback(s, a, ok) {
  const n = s.notes.find(x => x.at === a.clue), best = s.notes.find(x => x.at === s.best);
  if (n === best) return ok ? "You also picked the strongest clue." : "";
  const strongest = `The strongest clue is “${esc(best.part)}”.`;
  return ok && n?.good === null ? `“${esc(n.part)}” proves nothing by itself. ${strongest}` : strongest;
}

const nextOf = (s, r) => {
  if (r.test != null) { const l = tested(); return l[l.indexOf(s) + 1]; } // reading the eight test answers one after another
  const l = listOf(r), i = l.indexOf(s);
  return r.app ? [...l.slice(i + 1), ...l.slice(0, i)].find(x => !finished(x)) : null;
};
const tested = () => required.filter(r => r.test != null).flatMap(listOf);
const nextText = (s, r) => nextOf(s, r) ? r.app ? `Next ${APPS[r.app].one}` : "Next answer" : r.app ? afterText(r) : "Back to results";

function answer(s, phish) {
  clock(null);
  const a = { phish, checked: !!state.looked[s.id], ms: state.time[s.id] || 0 };
  if (s === PRACTICE) practice = a; else state.answers[s.id] = a;
  save(); route();
  $("clueQ").focus({ preventScroll: true });
}

// Nothing has been revealed yet, so the player may still change their mind
function change(s) {
  const was = answerOf(s).phish;
  if (s === PRACTICE) practice = null; else delete state.answers[s.id];
  save(); route();
  $("ask").querySelector(`[data-answer="${+was}"]`).focus({ preventScroll: true });
}

function finish(s, clue) {
  answerOf(s).clue = clue;
  const r = roundOf(s);
  if (!current() && !state.end) state.end = Date.now();
  save();
  if (r.test == null) { fresh = s; route(); $("verdict").focus({ preventScroll: true }); return; }
  const next = listOf(r).find(x => !finished(x));
  next ? go("m/" + next.id) : onward();
}

/* ---------- Boxes and lines ---------- */

let redraw = null;
const region = at => $("msg").querySelector(`[data-m="${at}"]`);
const wide = () => getComputedStyle($("lines")).display !== "none"; // small screens have no room for lines

const inOrder = s => {
  const at = n => region(n.at);
  return s.notes.filter(at).sort((a, b) => at(a).compareDocumentPosition(at(b)) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
};

// A line from the box around el, along to the gap beside the message, then to the description
function line(el, to, cls, lane = 0) {
  const o = $("sheet").getBoundingClientRect(), edge = $("msg").getBoundingClientRect().right - o.left;
  const r = [...el.getClientRects()].pop();
  if (!r) return;
  const x = r.right - o.left + (el.matches(".cta,.file,.card") ? 6 : 0), y0 = r.top + r.height / 2 - o.top;
  // In the address bar the rest of the address follows, so the line first drops below the bar
  const bar = el.closest(".addr"), drop = bar && el.nextSibling?.textContent.trim();
  const y = drop ? bar.getBoundingClientRect().bottom + 5 - o.top : y0;
  const from = drop ? `M${x - 14} ${r.bottom - o.top}V${y - 5}q0 5 5 5` : `M${x} ${y}`;
  const ty = Math.abs(to.y - y) < 14 ? y : to.y;
  const turn = edge + 6 + lane * 6, r2 = Math.min(8, Math.abs(ty - y) / 2, to.x - turn), down = ty > y ? r2 : -r2; // rounded corners
  $("lines").insertAdjacentHTML("beforeend", `<path class="${cls}" pathLength="1" d="${from}H${turn - r2}q${r2} 0 ${r2} ${down}V${ty - down}q0 ${down} ${r2} ${down}H${to.x}"/>`);
}

function pickClue(s) {
  const form = $("ask");
  $("parts").innerHTML = inOrder(s).map(n => `<label><input type="radio" name="clue" value="${n.at}"><span>${esc(n.part)}</span></label>`).join("");
  let hover = null;
  redraw = () => {
    const at = hover || form.clue.value;
    $("msg").querySelectorAll(".mark").forEach(el => el.classList.remove("mark", "pick"));
    $("lines").innerHTML = "";
    if (!at) return;
    const el = region(at);
    el.classList.add("mark", "pick");
    if (!wide()) return;
    const o = $("sheet").getBoundingClientRect(), l = form.querySelector(`[value="${at}"]`).parentElement.getBoundingClientRect();
    line(el, { x: l.left - o.left - 2, y: l.top + l.height / 2 - o.top }, "pick");
  };
  form.onchange = () => {
    $("confirm").disabled = false; redraw();
    region(form.clue.value).scrollIntoView({ block: wide() ? "nearest" : "start", behavior: calm() ? "auto" : "smooth" });
  };
  form.querySelectorAll("label").forEach(l => {
    l.onmouseenter = () => { hover = l.firstElementChild.value; redraw(); };
    l.onmouseleave = () => { hover = null; redraw(); };
  });
  form.onsubmit = ev => { ev.preventDefault(); if (form.clue.value) finish(s, form.clue.value); };
}
// On small screens the pop-up covers the bottom, so the page ends that much lower
function fitSheet() { if ($("ask")) $("ask").parentElement.querySelector(".screen").style.setProperty("--sheet", $("ask").offsetHeight + 12 + "px"); }
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

const kind = n => n.good === null ? "neutral" : n.good ? "good" : "bad";

function explain(s) {
  const list = inOrder(s);
  $("notes").innerHTML = list.map((n, i) => `<li class="${kind(n)}"><b class="num">${i + 1}</b><p>${esc(n.text)}</p></li>`).join("");
  list.forEach((n, i) => { const el = region(n.at); el.classList.add("mark", kind(n)); el.dataset.n = i + 1; });

  redraw = () => {
    const sheet = $("sheet"), notes = [...$("notes").children];
    $("lines").innerHTML = ""; sheet.style.minHeight = "";
    notes.forEach(li => li.style.top = "");
    if (!wide()) return;
    const o = sheet.getBoundingClientRect();
    const known = sheet.querySelector(".known"); // sits above the notes
    const gap = 8, start = known.offsetTop + known.offsetHeight + gap, high = notes.map(li => li.offsetHeight);
    const at = list.map(n => { const r = [...region(n.at).getClientRects()].pop(); return (r.top + r.bottom) / 2 - o.top; });
    // Each note goes beside its part, or below the note before it
    let y = start;
    const tops = high.map((h, i) => { const top = Math.max(y, at[i] - 20); y = top + h + gap; return top; });
    // Then all of them move up as far as needed to stay on the screen
    const seen = innerHeight - $("tip").parentElement.offsetHeight - o.top - scrollY - gap;
    let end = Math.max(Math.min(sheet.offsetHeight - gap, seen), start + high.reduce((a, h) => a + h + gap, -gap));
    for (let i = high.length - 1; i >= 0; i--) { tops[i] = Math.min(tops[i], end - high[i]); end = tops[i] - gap; }
    notes.forEach((li, i) => {
      li.style.top = tops[i] + "px";
      // Lines that go down leave the gap in one order and lines that go up in the other, so they never cross
      const lane = tops[i] + 20 > at[i] ? notes.length - i : i + 1;
      line(region(list[i].at), { x: li.getBoundingClientRect().left - o.left - 2, y: tops[i] + 20 }, kind(list[i]), lane);
    });
    sheet.style.minHeight = tops.at(-1) + high.at(-1) + gap + "px";
    notes.forEach((li, i) => li.classList.contains("on") && $("lines").children[i]?.classList.add("on"));
  };
  redraw();
  pageNotes(list);
  if (fresh === s) playNotes(list);
  fresh = null;
}

/* Small screens show one note at a time above the Next button, and the page moves to the part it is about.
   The advice is the last card. Wide screens show everything, so there "turn" changes nothing. */
function pageNotes(list) {
  const cards = [...$("notes").children, $("tip")], marks = list.map(n => region(n.at)), sheet = $("sheet");
  let at = 0;
  const show = (i, move = true) => {
    at = i;
    [cards, marks].forEach(set => set.forEach((e, k) => e.classList.toggle("turn", k === i)));
    if ($("more") && !wide()) {
      $("prev").hidden = !i;
      $("more").hidden = i === cards.length - 1;
      $("more").textContent = i === cards.length - 2 ? "What to do" : "Next note";
    }
    if (!move || wide() || !marks[i]) return;
    const m = marks[i].getBoundingClientRect(), c = cards[i].getBoundingClientRect();
    const low = c.left > m.right ? innerHeight - 70 : c.top; // on its side, a phone has the note beside the message
    window.scrollBy({ top: m.top + m.height / 2 - (low + 60) / 2, behavior: calm() ? "auto" : "smooth" });
  };
  show(0, false);
  // On a very short screen the result fills the view, so give time to read it, then move to the first part
  setTimeout(() => { if (sheet.isConnected && !at && !scrollY && marks[0].getBoundingClientRect().top > innerHeight - 70) show(0); }, 3000);
  if ($("more")) { $("more").onclick = () => show(at + 1); $("prev").onclick = () => show(at - 1); return; }
  // The guide has no buttons here, so the notes change by themselves
  const turn = () => {
    if (!sheet.isConnected || wide() || at === list.length - 1) return;
    show(at + 1);
    window.dispatchEvent(new Event("resize")); // the guide's frame follows
    setTimeout(turn, 2200);
  };
  if (!calm()) setTimeout(turn, 2600);
}

/* Right after an answer on a wide screen, the four parts are explained one at a time: the box, the line, then the note.
   Notes further down wait until the player scrolls to them, and a button says how many are left. */
let fresh = null;
function playNotes(list) {
  const sheet = $("sheet"), notes = [...$("notes").children], marks = list.map(n => region(n.at)), seen = new Set();
  let busy = true;
  if (!calm()) sheet.classList.add("playing");
  if (!wide()) return marks.forEach((m, i) => setTimeout(() => m.classList.add("on"), 300 + i * 300));
  const next = () => {
    if (!sheet.isConnected) return; // the player has moved on
    const i = notes.findIndex((li, k) => seen.has(li) && !li.classList.contains("on"));
    busy = i >= 0;
    if (!busy) return;
    [marks[i], notes[i], $("lines").children[i]].forEach(e => e && e.classList.add("on"));
    setTimeout(next, 750);
  };
  const eye = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { seen.add(e.target); eye.unobserve(e.target); } });
    if (!busy) next();
    const left = notes.length - seen.size;
    if (!$("more")) return; // the guide has no bar
    $("more").hidden = !left;
    $("more").innerHTML = `${left} ${left === 1 ? "note" : "notes"} below${icon("back")}`;
  }, { threshold: .5, rootMargin: "0px 0px -70px 0px" }); // 70px: the bar with the Next button
  if ($("more")) $("more").onclick = () => notes.find(li => !seen.has(li))?.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" });
  notes.forEach(li => eye.observe(li));
  setTimeout(next, 600);
}

new ResizeObserver(() => { fitSheet(); if (redraw) redraw(); }).observe($("panel"));
window.addEventListener("scroll", () => { if (redraw && $("confirm")) redraw(); }, { passive: true });

/* ---------- Inspecting: links never open, they only show their address ---------- */

let hoverTimer = 0;
const look = () => { if (shown) state.looked[shown.id] = true; };
const goesText = el => el.dataset.file ? "Full file name: " + el.dataset.file : "Goes to: " + el.dataset.goes;

function reveal(el) {
  if (el.nextElementSibling?.matches(".goes")) return el.nextElementSibling.remove();
  const out = document.createElement("span");
  out.className = "goes"; out.setAttribute("role", "status"); out.textContent = goesText(el);
  el.after(out);
}
function toggle(b, open = $(b.dataset.toggle).hidden) {
  $(b.dataset.toggle).hidden = !open;
  b.setAttribute("aria-expanded", open);
}
function openEverything() {
  $("msg").querySelectorAll("[data-toggle]").forEach(b => toggle(b, true));
  // A link that already shows its whole address doesn't need it repeated
  $("msg").querySelectorAll("[data-goes],[data-file]").forEach(el => el.dataset.goes?.endsWith(el.textContent.trim()) || reveal(el));
}
const inspectable = ev => ev.target.closest?.("[data-goes],[data-file]");

$("panel").addEventListener("mouseover", ev => {
  const el = inspectable(ev);
  clearTimeout(hoverTimer);
  $("status").hidden = !el;
  if (el) { $("status").textContent = goesText(el); hoverTimer = setTimeout(look, 400); }
});
$("panel").addEventListener("mouseleave", () => { clearTimeout(hoverTimer); $("status").hidden = true; });
$("panel").addEventListener("click", ev => {
  const el = inspectable(ev), t = ev.target.closest("[data-toggle]");
  if (!el && !t) return;
  look();
  el ? reveal(el) : toggle(t);
  if (redraw) redraw();
});

/* ---------- Results ---------- */

function showResults() {
  const all = required.flatMap(listOf), warm = listOf(required[0]), final = listOf(required.at(-1));
  const phish = all.filter(s => s.isPhishing), legit = all.filter(s => !s.isPhishing);
  const p = count(phish), l = count(legit), w = count(warm), f = count(final), score = p + l;
  const left = money(), scams = (phish.length - p) * WALLET.scam, doubts = (legit.length - l) * WALLET.doubt;
  const cost = scams && doubts ? `Scams took ${peso(scams)}, and doubting real messages cost ${peso(doubts)}.`
    : scams ? `Scams took ${peso(scams)}.` : doubts ? `Doubting real messages cost ${peso(doubts)}.` : "No scam got a single peso from you.";
  const missed = all.filter(s => !correct(s)), week = missed.filter(s => roundOf(s).app), threats = [...new Set(missed.map(s => s.threat).filter(Boolean))];
  const secs = Math.round(Object.values(state.time).reduce((a, b) => a + b, 0) / 1000), time = `${Math.floor(secs / 60)}m ${secs % 60}s`;

  const advice = !missed.length ? "You read every message correctly. Keep checking, even when you feel sure."
    : p < phish.length && l < legit.length ? "Some scams got past you, and you doubted some real messages. Check who sent it and where the link goes first."
    : p < phish.length ? "Some scams got past you. Before you act on a message, check who sent it and where the link goes."
    : "You caught every scam but doubted some real messages. If you expected it and the address is right, it's usually fine.";
  const change = f > w ? "You did better at the end of the week than at the start."
    : f < w ? "The last four were harder for you than the first four. Look at the ones you missed."
    : w === warm.length ? "You got all four right both times." : "Same score both times. Look at the ones you missed.";

  const text = `Phish on the Spot\nNickname: ${state.name}\nAge group: ${state.age}\nScore: ${score}/${all.length}\nWallet: ${left}/${WALLET.start}\nWarm-up: ${w}/${warm.length}\nFinal challenge: ${f}/${final.length}\nPhishing caught: ${p}/${phish.length}\nLegit recognized: ${l}/${legit.length}\nStrongest clue picked: ${count(all, s => correct(s) && answerOf(s).clue === s.best)}/${all.length}\nWrong, Monday to Friday: ${required.filter(r => r.app).map(r => `${r.title} ${wrongIn(r.app)}/6`).join(", ")}\nReading time: ${time}\nAttempt: ${state.attempt}\nTest order: ${state.order}\nAnswers: ${SCENARIOS.filter(s => all.includes(s)).map(s => correct(s) ? "Y" : "N").join("")}`;
  const row = (name, list) => `<li><span>${name}</span><span class="pips" aria-hidden="true">${list.map((s, i) => `<i class="${i < count(list) ? "on" : ""}"></i>`).join("")}</span><b>${count(list)} of ${list.length}</b></li>`;
  const bonus = ROUNDS.find(r => r.bonus);

  $("panel").innerHTML = `<section class="results">
    <h1>${esc(state.name)}, you got ${score} of ${all.length} right</h1>
    <p id="saved" role="status" hidden></p>
    <div class="purse"><p><b>${peso(left)}</b> of ${peso(WALLET.start)} left</p><i><i style="width:${left / WALLET.start * 100}%"></i></i>
      <p>${cost} Sunday and Friday are counted now too.</p></div>
    <p>${advice}</p>
    <ul class="growth">${row("Warm-up", warm)}${row("Final challenge", final)}</ul>
    <p>${change}</p>
    <dl class="split"><div><dt>Phishing caught</dt><dd>${p} of ${phish.length}</dd></div>
      <div><dt>Legit recognized</dt><dd>${l} of ${legit.length}</dd></div></dl>
    ${threats.length ? `<h2>Scams that got past you</h2><p>${threats.join(", ")}</p>` : ""}
    <h2>Your Sunday and Friday answers</h2>
    <p>Open each one to see why it was phishing or legit.</p>
    <div class="tests">${[required[0], required.at(-1)].map(r => `<div><h3>${r.day}</h3><ul class="again">${listOf(r).map(s =>
      `<li><a href="#m/${s.id}">${esc(s.title)}</a>${badge(s)}</li>`).join("")}</ul></div>`).join("")}</div>
    ${week.length ? `<h2>Missed during the week</h2><ul class="again">${week.map(s =>
      `<li><a href="#m/${s.id}">${esc(s.title)}</a><span>It was ${s.isPhishing ? "phishing" : "legit"}</span></li>`).join("")}</ul>` : ""}
    <div id="mine"><h2>Your result as text</h2>
      <textarea id="code" readonly rows="17" aria-label="Your result">${esc(text)}</textarea>
      <button class="btn" id="copy">Copy my result</button></div>
    <div class="acts"><a class="btn ghost" href="#day/${bonus.id}">${roundDone(bonus) ? "Review bonus emails" : `Try ${listOf(bonus).length} bonus emails`}</a><button class="btn ghost" id="replay">Play again</button></div>
  </section>`;

  $("copy").onclick = async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(text); }
    catch { $("code").select(); ok = document.execCommand("copy"); }
    $("copy").textContent = ok ? "Copied" : "Select the text above and copy it";
  };
  $("replay").onclick = () => { newGame(state.name, { age: state.age, agree: state.agree }); onward(); };
}

/* ---------- Start ---------- */

function newGame(name, about) { // about: the start page's other answers
  const attempt = state?.name === name ? state.attempt + 1 : 1;
  clock(null);
  const id = crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2); // tells one game from another in the Sheet
  state = { id, name, ...about, start: Date.now(), attempt, order: Math.random() < .5 ? "AB" : "BA", answers: {}, time: {}, looked: {}, end: 0 };
  shownMoney = WALLET.start;
  save();
}

const NEEDED = { name: "Enter a nickname.", age: "Choose your age group." };
function filled(id) {
  const ok = !!$(id).value.trim();
  $(id).setAttribute("aria-invalid", !ok);
  $(id + "Error").textContent = ok ? "" : NEEDED[id];
  return ok;
}
// A message goes away as soon as its question is answered
Object.keys(NEEDED).forEach(id => $(id).oninput = () => { if ($(id).ariaInvalid === "true") filled(id); });

// Results of players under 18 are never saved, because that would need a parent's permission
$("age").onchange = () => {
  const minor = $("age").value === "Under 18";
  if (minor) $("agree").checked = false;
  $("agree").parentElement.hidden = minor;
  $("minor").hidden = !minor;
};

$("startForm").onsubmit = ev => {
  ev.preventDefault();
  const empty = Object.keys(NEEDED).filter(id => !filled(id));
  if (empty.length) return $(empty[0]).focus();
  newGame($("name").value.trim(), { age: $("age").value, agree: $("agree").checked });
  Guide.start("day/" + ROUNDS[0].id);
};
$("resume").onclick = onward;
$("help").onclick = () => Guide.start(location.hash.slice(1));
window.addEventListener("hashchange", route);
document.addEventListener("visibilitychange", () => { if (state) { clock(shown); save(); } });
document.addEventListener("DOMContentLoaded", route);
