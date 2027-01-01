/* Saves each player's result to the group's Google Sheet.
   Nothing is sent unless the player ticked the box on the start page.
   A player's row is added after Sunday and updated after every day, so unfinished games are counted too.
   The script inside the Sheet is tools/sheet/Code.gs. Setup steps are in docs/google-sheet.md. */
const Sheet = (() => {
  const config = { url: "https://script.google.com/macros/s/AKfycbyhowb2X0fmPBZa0f1WITDeDqpjKNWqMj2KvXHNeITfLlEFK6ZYIEeI10G9TveE66uT/exec" }; // the web app address from Apps Script. While it is empty, nothing is sent.
  let sending = false, failed = false;
  const daysDone = () => required.filter(roundDone).length;
  const on = () => !!(config.url && state?.agree && state.id);

  // The names on the left are the column titles in the Sheet
  function row() {
    const all = required.flatMap(listOf), warm = listOf(required[0]), final = listOf(required.at(-1));
    const out = {
      "ID": state.id,
      "Nickname": state.name,
      "Age group": state.age,
      "Attempt": state.attempt,
      "Test order": state.order,
      "Started": state.start,
      "Days finished": daysDone(),
      "Finished": current() ? "No" : "Yes",
      "Reading seconds": Math.round(Object.values(state.time).reduce((a, b) => a + b, 0) / 1000),
      "Looked closer": count(all, s => finished(s) && answerOf(s).checked)
    };
    if (roundDone(required[0])) out["Warm-up (of 4)"] = count(warm);
    if (!current()) Object.assign(out, {
      "Final (of 4)": count(final),
      "Change": count(final) - count(warm),
      "Score (of 28)": count(all),
      "Phishing caught (of 15)": count(all, s => s.isPhishing && correct(s)),
      "Legit recognized (of 13)": count(all, s => !s.isPhishing && correct(s)),
      "Strongest clue (of 28)": count(all, s => correct(s) && answerOf(s).clue === s.best),
      "Wallet left": money()
    });
    if (!current()) required.filter(r => r.app).forEach(r => out[r.title + " wrong (of 6)"] = wrongIn(r.app));
    all.filter(finished).forEach(s => out[s.id] = correct(s) ? 1 : 0);
    return out;
  }

  async function sync() {
    show();
    const game = state, days = game ? daysDone() : 0;
    if (!on() || sending || !days || game.saved === days) return;
    sending = true; failed = false; show();
    try {
      // Sent as plain text because Apps Script can't answer the extra check browsers make for JSON.
      // "keepalive" lets it finish even if the player closes the page right away.
      const res = await fetch(config.url, { method: "POST", body: JSON.stringify(row()), keepalive: true, signal: AbortSignal.timeout(25000) });
      if (!(await res.json()).ok) throw 0;
      game.saved = days;
      if (state === game) save();
    } catch { failed = true; }
    sending = false; show();
    if (!failed && state && daysDone() !== state.saved) sync(); // another day ended while this was sending
  }

  // The results page says whether the result was saved. The text to copy is only needed when it wasn't.
  function show() {
    const box = document.getElementById("saved");
    if (!box) return;
    const done = on() && state.saved === daysDone();
    $("mine").hidden = done || (on() && !failed);
    box.hidden = !on();
    box.className = done ? "ok" : failed ? "no" : "";
    box.innerHTML = done ? "✓ Your result is saved. Thank you for taking part!"
      : failed ? `Your result isn't saved yet. Check your internet connection. <button class="btn small" id="again">Try again</button>`
      : "Saving your result…";
    if ($("again")) $("again").onclick = sync;
  }

  window.addEventListener("online", sync);
  return { sync, row, config };
})();
