// Navnet på skrapeloddene – står på hvert lodd, i overskriften og i sidetittelen.
const MERKENAVN = 'Opplevelsesflax';

// ---------- Symboler ----------

// Alle symboler som kan stå i feltene på et lodd.
// Hvert symbol vises som emoji (`ikon`). For å bruke et eget bilde i stedet,
// legg bildefilen i mappen `bilder/` og sett `bilde`, f.eks.:
//   sol: { navn: 'Sol', ikon: '☀️', bilde: 'bilder/sol.png' },
// Bildet skaleres til å passe i feltet (kvadratiske PNG/SVG med gjennomsiktig
// bakgrunn ser best ut). `navn` brukes som alternativ tekst.
const SYMBOLER = {
  vind: { navn: 'Vind', ikon: '🌬️' },
  sol: { navn: 'Sol', ikon: '☀️' },
  sno: { navn: 'Snø', ikon: '❄️' },
  tulipan: { navn: 'Tulipan', ikon: '🌷' },
  // Det finnes ingen emojier for Eiffeltårnet og Colosseum (🗼 er Tokyo Tower,
  // 🏛️ en antikk bygning), så disse bruker egne SVG-tegninger i `bilder/`.
  eiffeltarnet: { navn: 'Eiffeltårnet', ikon: '🗼', bilde: 'bilder/eiffeltarnet.svg', egennavn: true },
  colosseum: { navn: 'Colosseum', ikon: '🏛️', bilde: 'bilder/colosseum.svg', egennavn: true },
  fjell: { navn: 'Fjell', ikon: '🏔️' },
  strand: { navn: 'Strand', ikon: '🏖️' },
  // Artister: ekte foto brukes hvis det ligger i `bilder/` (navnet i `foto` + .jpg/.png/…),
  // ellers vises den tegnede avataren i `bilde`. Se bilder/KREDITERING.md for fotografene.
  harry: { navn: 'Harry Styles', ikon: '🎤', foto: 'harry-styles', bilde: 'bilder/harry-styles.svg', egennavn: true },
  adele: { navn: 'Adele', ikon: '🎤', foto: 'adele', bilde: 'bilder/adele.svg', egennavn: true },
  billie: { navn: 'Billie Eilish', ikon: '🎤', foto: 'billie-eilish', bilde: 'bilder/billie-eilish.svg', egennavn: true },
  michael: { navn: 'Michael Jackson', ikon: '🎤', foto: 'michael-jackson', bilde: 'bilder/michael-jackson.svg', egennavn: true },
};

// ---------- Lodd ----------

// Hvert lodd har 3 × 3 felt. `felter` er de ni symbolene loddet inneholder.
// Utfallet er fast (samme vinnersymbol hver gang), men hvilket felt hvert symbol
// havner i avgjøres mens man skraper – se `lagTrekning` under.
// Tre like symboler gir gevinst (`premie`).
// Valgfritt: `resultat` = egen tekst som vises når loddet er ferdig skrapet.
// Uten `premie` står det bare «Finn 3 like symboler» på loddet.
const ANTALL_FELTER = 9;

// Rekkefølgen her er rekkefølgen i bunken: det første loddet ligger øverst
// og må skrapes først (når → hvor → hva).
const LODD = [
  {
    // Vinnerlodd: 3 × sol
    id: 'vaer',
    undertekst: 'Se hvilken årstid gaven din kan brukes',
    ikon: '☀️',
    farge: '#d19a1c',
    farge2: '#7a520a',
    // Ingen pengepremie – gevinsten er en opplevelse, og teksten under vises når loddet er skrapet.
    resultat: 'Opplevelsen din skal brukes i august!',
    felter: [
      'vind', 'sol', 'sno',
      'tulipan', 'sol', 'vind',
      'sno', 'tulipan', 'sol',
    ],
  },
  {
    // Vinnerlodd: 3 × Colosseum
    id: 'reise',
    undertekst: 'Hvor skal opplevelsen være?',
    ikon: '✈️',
    farge: '#2f9a62',
    farge2: '#13522f',
    // Gevinsten er en reise – teksten under vises når loddet er ferdig skrapet.
    resultat: 'Du skal til Roma!',
    felter: [
      'eiffeltarnet', 'fjell', 'colosseum',
      'strand', 'colosseum', 'eiffeltarnet',
      'fjell', 'strand', 'colosseum',
    ],
  },
  {
    // Vinnerlodd: 3 × Harry Styles
    id: 'konsert',
    undertekst: 'Hva er opplevelsen?',
    ikon: '🎤',
    farge: '#5b5fe0',
    farge2: '#262a86',
    resultat: 'Du skal på Harry Styles-konsert!',
    felter: [
      'adele', 'harry', 'billie',
      'michael', 'adele', 'harry',
      'billie', 'michael', 'harry',
    ],
  },
];

// Varsle i konsollen hvis et lodd er satt opp feil.
for (const l of LODD) {
  if (l.felter.length !== ANTALL_FELTER) {
    console.warn(`Loddet "${l.id}" har ${l.felter.length} felt, men skal ha ${ANTALL_FELTER}.`);
  }
  for (const s of l.felter) {
    if (!SYMBOLER[s]) console.warn(`Loddet "${l.id}" bruker ukjent symbol "${s}".`);
  }
}

// Spenning til slutt: det tredje like symbolet dukker alltid opp i et av de to
// siste feltene personen skraper fram – uansett hvilken rekkefølge de skraper i.
// Et felt får sitt symbol i det øyeblikket man begynner å skrape på det. De sju
// første feltene får to av vinnersymbolene og fem andre; det tredje vinnersymbolet
// og ett annet holdes tilbake til felt nr. 8 og 9 (i tilfeldig rekkefølge).
function lagTrekning(l) {
  const stokk = (liste) => {
    const a = [...liste];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const vinner = vinnersymbol(l);
  if (!vinner) return stokk(l.felter);
  const vinnere = l.felter.filter((s) => s === vinner);
  const andre = stokk(l.felter.filter((s) => s !== vinner));
  const sene = stokk([vinnere.pop(), andre.pop()]);
  return [...stokk([...vinnere, ...andre]), ...sene];
}

// Andel av skrapefeltene (0–1) som må skrapes før loddet avsløres helt og resultatet vises.
const AVSLOR_VED = 0.8;

// Symbolet som forekommer minst tre ganger, eller null hvis loddet ikke vinner.
function vinnersymbol(l) {
  const antall = {};
  for (const s of l.felter) antall[s] = (antall[s] || 0) + 1;
  return Object.keys(antall).find((s) => antall[s] >= 3) ?? null;
}

// ---------- Status ----------

// Holdes bare i minnet: navigering mellom oversikt og lodd husker hva som er
// skrapet, men en refresh av siden nullstiller alle loddene.
let skrapestatus = {};

function hentStatus() {
  return skrapestatus;
}

function lagreStatus(status) {
  skrapestatus = status;
}

function erSkrapet(id) {
  return Boolean(hentStatus()[id]?.skrapet);
}

// `plassering` = symbolet i hvert felt (felt 1–9), slik det ble skrapet fram.
function markerSkrapet(id, plassering) {
  const status = hentStatus();
  status[id] = { skrapet: true, plassering, tidspunkt: new Date().toISOString() };
  lagreStatus(status);
}

function plasseringFor(l) {
  return hentStatus()[l.id]?.plassering ?? Array(ANTALL_FELTER).fill(null);
}

// ---------- Ruting ----------

const app = document.getElementById('app');

// Loddene som fortsatt ligger i bunken, øverste først.
function iBunken() {
  return LODD.filter((l) => !erSkrapet(l.id));
}

// Et lodd kan åpnes hvis det er skrapet, eller ligger øverst i bunken.
function kanApnes(l) {
  return erSkrapet(l.id) || iBunken()[0] === l;
}

function rute() {
  const treff = location.hash.match(/^#\/lodd\/(.+)$/);
  const lodd = treff && LODD.find((l) => l.id === treff[1]);
  if (lodd && kanApnes(lodd)) {
    visLodd(lodd);
  } else {
    if (lodd) history.replaceState(null, '', '#/');
    visOversikt();
  }
  window.scrollTo(0, 0);
}

// ---------- Visninger ----------

function fargeStil(l) {
  return `--farge:${l.farge};--farge2:${l.farge2}`;
}

function resultatTekst(l) {
  if (!vinnersymbol(l)) return 'Ingen gevinst';
  return l.premie ? `Gevinst: ${l.premie}` : l.resultat ?? 'Vinner';
}

// Hindrer linjeskift inni f.eks. «1 000 kr».
function udeltTekst(tekst) {
  return tekst.replace(/ /g, ' ');
}

// Symbolnavn midt i en setning: «sol», men «Colosseum» (egennavn beholder stor bokstav).
function symbolITekst(nokkel) {
  const s = SYMBOLER[nokkel];
  return s.egennavn ? s.navn : s.navn.toLowerCase();
}

// ---------- Bildekreditering ----------
// CC BY-lisensene krever at fotografen krediteres der fotoene vises (se bilder/KREDITERING.md).
// Lenken vises først når et lodd med foto er skrapet, så navnene ikke avslører noe på forhånd.

const CC_BY_2 = { navn: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' };
const CC_BY_4 = { navn: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' };

const KREDITERING = {
  harry: { fotograf: 'Raph_PH', lisens: CC_BY_2, kilde: 'https://commons.wikimedia.org/wiki/File:HarryStylesWembley170623_(65_of_93)_(52982678051)_(cropped_2).jpg' },
  adele: { fotograf: 'Marc E.', lisens: CC_BY_2, kilde: 'https://commons.wikimedia.org/wiki/File:Adele_2016.jpg' },
  billie: { fotograf: 'Raph_PH', lisens: CC_BY_4, kilde: 'https://commons.wikimedia.org/wiki/File:BillieEilishO2140725-39_-_54665577407_(cropped).jpg' },
  michael: { fotograf: 'Matthew Rolston, distribuert av Epic Records', lisens: null, kilde: 'https://commons.wikimedia.org/wiki/File:Michael_Jackson_1983_(3x4_cropped)_(contrast).jpg' },
};

// Kreditering for fotoene på de gitte loddene, eller tom streng hvis ingen har foto.
function krediteringHtml(lodd) {
  const nokler = [...new Set(lodd.flatMap((l) => l.felter))].filter((n) => KREDITERING[n]);
  if (!nokler.length) return '';
  const linjer = nokler.map((n) => {
    const k = KREDITERING[n];
    const lisens = k.lisens
      ? `<a href="${k.lisens.url}" target="_blank" rel="noopener">${k.lisens.navn}</a>`
      : 'offentlig eiendom';
    return `<li>${SYMBOLER[n].navn}: foto av ${k.fotograf}, ${lisens},
      <a href="${k.kilde}" target="_blank" rel="noopener">Wikimedia Commons</a></li>`;
  }).join('');
  return `
    <details class="kreditering">
      <summary>ⓘ Bildekreditering</summary>
      <ul>${linjer}</ul>
      <p>Fotoene er beskåret og skalert ned.</p>
    </details>`;
}

function loddNummer(l) {
  return `Nr. ${String(LODD.indexOf(l) + 1).padStart(4, '0')}`;
}

// Innholdet i ett symbolfelt: eget bilde hvis det finnes, ellers emoji.
// Fotografier fyller hele feltet; tegninger (SVG) skaleres inn med luft rundt.
function symbolInnhold(nokkel) {
  const s = SYMBOLER[nokkel];
  if (!s) return '';
  return s.bilde
    ? `<img class="${s.erFoto ? 'symbol-foto' : 'symbol-bilde'}" data-symbol="${nokkel}" src="${s.bilde}" alt="${s.navn}" draggable="false">`
    : `<span class="symbol-ikon" role="img" aria-label="${s.navn}">${s.ikon}</span>`;
}

// Symboler med `foto` ser etter et ekte bilde i `bilder/`, f.eks. bilder/harry-styles.jpg
// (jpg, jpeg, png eller webp). Finnes det, brukes det i stedet for tegningen i `bilde`.
function finnFotoer() {
  for (const [nokkel, s] of Object.entries(SYMBOLER)) {
    if (!s.foto) continue;
    const kandidater = ['jpg', 'jpeg', 'png', 'webp'].map((e) => `bilder/${s.foto}.${e}`);
    const prov = (i) => {
      if (i >= kandidater.length) return; // ingen foto – behold tegningen
      const test = new Image();
      test.onload = () => {
        s.bilde = kandidater[i];
        s.erFoto = true;
        // Bytt bildet i det som allerede vises, uten å tegne siden på nytt (skrapingen beholdes).
        for (const img of document.querySelectorAll(`img[data-symbol="${nokkel}"]`)) {
          img.src = s.bilde;
          img.className = 'symbol-foto';
        }
      };
      test.onerror = () => prov(i + 1);
      test.src = kandidater[i];
    };
    prov(0);
  }
}

// Rutenettet med de ni feltene (3 × 3). `plassering` er symbolet i hvert felt,
// eller null for felt som ikke er skrapet fram ennå (de vises tomme).
function symbolRuter(l, klasse, plassering) {
  const vinner = vinnersymbol(l);
  return plassering
    .map((s) => {
      const treff = s && s === vinner ? ' treff' : '';
      return `<span class="${klasse}${treff}">${s ? symbolInnhold(s) : ''}</span>`;
    })
    .join('');
}

// Hvordan skrapede lodd ligger strødd på bordet (rotasjon i grader, forskyvning i px).
const PLASSERINGER = [
  { rot: -6, x: 4, y: 10 },
  { rot: 4, x: -3, y: -4 },
  { rot: -2, x: 6, y: 6 },
  { rot: 7, x: -4, y: 12 },
];

// Hvordan loddene i bunken ligger forskjøvet under hverandre (0 = øverst).
const BUNKELAG = [
  { rot: -2, x: 0, y: 0 },
  { rot: 5, x: 10, y: 12 },
  { rot: -6, x: -10, y: 22 },
  { rot: 3, x: 6, y: 30 },
];

// `under` = loddet ligger under et annet i bunken og kan ikke åpnes ennå.
function billett(l, p, i, under = false) {
  const skrapet = erSkrapet(l.id);
  const vinner = skrapet && vinnersymbol(l);
  const etikett = `${MERKENAVN} ${loddNummer(l).toLowerCase()}, ${skrapet ? `skrapet. ${resultatTekst(l)}` : "ikke skrapet"}`;

  let status = 'Ny';
  if (skrapet) status = vinner ? 'Vinner' : 'Ingen gevinst';

  return `
    <li class="plass ${under ? 'under' : ''}" style="--rot:${p.rot}deg;--x:${p.x}px;--y:${p.y}px;--i:${i}" ${under ? 'inert' : ''}>
      <a class="billett ${skrapet ? 'er-skrapet' : ''}" href="#/lodd/${l.id}" style="${fargeStil(l)}" aria-label="${etikett}">
        <span class="billett-navn">${MERKENAVN}</span>
        <span class="billett-undertekst">${l.undertekst}</span>
        <span class="minifelt ${skrapet ? 'skrapet' : ''} ${vinner ? 'har-vinner' : ''}" aria-hidden="true">
          ${symbolRuter(l, 'mini-rute', plasseringFor(l))}
        </span>
        <span class="billett-fot">
          <span>${loddNummer(l)}</span>
          <span>${status}</span>
        </span>
      </a>
      ${vinner ? '<span class="stempel" aria-hidden="true">Vinner!</span>' : ''}
    </li>`;
}

function visOversikt() {
  document.title = MERKENAVN;
  const bunke = iBunken();
  const skrapede = LODD.filter((l) => erSkrapet(l.id));
  const antallSkrapet = skrapede.length;

  let ingress = 'Alle er skrapet';
  if (antallSkrapet === 0) ingress = 'Start med loddet øverst i bunken';
  else if (bunke.length > 0) ingress = `${bunke.length} igjen i bunken`;

  // Nederste lodd tegnes først, så det øverste havner på toppen.
  const bunkeHtml = bunke
    .map((l, dybde) => ({ l, dybde }))
    .reverse()
    .map(({ l, dybde }, i) => billett(l, BUNKELAG[Math.min(dybde, BUNKELAG.length - 1)], i, dybde > 0))
    .join('');

  const skrapedeHtml = skrapede
    .map((l, i) => billett(l, PLASSERINGER[i % PLASSERINGER.length], bunke.length + i))
    .join('');

  app.innerHTML = `
    <header class="topp">
      <h1>Mine ${MERKENAVN}</h1>
      <p class="ingress">${ingress}</p>
    </header>
    <div class="bordflate">
      ${bunke.length ? `<ul class="bunke" aria-label="Bunke med uskrapte lodd">${bunkeHtml}</ul>` : ''}
      ${skrapede.length ? `
        <section class="skrapede" aria-label="Skrapede lodd">
          <h2>Skrapet</h2>
          <ul class="lodd-rad">${skrapedeHtml}</ul>
        </section>` : ''}
    </div>
    ${antallSkrapet > 0 ? '<button class="lenkeknapp" id="nullstill" type="button">Nullstill alle</button>' : ''}
    ${krediteringHtml(skrapede)}
  `;

  document.getElementById('nullstill')?.addEventListener('click', () => {
    lagreStatus({});
    visOversikt();
  });
}

function visLodd(l) {
  document.title = `${MERKENAVN} – ${loddNummer(l)}`;
  const skrapet = erSkrapet(l.id);
  const vinner = vinnersymbol(l);
  const premie = l.premie ? udeltTekst(l.premie) : '';
  let resultat = 'Ingen tre like denne gangen. Bedre lykke neste gang!';
  if (l.resultat) resultat = l.resultat;
  else if (vinner && premie) resultat = `Gratulerer! Du fant 3 × ${symbolITekst(vinner)} og vant ${premie}.`;
  else if (vinner) resultat = `Gratulerer! Du fant 3 × ${symbolITekst(vinner)}!`;
  const regel = premie
    ? `Finn 3 like symboler og vinn <strong>${premie}</strong>`
    : 'Finn 3 like symboler';

  app.innerHTML = `
    <a class="tilbake" href="#/">← Mine ${MERKENAVN}</a>
    <div class="lodd-ramme">
    <article class="lodd" style="${fargeStil(l)}">
      <header class="lodd-topp">
        <span class="lodd-ikon" aria-hidden="true">${l.ikon}</span>
        <div>
          <h1>${MERKENAVN}</h1>
          <p>${l.undertekst}</p>
        </div>
      </header>
      <p class="regel">${regel}</p>
      <div class="symbolfelt ${skrapet ? 'avslort' : ''} ${vinner ? 'har-vinner' : ''}">
        ${symbolRuter(l, 'rute', plasseringFor(l))}
        ${skrapet ? '' : '<canvas class="belegg" role="img" aria-label="Ni skrapefelt. Dra fingeren eller musen over feltene for å skrape."></canvas>'}
      </div>
      <p class="hint" id="hint">${
        skrapet
          ? 'Dette loddet er allerede skrapet.'
          : 'Dra fingeren eller musen over feltene · <button type="button" id="skrapAlt">Skrap alt</button>'
      }</p>
      <p class="lodd-fot">${loddNummer(l)}</p>
    </article>
    </div>
    <div class="handling" id="handling" ${skrapet ? '' : 'hidden'}>
      <p class="resultat" aria-live="polite">${resultat}</p>
      <a class="knapp" href="#/">Tilbake til oversikten</a>
      ${krediteringHtml([l])}
    </div>
  `;

  if (skrapet) return;

  const felt = app.querySelector('.symbolfelt');
  const canvas = app.querySelector('.belegg');
  const ruter = [...felt.querySelectorAll('.rute')];

  // Symbolene deles ut i den rekkefølgen feltene blir skrapet fram.
  const trekning = lagTrekning(l);
  const plassering = Array(ruter.length).fill(null);
  const vedNyRute = (indeks) => {
    const symbol = trekning[plassering.filter(Boolean).length];
    plassering[indeks] = symbol;
    ruter[indeks].innerHTML = symbolInnhold(symbol);
    if (symbol === vinner) ruter[indeks].classList.add('treff');
  };

  const skrapefelt = lagSkrapefelt(canvas, ruter, vedNyRute, () => {
    markerSkrapet(l.id, plassering);
    felt.classList.add('avslort');
    document.getElementById('hint').hidden = true;
    document.getElementById('handling').hidden = false;
    if (vinner) navigator.vibrate?.([30, 40, 60]);
  });

  document.getElementById('skrapAlt').addEventListener('click', skrapefelt.avslor);
}

// ---------- Skrapeeffekten ----------

// Ett lerret dekker hele rutenettet, men sølvbelegget tegnes bare over de ni
// rutene. Andelen skrapet måles mot hvor mye belegg det var fra starten.
// `vedNyRute(indeks)` kalles første gang penselen treffer en rute, før noe av
// den blir synlig – slik at symbolet kan bestemmes akkurat da.
function lagSkrapefelt(canvas, ruter, vedNyRute, naarFerdig) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let bredde = 0;
  let hoyde = 0;
  let pensel = 20;
  let beleggFraStart = 1;
  let sistePunkt = null;
  let aktivPeker = null;
  let bevegelser = 0;
  let harSkrapet = false;
  let ferdig = false;
  let former = [];
  const startet = new Set();

  tegnBelegg();

  // Tegn på nytt hvis størrelsen endres før brukeren har begynt å skrape.
  const vedEndring = () => {
    if (!canvas.isConnected) return window.removeEventListener('resize', vedEndring);
    if (!harSkrapet && !ferdig) tegnBelegg();
  };
  window.addEventListener('resize', vedEndring);

  function ruteFormer() {
    const c = canvas.getBoundingClientRect();
    return ruter.map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - c.left, y: r.top - c.top, b: r.width, h: r.height };
    });
  }

  function rundRekt(x, y, b, h, radius) {
    if (ctx.roundRect) ctx.roundRect(x, y, b, h, radius);
    else ctx.rect(x, y, b, h);
  }

  function tegnBelegg() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    bredde = r.width;
    hoyde = r.height;
    pensel = Math.max(14, bredde * 0.055);
    canvas.width = Math.round(bredde * dpr);
    canvas.height = Math.round(hoyde * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    former = ruteFormer();

    // Bare innenfor rutene
    ctx.save();
    ctx.beginPath();
    for (const f of former) rundRekt(f.x, f.y, f.b, f.h, 10);
    ctx.clip();

    // Sølvbelegg som ett ark over alle rutene
    const g = ctx.createLinearGradient(0, 0, bredde, hoyde);
    g.addColorStop(0, '#c3c8cf');
    g.addColorStop(0.35, '#eef0f3');
    g.addColorStop(0.5, '#b4bac2');
    g.addColorStop(0.7, '#e4e7eb');
    g.addColorStop(1, '#aeb4bc');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, bredde, hoyde);

    // Litt korn så det ser metallisk ut
    const antallKorn = Math.round((bredde * hoyde) / 30);
    for (let i = 0; i < antallKorn; i++) {
      ctx.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(60,66,74,0.12)';
      ctx.fillRect(Math.random() * bredde, Math.random() * hoyde, 1.2, 1.2);
    }

    // Et spørsmålstegn i hver rute
    ctx.fillStyle = 'rgba(70, 76, 85, 0.45)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of former) {
      ctx.font = `800 ${Math.round(f.h * 0.42)}px system-ui, -apple-system, sans-serif`;
      ctx.fillText('?', f.x + f.b / 2, f.y + f.h / 2 + 1);
    }
    ctx.restore();

    beleggFraStart = Math.max(1, tellBelegg());

    // Fra nå av "visker" alt vi tegner ut belegget
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }

  function punkt(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * bredde,
      y: ((e.clientY - r.top) / r.height) * hoyde,
    };
  }

  // Finn ruter som penselen treffer for første gang langs streken, i den
  // rekkefølgen de treffes, og si fra om dem før streken tegnes.
  function merkNyeRuter(fra, til) {
    if (startet.size === former.length) return;
    const lengde = Math.hypot(til.x - fra.x, til.y - fra.y);
    const steg = Math.max(1, Math.ceil(lengde / (pensel * 0.5)));
    for (let s = 0; s <= steg; s++) {
      const px = fra.x + ((til.x - fra.x) * s) / steg;
      const py = fra.y + ((til.y - fra.y) * s) / steg;
      former.forEach((f, i) => {
        if (startet.has(i)) return;
        const dx = Math.max(f.x - px, 0, px - (f.x + f.b));
        const dy = Math.max(f.y - py, 0, py - (f.y + f.h));
        if (dx * dx + dy * dy < pensel * pensel) {
          startet.add(i);
          vedNyRute(i);
        }
      });
    }
  }

  function skrap(fra, til) {
    harSkrapet = true;
    merkNyeRuter(fra, til);
    ctx.lineWidth = pensel * 2;
    ctx.beginPath();
    ctx.moveTo(fra.x, fra.y);
    ctx.lineTo(til.x, til.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(til.x, til.y, pensel, 0, Math.PI * 2);
    ctx.fill();
  }

  // Antall (stikkprøve-)piksler som fortsatt har belegg
  function tellBelegg() {
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const steg = 4 * 6; // sjekk hver 6. piksel – raskt og presist nok
    let dekket = 0;
    for (let i = 3; i < data.length; i += steg) {
      if (data[i] >= 128) dekket++;
    }
    return dekket;
  }

  function andelSkrapet() {
    return 1 - tellBelegg() / beleggFraStart;
  }

  function sjekk() {
    if (!ferdig && andelSkrapet() >= AVSLOR_VED) avslor();
  }

  function avslor() {
    if (ferdig) return;
    ferdig = true;
    // Ruter som ikke er skrapet ennå får symbolene sine nå, før belegget forsvinner.
    former.forEach((_, i) => {
      if (!startet.has(i)) {
        startet.add(i);
        vedNyRute(i);
      }
    });
    window.removeEventListener('resize', vedEndring);
    canvas.classList.add('borte');
    canvas.addEventListener('transitionend', () => canvas.remove(), { once: true });
    setTimeout(() => canvas.remove(), 700); // reserve hvis transition er slått av
    naarFerdig();
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (ferdig || aktivPeker !== null) return;
    e.preventDefault();
    aktivPeker = e.pointerId;
    canvas.setPointerCapture(e.pointerId);
    sistePunkt = punkt(e);
    skrap(sistePunkt, sistePunkt);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== aktivPeker || ferdig) return;
    const hendelser = e.getCoalescedEvents?.() ?? [e];
    for (const h of hendelser.length ? hendelser : [e]) {
      const p = punkt(h);
      skrap(sistePunkt, p);
      sistePunkt = p;
    }
    if (++bevegelser % 10 === 0) sjekk();
  });

  const slipp = (e) => {
    if (e.pointerId !== aktivPeker) return;
    aktivPeker = null;
    sistePunkt = null;
    sjekk();
  };
  canvas.addEventListener('pointerup', slipp);
  canvas.addEventListener('pointercancel', slipp);

  return { avslor };
}

// ---------- Passord ----------
// Enkel sperre så ikke tilfeldige besøkende kommer inn. Ikke ekte sikkerhet:
// passordet står her i kildekoden. Låses opp én gang per enhet.

const PASSORD = 'julegave2026';
const OPPLAST_NOKKEL = 'opplevelsesflax-opplast';

function erOpplast() {
  try { return localStorage.getItem(OPPLAST_NOKKEL) === '1'; } catch { return false; }
}

function visPassord() {
  document.title = MERKENAVN;
  app.innerHTML = `
    <form class="passord" id="passordskjema" novalidate>
      <h1>${MERKENAVN}</h1>
      <label for="passordfelt">Skriv inn passordet</label>
      <input id="passordfelt" type="password" autocomplete="off" autocapitalize="off"
             spellcheck="false" aria-describedby="passordfeil" required>
      <p class="passord-feil" id="passordfeil" role="alert"></p>
      <button class="knapp" type="submit">Lås opp</button>
    </form>
  `;
  const felt = document.getElementById('passordfelt');
  const feil = document.getElementById('passordfeil');
  felt.focus();
  document.getElementById('passordskjema').addEventListener('submit', (e) => {
    e.preventDefault();
    if (felt.value.trim().toLowerCase() === PASSORD) {
      try { localStorage.setItem(OPPLAST_NOKKEL, '1'); } catch { /* privat modus: spør igjen neste gang */ }
      start();
    } else {
      feil.textContent = 'Feil passord – prøv igjen.';
      felt.select();
    }
  });
}

// ---------- Start ----------

function start() {
  window.addEventListener('hashchange', rute);
  rute();
  finnFotoer();
}

if (erOpplast()) start();
else visPassord();
