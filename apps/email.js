/* SpotMail: the inbox and an open email */
APPS.email = (() => {
  const COLORS = ["#0b57d0", "#8e4a9e", "#9a5200", "#0b6b5d", "#a03c5a", "#4f5b93"];
  // Scenery so the inbox looks lived in. These can't be opened.
  const OLD = [
    ["Pacific State Library", "Your book is due next week", 2],
    ["Ana Cruz", "Notes from Friday's lecture", 3],
    ["Guhit", "Three brushes to try this month", 5]
  ];
  const color = s => COLORS[[...s.id].reduce((n, c) => n + c.charCodeAt(0), 0) % COLORS.length];

  function dateOf(e, long) {
    if (!e.daysAgo) return long ? "Today, " + e.time : e.time;
    const d = new Date(); d.setDate(d.getDate() - e.daysAgo);
    const day = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return long ? `${day}, ${e.time}` : day;
  }
  function previewOf(s) {
    const t = document.createElement("template");
    t.innerHTML = fill(s.evidence.body).replace(/<(p|td|br)/g, " <$1");
    return t.content.textContent.replace(/\s+/g, " ").trim().slice(0, 140);
  }

  return {
    name: "SpotMail", icon: "mail", one: "email",
    home: list => `<h1 class="tab">Inbox</h1>
      <ul class="rows">${list.map(s => `<li class="${finished(s) ? "read" : ""}"><a href="#m/${s.id}">
          <span class="who">${esc(s.evidence.name)}</span>
          <span class="what"><b>${esc(s.evidence.subject)}</b> ${esc(previewOf(s))}</span>
          ${badge(s)}<time>${dateOf(s.evidence)}</time></a></li>`).join("")}</ul>
      <h2 class="tab">Already read</h2>
      <ul class="rows old">${OLD.map(([who, what, daysAgo]) => `<li><div><span class="who">${who}</span><span class="what">${what}</span><time>${dateOf({ daysAgo })}</time></div></li>`).join("")}</ul>`,
    open(s) {
      const e = s.evidence;
      return `<article class="mail">
        <h1><span data-m="subject">${esc(e.subject)}</span></h1>
        <div class="sender">
          <span class="avatar" style="background:${color(s)}" aria-hidden="true">${esc(e.name[0])}</span>
          <div><b>${esc(e.name)}</b>
            <button class="tome" id="tome" data-toggle="details" aria-expanded="false" aria-controls="details">to me <i aria-hidden="true"></i></button></div>
          <time>${dateOf(e, true)}</time>
        </div>
        <dl id="details" hidden>
          <dt>From</dt><dd><span data-m="from">${esc(e.address)}</span></dd>
          <dt>To</dt><dd>${esc(state.name)}</dd>
          <dt>Date</dt><dd>${dateOf(e, true)}</dd>
        </dl>
        <div class="body">${fill(e.body)}</div>
      </article>`;
    }
  };
})();
