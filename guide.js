/* How to play: a tour over a practice email. The page behind is blurred except the part being explained.
   A pointer acts out the steps that have a demo. With reduced motion on, only the result is shown. */
const Guide = (() => {
  const you = () => state ? esc(state.name) : "Player";
  // step: which stage of the practice email to show behind the tour. at: what to leave clear
  // both: also clear on wide screens, where boxes and lines join the message to the descriptions
  // demo: what the pointer does. anim: which animation in guide.css to play
  const STEPS = [
    { step: "ask", text: () => `<b>Hi ${you()}!</b> You'll play one school week. Every day brings messages, and some of them are scams. Let's try one that doesn't count.` },
    { step: "ask", at: "#ask .known", text: "<b>Read this first.</b> It's what you already know, such as what you were expecting." },
    { step: "ask", at: "#msg .sender>div,#details", demo: openSender, text: "<b>Look closer.</b> Press “to me” to see the sender's full address." },
    { step: "ask", at: "#msg [data-goes],#msg .goes", demo: checkLink, text: "<b>Check links and files.</b> Point at one or tap it to see where it really goes. Nothing here can harm your device." },
    { step: "ask", at: "#ask .pick", demo: decide, text: "<b>Then decide.</b> Your first answer is final. There's no timer, so take your time." },
    { step: "clue", at: "#ask", both: "#details,#msg .body", demo: chooseClue, anim: "clue", text: "<b>Choose the clue that helped you most.</b> The message shows a box around the part you choose." },
    { step: "review", at: "#notes li", both: "#details,#msg .body", text: "<b>Learn why.</b> Green is a good sign, red is a warning, and gray proves nothing by itself." },
    { step: "review", at: ".wallet", anim: "wallet", text: () => `<b>Guard your wallet.</b> You start with ${peso(WALLET.start)}. A scam that gets past you takes ${peso(WALLET.scam)}. Doubting a real message costs ${peso(WALLET.doubt)}.` },
    { step: "review", at: "#week", anim: "week", text: "<b>This is your week.</b> Sunday and Friday are short tests, so their answers wait until the end." },
    { step: "review", at: "#help", anim: "help", text: "<b>Lost or not sure what to do?</b> Press this <b>?</b> button anytime to see this guide again." }
  ];
  const ANSWERS = { ask: null, clue: { phish: false }, review: { phish: false, clue: "from" } };
  let i = 0, after = "", box = null, run = 0;

  /* ---------- The pointer ---------- */

  // Waits, then carries on only if the player is still on the same step
  const wait = ms => { const mine = run; return new Promise(ok => calm() ? ok() : setTimeout(() => mine === run && ok(), ms)); };

  async function point(el) {
    const c = box.querySelector(".pointer"), r = el.getBoundingClientRect();
    c.style.transform = `translate(${r.left + Math.min(r.width / 2, 60)}px,${r.top + r.height / 2}px)`;
    c.classList.add("on");
    await wait(750);
  }
  async function tap(el) {
    await point(el);
    const c = box.querySelector(".pointer");
    c.classList.remove("tap"); void c.offsetWidth; c.classList.add("tap");
    await wait(220);
  }
  async function openSender() { await tap($("tome")); toggle($("tome"), true); place(); }
  async function checkLink() { const a = $("msg").querySelector("[data-goes]"); await tap(a); reveal(a); place(); }
  async function decide() { const [phishing, legit] = $("ask").querySelectorAll("[data-answer]"); await point(phishing); await wait(250); await tap(legit); }
  async function chooseClue() {
    const choice = $("ask").querySelector("[value=from]");
    await tap(choice.parentElement);
    choice.checked = true; $("confirm").disabled = false; redraw();
  }

  /* ---------- The tour ---------- */

  function start(returnTo) {
    if (box) return;
    after = returnTo; i = 0; practice = null;
    box = document.createElement("div");
    box.className = "guide";
    box.innerHTML = `<i></i><u></u>
      <div class="bubble" role="dialog" aria-modal="true" aria-label="How to play" tabindex="-1">
        <p aria-live="polite"></p>
        <div><span></span><button class="textbtn" data-do="skip">Skip</button><button class="btn ghost" data-do="back">Back</button><button class="btn" data-do="next">Next</button></div>
      </div>
      <svg class="pointer" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="15"/><path d="M24 24v19l5-5 3.500 7.500 4-2L33 36.500h7z"/></svg>`;
    document.body.append(box);
    $("start").inert = $("game").inert = true;
    box.onclick = ev => { const d = ev.target.dataset.do; if (d === "next") move(1); if (d === "back") move(-1); if (d === "skip") end(); };
    box.onkeydown = ev => {
      if (ev.key === "Escape") end();
      if (ev.key === "ArrowRight") move(1);
      if (ev.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("resize", place);
    window.addEventListener("hashchange", left);
    if (location.hash === "#practice") { route(); show(); } else location.hash = "practice";
  }

  // The first hashchange arrives at the practice email. Any later one means the player pressed Back.
  function left() { location.hash === "#practice" ? show() : box && end(true); }

  function move(by) {
    if (i + by >= STEPS.length) return end();
    i = Math.max(0, i + by); show();
  }

  async function show() {
    const s = STEPS[i];
    run++;
    document.body.dataset.tour = s.anim || "";
    box.querySelector(".pointer").classList.remove("on", "tap");
    practice = ANSWERS[s.step] && { ...ANSWERS[s.step] };
    if (s.step === "review" && s.both) fresh = PRACTICE; // plays the explanation
    route();
    box.querySelector("p").innerHTML = typeof s.text === "function" ? s.text() : s.text;
    box.querySelector("span").textContent = `${i + 1} of ${STEPS.length}`;
    box.querySelector("[data-do=back]").hidden = !i;
    box.querySelector("[data-do=skip]").hidden = i === STEPS.length - 1;
    box.querySelector("[data-do=next]").textContent = i === STEPS.length - 1 ? "Start playing" : "Next";
    const els = targets(), last = els.at(-1);
    if (last) {
      window.scrollTo(0, 0);
      const top = els[0].getBoundingClientRect().top, bottom = last.getBoundingClientRect().bottom;
      if (getComputedStyle(last.closest(".ask,.gamebar") || last).position !== "fixed" && bottom > innerHeight) window.scrollTo(0, Math.min(top - 80, bottom - innerHeight + 40));
    }
    place();
    box.querySelector("[data-do=next]").focus({ preventScroll: true });
    if (s.demo) { await wait(500); await s.demo(); }
  }

  const targets = () => {
    const s = STEPS[i], all = q => q ? [...document.querySelectorAll(q)].filter(e => e.offsetWidth) : [];
    return [...(s.both && wide() ? all(s.both) : []), ...all(s.at)];
  };

  function place() {
    const veil = box.querySelector("i"), ring = box.querySelector("u"), bubble = box.querySelector(".bubble");
    const W = innerWidth, H = innerHeight, els = targets();
    // The veil covers the page except this rectangle. The ring outlines it.
    const clear = (x, y, x2, y2) => {
      veil.style.clipPath = `polygon(evenodd,0px 0px,${W}px 0px,${W}px ${H}px,0px ${H}px,0px 0px,${x}px ${y}px,${x2}px ${y}px,${x2}px ${y2}px,${x}px ${y2}px,${x}px ${y}px)`;
      ring.style.cssText = `left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px;opacity:${x2 > x ? 1 : 0}`;
    };
    if (!els.length) {
      clear(W / 2, H / 2, W / 2, H / 2);
      bubble.style.cssText = `left:${(W - bubble.offsetWidth) / 2}px;top:${(H - bubble.offsetHeight) / 2}px`;
      return;
    }
    const rs = els.map(p => p.getBoundingClientRect()), padX = STEPS[i].both && wide() ? 26 : 8, padY = Math.min(padX, 14);
    const x = Math.max(0, Math.min(...rs.map(r => r.left)) - padX), y = Math.max(0, Math.min(...rs.map(r => r.top)) - padY);
    const x2 = Math.min(W, Math.max(...rs.map(r => r.right)) + padX), y2 = Math.min(H, Math.max(...rs.map(r => r.bottom)) + padY);
    clear(x, y, x2, y2);

    const askLeft = $("ask") && wide() ? $("ask").getBoundingClientRect().left : W; // never cover the answer pop-up
    const bw = bubble.offsetWidth, bh = bubble.offsetHeight, gap = 18;
    const clampX = v => Math.max(12, Math.min(v, W - bw - 12)), clampY = v => Math.max(12, Math.min(v, H - bh - 12));
    const [bx, by] = x - bw - gap >= 12 ? [x - bw - gap, clampY((y + y2 - bh) / 2)]
      : y2 + gap + bh <= H - 12 ? [clampX((x + x2 - bw) / 2), y2 + gap]
      : y - gap - bh >= 12 ? [clampX((x + x2 - bw) / 2), y - gap - bh]
      : x2 + gap + bw <= W - 12 ? [x2 + gap, clampY((y + y2 - bh) / 2)]
      : [clampX(Math.min((x + x2 - bw) / 2, askLeft - bw - 16)), H - bh - 12];
    bubble.style.cssText = `left:${bx}px;top:${by}px`;
  }

  function end(already) {
    window.removeEventListener("resize", place);
    window.removeEventListener("hashchange", left);
    run++; delete document.body.dataset.tour;
    box.remove(); box = null; practice = null;
    $("start").inert = $("game").inert = false;
    if (already !== true) go(after && after !== "practice" ? after : "day");
  }
  return { start };
})();
