/* How to play: a tour over a practice email. The page behind is blurred except the part being explained. */
const Guide = (() => {
  const you = () => state ? esc(state.name) : "Player";
  // step: which stage of the practice email to show behind the tour. at: what to leave clear
  // both: also clear on wide screens, where boxes and lines join the message to the descriptions
  const STEPS = [
    { step: "ask", text: () => `<b>Hi ${you()}!</b> You'll play one school week. Every day brings messages, and some of them are scams. Let's try one that doesn't count.` },
    { step: "ask", at: "#ask .known", text: "<b>Read this first.</b> It's what you already know, such as what you were expecting." },
    { step: "ask", at: "#msg .sender>div", text: "<b>Look closer.</b> Press “to me” to see the sender's full address." },
    { step: "ask", at: "#msg [data-goes]", text: "<b>Check links and files.</b> Point at one or tap it to see where it really goes. Nothing here can harm your device." },
    { step: "ask", at: "#ask .pick", text: "<b>Then decide.</b> Your first answer is final. There's no timer, so take your time." },
    { step: "clue", at: "#ask", both: "#details,#msg .body", pick: "from", text: "<b>Choose the clue that helped you most.</b> The message shows a box around the part you choose." },
    { step: "review", at: "#notes li", both: "#details,#msg .body", text: "<b>Learn why.</b> Green is a good sign, red is a warning, and gray proves nothing by itself." },
    { step: "review", at: "#week", text: "<b>This is your week.</b> Sunday and Friday are short tests, so their answers wait until the end." },
    { step: "review", at: "#help", text: "<b>Lost or not sure what to do?</b> Press this <b>?</b> button anytime to see this guide again." }
  ];
  const ANSWERS = { ask: null, clue: { phish: false }, review: { phish: false, clue: "from" } };
  let i = 0, after = "", box = null;

  function start(returnTo) {
    if (box) return;
    after = returnTo; i = 0; practice = null;
    box = document.createElement("div");
    box.className = "guide";
    box.innerHTML = `<i></i><i></i><i></i><i></i><u></u>
      <div class="bubble" role="dialog" aria-modal="true" aria-label="How to play" tabindex="-1">
        <p aria-live="polite"></p>
        <div><span></span><button class="textbtn" data-do="skip">Skip</button><button class="btn ghost" data-do="back">Back</button><button class="btn" data-do="next">Next</button></div>
      </div>`;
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

  function show() {
    const s = STEPS[i];
    practice = ANSWERS[s.step] && { ...ANSWERS[s.step] };
    route();
    if (s.pick) { $("ask").querySelector(`[value="${s.pick}"]`).checked = true; $("confirm").disabled = false; redraw(); }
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
  }

  const targets = () => {
    const s = STEPS[i], all = q => q ? [...document.querySelectorAll(q)] : [];
    return [...(s.both && wide() ? all(s.both) : []), ...all(s.at).slice(0, s.at === "#notes li" ? 4 : 1)];
  };

  function place() {
    const [top, left, right, bottom] = box.querySelectorAll("i"), ring = box.querySelector("u"), bubble = box.querySelector(".bubble");
    const W = innerWidth, H = innerHeight, els = targets();
    const set = (e, x, y, w, h) => e.style.cssText = `left:${x}px;top:${y}px;width:${Math.max(0, w)}px;height:${Math.max(0, h)}px`;
    if (!els.length) {
      set(top, 0, 0, W, H); [left, right, bottom].forEach(e => set(e, 0, 0, 0, 0)); ring.hidden = true;
      bubble.style.cssText = `left:${(W - bubble.offsetWidth) / 2}px;top:${(H - bubble.offsetHeight) / 2}px`;
      return;
    }
    const rs = els.map(p => p.getBoundingClientRect()), pad = STEPS[i].both && wide() ? 26 : 8;
    const x = Math.max(0, Math.min(...rs.map(r => r.left)) - pad), y = Math.max(0, Math.min(...rs.map(r => r.top)) - pad);
    const x2 = Math.min(W, Math.max(...rs.map(r => r.right)) + pad), y2 = Math.min(H, Math.max(...rs.map(r => r.bottom)) + pad);
    set(top, 0, 0, W, y); set(bottom, 0, y2, W, H - y2); set(left, 0, y, x, y2 - y); set(right, x2, y, W - x2, y2 - y);
    ring.hidden = false; set(ring, x, y, x2 - x, y2 - y);

    const bw = bubble.offsetWidth, bh = bubble.offsetHeight, gap = 18;
    const clampX = v => Math.max(12, Math.min(v, W - bw - 12)), clampY = v => Math.max(12, Math.min(v, H - bh - 12));
    const [bx, by] = x - bw - gap >= 12 ? [x - bw - gap, clampY((y + y2 - bh) / 2)]
      : y2 + gap + bh <= H - 12 ? [clampX((x + x2 - bw) / 2), y2 + gap]
      : y - gap - bh >= 12 ? [clampX((x + x2 - bw) / 2), y - gap - bh]
      : x2 + gap + bw <= W - 12 ? [x2 + gap, clampY((y + y2 - bh) / 2)]
      : [clampX((x + x2 - bw) / 2), H - bh - 12];
    bubble.style.cssText = `left:${bx}px;top:${by}px`;
  }

  function end(already) {
    window.removeEventListener("resize", place);
    window.removeEventListener("hashchange", left);
    box.remove(); box = null; practice = null;
    $("start").inert = $("game").inert = false;
    if (already !== true) go(after && after !== "practice" ? after : "day");
  }
  return { start };
})();
