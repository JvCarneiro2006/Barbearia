/* Ilustrações da marca: logo, rostos, salão e mapa. Tudo em SVG, usando as cores do config. */
(function () {
  const PELES = { clara: ["#F2C9A8", "#DDA982"], rosada: ["#F4BFA6", "#DE9A80"], media: ["#D9A074", "#BC8053"], morena: ["#A86D43", "#895230"], escura: ["#6B4027", "#4E2C1A"] };
  const CORES = { preto: "#1D1719", castanho: "#4C2A1C", ruivo: "#A5451E", loiro: "#C08B3E", grisalho: "#8D9196" };
  const CABELOS = { degrade: "Degradê", topete: "Topete", lateral: "Risca lateral", crespo: "Crespo", coque: "Coque", careca: "Careca" };
  const BARBAS = { barbixa: "Barbixa", cheia: "Cheia", longa: "Longa", bigode: "Bigode", rala: "Por fazer", limpa: "Limpa" };

  const lados = (c, o) => `<path d="M124 226 L123 176 Q124 140 142 128 L150 150 Q136 176 137 226Z M276 226 L277 176 Q276 140 258 128 L250 150 Q264 176 263 226Z" fill="${c}" opacity="${o}"/>`;
  const cabelo = {
    tras: { coque: c => `<circle cx="200" cy="52" r="30" fill="${c}"/><path d="M174 66 Q200 78 226 66" stroke="#0003" stroke-width="5" fill="none"/>` },
    frente: {
      careca: () => `<path d="M160 122 Q176 104 200 102" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".35"/>`,
      degrade: c => lados(c, .45) + `<path d="M126 172 C118 104 154 66 202 66 C250 66 282 104 274 172 L262 146 Q250 132 200 134 Q150 132 138 146Z" fill="${c}"/>`,
      topete: c => lados(c, .8) + `<path d="M126 176 C112 118 128 70 172 58 C214 34 282 46 286 92 C290 116 276 128 274 174 C268 150 258 138 236 136 C196 138 160 130 144 138 Q132 150 126 176Z" fill="${c}"/><path d="M150 112 C176 82 222 74 262 84 M158 126 C184 104 222 98 266 106" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".16"/>`,
      lateral: c => lados(c, 1) + `<path d="M125 182 C114 112 150 68 204 68 C254 68 286 106 275 182 C270 156 262 142 250 134 C214 142 178 134 158 112 C152 132 134 142 125 182Z" fill="${c}"/><path d="M158 112 C154 100 156 88 164 78" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".45"/>`,
      crespo: c => lados(c, .7) + `<g fill="${c}">` + [[134,146,20],[128,122,22],[138,96,25],[160,76,27],[188,64,28],[218,65,28],[244,78,27],[263,98,25],[272,122,22],[266,146,20],[200,96,44],[164,108,30],[238,108,30]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}"/>`).join("") + `</g>`,
      coque: c => lados(c, .9) + `<path d="M125 182 C116 112 152 74 200 74 C248 74 284 112 275 182 C268 146 244 128 200 128 C156 128 132 146 125 182Z" fill="${c}"/><path d="M160 122 C166 100 180 88 192 80 M240 122 C234 100 220 88 208 80" stroke="#fff" stroke-width="3" fill="none" opacity=".16"/>`
    }
  };
  const BIG = "M200 275 C190 262 166 264 156 291 C172 295 190 291 200 284 C210 291 228 295 244 291 C234 264 210 262 200 275Z";
  const CHEIA = "M124 218 C133 240 140 262 154 272 C170 262 186 262 200 268 C214 262 230 262 246 272 C260 262 267 240 276 218 L275 262 C272 326 240 374 200 376 C160 374 128 326 125 262Z";
  const RALA = CHEIA.replace("272 326 240 374 200 376", "268 316 236 350 200 351").replace("C160 374 128 326 125 262", "C164 350 132 316 126 262");
  const LONGA = "M124 218 C133 240 140 262 154 272 C170 262 186 262 200 268 C214 262 230 262 246 272 C260 262 267 240 276 218 L276 270 C278 340 244 424 200 436 C156 424 122 340 124 270Z";
  const boca = `<path d="M178 297 Q200 291 222 297 Q212 313 200 313 Q188 313 178 297Z" fill="#8E3B3B"/>`;
  const riso = p => `<path d="M176 297 Q200 314 224 297" stroke="${p}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  const barba = {
    limpa: (c, p) => riso(p),
    rala: (c, p) => `<path d="${RALA}" fill="${c}" opacity=".28"/>` + riso(p),
    cheia: c => `<path d="${CHEIA}" fill="${c}"/>` + boca,
    longa: c => `<path d="${LONGA}" fill="${c}"/><path d="M172 350 Q176 392 192 414 M228 350 Q224 392 208 414 M200 344 V418" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".16"/>` + boca,
    bigode: (c, p) => `<path d="M180 303 Q200 312 220 303" stroke="${p}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M200 274 C184 260 164 272 154 288 C148 296 138 294 137 284 C126 300 144 314 162 306 C180 300 190 294 200 286 C210 294 220 300 238 306 C256 314 274 300 263 284 C262 294 252 296 246 288 C236 272 216 260 200 274Z" fill="${c}"/>`,
    barbixa: c => `<path d="${BIG}" fill="${c}"/><path d="M156 289 C152 314 162 330 172 340 L184 318 C176 308 172 300 172 290Z M244 289 C248 314 238 330 228 340 L216 318 C224 308 228 300 228 290Z" fill="${c}"/><path d="M168 318 Q200 330 232 318 C238 346 222 376 200 384 C178 376 162 346 168 318Z" fill="${c}"/>` + `<path d="M180 299 Q200 309 220 299" stroke="#8E3B3B" stroke-width="7" stroke-linecap="round" fill="none"/>`
  };

  function miolo(r) {
    r = r || {};
    const [p, s] = PELES[r.pele] || PELES.media, c = CORES[r.cor] || CORES.preto;
    const f = cabelo.frente[r.cabelo] || cabelo.frente.degrade, t = cabelo.tras[r.cabelo], b = barba[r.barba] || barba.barbixa;
    return (t ? t(c) : "") +
      `<path d="M162 300 H238 V384 Q200 420 162 384Z" fill="${s}"/>
       <path d="M30 480 C36 408 100 388 158 372 Q200 414 242 372 C300 388 364 408 370 480Z" fill="var(--principal)"/>
       <path d="M150 368 Q200 424 250 368 L258 384 Q200 446 142 384Z" fill="#fff"/>
       <ellipse cx="122" cy="224" rx="15" ry="25" fill="${s}"/><ellipse cx="278" cy="224" rx="15" ry="25" fill="${s}"/>
       <path d="M125 188 C125 118 160 84 200 84 C240 84 275 118 275 188 L273 254 C269 314 236 352 200 352 C164 352 131 314 127 254Z" fill="${p}"/>` +
      `<path d="M201 204 C199 232 184 246 188 256 Q200 266 212 257" stroke="${s}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
      f(c) + b(c, s === PELES.escura[1] ? "#2F1810" : "#8E3B3B") +
      `<path d="M150 192 Q166 180 184 190 M216 190 Q234 180 250 192" stroke="${r.cor === "loiro" ? "#8F6428" : c}" stroke-width="9" stroke-linecap="round" fill="none"/>
       <g class="olhos"><ellipse cx="168" cy="215" rx="7" ry="8" fill="#1D1719"/><ellipse cx="232" cy="215" rx="7" ry="8" fill="#1D1719"/><circle cx="171" cy="212" r="2.4" fill="#fff"/><circle cx="235" cy="212" r="2.4" fill="#fff"/></g>` +
      (r.oculos ? `<g fill="none" stroke="var(--texto)" stroke-width="6"><circle cx="167" cy="216" r="27"/><circle cx="233" cy="216" r="27"/><path d="M194 212 Q200 207 206 212 M140 212 L124 206 M260 212 L276 206"/></g>` : "");
  }
  const rosto = (r, alt) => `<svg class="rosto" viewBox="20 10 360 460" ${alt ? `role="img" aria-label="${alt}"` : 'aria-hidden="true"'}>${miolo(r)}</svg>`;

  /* Logo: bigode e barbixa, sem o rosto */
  const MARCA = `<path d="M50 24 C40 8 14 8 2 40 C20 46 40 42 50 32 C60 42 80 46 98 40 C86 8 60 8 50 24Z"/><path d="M20 52 Q50 68 80 52 C88 84 70 112 50 122 C30 112 12 84 20 52Z"/>`;
  const marca = () => `<svg class="marca" viewBox="0 6 100 118" fill="currentColor" aria-hidden="true">${MARCA}</svg>`;

  function espelho(r) {
    return `<svg viewBox="0 0 560 620" role="img" aria-label="Rosto ilustrado no espelho da barbearia">
      <defs><clipPath id="vidro"><path d="M70 540 V250 C70 130 164 46 280 46 C396 46 490 130 490 250 V540Z"/></clipPath></defs>
      <path d="M44 560 V250 C44 112 150 20 280 20 C410 20 516 112 516 250 V560Z" fill="#fff"/>
      <g clip-path="url(#vidro)"><rect width="560" height="620" fill="var(--apoio)"/>
        <path d="M60 430 L330 40 H400 L60 530Z M120 540 L460 60 L500 110 L200 540Z" fill="#fff" opacity=".34"/>
        <g id="rosto-espelho" transform="translate(56 66) scale(1.12)">${miolo(r)}</g></g>
      <path d="M57 410 V250 C57 121 157 33 280 33 C403 33 503 121 503 250 V410" pathLength="20.001" stroke="var(--apoio)" stroke-width="15" stroke-linecap="round" stroke-dasharray="0 1" fill="none"/>
      <rect x="0" y="540" width="560" height="26" rx="6" fill="#fff"/><path d="M14 566 H546 V620 H14Z" fill="var(--apoio)"/>
      <g><rect x="52" y="462" width="42" height="78" rx="8" fill="var(--texto)"/><rect x="62" y="440" width="22" height="24" fill="var(--texto)"/><rect x="52" y="486" width="42" height="30" fill="#fff"/>
        <rect x="102" y="484" width="34" height="56" rx="7" fill="var(--destaque)"/><rect x="110" y="470" width="18" height="16" fill="#fff"/></g>
      <g><path d="M440 500 H504 L496 540 H448Z" fill="var(--texto)"/><path d="M452 500 Q450 468 458 446 M468 500 L470 436 M484 500 Q488 470 486 452" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/><ellipse cx="470" cy="432" rx="13" ry="20" fill="#fff"/><rect x="462" y="446" width="16" height="22" rx="4" fill="var(--destaque)"/></g>
    </svg>`;
  }

  function cadeira(x) {
    return `<g transform="translate(${x} 0)">
      <path d="M-86 60 V216 Q-86 236 -66 236 H66 Q86 236 86 216 V60 Q86 -26 0 -26 Q-86 -26 -86 60Z" fill="#fff"/><path d="M-70 62 V206 Q-70 220 -56 220 H56 Q70 220 70 206 V62 Q70 -10 0 -10 Q-70 -10 -70 62Z" fill="var(--apoio)"/><path d="M-70 170 L20 -8 L52 14 L-60 220Z" fill="#fff" opacity=".4"/>
      <rect x="-30" y="150" width="60" height="34" rx="12" fill="var(--texto)"/><rect x="-8" y="180" width="16" height="20" fill="#9FB3BA"/>
      <path d="M-56 214 Q-56 194 -36 194 H36 Q56 194 56 214 L50 312 H-50Z" fill="var(--texto)"/><path d="M-30 214 V300 M0 212 V300 M30 214 V300" stroke="#fff" stroke-width="3" opacity=".16"/>
      <rect x="-82" y="268" width="30" height="14" rx="7" fill="#DDE8EB"/><rect x="52" y="268" width="30" height="14" rx="7" fill="#DDE8EB"/><path d="M-74 280 V330 M74 280 V330" stroke="#9FB3BA" stroke-width="8"/>
      <rect x="-76" y="306" width="152" height="36" rx="14" fill="var(--texto)"/><rect x="-14" y="342" width="28" height="44" fill="#9FB3BA"/><path d="M-60 402 Q-60 384 -40 384 H40 Q60 384 60 402Z" fill="#DDE8EB"/>
      <path d="M-34 356 H34 L44 372 H-44Z" fill="#DDE8EB"/></g>`;
  }
  const salao = () => `<svg viewBox="0 0 1200 430" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Ilustração do salão com três cadeiras de barbeiro diante dos espelhos">
      <rect y="402" width="1200" height="28" fill="var(--texto)"/><rect x="60" y="236" width="1080" height="12" fill="#fff"/>
      ${[230, 600, 970].map(cadeira).join("")}
      ${[415, 785].map(x => `<g transform="translate(${x} 0)"><rect x="-22" y="40" width="44" height="150" fill="#fff"/><g clip-path="inset(0)"><path d="M-22 74 L22 48 V70 L-22 96Z M-22 118 L22 92 V114 L-22 140Z M-22 162 L22 136 V158 L-22 184Z" fill="var(--principal)"/><path d="M-22 96 L22 70 V82 L-22 108Z M-22 140 L22 114 V126 L-22 152Z" fill="var(--destaque)"/></g><rect x="-28" y="26" width="56" height="16" rx="8" fill="var(--texto)"/><rect x="-28" y="188" width="56" height="16" rx="8" fill="var(--texto)"/></g>`).join("")}
      ${[90, 1110].map(x => `<g transform="translate(${x} 0)"><rect x="-26" y="190" width="18" height="46" rx="4" fill="var(--texto)"/><rect x="-4" y="202" width="16" height="34" rx="4" fill="var(--destaque)"/><rect x="16" y="196" width="14" height="40" rx="4" fill="#fff"/></g>`).join("")}
    </svg>`;

  /* Mapa desenhado: só aparece onde o Google Maps não pode ser carregado */
  const mapa = u => `<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Mapa ilustrativo de ${u}">
      <rect width="640" height="400" fill="var(--apoio)"/><g stroke="#fff" fill="none"><path d="M-10 90 L650 30 M-10 330 L650 270 M90 -10 L150 410 M250 -10 L310 410 M430 -10 L490 410 M570 -10 L630 410" stroke-width="12"/><path d="M-10 210 L650 150" stroke-width="34"/></g>
      <path d="M172 226 L274 217 L286 298 L183 308Z" fill="#fff" opacity=".45"/>
      <text text-anchor="middle" transform="translate(255 192) rotate(-5.2)" font-size="17" font-weight="700" fill="var(--texto)">${u}</text>
      <g transform="translate(380 172)"><path d="M0 0 C-14 -26 -40 -42 -40 -74 A40 40 0 0 1 40 -74 C40 -42 14 -26 0 0Z" fill="var(--principal)"/><g transform="translate(-20 -101) scale(.4)" fill="#fff">${MARCA}</g></g></svg>`;

  window.Ilustra = { rosto, miolo, marca, MARCA, espelho, salao, mapa, CABELOS, BARBAS, PELES: { clara: "Clara", rosada: "Rosada", media: "Média", morena: "Morena", escura: "Escura" }, CORES: { preto: "Preto", castanho: "Castanho", ruivo: "Ruivo", loiro: "Loiro", grisalho: "Grisalho" } };
})();
