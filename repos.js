(() => {
  const ORG = "omerongus";
  const HIDDEN = [`${ORG}.github.io`, ".github"]; // repos que no son juegos
  const box = document.getElementById("repos");

  const el = (tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };
  const link = (text, href) => {
    const a = el("a", text);
    a.href = href;
    return a;
  };

  function card(repo) {
    const li = document.createElement("li");
    li.append(el("h3", repo.name));
    if (repo.description) li.append(el("p", repo.description));
    if (/^https?:\/\//.test(repo.homepage || "")) li.append(link(TEXT.play, repo.homepage), " ");
    li.append(link(TEXT.code, repo.html_url));
    return li;
  }

  fetch(`https://api.github.com/orgs/${ORG}/repos?per_page=100&sort=pushed`)
    .then(res => {
      if (!res.ok) throw new Error(res.status);
      return res.json();
    })
    .then(all => {
      const repos = all.filter(r => !r.fork && !HIDDEN.includes(r.name));
      if (!repos.length) return box.replaceChildren(el("p", TEXT.empty));
      const ul = document.createElement("ul");
      ul.append(...repos.map(card));
      box.replaceChildren(ul);
    })
    .catch(() => box.replaceChildren(el("p", TEXT.error)));
})();
