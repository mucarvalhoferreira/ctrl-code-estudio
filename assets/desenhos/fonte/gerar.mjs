/* Gera assets/desenhos/pontos.js: os pontos da nuvem, sorteados dos desenhos do post
   "Manifesto" do Instagram (recortes nesta pasta, tirados de instagram/post-manifesto).

   Rodar da pasta do site:  node assets/desenhos/fonte/gerar.mjs
   Precisa do ffmpeg no computador (só para abrir os PNG).

   Cada desenho vira N pontos. Pontos caem mais onde o desenho é claro e nas bordas
   (contornos), e somem perto das beiradas do recorte. Os pontos saem em ordem
   aleatória: o celular usa só a primeira metade e continua com o desenho inteiro.
   Formato de cada ponto (5 bytes): x e y em 0..65535 (dentro do recorte) + brilho 0..255.
   A cor sai do brilho por uma tabela ("tons") medida nos próprios desenhos: verde escuro,
   verde, verde claro e branco, como nos posts.
   O arquivo é um .js (e não .bin) para o site funcionar também aberto direto do disco. */
import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { fileURLToPath } from "url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const N = 12000;
// a ordem é a das frases da cena 2
const DESENHOS = [
  { nome: "tecla",   arq: "tecla.png" },    // 01 Desenvolvedor de sites   (post 01: a tecla </>)
  { nome: "camadas", arq: "camadas.png" },  // 02 Criador de sistemas      (post 03: as camadas)
  { nome: "orbita",  arq: "orbita.png" },   // 03 Estrategista em atrair   (post 02: a órbita)
  { nome: "terminal", arq: "terminal.png" }, // 04 Tradutor de ideias      (post 05: o terminal >_)
  { nome: "rede",    arq: "rede.png" },     // 05 Responsável do começo... (post 04: a rede)
];

function sorteio(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// cor média de cada faixa de brilho (32 faixas), somada nos quatro desenhos
const tons = Array.from({ length: 32 }, () => [0, 0, 0, 0]);
const formas = DESENHOS.map((d, k) => {
  const arq = path.join(aqui, d.arq);
  const [w, h] = execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", arq]).toString().trim().split(",").map(Number);
  const px = execFileSync("ffmpeg", ["-loglevel", "error", "-i", arq, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 64 << 20 });
  const lum = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) lum[i] = .3 * px[i * 3] + .59 * px[i * 3 + 1] + .11 * px[i * 3 + 2];
  const acum = new Float64Array(w * h); let soma = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; let p = 0;
    if (x > 0 && y > 0 && x < w - 1 && y < h - 1) {
      const l = lum[i], g = Math.hypot(lum[i + 1] - lum[i - 1], lum[i + w] - lum[i - w]);
      const r = Math.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2));
      // faces (pouco), contornos (muito) e o branco dos símbolos </>, ⌄, o miolo da rede (muito)
      p = (.5 * Math.pow(suave(48, 150, l), 1.4) + 1.4 * suave(18, 70, g) * suave(45, 90, l) + 1.6 * suave(185, 235, l)) * (1 - suave(.74, 1, r));
    }
    soma += p; acum[i] = soma;
  }
  const r = sorteio(11 + k * 7), dados = Buffer.alloc(N * 5);
  for (let n = 0; n < N; n++) {
    const alvo = r() * soma; let lo = 0, hi = w * h - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (acum[m] < alvo) lo = m + 1; else hi = m; }
    const x = ((lo % w) + r()) / w, y = (((lo / w) | 0) + r()) / h;
    dados.writeUInt16LE(Math.round(x * 65535), n * 5);
    dados.writeUInt16LE(Math.round(y * 65535), n * 5 + 2);
    dados[n * 5 + 4] = Math.min(255, Math.round(lum[lo]));
    const t = Math.min(31, lum[lo] / 8 | 0); tons[t][0] += px[lo * 3]; tons[t][1] += px[lo * 3 + 1]; tons[t][2] += px[lo * 3 + 2]; tons[t][3]++;
  }
  console.log(d.nome, w + "x" + h);
  return { nome: d.nome, asp: +(w / h).toFixed(4), d: dados.toString("base64") };
});

const saida = path.join(aqui, "..", "pontos.js");
// faixa sem nenhum ponto herda a vizinha de baixo
let ultimo = [20, 60, 40];
const tabela = tons.map(([r, g, b, c]) => (ultimo = c ? [r / c, g / c, b / c].map(Math.round) : ultimo));
fs.writeFileSync(saida, "/* Gerado por assets/desenhos/fonte/gerar.mjs. Não editar à mão. */\nwindow.CTRL_DESENHOS = " + JSON.stringify({ n: N, tons: tabela, formas }) + ";\n");
console.log("ok", (fs.statSync(saida).size / 1024).toFixed(0) + " KB");
