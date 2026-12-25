const views = ["intro", "projects", "publications", "patents", "recognitions", "contact"];
const projectAreas = ["xr", "generative", "imaging"];
const publicationAreas = ["hand-tracking", "text-to-3d", "reflection-removal", "low-light-imaging", "hdr", "other"];

function showView() {
  const [route, area] = location.hash.slice(1).split("/");
  const active = views.includes(route) ? route : "intro";
  views.forEach(id => { document.getElementById(id).hidden = id !== active; });
  document.querySelectorAll("[data-view]").forEach(link => {
    if (link.dataset.view === active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  document.title = active === "intro" ? "Green Rosh K S — Research Engineer" :
    `${active[0].toUpperCase() + active.slice(1)} — Green Rosh K S`;
  if (active === "projects" && projectAreas.includes(area)) {
    document.getElementById(`project-${area}`).scrollIntoView({ behavior: "instant" });
  } else if (active === "publications" && publicationAreas.includes(area)) {
    document.getElementById(`publication-${area}`).scrollIntoView({ behavior: "instant" });
  } else {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
}

const recognitions = [
  ["2nd globally", "NTIRE Multi-Frame HDR Challenge", "CVPR 2021", "Placed second in the international multi-frame high dynamic range imaging challenge."],
  ["Top 10", "NASSCOM AI Game Changers", "2023–2024", "Recognized among the top ten in the AI research category in India."],
  ["Silver & Merit", "Samsung Global Best Paper Awards", "2022 · 2019", "Received a Silver award in 2022 and a Merit award in 2019 for research papers."],
  ["Engineering honors", "Technical Excellence Awards", "Samsung Research India", "Received technical excellence awards for contributions to imaging and XR research."]
];

function renderRecognitions(id) {
  const container = document.getElementById(id);
  recognitions.forEach(([distinction, name, date, description]) => {
    const card = document.createElement("article");
    card.className = "recognition-card";
    const badge = document.createElement("span");
    badge.className = "recognition-badge";
    badge.textContent = distinction;
    const title = document.createElement("h3");
    title.textContent = name;
    const year = document.createElement("p");
    year.className = "recognition-date";
    year.textContent = date;
    const detail = document.createElement("p");
    detail.textContent = description;
    card.append(badge, title, year, detail);
    container.append(card);
  });
}

function renderRecords(items, listId, searchId, countId, kind) {
  const list = document.getElementById(listId);
  const search = document.getElementById(searchId);
  const count = document.getElementById(countId);
  function render() {
    const query = search.value.trim().toLowerCase();
    const matches = items.filter(item =>
      [item.title, item.authors, item.venue, item.number, item.year, item.status]
        .filter(Boolean).join(" ").toLowerCase().includes(query));
    list.replaceChildren();
    count.textContent = `${matches.length} / ${items.length} ${kind === "paper" ? "papers" : "records"}`;
    if (!matches.length) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "No matches. Try another search.";
      list.append(empty);
      return;
    }
    matches.forEach(item => {
      const card = document.createElement("article");
      card.className = "record";
      const year = document.createElement("span");
      year.className = "record-year";
      year.textContent = item.year;
      const content = document.createElement("div");
      const title = document.createElement("h2");
      title.textContent = item.title;
      const venue = document.createElement("p");
      venue.className = "venue";
      venue.textContent = item.venue || `${item.number} · ${item.status || "Granted"}`;
      content.append(title);
      if (kind === "paper") {
        const authors = document.createElement("p");
        authors.textContent = item.authors;
        content.append(authors);
      }
      content.append(venue);
      if (kind === "paper") {
        const summary = paperSummaries.find(([prefix]) => item.title.startsWith(prefix));
        if (summary) {
          const details = document.createElement("details");
          details.className = "paper-summary";
          const label = document.createElement("summary");
          label.textContent = "TL;DR";
          const text = document.createElement("p");
          text.textContent = summary[1];
          details.append(label, text);
          content.append(details);
        }
      }
      const links = document.createElement("div");
      links.className = "record-links";
      function addLink(url, label) {
        const link = document.createElement("a");
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = label;
        link.setAttribute("aria-label", `${label} — ${item.title} (opens in a new tab)`);
        links.append(link);
      }
      addLink(item.url, item.linkLabel || (kind === "paper" ? "View paper ↗" : "View record ↗"));
      if (item.project) addLink(item.project, "Code ↗");
      card.append(year, content, links);
      list.append(card);
    });
  }
  search.addEventListener("input", render);
  render();
}

function publicationArea(item) {
  if (/XPose:|EgoBlur:|SurfXR:|Posture Guided Human Action Recognition/.test(item.title)) return "hand-tracking";
  if (/HandDreamer|PHAF:|Self-Attention Decomposition/.test(item.title)) return "text-to-3d";
  if (/Reflection Removal|V-DESIRR/.test(item.title)) return "reflection-removal";
  if (/Fast Multi-Stage Motion-Compensated|Deep Multi-Stage Learning for HDR|NTIRE 2021 Challenge|Spatially Variant Laplacian/.test(item.title)) return "hdr";
  if (/IITMSAT/.test(item.title)) return "other";
  return "low-light-imaging";
}

function renderPublications() {
  const search = document.getElementById("paper-search");
  const count = document.getElementById("paper-count");
  const groups = {
    "hand-tracking": document.getElementById("paper-list-hand-tracking"),
    "text-to-3d": document.getElementById("paper-list-text-to-3d"),
    "reflection-removal": document.getElementById("paper-list-reflection-removal"),
    "low-light-imaging": document.getElementById("paper-list-low-light-imaging"),
    hdr: document.getElementById("paper-list-hdr"),
    other: document.getElementById("paper-list-other")
  };
  function render() {
    const query = search.value.trim().toLowerCase();
    const matches = publications.filter(item =>
      [item.title, item.authors, item.venue, item.year].filter(Boolean).join(" ").toLowerCase().includes(query));
    count.textContent = `${matches.length} / ${publications.length} papers`;
    Object.values(groups).forEach(list => list.replaceChildren());
    for (const item of matches) {
      const target = groups[publicationArea(item)];
      const card = document.createElement("article");
      card.className = "record";
      const year = document.createElement("span");
      year.className = "record-year";
      year.textContent = item.year;
      const content = document.createElement("div");
      const title = document.createElement("h2");
      title.textContent = item.title;
      const authors = document.createElement("p");
      authors.textContent = item.authors;
      const venue = document.createElement("p");
      venue.className = "venue";
      venue.textContent = item.venue;
      content.append(title, authors, venue);
      const summary = paperSummaries.find(([prefix]) => item.title.startsWith(prefix));
      if (summary) {
        const details = document.createElement("details");
        details.className = "paper-summary";
        const label = document.createElement("summary");
        label.textContent = "TL;DR";
        const text = document.createElement("p");
        text.textContent = summary[1];
        details.append(label, text);
        content.append(details);
      }
      const links = document.createElement("div");
      links.className = "record-links";
      const link = document.createElement("a");
      link.href = item.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = item.linkLabel || "View paper ↗";
      links.append(link);
      if (item.project) {
        const code = document.createElement("a");
        code.href = item.project;
        code.target = "_blank";
        code.rel = "noopener noreferrer";
        code.textContent = "Code ↗";
        links.append(code);
      }
      card.append(year, content, links);
      target.append(card);
    }
    for (const [area, list] of Object.entries(groups)) {
      document.getElementById(`publication-${area}`).hidden = !list.children.length;
    }
  }
  search.addEventListener("input", render);
  render();
}

document.getElementById("year").textContent = new Date().getFullYear();
renderRecognitions("recognition-highlights");
renderRecognitions("recognition-list");
renderPublications();
renderRecords(patents, "patent-list", "patent-search", "patent-count", "patent");
window.addEventListener("hashchange", showView);
showView();
