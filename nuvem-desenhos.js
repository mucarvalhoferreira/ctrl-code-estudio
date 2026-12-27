/* =====================================================================
   NUVEM DE PONTOS — cena 2 ("Quem é o Ctrl Code")

   Um único conjunto de pontos monta, um depois do outro, cinco desenhos de
   saúde e tecnologia: dente, agenda, ponto no mapa, código com cruz e
   coração. Cada desenho aparece ao lado da sua frase, em lados alternados
   (1ª frase: desenho à direita; 2ª: à esquerda; e assim por diante).

   A página rola normal (nada fica preso). A rolagem só diz qual desenho
   deve estar montado: enquanto a frase passa pelo meio da tela, o desenho
   fica montado; entre uma frase e a outra, a nuvem se abre num redemoinho
   e volta já no desenho seguinte, do outro lado. Um teto de velocidade
   faz a troca nunca ser pulada, mesmo numa rolagem forte.

   No celular, cada desenho tem lugar fixo na página, acima da sua frase, e
   sobe junto com ela. Na troca ele se desfaz ali mesmo: os pontos saem um a
   um, passam soltos pelo texto e montam o próximo desenho já no lugar dele.

   Mouse em cima do desenho: ele inclina para o lado do cursor, o relevo
   aprofunda e acende. Clique (ou toque): um pingo cai ali e anéis de onda
   correm pelo desenho, como uma gota numa poça.

   Os pontos vêm de assets/desenhos/pontos.js (gerado por
   assets/desenhos/fonte/gerar.mjs). Sem WebGL, a página mostra os
   desenhos como imagem (classe "sem-gl" no <html>).
   ===================================================================== */
(() => {
  const secao = document.getElementById("diferenciais");
  const tela = document.getElementById("nuvem");
  if (!secao || !tela) return;
  const raiz = document.documentElement;
  const linhas = [...secao.querySelectorAll(".titulo-pq")];
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const comMouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const estreito = () => innerWidth <= 700;

  const gl = tela.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) { raiz.classList.add("sem-gl"); return; }

  /* ---------- carrega os pontos só quando a cena está chegando (~300 KB) ---------- */
  function carregar(depois) {
    if (window.CTRL_DESENHOS) return depois();
    const s = document.createElement("script");
    s.src = "assets/desenhos/pontos.js";
    s.onload = depois;
    s.onerror = () => raiz.classList.add("sem-gl");
    document.head.appendChild(s);
  }
  const olho = new IntersectionObserver(es => {
    if (es.some(e => e.isIntersecting)) { olho.disconnect(); carregar(iniciar); }
  }, { rootMargin: "120% 0px" });
  olho.observe(secao);

  /* ---------- shaders ---------- */
  const VS = `
    attribute vec3 aPosA; attribute vec3 aCorA;
    attribute vec3 aPosB; attribute vec3 aCorB;
    attribute vec4 aRnd;
    uniform float uMix, uSolto, uTempo, uMov, uAsp, uDist, uPx, uTam, uAbre, uPartes;   // uAbre: quanto a nuvem se abre na troca (menos no celular); uPartes: 1 = cada ponto troca na sua hora (celular)
    uniform vec3 uCentroA, uCentroB;
    uniform float uEscA, uEscB;
    uniform vec2 uGiro;
    uniform vec3 uMouse;
    uniform float uSobre;          // 0..1: o mouse está em cima do desenho
    uniform float uAgito;          // 0..1: o mouse está se mexendo
    uniform vec2 uInclina;         // inclinação para o lado do cursor
    uniform vec4 uOndas[4];        // gotas: x, y, idade (s), força
    varying vec3 vCor; varying float vAlfa;
    mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
    void main() {
      // no celular cada ponto sai na sua hora: o desenho se desfaz no lugar, nunca anda inteiro
      float vez = fract(aRnd.x * 7.13 + aRnd.w * 3.7) * 0.55 * uPartes;
      float passo = clamp((uMix - vez) / (1.0 - 0.55 * uPartes), 0.0, 1.0);
      float m = smoothstep(0.0, 1.0, passo);
      // a onda da troca: nula nas pontas, pico no meio
      // (max: no fim da troca o seno passa um fio abaixo de zero e a potência daria "não é número")
      float onda = pow(max(sin(3.14159265 * passo), 0.0), 2.2) * uMov;
      float solto = uSolto * uMov;
      vec3 local = mix(aPosA * uEscA, aPosB * uEscB, m);
      // mouse em cima: o relevo aprofunda e o desenho cresce um fio
      local.z *= 1.0 + uSobre * 0.4;
      local *= 1.0 + uSobre * 0.035;
      vec3 centro = mix(uCentroA, uCentroB, m);
      float t = uTempo;
      // redemoinho: gira em volta do eixo vertical, abre e joga cada ponto na sua direção
      local.xz = rot((onda + solto) * (1.5 + aRnd.x * 1.7)) * local.xz;
      local *= 1.0 + (onda * 1.3 * (1.0 + uPartes) + solto * 2.4) * uAbre;
      vec3 dir = normalize(aRnd.yzw * 2.0 - 1.0 + 0.0001);
      if (dir.z > 0.0) dir.z *= 0.25;           // para o lado da câmera, só um quarto
      local += dir * (onda * 0.6 * (1.0 + 2.0 * uPartes) + solto * 1.5) * (0.4 + aRnd.x) * uAbre;
      // cada ponto faz uma voltinha no próprio ritmo
      local += uMov * 0.0045 * vec3(sin(t * (0.7 + aRnd.y) + aRnd.z * 6.283),
                                    cos(t * (0.6 + aRnd.w) + aRnd.x * 6.283),
                                    sin(t * (0.5 + aRnd.z) + aRnd.y * 6.283));
      // o desenho inteiro flutua, em posição e em ângulo
      local.xz = rot(uMov * (0.15 * sin(t * 0.21) + 0.06 * sin(t * 0.37 + 1.3))) * local.xz;
      local.yz = rot(uMov * 0.06 * sin(t * 0.29 + 0.6)) * local.yz;
      // o lado que o cursor toca afunda, como uma placa apertada
      local.xz = rot(uInclina.x) * local.xz;
      local.yz = rot(uInclina.y) * local.yz;
      vec3 p = centro + local;
      p.y += uMov * 0.018 * sin(t * 0.5 + 0.8);
      // o cursor mexe os pontos como água: giram em volta dele, sobem e acendem.
      // girar não muda a distância até o cursor, então não abre buraco
      vec2 dm = p.xy - uMouse.xy;
      float f = uMouse.z * (1.0 - smoothstep(0.0, 0.2 + 0.04 * uSobre, length(dm)));
      f = f * f * (3.0 - 2.0 * f);
      p.xy = uMouse.xy + rot(f * (0.18 + 0.9 * uAgito)) * dm;
      p.xy += f * 0.01 * vec2(sin(t * 5.0 + aRnd.x * 40.0), cos(t * 4.3 + aRnd.y * 40.0));   // tremulam
      p.z += f * (0.05 + 0.04 * uSobre);
      float luz = 1.0 + 0.18 * uSobre + f * (0.35 + 0.55 * uSobre);
      // gota na poça: um pingo sobe no ponto do clique e anéis correm para fora, perdendo força
      for (int i = 0; i < 4; i++) {
        vec4 o = uOndas[i];
        if (o.w <= 0.0) continue;
        vec2 dv = p.xy - o.xy;
        float d = length(dv);
        float w = d - o.z * 0.7;                                   // distância até a frente da onda
        float env = w > 0.0 ? exp(-w * w / 0.0012) : exp(-w * w / 0.045);
        float h = sin(w * 46.0) * o.w * exp(-o.z * 1.1) * env / (1.0 + d * 1.2);
        p.z += h * 0.12 * uMov;
        p.xy += normalize(dv + 0.0001) * h * 0.075 * uMov;    // os pontos se juntam na crista e se afastam no vale
        luz *= (1.0 + max(h, 0.0) * 3.6) * (1.0 - min(1.0, max(-h, 0.0) * 1.6));
        float pingo = o.w * exp(-d * d / 0.004) * sin(3.14159265 * clamp(o.z / 0.5, 0.0, 1.0));
        p.z += pingo * 0.24 * uMov;
        luz += pingo * 2.2;
      }
      // câmera: gira o espaço em volta do centro da tela
      p.xz = rot(uGiro.x) * p.xz;
      p.yz = rot(uGiro.y) * p.yz;
      float zc = uDist - p.z;
      gl_Position = vec4(p.x * uDist / uAsp, p.y * uDist, 0.0, zc);
      float pisca = 1.0 + 0.32 * uMov * sin(t * (1.3 + aRnd.w * 1.7) + aRnd.x * 40.0);
      float tam = uTam * uPx * uDist / max(zc, 0.05) * pisca;
      gl_PointSize = zc < 0.4 ? 0.0 : min(tam, uTam * uPx * 1.8);
      vCor = mix(aCorA, aCorB, m);
      if (aRnd.w > 0.84) vCor = mix(vCor, vec3(0.78, 0.97, 1.0), 0.45);   // um ponto em seis acende
      vCor = mix(vCor, vec3(0.86, 0.98, 1.0), clamp((luz - 1.0) * 0.5, 0.0, 0.7));   // crista da onda ganha cor
      vAlfa = (1.0 - (0.3 + 0.25 * uPartes) * onda) * (1.0 - min(1.0, uSolto * 1.15)) * clamp(0.8 + local.z * 2.0, 0.55, 1.0);
    }`;
  const FS = `
    precision mediump float;
    varying vec3 vCor; varying float vAlfa;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      float a = smoothstep(0.5, 0.08, d) * vAlfa;
      gl_FragColor = vec4(vCor * a, a);
    }`;

  function compilar(tipo, fonte) {
    const s = gl.createShader(tipo); gl.shaderSource(s, fonte); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  let prog, U = {}, A = {}, formas = [], bufRnd, N = 0, pronto = false;

  function iniciar() {
    const dados = window.CTRL_DESENHOS;
    if (!dados) { raiz.classList.add("sem-gl"); return; }
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (e) { console.warn("nuvem:", e); raiz.classList.add("sem-gl"); return; }
    gl.useProgram(prog);
    for (const n of ["uMix", "uSolto", "uTempo", "uMov", "uAsp", "uDist", "uPx", "uTam", "uAbre", "uPartes", "uCentroA", "uCentroB", "uEscA", "uEscB", "uGiro", "uMouse", "uSobre", "uAgito", "uInclina", "uOndas"]) U[n] = gl.getUniformLocation(prog, n);
    for (const n of ["aPosA", "aCorA", "aPosB", "aCorB", "aRnd"]) { A[n] = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(A[n]); }

    // celular: metade dos pontos (os pontos vêm sorteados, então a metade ainda é o desenho inteiro)
    N = estreito() ? dados.n >> 1 : dados.n;
    formas = dados.formas.map(f => {
      const b = Uint8Array.from(atob(f.d), c => c.charCodeAt(0));
      const v = new Float32Array(N * 6);
      for (let i = 0; i < N; i++) {
        const o = i * 5, x = (b[o] | b[o + 1] << 8) / 65535, y = (b[o + 2] | b[o + 3] << 8) / 65535;
        const lum = b[o + 4] / 255, cor = dados.tons[Math.min(31, b[o + 4] >> 3)];
        // relevo: o que é claro fica mais perto da câmera
        const h = Math.sin(i * 12.9898) * 43758.5453;
        v.set([(x - .5) * f.asp, .5 - y, (lum - .35) * .24 + (h - Math.floor(h) - .5) * .05, cor[0] / 255, cor[1] / 255, cor[2] / 255], i * 6);
      }
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
      return { buf, asp: f.asp };
    });
    const rnd = new Float32Array(N * 4);
    let s = 1234567;
    for (let i = 0; i < rnd.length; i++) { s = (s * 16807) % 2147483647; rnd[i] = s / 2147483647; }
    bufRnd = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufRnd); gl.bufferData(gl.ARRAY_BUFFER, rnd, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufRnd); gl.vertexAttribPointer(A.aRnd, 4, gl.FLOAT, false, 0, 0);

    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);       // os pontos cobrem o fundo, não somam luz
    pronto = true;
    raiz.classList.add("nuvem-ok");
    medir(); filme = alvo(); requestAnimationFrame(quadro);
  }

  /* ---------- tamanho da tela ---------- */
  let W = 0, H = 0, asp = 1;
  function medir() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = tela.clientWidth; H = tela.clientHeight; asp = W / Math.max(1, H);
    tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
    gl.viewport(0, 0, tela.width, tela.height);
  }
  addEventListener("resize", () => { if (pronto) medir(); });

  /* ---------- onde cada desenho fica (unidades: meia altura da tela = 1) ---------- */
  function lugar(i) {
    const f = formas[i], lado = i % 2 === 0 ? 1 : -1;
    if (estreito()) {
      // celular: o desenho fica no vão acima da sua frase, preso à página, do tamanho que couber
      const v = vao(i), r = tela.getBoundingClientRect();
      return { x: lado * asp * .04, y: 1 - 2 * (v.meio - r.top) / r.height, esc: Math.max(.1, Math.min(.62, (.86 * 2 * asp) / f.asp, 2 * v.alt / r.height * .86)) };
    }
    return { x: lado * asp * .5, y: 0, esc: Math.min(1.1, (.46 * 2 * asp) / f.asp) };
  }

  /* ---------- celular: o vão (px na janela) entre a frase anterior e a frase i ----------
     Medido pela linha, não pelo texto, que ainda sobe um pouco quando aparece. */
  const textos = linhas.map(l => l.querySelector(".txt"));
  function vao(i) {
    const pe = l => l.getBoundingClientRect().bottom - parseFloat(getComputedStyle(l).paddingBottom);
    const de = i ? pe(linhas[i - 1]) : linhas[0].getBoundingClientRect().top, ate = pe(linhas[i]) - textos[i].offsetHeight;
    return { meio: (de + ate) / 2, alt: ate - de };
  }

  /* ---------- a rolagem dá o alvo; o "filme" corre atrás com teto de velocidade ----------
     filme -1 = nuvem espalhada antes da 1ª frase; 0..4 = desenhos; 5 = espalhada depois da última */
  function alvo() {
    if (estreito()) return alvoCelular();
    const vh = innerHeight, segura = vh * .18;
    const c = linhas.map(l => { const r = l.getBoundingClientRect(); return r.top + r.height / 2 - vh / 2; });
    if (c[0] > 0) return -Math.min(1, Math.max(0, (c[0] - segura) / (vh * .8)));
    const ult = c.length - 1;
    if (c[ult] < 0) return ult + Math.min(1, Math.max(0, (-c[ult] - segura) / (vh * .9)));
    for (let i = 0; i < ult; i++) {
      if (c[i + 1] >= 0) {
        const vao = c[i + 1] - c[i] - 2 * segura;
        return i + Math.min(1, Math.max(0, (-c[i] - segura) / Math.max(1, vao)));
      }
    }
    return 0;
  }

  // celular: o desenho começa a se desfazer quando encosta no menu e o próximo termina de se montar já à vista
  function alvoCelular() {
    const vh = innerHeight, y = linhas.map((_, i) => vao(i).meio), ult = y.length - 1, entra = vh * .7;
    const sai = i => 64 + lugar(i).esc * tela.clientHeight / 4;   // o topo do desenho chega ao menu (64 px)
    const entre = n => Math.min(1, Math.max(0, n));
    if (y[0] > entra) return -entre((y[0] - entra) / (vh * .5));
    for (let i = 0; i < ult; i++) {
      if (y[i + 1] > entra) return i + entre((sai(i) - y[i]) / Math.max(1, sai(i) - (y[i] - y[i + 1] + entra)));
    }
    return ult + entre((sai(ult) - y[ult]) / (vh * .45));
  }

  /* ---------- mouse: a câmera gira o espaço e o cursor mexe os pontos ---------- */
  let cx = 0, cy = 0, temMouse = false, mx = 0, my = 0, giroX = 0, giroY = 0, forca = 0, ultimoMov = -1e9;
  // da janela (px) para a cena (meia altura da tela = 1)
  function naCena(x, y) {
    const r = tela.getBoundingClientRect();
    return [((x - r.left) / r.width) * 2 - 1, -(((y - r.top) / r.height) * 2 - 1)];
  }
  if (comMouse) {
    addEventListener("pointermove", e => { cx = e.clientX; cy = e.clientY; temMouse = true; ultimoMov = performance.now(); }, { passive: true });
    document.addEventListener("pointerout", e => { if (!e.relatedTarget) temMouse = false; });   // saiu da janela
  }

  /* ---------- o desenho montado: onde está e se o ponto (cena) cai em cima dele ---------- */
  let formado = -1;
  function emCima(i, x, y, folga) {
    if (i < 0) return null;
    const l = lugar(i), mw = formas[i].asp * l.esc / 2 * folga, mh = l.esc / 2 * folga;
    const dx = (x - l.x) / mw, dy = (y - l.y) / mh;
    return Math.abs(dx) <= 1 && Math.abs(dy) <= 1 ? { dx, dy } : null;
  }

  /* ---------- clique ou toque no desenho: uma gota ---------- */
  const ondas = [];   // { x, y, t0 }
  secao.addEventListener("click", e => {
    if (!pronto) return;
    const [nx, ny] = naCena(e.clientX, e.clientY), x = nx * asp;
    if (!emCima(formado, x, ny, 1.12)) return;
    ondas.push({ x, y: ny, t0: performance.now() });
    if (ondas.length > 4) ondas.shift();
  });
  const bufOndas = new Float32Array(16);
  let sobre = 0, incX = 0, incY = 0, maoligada = false, agito = 0, antX = 0, antY = 0;

  // fora da cena, não desenha nada (economiza bateria); ao voltar, entra direto no ponto certo
  let filme = -1, antes = 0, montado = -1, visivel = true;
  new IntersectionObserver(es => {
    const agora = es.some(e => e.isIntersecting);
    if (agora && !visivel && pronto) filme = alvo();
    visivel = agora;
  }).observe(secao);
  function quadro(agora) {
    requestAnimationFrame(quadro);
    const dt = Math.min(.05, Math.max(0, (agora - (antes || agora)) / 1000)); antes = agora;
    if (!visivel) return;

    const a = alvo(), dif = a - filme;
    if (reduzido) filme = a;
    else {
      const teto = (Math.abs(dif) > 1.2 ? 2.6 : .9) * dt;
      filme += Math.max(-teto, Math.min(teto, dif * (1 - Math.exp(-dt * 7))));
      if (Math.abs(a - filme) < .002) filme = a;   // chega de vez, sem ficar num quase
    }

    const ult = formas.length - 1;
    let ia, ib, mix = 0, solto = 0;
    if (filme <= 0) { ia = ib = 0; solto = Math.min(1, -filme); }
    else if (filme >= ult) { ia = ib = ult; solto = Math.min(1, filme - ult); }
    else { ia = Math.floor(filme); ib = ia + 1; mix = filme - ia; if (mix === 0) ib = ia; }
    solto = solto * solto * (3 - 2 * solto);

    // câmera segue o mouse com atraso; sem mouse, gira sozinha, devagar
    const t = agora / 1000;
    const alvoX = comMouse ? mx * .2 : .1 * Math.sin(t * .17);
    const alvoY = comMouse ? -my * .09 : .04 * Math.sin(t * .23);
    const k = 1 - Math.exp(-dt * 2.5);
    giroX += (alvoX - giroX) * k; giroY += (alvoY - giroY) * k;
    formado = mix === 0 && solto < .25 ? ia : -1;
    if (temMouse) [mx, my] = naCena(cx, cy);   // a câmera fica com a última posição conhecida
    // quanto mais rápido o mouse anda, mais forte o redemoinho; parado, ele assenta devagar
    const vel = dt > 0 ? Math.hypot(mx * asp - antX, my - antY) / dt : 0;
    antX = mx * asp; antY = my;
    const querAgito = Math.min(1, vel / 1.2);
    agito += (querAgito - agito) * (1 - Math.exp(-dt * (querAgito > agito ? 8 : 2.2)));
    const cima = comMouse && temMouse ? emCima(formado, mx * asp, my, 1.08) : null;
    const querSobre = cima ? 1 : 0;
    const ks = 1 - Math.exp(-dt * 6);
    sobre += (querSobre - sobre) * ks;
    incX += ((cima ? Math.max(-1, Math.min(1, cima.dx)) * .22 : 0) - incX) * ks;
    incY += ((cima ? Math.max(-1, Math.min(1, cima.dy)) * .16 : 0) - incY) * ks;
    if (!!cima !== maoligada) { maoligada = !!cima; secao.classList.toggle("sobre-desenho", maoligada); }
    const querForca = comMouse && (agora - ultimoMov < 1600 || cima) ? 1 : 0;
    forca += (querForca - forca) * (1 - Math.exp(-dt * 4));
    bufOndas.fill(0);
    while (ondas.length && agora - ondas[0].t0 > 3200) ondas.shift();
    ondas.forEach((o, i) => bufOndas.set([o.x, o.y, (agora - o.t0) / 1000, 1], i * 4));

    const la = lugar(ia), lb = lugar(ib), fa = formas[ia], fb = formas[ib];
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, fa.buf);
    gl.vertexAttribPointer(A.aPosA, 3, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(A.aCorA, 3, gl.FLOAT, false, 24, 12);
    gl.bindBuffer(gl.ARRAY_BUFFER, fb.buf);
    gl.vertexAttribPointer(A.aPosB, 3, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(A.aCorB, 3, gl.FLOAT, false, 24, 12);
    gl.uniform1f(U.uMix, mix); gl.uniform1f(U.uSolto, solto);
    gl.uniform1f(U.uTempo, reduzido ? 0 : t); gl.uniform1f(U.uMov, reduzido ? 0 : 1);
    gl.uniform1f(U.uAsp, asp); gl.uniform1f(U.uDist, 2.75);
    gl.uniform1f(U.uAbre, estreito() ? .35 : 1); gl.uniform1f(U.uPartes, estreito() ? 1 : 0);
    gl.uniform1f(U.uPx, tela.height / 2); gl.uniform1f(U.uTam, estreito() ? .0085 : .0062);
    gl.uniform3f(U.uCentroA, la.x, la.y, 0); gl.uniform3f(U.uCentroB, lb.x, lb.y, 0);
    gl.uniform1f(U.uEscA, la.esc); gl.uniform1f(U.uEscB, lb.esc);
    gl.uniform2f(U.uGiro, reduzido ? 0 : giroX, reduzido ? 0 : giroY);
    gl.uniform3f(U.uMouse, mx * asp, my, reduzido ? 0 : forca);
    gl.uniform1f(U.uSobre, reduzido ? 0 : sobre);
    gl.uniform1f(U.uAgito, reduzido ? 0 : agito);
    gl.uniform2f(U.uInclina, reduzido ? 0 : incX, reduzido ? 0 : incY);
    gl.uniform4fv(U.uOndas, bufOndas);
    gl.drawArrays(gl.POINTS, 0, N);
    const agoraMontado = mix === 0 && solto < .02 ? ia : -1;   // para conferir: qual desenho está montado
    if (agoraMontado !== montado) { montado = agoraMontado; secao.dataset.desenho = montado; }
  }
})();
