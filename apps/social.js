/* Connectly: the list of chats, and an open chat with the profile of whoever sent it */
APPS.social = (() => {
  // Avatar colour, then the cover picture: background, shape colour, shape. A new account has no cover.
  const LOOK = {
    "social-01": ["#a34a00", "#5e2f0c", "#c98a3c", "M60 18h26v8H60zM170 52h30v8h-30zM250 14h10v24h-10zM350 60h28v8h-28zM430 20h30v8h-30zM540 44h10v26h-10zM620 14h28v8h-28zM720 54h30v8h-30zM110 66h10v20h-10z"],
    "social-02": ["#0b6b5d", "#29505a", "#16343c", "M0 90V66L130 26l90 34L370 8l130 56 110-30 190 40v16z"],
    "social-03": ["#5c6370"],
    "social-04": ["#3b5a9a", "#2d4270", "#7f97c9", "M280 90V44H520v46h-20V54h-22v36h-20V54h-22v36h-20V54h-32v36h-20V54h-22v36h-20V54h-22v36zM270 38L400 6l130 32zM60 90V58h170v32zM570 90V58h170v32z"],
    "social-06": ["#1f5fa8"],
    "social-07": ["#8a5a12", "#4d4429", "#7a6a3a", "M0 90V60L160 30l120 36L420 20l150 44 110-24 120 30v20z"],
    "social-05": ["#8e4a9e", "#5a3a66", "#8d6a9a", "M0 90V50q50-34 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0v40z"]
  };
  const ICONS = {
    date: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
    people: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6M18 14.500c2 .8 3.500 2.500 3.500 5.500",
    place: "M12 21c-4-5-6-8-6-11a6 6 0 0 1 12 0c0 3-2 6-6 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
    work: "M3 8h18v12H3zM9 8V4h6v4M3 13h18",
    school: "M2 9l10-5 10 5-10 5zM6 11.500V17c3 2.500 9 2.500 12 0v-5.500",
    globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18",
    check: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.500l3 3 5-6.500",
    minus: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12h8"
  };
  const svg = n => `<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="${ICONS[n]}"/></svg>`;
  const face = s => `<span class="face ${s.evidence.page ? "page" : ""}" style="background:${LOOK[s.id][0]}" aria-hidden="true">${esc(s.evidence.name[0])}</span>`;
  const at = x => x ? ` data-m="${x}"` : "";

  function cover(s) {
    const [, back, shape, d] = LOOK[s.id];
    return `<div class="cover" aria-hidden="true"${back ? ` style="background:${back}"` : ""}>${d ? `<svg viewBox="0 0 800 90" preserveAspectRatio="xMidYMax slice"><path fill="${shape}" d="${d}"/></svg>` : ""}</div>`;
  }
  function previewOf(s) {
    const t = document.createElement("template");
    t.innerHTML = s.evidence.chat.at(-1).them;
    t.content.querySelectorAll("button").forEach(b => b.remove());
    return t.content.textContent.replace(/\s+/g, " ").trim();
  }
  const turn = (s, c) => c.day ? `<li class="day"><span${at(c.at)}>${c.day}</span></li>`
    : c.me ? `<li class="me"><div class="say">${c.me}</div></li>`
    : `<li>${face(s)}<div class="say">${c.them}</div></li>`;

  return {
    name: "Connectly", icon: "social", one: "message",
    home: list => `<h1 class="top">Messages</h1>
      <ul class="chats">${list.map(s => `<li><a href="#m/${s.id}">${face(s)}
        <span class="about"><b>${esc(s.evidence.name)}</b><span>${esc(previewOf(s))}</span></span>
        <span class="side"><time>${s.evidence.time}</time>${badge(s)}</span></a></li>`).join("")}</ul>`,
    open(s, list) {
      const e = s.evidence;
      return `${list.length > 1 ? `<nav class="rail" aria-label="Chats">${list.map(x =>
        `<a href="#m/${x.id}"${x === s ? ` aria-current="page"` : ""}>${face(x)}<span>${esc(x.evidence.short)}</span></a>`).join("")}</nav>` : ""}
      <section class="profile">
        ${cover(s)}
        <div class="card">${face(s)}
          <h1><span data-m="name">${esc(e.name)}</span></h1>
          <p>${e.kind}</p>
          <button class="view" data-toggle="facts" aria-expanded="false" aria-controls="facts">View profile <i aria-hidden="true"></i></button>
          <ul id="facts" hidden>${e.facts.map(([i, text, a]) => `<li><span${at(a)}>${svg(i)}${esc(text)}</span></li>`).join("")}</ul>
        </div>
      </section>
      <ol class="talk">${e.chat.map(c => turn(s, c)).join("")}</ol>`;
    }
  };
})();
