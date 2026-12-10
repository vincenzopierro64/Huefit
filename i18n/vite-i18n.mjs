// Applica il plugin Babel delle lingue ai file dell'app, prima della compilazione JSX
import { transformSync } from "@babel/core";
import i18nBabel from "./babel-i18n.mjs";

export function transformI18n(code, id) {
  const out = transformSync(code, {
    filename: id, babelrc: false, configFile: false, sourceMaps: false, retainLines: true,
    parserOpts: { plugins: ["jsx"] }, plugins: [i18nBabel], generatorOpts: { jsescOption: { minimal: true } },
  });
  let res = out.code;
  if (/\b__tt?\(/.test(res)) res = `import { __t, __tt } from "@/i18n";\n` + res;
  return res;
}

export default function viteI18n() {
  return {
    name: "huefit-i18n", enforce: "pre",
    transform(code, id) {
      if (!/\/src\/.*\.(jsx?|mjs)$/.test(id) || /\/src\/i18n\.js$/.test(id) || id.includes("node_modules")) return null;
      return { code: transformI18n(code, id), map: null };
    },
  };
}
