/* The change from one day to the next: the moon sets, the sun rises,
   and the envelope travels along the week to its next stop. */
const Morning = (() => {
  let box = null, timer = 0;

  function play(r) {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return; // the day card says the same thing
    stop();
    const days = ROUNDS.filter(x => !x.bonus), n = days.indexOf(r), last = days[n - 1];
    box = document.createElement("div");
    box.className = "morning";
    box.innerHTML = `
      <div class="stars" aria-hidden="true"></div>
      <div class="orbit" aria-hidden="true"><i class="moon"></i><i class="sun"></i></div>
      <div class="news" role="status"><p class="was">${last ? `${last.day} is done` : "Your week starts now"}</p>
        <p class="now"><b>${r.day}</b><span>${r.title}</span></p></div>
      <div class="ground"><ol style="--from:${last ? n - 1 : -.4};--to:${n}">
        ${days.map((d, i) => `<li class="${i < n ? "past" : i === n ? "today" : ""}"><b>${d.day.slice(0, 3)}</b><span>${d.short}</span></li>`).join("")}
        <li class="mover" aria-hidden="true"><svg class="ic"><use href="#i-mail"/></svg></li></ol>
        <button class="textbtn">Skip</button></div>`;
    document.body.append(box);
    $("game").inert = true;
    box.onclick = stop;
    box.querySelector("button").focus({ preventScroll: true });
    timer = setTimeout(stop, 3400); // the length of the animation in morning.css
  }

  function stop() {
    if (!box) return;
    clearTimeout(timer);
    box.remove(); box = null;
    $("game").inert = false;
    if ($("open")) $("open").focus({ preventScroll: true });
  }
  return { play, stop };
})();
