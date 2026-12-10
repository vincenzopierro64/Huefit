// Plugin Babel di HueFit per le lingue.
// Avvolge i testi dell'interfaccia in __t("…") e i testi con valori in __tt("… {0} …", [valori]).
// A runtime __t cerca la traduzione nel dizionario della lingua scelta; se non c'è, lascia il testo italiano.
// Così il codice resta scritto in italiano e nessuna stringa "tecnica" (chiavi, classi CSS, id) cambia:
// cambiano solo i testi presenti nel dizionario.

const SKIP_ATTR = new Set([
  "className", "class", "style", "key", "id", "type", "href", "to", "src", "role", "name", "viewBox", "d", "fill", "stroke",
  "transform", "points", "x", "y", "width", "height", "rx", "ry", "cx", "cy", "r", "x1", "x2", "y1", "y2", "offset", "stopColor",
  "strokeWidth", "strokeLinecap", "strokeLinejoin", "strokeDasharray", "fillRule", "clipPath", "gradientTransform", "mode",
  "initial", "animate", "exit", "variant", "kind", "size", "inputMode", "autoComplete", "pattern", "rel", "target", "method",
  "htmlFor", "dir", "lang", "loading", "decoding", "xmlns", "preserveAspectRatio", "opacity", "data-testid",
]);

// Un testo "da interfaccia": contiene una lettera e non è un identificatore (snake_case, kebab, una sola parola minuscola senza spazi)
export function looksLikeText(s) {
  if (!/\p{L}/u.test(s)) return false;
  if (/^[a-z0-9_.\-/#:?=&%]+$/.test(s)) return false; // chiavi, classi, percorsi
  if (/^(https?:|mailto:|com\.|sb_|#)/.test(s)) return false;
  return true;
}

export default function i18nBabel({ types: t }) {
  const call = (name, args) => t.callExpression(t.identifier(name), args);

  function skipLiteral(path) {
    const p = path.parentPath;
    if (!p) return true;
    if (p.isImportDeclaration() || p.isExportAllDeclaration() || p.isExportNamedDeclaration()) return true;
    if (p.isObjectProperty() && p.node.key === path.node && !p.node.computed) return true;
    // valori che sono nomi tecnici (pagine, chiavi), non testi
    if (p.isObjectProperty() && p.node.value === path.node && ["name", "key", "id", "to", "path", "page", "route", "icon", "value", "storageKey"].includes(p.node.key.name || p.node.key.value)) return true;
    if (p.isObjectMethod() || p.isClassMethod()) return true;
    if (p.isMemberExpression() && p.node.property === path.node) return true;
    if (p.isOptionalMemberExpression?.() && p.node.property === path.node) return true;
    if (p.isBinaryExpression() && ["===", "!==", "==", "!=", "in", "instanceof"].includes(p.node.operator)) return true;
    if (p.isSwitchCase()) return true;
    if (p.isJSXAttribute()) return SKIP_ATTR.has(p.node.name.name) || (typeof p.node.name.name !== "string");
    if (p.isImport?.() || (p.isCallExpression() && p.node.callee.type === "Import")) return true; // import("…")
    if (p.isCallExpression()) {
      const c = p.node.callee;
      const n = c.type === "Identifier" ? c.name : c.type === "MemberExpression" && c.property.type === "Identifier" ? c.property.name : "";
      if (["require", "__t", "__tt", "getItem", "setItem", "removeItem", "includes", "indexOf", "startsWith", "endsWith", "split", "replace",
        "replaceAll", "querySelector", "querySelectorAll", "getElementById", "addEventListener", "removeEventListener", "dispatchEvent",
        "Event", "CustomEvent", "matchMedia", "from", "select", "eq", "rpc", "cn", "clsx", "has", "get", "set", "delete", "add", "emit",
        "join", "match", "test", "localeCompare", "toLocaleDateString", "toLocaleString", "Intl", "postMessage", "pushState", "replaceState",
        "createElement", "createPageUrl", "navigate", "setAttribute", "getAttribute", "closest", "fetch", "importScripts", "register"].includes(n)) return true;
    }
    if (p.isNewExpression()) return true;
    if (p.isTaggedTemplateExpression()) return true;
    if (p.isExpressionStatement()) return true; // "use strict" e simili
    if (p.isDirective?.() || p.isDirectiveLiteral?.()) return true;
    if (p.isTSLiteralType?.()) return true;
    // dentro className={cn(...)} o className={`...`}
    const attr = path.findParent((x) => x.isJSXAttribute());
    if (attr && SKIP_ATTR.has(attr.node.name.name)) return true;
    return false;
  }

  return {
    name: "huefit-i18n",
    visitor: {
      JSXText(path) {
        const raw = path.node.value;
        if (!/\p{L}/u.test(raw)) return;
        // stesse regole di React per gli spazi: le righe vuote spariscono, gli a capo diventano spazi
        const lines = raw.split(/\r\n|\n|\r/);
        let text = "";
        lines.forEach((line, i) => {
          let l = line.replace(/\t/g, " ");
          if (i !== 0) l = l.replace(/^[ ]+/, "");
          if (i !== lines.length - 1) l = l.replace(/[ ]+$/, "");
          if (l) { if (text && i !== 0) text += " "; text += l; }
        });
        if (!text.trim()) return;
        const lead = text.match(/^\s*/)[0], trail = text.match(/\s*$/)[0], core = text.trim();
        const nodes = [];
        if (lead) nodes.push(t.jsxText(lead));
        nodes.push(t.jsxExpressionContainer(call("__t", [t.stringLiteral(core)])));
        if (trail) nodes.push(t.jsxText(trail));
        path.replaceWithMultiple(nodes);
        path.skip();
      },
      StringLiteral(path) {
        const v = path.node.value;
        if (!looksLikeText(v) || skipLiteral(path)) return;
        const repl = call("__t", [t.stringLiteral(v)]);
        if (path.parentPath.isJSXAttribute()) path.replaceWith(t.jsxExpressionContainer(repl));
        else path.replaceWith(repl);
        path.skip();
      },
      TemplateLiteral(path) {
        if (!path.node.expressions.length) {
          const v = path.node.quasis[0].value.cooked;
          if (!looksLikeText(v) || skipLiteral(path)) return;
          path.replaceWith(call("__t", [t.stringLiteral(v)])); path.skip(); return;
        }
        const text = path.node.quasis.map((q) => q.value.cooked).join(" ");
        if (!/\p{L}{2,}/u.test(text) || skipLiteral(path)) return;
        let key = "";
        path.node.quasis.forEach((q, i) => { key += q.value.cooked.replace(/[{}]/g, (m) => m + m); if (i < path.node.expressions.length) key += `{${i}}`; });
        if (!looksLikeText(key.replace(/\{\d+\}/g, ""))) return;
        path.replaceWith(call("__tt", [t.stringLiteral(key), t.arrayExpression(path.node.expressions)]));
      },
    },
  };
}
