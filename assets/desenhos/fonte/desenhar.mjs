/* Faz os cinco desenhos de saúde (PNG claros no escuro, que o gerar.mjs transforma em pontos)
   e as imagens .webp para quem não tem WebGL (nas cores do site).
   Rodar da pasta do site:  node arquivos/assets/desenhos/fonte/desenhar.mjs
   Precisa do Edge e do ffmpeg no computador. */
import fs from "fs"; import os from "os"; import path from "path"; import { execFileSync } from "child_process"; import { fileURLToPath, pathToFileURL } from "url";
const aqui = path.dirname(fileURLToPath(import.meta.url)), W = 660, H = 520;
// f = face, c = contorno, s = símbolo (o que mais brilha)
const D = {
  dente: `<path class="f c" d="M330 118c-26-22-62-34-94-24-44 14-62 60-54 108 6 36 20 58 28 98 8 42 12 118 44 122 34 4 28-96 76-96s42 100 76 96c32-4 36-80 44-122 8-40 22-62 28-98 8-48-10-94-54-108-32-10-68 2-94 24z"/><path class="c" d="M330 118c16 14 34 22 54 24"/><path class="s" d="M236 160c-10 12-12 28-8 46"/><path class="s" d="M470 72v44M448 94h44"/>`,
  agenda: `<rect class="f c" x="170" y="92" width="320" height="336" rx="38"/><path class="c" d="M170 176h320"/><path class="s" d="M250 66v52M410 66v52"/><path class="s" d="M226 246l20 20 36-40M226 340l20 20 36-40"/><path class="c" d="M322 246h118M322 340h118"/>`,
  mapa: `<path class="f c" d="M330 452c-62-80-134-140-134-226a134 134 0 0 1 268 0c0 86-72 146-134 226z"/><path class="s" d="M330 164v124M268 226h124"/><path class="c" d="M190 420c-44 10-72 22-72 36 0 24 94 36 212 36s212-12 212-36c0-14-28-26-72-36"/>`,
  codigo: `<path class="s" d="M196 150L84 260l112 110M464 150l112 110-112 110"/><path class="f c" d="M294 150h72v74h74v72h-74v74h-72v-74h-74v-72h74z" stroke-linejoin="round"/>`,
  coracao: `<path class="f c" d="M330 440C210 356 136 290 136 200c0-62 46-106 102-106 40 0 72 20 92 56 20-36 52-56 92-56 56 0 102 44 102 106 0 90-74 156-194 240z"/><path class="s" d="M60 262h176l30-66 48 132 40-98 20 32h226"/>`,
};
const css = claro => `<style>*{margin:0}body{width:${W}px;height:${H}px;background:${claro ? "#005a6e" : "#000"}}path,rect{fill:none;stroke-linecap:round;stroke-linejoin:round}.c{stroke:${claro ? "#70e2f4" : "#5f9f88"};stroke-width:9}.f{fill:${claro ? "#003b48" : "#24483c"}}.s{stroke:${claro ? "#e0fcff" : "#fff"};stroke-width:17}</style>`;
for (const [n, d] of Object.entries(D)) for (const claro of [0, 1]) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "des")), h = path.join(tmp, "a.html"), p = claro ? path.join(tmp, "a.png") : path.join(aqui, n + ".png");
  fs.writeFileSync(h, `<!doctype html>${css(claro)}<svg width="${W}" height="${H}">${d}</svg>`);
  execFileSync("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", ["--headless=new", "--user-data-dir=" + path.join(tmp, "p"), "--hide-scrollbars", `--window-size=${W},${H}`, "--screenshot=" + p, pathToFileURL(h).href], { stdio: "ignore" });
  if (claro) execFileSync("ffmpeg", ["-nostdin", "-y", "-loglevel", "error", "-i", p, "-quality", "80", path.join(aqui, "..", n + ".webp")]);
}
