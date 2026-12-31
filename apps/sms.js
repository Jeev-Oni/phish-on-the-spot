/* SpotText: the chat list and an open conversation */
APPS.sms = (() => {
  const COLORS = ["#1f6f8b", "#7a4b94", "#8a5a12", "#3d6b45", "#a03c5a"];
  // Scenery so the list looks lived in. These can't be opened.
  const OLD = [
    ["Mama", "Text me when you get to school.", "Mon"],
    ["Marco Santos", "Thanks! See you in class.", "Sun"],
    ["Pacific State Library", "Your book is due on Friday.", "Sat"]
  ];
  const PERSON = `<svg class="ic" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c.5-4 3.5-6 7.5-6s7 2 7.5 6"/></svg>`;

  // A bare phone number has no initial, so it gets the unknown-person picture
  const avatar = who => /^\d/.test(who) ? `<span class="face" aria-hidden="true">${PERSON}</span>`
    : `<span class="face" style="background:${COLORS[[...who].reduce((n, c) => n + c.charCodeAt(0), 0) % COLORS.length]}" aria-hidden="true">${esc(who[0])}</span>`;
  const row = (who, text, time, extra = "") =>
    `${avatar(who)}<span class="who">${esc(who)}</span><time>${time}</time><span class="last">${esc(text)}</span>${extra}`;

  function plain(html) {
    const t = document.createElement("template");
    t.innerHTML = fill(html).replace(/<br>/g, " ");
    return t.content.textContent;
  }

  // Two messages from one sender belong to one chat, so the second is drawn as part of the first
  const chats = (list, open) => `<ul>${list.map((s, i) => {
      const e = s.evidence, more = list[i - 1]?.evidence.sender === e.sender;
      return `<li class="${more ? "more" : ""} ${finished(s) ? "read" : ""}"><a href="#m/${s.id}"${s === open ? ` aria-current="page"` : ""}>${row(e.sender, plain(e.text), e.time, badge(s))}</a></li>`;
    }).join("")}</ul>
    <p class="label">Older chats</p>
    <ul class="old">${OLD.map(([who, text, day]) => `<li><div>${row(who, text, day)}</div></li>`).join("")}</ul>`;

  const bubble = (m, cls = "") => `<div class="bub ${cls}"><p>${fill(m.text)}</p><time>${m.time}</time></div>`;
  function thread(e) {
    const before = e.before || [];
    return `<p class="day">Today</p>${before.map(m => bubble(m, "seen")).join("")}
      ${before.length ? `<p class="new">New message</p>` : ""}${bubble(e, "latest")}`;
  }
  // Like any chat app, open at the newest message. On short phones the answer sheet would hide it.
  function showLatest() {
    const el = document.querySelector(".screen.sms .latest"), sheet = $("ask");
    if (!el || !sheet) return;
    if (innerWidth <= 1100) el.style.scrollMarginBottom = sheet.offsetHeight + 12 + "px";
    el.scrollIntoView({ block: "nearest" });
  }

  return {
    name: "SpotText", icon: "sms", one: "text",
    home: list => `<div class="desk"><section class="chats"><h1>Chats</h1>${chats(list)}</section>
      <div class="none">${icon("sms")}<p>Choose a chat to read it.</p></div></div>`,
    open(s, list) {
      if (!finished(s)) requestAnimationFrame(showLatest);
      return `${list.length > 1 ? `<nav class="chats" aria-label="Chats">${chats(list, s)}</nav>` : ""}
      <article class="talk">
        <header>${avatar(s.evidence.sender)}<h1><span data-m="from">${esc(s.evidence.sender)}</span></h1></header>
        <div class="thread">${thread(s.evidence)}</div>
      </article>`;
    }
  };
})();
