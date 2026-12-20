// Mini lector de Markdown para los enunciados. Construye elementos del DOM
// con textContent: nunca convierte texto en HTML, así que un enunciado con
// <script> o atributos raros se muestra como texto y no se ejecuta.
//
// Soporta: títulos (#, ##, ###), párrafos, listas (- y 1.), citas (>),
// bloques de código (```), `código`, **negrita**, *cursiva* y enlaces https.

export function renderMarkdown(doc, source) {
  const root = doc.createDocumentFragment();
  const lines = String(source).replace(/\r\n/g, "\n").split("\n");
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^\s*$/.test(line)) { i++; continue; }

    const fence = /^```\s*([\w-]*)\s*$/.exec(line);
    if (fence) {
      const code = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) code.push(lines[i++]);
      i++;
      const pre = doc.createElement("pre");
      const el = doc.createElement("code");
      el.textContent = code.join("\n");
      pre.append(el);
      root.append(pre);
      continue;
    }

    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    if (heading) {
      const el = doc.createElement(`h${heading[1].length + 1}`);
      inline(doc, el, heading[2]);
      root.append(el);
      i++;
      continue;
    }

    if (/^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const list = doc.createElement(ordered ? "ol" : "ul");
      const item = ordered ? /^\s*\d+\.\s+(.*)$/ : /^\s*[-*]\s+(.*)$/;
      while (i < lines.length && item.test(lines[i])) {
        const li = doc.createElement("li");
        inline(doc, li, item.exec(lines[i])[1]);
        list.append(li);
        i++;
      }
      root.append(list);
      continue;
    }

    if (/^>\s?/.test(line)) {
      const parts = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) parts.push(lines[i++].replace(/^>\s?/, ""));
      const quote = doc.createElement("blockquote");
      const p = doc.createElement("p");
      inline(doc, p, parts.join(" "));
      quote.append(p);
      root.append(quote);
      continue;
    }

    const parts = [];
    while (i < lines.length && !/^\s*$/.test(lines[i]) && !/^(```|#{1,3}\s|>|\s*[-*]\s|\s*\d+\.\s)/.test(lines[i])) {
      parts.push(lines[i++].trim());
    }
    const p = doc.createElement("p");
    inline(doc, p, parts.join(" "));
    root.append(p);
  }
  return root;
}

const TOKEN = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

function inline(doc, parent, text) {
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) parent.append(doc.createTextNode(text.slice(last, m.index)));
    if (m[1] !== undefined) {
      const el = doc.createElement("code");
      el.textContent = m[1];
      parent.append(el);
    } else if (m[2] !== undefined) {
      const el = doc.createElement("strong");
      el.textContent = m[2];
      parent.append(el);
    } else if (m[3] !== undefined) {
      const el = doc.createElement("em");
      el.textContent = m[3];
      parent.append(el);
    } else {
      parent.append(link(doc, m[4], m[5]));
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) parent.append(doc.createTextNode(text.slice(last)));
}

function link(doc, label, href) {
  let url = null;
  try { url = new URL(href); } catch { /* no es una URL completa */ }
  if (!url || url.protocol !== "https:") return doc.createTextNode(label);
  const a = doc.createElement("a");
  a.href = url.href;
  a.textContent = label;
  a.rel = "noopener noreferrer";
  a.target = "_blank";
  return a;
}
