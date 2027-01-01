/* SpotWeb: the open tabs, and a browser window with one page in it */
APPS.web = (() => {
  // Each site's name and its mark, drawn as simple lines
  const SITES = {
    movies: ["Movie pop-up", `<path d="M4 8h16v11H4zM4 8l3-4M9 8l3-4M14 8l3-4"/>`],
    shop: ["TindaHub", `<path d="M4 10h16l-1.500 10h-13zM8 10c0-7 8-7 8 0"/>`],
    school: ["Pacific State University", `<path d="M3 9c3-3 6-3 9 0s6 3 9 0M3 15c3-3 6-3 9 0s6 3 9 0"/>`],
    scan: ["PC Safety Alert", `<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8v5M12 16v.300"/>`],
    bank: ["LakbayBank", `<path d="M9 20l2-16M15 20L13 4M12 8v1M12 13v1.500M12 18v2M3 20h18"/>`]
  };
  const svg = d => `<svg class="ic" aria-hidden="true" viewBox="0 0 24 24">${d}</svg>`;
  const mark = s => `<i class="mk ${s.evidence.site}">${svg(SITES[s.evidence.site][1])}</i>`;
  const LOCK = svg(`<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>`);
  const NOLOCK = svg(`<path d="M12 4l9 16H3zM12 10v4.500M12 17v.300"/>`);

  // The site's header, then the page itself
  function page(s) {
    const e = s.evidence, name = SITES[e.site][0], body = fill(e.body);
    // The movie site behind the pop-up is scenery
    if (e.site === "movies") return `<div class="behind" aria-hidden="true"><b>Free movies</b>${"<i></i>".repeat(10)}</div><div class="card">${body}</div>`;
    return `<div class="brand">${mark(s)}<b>${name}</b>${e.signedIn ? `<span>Hi, ${esc(state.name)}</span>` : ""}</div><div class="card">${body}</div>`;
  }

  return {
    name: "SpotWeb", icon: "web", one: "page",
    home: list => `<h1>Your open tabs</h1>
      <ul class="tiles">${list.map(s => `<li><a href="#m/${s.id}">${mark(s)}
        <span><b>${esc(s.evidence.tab)}</b>${badge(s)}</span></a></li>`).join("")}</ul>`,
    open(s, list) {
      const e = s.evidence, safe = e.address.startsWith("https"), lock = safe ? LOCK : NOLOCK;
      return `<article class="win">
        <ul class="tabs" aria-label="Open tabs">${list.map(t => t === s
          ? `<li class="on"><span aria-current="page">${mark(t)}<b>${esc(t.evidence.tab)}</b></span></li>`
          : `<li><a href="#m/${t.id}" title="${esc(t.evidence.tab)}">${mark(t)}<b>${esc(t.evidence.tab)}</b></a></li>`).join("")}</ul>
        <div class="bar">
          <button data-toggle="conn" aria-expanded="false" aria-controls="conn" aria-label="About this connection" title="About this connection">${lock}<i class="more" aria-hidden="true"></i></button>
          <p class="addr">${e.address.replace("<span", "<wbr><span").replace(/(\w\/)(?=\w)/g, "$1<wbr>")}</p>
        </div>
        <div class="conn" id="conn" hidden><span data-m="lock">${lock}${safe ? "Connection is private" : "Connection is not private"}</span></div>
        <div class="site ${e.site}">${page(s)}</div>
      </article>`;
    }
  };
})();
