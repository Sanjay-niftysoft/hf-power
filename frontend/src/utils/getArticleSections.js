function toSlugId(text, usedIds) {
  const base =
    String(text || "section")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "section";
  let id = base;
  let count = 2;
  while (usedIds.has(id)) {
    id = `${base}-${count}`;
    count += 1;
  }
  usedIds.add(id);
  return id;
}

/**
 * Splits article HTML into separate section objects at every <h2> using DOMParser.
 * Returns [{ id, title, html }]
 */
export function getArticleSections(html = "") {
  if (!html || typeof DOMParser === "undefined") return [];

  const doc = new DOMParser().parseFromString(html, "text/html");
  const children = Array.from(doc.body.children);
  if (!children.length) return [];

  const usedIds = new Set();
  const sections = [];
  let current = null;

  const pushCurrent = () => {
    if (current && current.html.trim()) {
      sections.push(current);
    }
  };

  for (const el of children) {
    if (el.tagName === "H2") {
      pushCurrent();
      const title = (el.textContent || "").trim();
      const id = toSlugId(title, usedIds);
      current = { id, title, html: el.outerHTML };
    } else {
      if (!current) {
        current = {
          id: toSlugId("introduction", usedIds),
          title: "",
          html: "",
        };
      }
      current.html += el.outerHTML;
    }
  }
  pushCurrent();

  return sections;
}
