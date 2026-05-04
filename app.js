'use strict';

// ── Baza de date specii ───────────────────────────────────────────────────────
const ALL_SPECIES = [
  ["MO","Molid","Picea abies","Rășinoase"],
  ["BR","Brad","Abies alba","Rășinoase"],
  ["PI","Pin silvic","Pinus sylvestris","Rășinoase"],
  ["PN","Pin negru","Pinus nigra","Rășinoase"],
  ["PS","Pin strob","Pinus strobus","Rășinoase"],
  ["LA","Larice","Larix decidua","Rășinoase"],
  ["DU","Duglas","Pseudotsuga menziesii","Rășinoase"],
  ["TI","Tisă","Taxus baccata","Rășinoase"],
  ["ZA","Zâmbru","Pinus cembra","Rășinoase"],
  ["JNP","Jneapăn","Pinus mugo","Rășinoase"],
  ["FA","Fag","Fagus sylvatica","Foioase principale"],
  ["ST","Stejar pedunculat","Quercus robur","Foioase principale"],
  ["GO","Gorun","Quercus petraea","Foioase principale"],
  ["CE","Cer","Quercus cerris","Foioase principale"],
  ["GN","Gârnița","Quercus frainetto","Foioase principale"],
  ["SB","Stejar brumăriu","Quercus pedunculiflora","Foioase principale"],
  ["SPU","Stejar pufos","Quercus pubescens","Foioase principale"],
  ["DT","Diverse tari","—","Foioase principale"],
  ["PAM","Paltin de munte","Acer pseudoplatanus","Foioase moi"],
  ["PAC","Paltin de câmp","Acer platanoides","Foioase moi"],
  ["FR","Frasin","Fraxinus excelsior","Foioase moi"],
  ["FRO","Frasin de câmp","Fraxinus pennsylvanica","Foioase moi"],
  ["TE","Tei pucios","Tilia cordata","Foioase moi"],
  ["TEA","Tei argintiu","Tilia tomentosa","Foioase moi"],
  ["CA","Carpen","Carpinus betulus","Foioase moi"],
  ["CI","Cireș sălbatic","Prunus avium","Foioase moi"],
  ["ME","Mesteacăn","Betula pendula","Foioase moi"],
  ["AN","Anin negru","Alnus glutinosa","Foioase moi"],
  ["AM","Anin de munte","Alnus incana","Foioase moi"],
  ["PL","Plop tremurător","Populus tremula","Foioase moi"],
  ["PLH","Plop hibrid","Populus x canadensis","Foioase moi"],
  ["PLA","Plop alb","Populus alba","Foioase moi"],
  ["PLN","Plop negru","Populus nigra","Foioase moi"],
  ["SA","Salcie albă","Salix alba","Foioase moi"],
  ["SC","Scoruș de munte","Sorbus aucuparia","Foioase moi"],
  ["SCA","Scoruș de câmp","Sorbus torminalis","Foioase moi"],
  ["UL","Ulm de câmp","Ulmus minor","Foioase moi"],
  ["ULM","Ulm de munte","Ulmus glabra","Foioase moi"],
  ["JU","Jugastru","Acer campestre","Foioase moi"],
  ["AR","Arțar tătăresc","Acer tataricum","Foioase moi"],
  ["PR","Pâr pădureț","Pyrus pyraster","Foioase moi"],
  ["MP","Măr pădureț","Malus sylvestris","Foioase moi"],
  ["NU","Nuc comun","Juglans regia","Foioase moi"],
  ["CAR","Castan comestibil","Castanea sativa","Foioase moi"],
  ["OA","Ostrița","Ostrya carpinifolia","Foioase moi"],
  ["DM","Diverse moi","—","Foioase moi"],
  ["SAL","Salcâm","Robinia pseudoacacia","Exotice / Plantații"],
  ["NUN","Nuc negru","Juglans nigra","Exotice / Plantații"],
  ["GLE","Glădiță","Gleditsia triacanthos","Exotice / Plantații"],
  ["OT","Oțetar","Rhus typhina","Exotice / Plantații"],
  ["PAU","Paulownia","Paulownia tomentosa","Exotice / Plantații"],
  ["AIL","Ailant","Ailanthus altissima","Exotice / Plantații"],
];

const TIPS = ["Rășinoase","Foioase principale","Foioase moi","Exotice / Plantații"];
const TIP_COLOR = {
  "Rășinoase":          {hdr:"#1a3a5c",bg:"#e8f4fc"},
  "Foioase principale": {hdr:"#2d5a27",bg:"#e8f4e4"},
  "Foioase moi":        {hdr:"#6b4c10",bg:"#fdf4e0"},
  "Exotice / Plantații":{hdr:"#5a1a4a",bg:"#fce8f4"},
};

const DIAMETERS = Array.from({length:24}, (_,i) => 8 + i*4); // 8,12,...,100
const QUALITIES = ["Cal. I","Cal. II","Cal. III","Uscați"];
const Q_COLOR   = ["#c8e6c9","#dcedc8","#fff9c4","#ffcdd2"];
const Q_FONT    = ["#1a5a1a","#5a7a10","#8a5a10","#8a1a1a"];

// C500: suprafata cerc = 500 m², raza = 12.62 m
const C500_AREA = 500; // m²
const HA = 10000;      // m² per ha

// ── State ─────────────────────────────────────────────────────────────────────
const DEFAULT_STATE = {
  screen: "picker",         // picker | setup | fisa | centralizator
  selectedCods: [],
  extras: [],
  mode: "C500",             // "C500" | "integrala"
  meta: {
    ocol:"", unitProd:"", ua:"", suprafata:"",
    procedeul:"C500", razaCercului:"12.62",
    distIntreCercuri:"", operator:"", data:""
  },
  // C500: data[cercNr][sp][d][q] = count
  // Integrala: data["INT"][sp][d][q] = count
  data: {},
  activeCerc: 1,
  totalCercuri: null,       // null = necunoscut, se adaugă dinamic
  notes: "",
};

let S = JSON.parse(JSON.stringify(DEFAULT_STATE));

function save() {
  try { localStorage.setItem("fisaC500_v2", JSON.stringify(S)); } catch(e) {}
}
function load() {
  try {
    const raw = localStorage.getItem("fisaC500_v2");
    if (raw) S = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), JSON.parse(raw));
  } catch(e) {}
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function allSp()  { return [...ALL_SPECIES.map(([cod,n,l,t])=>({cod,n,l,t})), ...S.extras]; }
function selSp()  { return allSp().filter(s=>S.selectedCods.includes(s.cod)); }

function cercKeys() {
  // All cerc keys used so far, sorted
  return Object.keys(S.data).map(Number).sort((a,b)=>a-b);
}
function dataKey() { return S.mode==="integrala" ? "INT" : S.activeCerc; }

function getN(cerc, sp, d, q) { return S.data[cerc]?.[sp]?.[d]?.[q] || 0; }
function setN(cerc, sp, d, q, v) {
  v = Math.max(0, v);
  if (!S.data[cerc]) S.data[cerc] = {};
  if (!S.data[cerc][sp]) S.data[cerc][sp] = {};
  if (!S.data[cerc][sp][d]) S.data[cerc][sp][d] = {};
  S.data[cerc][sp][d][q] = v;
  save(); render();
}
function bump(sp, d, q, delta) { setN(dataKey(), sp, d, q, getN(dataKey(),sp,d,q)+delta); }

function totalCercSp(cerc, sp) {
  return DIAMETERS.reduce((s,d)=>s+QUALITIES.reduce((ss,_,q)=>ss+getN(cerc,sp,d,q),0),0);
}
function totalCerc(cerc) { return selSp().reduce((s,sp)=>s+totalCercSp(cerc,sp.cod),0); }
function totalGeneral()  { return cercKeys().reduce((s,c)=>s+totalCerc(c),0); }

// N arbori/ha pentru C500
function nHa(n, nCercuri) {
  if (!nCercuri || !n) return 0;
  const suprafataCercuri = nCercuri * C500_AREA; // m²
  return Math.round(n * HA / suprafataCercuri);
}

function tallyStr(n) {
  if (!n) return '<span style="color:#ddd;font-size:13px">·</span>';
  const g=Math.floor(n/5), r=n%5;
  return `<span style="font-size:10px;letter-spacing:-1px;line-height:1">${"𝄁".repeat(g)}${"||||".slice(0,r)}</span><br><b style="font-size:10px">${n}</b>`;
}

function btn(label, onclick, bg="#2d5a27", extra="") {
  return `<button onclick="${onclick}"
    style="background:${bg};color:white;border:none;border-radius:6px;
      padding:8px 13px;cursor:pointer;font-size:12px;font-weight:bold;
      font-family:Arial;${extra}">${label}</button>`;
}

// ── SCREEN 1: Species Picker ──────────────────────────────────────────────────
function renderPicker() {
  const search = document.getElementById("sp-search")?.value.toLowerCase()||"";
  const all = allSp();
  const filtered = search
    ? all.filter(s=>s.cod.toLowerCase().includes(search)||
        s.n.toLowerCase().includes(search)||s.l.toLowerCase().includes(search))
    : all;

  let html = `
  <div style="min-height:100vh;background:linear-gradient(160deg,#0f2410,#1e4a18,#0f2410);
    padding:18px 12px;font-family:Arial,sans-serif">
  <div style="max-width:860px;margin:0 auto">

    <div style="text-align:center;margin-bottom:20px">
      <div style="font-size:26px;font-weight:bold;color:#a8d5a2">🌲 Foaie de Punctaj</div>
      <div style="color:#7ab872;font-size:13px;margin-top:4px">
        Pasul 1 — Selectează speciile din parchet
      </div>
    </div>

    <!-- Mod inventariere -->
    <div style="background:rgba(255,255,255,0.08);border-radius:10px;
      padding:14px 16px;margin-bottom:16px;border:1px solid #4a7c42">
      <div style="color:#a8d5a2;font-weight:bold;font-size:13px;margin-bottom:10px">
        Modul de inventariere:
      </div>
      <div style="display:flex;gap:10px">
        <div onclick="setMode('C500')"
          style="flex:1;border-radius:8px;padding:12px;cursor:pointer;text-align:center;
            border:2px solid ${S.mode==='C500'?'#7ab872':'rgba(255,255,255,0.2)'};
            background:${S.mode==='C500'?'#2d5a27':'rgba(255,255,255,0.05)'};
            color:white;transition:all 0.15s">
          <div style="font-size:20px">⭕</div>
          <div style="font-weight:bold;font-size:14px;margin-top:4px">C500</div>
          <div style="font-size:11px;opacity:0.8;margin-top:2px">Cercuri de probă<br>500 m² (r=12,62 m)</div>
        </div>
        <div onclick="setMode('integrala')"
          style="flex:1;border-radius:8px;padding:12px;cursor:pointer;text-align:center;
            border:2px solid ${S.mode==='integrala'?'#7ab872':'rgba(255,255,255,0.2)'};
            background:${S.mode==='integrala'?'#2d5a27':'rgba(255,255,255,0.05)'};
            color:white;transition:all 0.15s">
          <div style="font-size:20px">🌳</div>
          <div style="font-weight:bold;font-size:14px;margin-top:4px">Integrală</div>
          <div style="font-size:11px;opacity:0.8;margin-top:2px">Toți arborii<br>din parchet</div>
        </div>
      </div>
    </div>

    <!-- Search -->
    <div style="position:relative;margin-bottom:14px">
      <input id="sp-search" type="search" value="${search}"
        oninput="render()"
        placeholder="🔍  Caută specie — cod, denumire, latină..."
        style="width:100%;padding:11px 14px;font-size:14px;border-radius:8px;
          border:2px solid #3a6e34;background:rgba(255,255,255,0.1);
          color:white;box-sizing:border-box;outline:none;font-family:Arial">
    </div>`;

  // Species groups
  TIPS.forEach(tip => {
    const group = filtered.filter(s=>s.t===tip);
    if (!group.length) return;
    const tc = TIP_COLOR[tip];
    const selCount = group.filter(s=>S.selectedCods.includes(s.cod)).length;
    const allIn = selCount===group.length && group.length>0;
    html += `
    <div style="margin-bottom:12px;border-radius:10px;overflow:hidden;
      border:1px solid ${tc.hdr}55;box-shadow:0 3px 12px rgba(0,0,0,0.2)">
      <div onclick="toggleGroup('${tip}')"
        style="background:${tc.hdr};color:white;padding:9px 14px;
          display:flex;justify-content:space-between;align-items:center;cursor:pointer">
        <div style="font-weight:bold;font-size:13px">
          ${tip}
          <span style="background:rgba(255,255,255,0.2);border-radius:10px;
            padding:1px 9px;font-size:11px;margin-left:8px">${group.length}</span>
          ${selCount>0?`<span style="background:rgba(255,255,255,0.35);border-radius:10px;
            padding:1px 9px;font-size:11px;margin-left:4px">✓${selCount}</span>`:""}
        </div>
        <span style="font-size:11px;opacity:0.7">${allIn?"↑ toate":"↓ toate"}</span>
      </div>
      <div style="background:${tc.bg};padding:10px 10px;display:flex;flex-wrap:wrap;gap:7px">
        ${group.map(sp=>{
          const sel=S.selectedCods.includes(sp.cod);
          return `<div onclick="toggleSp('${sp.cod}')"
            style="cursor:pointer;border-radius:7px;padding:5px 10px;min-width:64px;
              border:${sel?`2px solid ${tc.hdr}`:`1px solid ${tc.hdr}44`};
              background:${sel?tc.hdr:"white"};color:${sel?"white":"#222"};
              user-select:none;transition:all 0.12s">
            <div style="font-weight:bold;font-size:12px">${sel?"✓ ":""}${sp.cod}</div>
            <div style="font-size:10px;opacity:0.85">${sp.n}</div>
            <div style="font-size:8px;font-style:italic;opacity:0.55">${sp.l}</div>
          </div>`;
        }).join("")}
      </div>
    </div>`;
  });

  // Custom species
  html += `
    <div style="border:1px dashed #4a7c42;border-radius:10px;padding:12px 14px;
      background:rgba(255,255,255,0.04);margin-bottom:14px">
      <div style="color:#a8d5a2;font-weight:bold;font-size:12px;margin-bottom:8px">
        + Adaugă specie personalizată
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <input id="custom-cod" type="text" maxlength="5" placeholder="Cod"
          style="width:80px;padding:7px;border-radius:6px;border:1px solid #3a6e34;
            background:rgba(255,255,255,0.1);color:white;font-size:13px">
        <input id="custom-nume" type="text" placeholder="Denumire"
          onkeydown="if(event.key==='Enter')addCustom()"
          style="flex:1;min-width:140px;padding:7px;border-radius:6px;
            border:1px solid #3a6e34;background:rgba(255,255,255,0.1);
            color:white;font-size:13px">
        <button onclick="addCustom()"
          style="background:#3a6e34;color:white;border:none;border-radius:6px;
            padding:7px 14px;cursor:pointer;font-size:12px;font-weight:bold">
          Adaugă
        </button>
      </div>
    </div>`;

  // Confirm
  const selList = selSp();
  html += `
    <div style="background:rgba(255,255,255,0.07);border-radius:10px;
      border:1px solid #4a7c42;padding:14px">
      <div style="color:#a8d5a2;font-weight:bold;font-size:12px;margin-bottom:8px">
        Specii selectate (${selList.length}):
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:12px">
        ${selList.length===0
          ? '<span style="color:#666;font-size:12px;font-style:italic">Nicio specie.</span>'
          : selList.map(sp=>`
            <span onclick="toggleSp('${sp.cod}')"
              style="background:#2d5a27;color:white;border-radius:5px;
                padding:3px 9px;font-size:12px;cursor:pointer">
              ${sp.cod} ×
            </span>`).join("")}
      </div>
      <button onclick="goSetup()" ${selList.length===0?"disabled":""}
        style="width:100%;padding:13px;font-size:16px;font-weight:bold;
          background:${selList.length>0?"#2d5a27":"#333"};
          color:${selList.length>0?"white":"#666"};
          border:none;border-radius:8px;
          cursor:${selList.length>0?"pointer":"default"}">
        ${selList.length>0
          ? `🌲 Continuă cu ${selList.length} specii →`
          : "Selectează cel puțin o specie"}
      </button>
    </div>
  </div></div>`;

  document.getElementById("app").innerHTML = html;
  const si = document.getElementById("sp-search");
  if (si && search) si.focus();
}

// ── SCREEN 2: Setup (meta + nr cercuri) ──────────────────────────────────────
function renderSetup() {
  const metaF = (key, label, placeholder="") => `
    <div style="margin-bottom:10px">
      <div style="font-size:10px;color:#a8d5a2;margin-bottom:3px">${label}</div>
      <input type="text" value="${S.meta[key]||""}"
        oninput="S.meta['${key}']=this.value;save()"
        placeholder="${placeholder}"
        style="width:100%;background:rgba(255,255,255,0.13);
          border:1px solid rgba(168,213,162,0.4);border-radius:5px;
          color:white;font-family:Arial;font-size:13px;
          padding:7px 10px;box-sizing:border-box;outline:none">
    </div>`;

  document.getElementById("app").innerHTML = `
  <div style="min-height:100vh;background:linear-gradient(160deg,#0f2410,#1e4a18,#0f2410);
    padding:18px 12px;font-family:Arial,sans-serif">
  <div style="max-width:600px;margin:0 auto">

    <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px">
      ${btn("← Înapoi","goBack()","#3a5a1a")}
      <div>
        <div style="font-size:20px;font-weight:bold;color:#a8d5a2">Informații parchet</div>
        <div style="color:#7ab872;font-size:12px">Mod: <b>${S.mode==="C500"?"⭕ C500 — Cercuri de probă 500 m²":"🌳 Inventariere integrală"}</b></div>
      </div>
    </div>

    <div style="background:#fafff8;border-radius:12px;overflow:hidden;
      box-shadow:0 10px 40px rgba(0,0,0,0.4)">

      <div style="background:#1e4a18;padding:16px 18px">
        ${metaF("ocol","Ocol silvic")}
        ${metaF("unitProd","Unitate de producție")}
        ${metaF("ua","U.A.")}
        ${metaF("suprafata","Suprafața (ha)")}
        ${metaF("procedeul","Procedeul",S.mode==="C500"?"C500":"Integrală")}
        ${S.mode==="C500" ? `
          ${metaF("razaCercului","Raza cercului (m)","12.62")}
          ${metaF("distIntreCercuri","Distanța între cercuri (m)")}
        ` : ""}
        ${metaF("operator","Operator")}
        ${metaF("data","Data","${new Date().toLocaleDateString('ro-RO')}")}
      </div>

      ${S.mode==="C500" ? `
      <div style="padding:16px 18px;background:#f0f7ec">
        <div style="font-size:13px;font-weight:bold;color:#1e4a18;margin-bottom:12px">
          ⭕ Cercuri de probă
        </div>
        <div style="font-size:12px;color:#3a6e34;margin-bottom:12px">
          Numărul de cercuri se adaugă dinamic pe teren.<br>
          Vei putea adăuga / naviga între cercuri direct în fișă.
        </div>
        <div style="background:#e4f2e0;border-radius:8px;padding:12px;font-size:12px;color:#2d5a27">
          <b>C500:</b> Suprafața cercului = 500 m² · Raza = 12,62 m<br>
          Factorul de extrapolare: <b>20 cercuri = 1 ha</b>
        </div>
      </div>` : `
      <div style="padding:16px 18px;background:#f0f7ec">
        <div style="font-size:12px;color:#3a6e34">
          🌳 Inventariere integrală — se înregistrează toți arborii din parchet.
        </div>
      </div>`}

      <div style="padding:14px 18px;background:#e4f2e0">
        <button onclick="goFisa()"
          style="width:100%;padding:14px;font-size:16px;font-weight:bold;
            background:#1e4a18;color:white;border:none;border-radius:8px;cursor:pointer">
          🌲 Deschide fișa →
        </button>
      </div>
    </div>
  </div></div>`;
}

// ── SCREEN 3: Fișa (inventariere pe cerc sau integrală) ──────────────────────
function renderFisa() {
  const species = selSp();
  const key = dataKey();
  const isC500 = S.mode === "C500";
  const cercs = cercKeys();
  const nCercuri = cercs.length;

  // Diameter header
  const dHdr = DIAMETERS.map(d =>
    `<th style="background:#2d5a27;color:white;padding:3px 1px;font-size:9px;
      border:1px solid #5a8a52;min-width:30px;text-align:center;writing-mode:horizontal-tb">
      ${d}</th>`
  ).join("");

  // Data rows for current circle/integral
  const rows = species.map((sp,si) => {
    const bgBase = si%2===0?"#f5fbf4":"#ebfae8";
    return QUALITIES.map((q,qi) => {
      const qTot = DIAMETERS.reduce((s,d)=>s+getN(key,sp.cod,d,qi),0);
      const cells = DIAMETERS.map(d => {
        const v = getN(key,sp.cod,d,qi);
        return `<td
          onclick="bump('${sp.cod}',${d},${qi},1)"
          oncontextmenu="bump('${sp.cod}',${d},${qi},-1);return false"
          style="text-align:center;cursor:pointer;padding:1px;
            background:${v===0?"white":v>=10?"#b4ddb0":"#ddf4d8"};
            border:1px solid #c8dcc4;min-width:30px;height:30px;vertical-align:middle">
          ${tallyStr(v)}
        </td>`;
      }).join("");

      return `<tr>
        ${qi===0?`<td rowspan="4"
          style="text-align:center;font-weight:bold;color:#1e4a18;
            background:#d4ead0;border:1px solid #a0c8a0;padding:4px;
            font-size:11px;vertical-align:middle;min-width:60px">
          ${sp.cod}<br><span style="font-size:8px;font-weight:normal;color:#3a6e34">${sp.n}</span>
          ${isC500?`<br><span style="font-size:10px;color:#2d5a27;font-weight:bold">
            ${totalCercSp(key,sp.cod)||""}</span>`:""}
        </td>`:""}
        <td style="font-size:9px;font-weight:bold;color:${Q_FONT[qi]};
          background:${Q_COLOR[qi]};border:1px solid #c8dcc4;
          padding:2px 4px;text-align:center;white-space:nowrap">${q}</td>
        ${cells}
        <td style="text-align:center;font-weight:bold;font-size:11px;
          background:#c8e8c4;color:${Q_FONT[qi]};border:1px solid #a0c8a0;
          padding:2px;min-width:28px">${qTot||""}</td>
      </tr>`;
    }).join("");
  }).join("");

  // Diameter totals row
  const dTots = DIAMETERS.map(d => {
    const t = species.reduce((s,sp)=>
      s+QUALITIES.reduce((ss,_,q)=>ss+getN(key,sp.cod,d,q),0),0);
    return `<td style="text-align:center;font-weight:bold;font-size:10px;
      background:#a8d8a4;color:#1a3a16;border:1px solid #80a880;padding:2px">
      ${t||""}</td>`;
  }).join("");

  const cercTotal = totalCerc(key);

  // Circle navigation bar (C500 only)
  const cercNav = isC500 ? `
    <div style="padding:10px 12px;background:#1e4a18;display:flex;
      align-items:center;gap:8px;flex-wrap:wrap">
      <span style="color:#a8d5a2;font-size:12px;font-weight:bold">⭕ Cerc nr.:</span>
      <div style="display:flex;gap:5px;flex-wrap:wrap">
        ${cercs.map(c => `
          <div onclick="S.activeCerc=${c};save();render()"
            style="width:36px;height:36px;border-radius:50%;
              display:flex;align-items:center;justify-content:center;
              cursor:pointer;font-weight:bold;font-size:13px;
              background:${S.activeCerc===c?"#7ab872":"rgba(255,255,255,0.15)"};
              color:${S.activeCerc===c?"#1e4a18":"white"};
              border:2px solid ${S.activeCerc===c?"#a8d5a2":"rgba(255,255,255,0.3)"}">
            ${c}${totalCerc(c)>0?'':'<span style="font-size:7px;color:#aaa">·</span>'}
          </div>`).join("")}
        <div onclick="addCerc()"
          style="width:36px;height:36px;border-radius:50%;
            display:flex;align-items:center;justify-content:center;
            cursor:pointer;font-size:20px;color:#7ab872;
            border:2px dashed #4a7c42;background:rgba(255,255,255,0.05)">
          +
        </div>
      </div>
      <span style="color:#7ab872;font-size:11px;margin-left:4px">
        ${nCercuri} cerc${nCercuri!==1?"uri":""} · total: ${totalGeneral()} arbori
      </span>
    </div>` : "";

  document.getElementById("app").innerHTML = `
  <div style="min-height:100vh;background:linear-gradient(135deg,#0f2410,#1e4a18,#0f2410);
    padding:0;font-family:Arial,sans-serif">

    <!-- Top bar -->
    <div style="background:#1a3d16;padding:10px 12px;
      display:flex;justify-content:space-between;align-items:center;
      flex-wrap:wrap;gap:6px">
      <div>
        <div style="font-size:16px;font-weight:bold;color:#a8d5a2">
          ${isC500?"⭕ C500":"🌳 Integrală"} — ${S.meta.ua||"U.A."}
        </div>
        <div style="font-size:11px;color:#7ab872">
          ${S.meta.ocol||""} ${S.meta.unitProd?"· "+S.meta.unitProd:""}
        </div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        ${btn("← Antet","goSetup()","#3a5a1a")}
        ${btn("📊 Centralizator","goCentral()","#1a4a6a")}
        ${btn("📥 CSV","exportCSV()","#1a3a5a")}
        ${btn("🖨️","window.print()","#1a4a2a")}
        ${btn("↺","if(confirm('Resetezi datele?')){S.data={};save();render()}","#6a1a1a")}
      </div>
    </div>

    <!-- Circle nav -->
    ${cercNav}

    <!-- Current circle header -->
    <div style="background:#2d5a27;padding:8px 12px;display:flex;
      justify-content:space-between;align-items:center">
      <div style="color:white;font-weight:bold;font-size:14px">
        ${isC500
          ? `⭕ Cerc ${S.activeCerc} <span style="font-size:11px;font-weight:normal;opacity:0.8">· 500 m² · r=12,62 m</span>`
          : "🌳 Inventariere integrală"}
      </div>
      <div style="color:#a8d5a2;font-weight:bold;font-size:16px">
        ${cercTotal} arbori${isC500?` / cerc`:""}
      </div>
    </div>

    <!-- Table -->
    <div style="background:#fafff8;overflow-x:auto;padding:8px">
      <table style="border-collapse:collapse;font-size:11px;width:100%">
        <thead>
          <tr>
            <th style="background:#1a3d16;color:white;padding:4px 6px;
              border:1px solid #5a8a52;min-width:62px;font-size:10px">Specia</th>
            <th style="background:#1a3d16;color:white;padding:4px 4px;
              border:1px solid #5a8a52;min-width:52px;font-size:10px">Cal.</th>
            ${dHdr}
            <th style="background:#1a3d16;color:white;padding:4px 4px;
              border:1px solid #5a8a52;font-size:10px;min-width:28px">Σ</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
          <tr style="background:#b4d8b0">
            <td colspan="2" style="text-align:center;font-weight:bold;
              font-size:11px;color:#1a3a16;border:1px solid #80a880;padding:3px">
              Σ / Ø
            </td>
            ${dTots}
            <td style="text-align:center;font-weight:bold;font-size:14px;
              background:#1e4a18;color:white;border:2px solid #1a3a16;padding:3px">
              ${cercTotal}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Notes -->
    <div style="padding:10px 12px;background:#eef7ec;border-top:2px solid #c0d8bc">
      <div style="font-size:11px;color:#3a6e34;font-weight:bold;margin-bottom:4px">Observații:</div>
      <textarea oninput="S.notes=this.value;save()" rows="2"
        style="width:100%;font-family:Arial;font-size:12px;border:1px solid #c0d8bc;
          border-radius:5px;padding:6px;resize:vertical;background:white;
          box-sizing:border-box"
        placeholder="Note teren...">${S.notes}</textarea>
      <div style="font-size:10px;color:#5a8a52;margin-top:4px;text-align:center">
        💾 Salvat automat · Tap: +1 arbore · Apăsare lungă: −1
      </div>
    </div>
  </div>`;

  // Long press for decrement on mobile
  document.querySelectorAll("td[onclick^='bump']").forEach(td => {
    let t;
    td.addEventListener("touchstart", ()=>{ t=setTimeout(()=>{ td.oncontextmenu && td.oncontextmenu({preventDefault:()=>{}}); },600); },{passive:true});
    td.addEventListener("touchend", ()=>clearTimeout(t),{passive:true});
    td.addEventListener("touchmove", ()=>clearTimeout(t),{passive:true});
  });
}

// ── SCREEN 4: Centralizator ───────────────────────────────────────────────────
function renderCentral() {
  const species = selSp();
  const isC500 = S.mode==="C500";
  const cercs = cercKeys();
  const nC = cercs.length;
  const sup = parseFloat(S.meta.suprafata)||null;

  // Header
  let html = `
  <div style="min-height:100vh;background:linear-gradient(135deg,#0f2410,#1e4a18,#0f2410);
    padding:0;font-family:Arial,sans-serif">

  <div style="background:#1a3d16;padding:10px 12px;
    display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
    <div>
      <div style="font-size:16px;font-weight:bold;color:#a8d5a2">📊 Centralizator</div>
      <div style="font-size:11px;color:#7ab872">
        ${S.meta.ua||"U.A."} · ${S.meta.ocol||""}
        ${isC500?` · ${nC} cercuri C500`:" · Integrală"}
      </div>
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">
      ${btn("← Fișă","goFisa()","#3a5a1a")}
      ${btn("📥 CSV","exportCSV()","#1a3a5a")}
      ${btn("🖨️","window.print()","#1a4a2a")}
    </div>
  </div>

  <div style="padding:12px;background:#fafff8">`;

  if (isC500 && nC === 0) {
    html += `<div style="text-align:center;padding:40px;color:#888;font-size:14px">
      Nu există date înregistrate încă.
    </div>`;
  } else if (isC500) {
    // ── Tabel rezumat per cerc ──
    html += `
    <div style="overflow-x:auto;margin-bottom:20px">
      <div style="font-size:13px;font-weight:bold;color:#1e4a18;
        border-bottom:2px solid #2d5a27;padding-bottom:4px;margin-bottom:8px">
        Rezumat pe cercuri
      </div>
      <table style="border-collapse:collapse;width:100%;font-size:11px">
        <thead>
          <tr>
            <th style="background:#2d5a27;color:white;padding:5px 8px;border:1px solid #5a8a52">Cerc</th>
            ${species.map(sp=>`<th style="background:#2d5a27;color:white;
              padding:5px 6px;border:1px solid #5a8a52;min-width:44px">${sp.cod}</th>`).join("")}
            <th style="background:#1a3d16;color:white;padding:5px 8px;border:1px solid #5a8a52">TOTAL</th>
          </tr>
        </thead>
        <tbody>
          ${cercs.map((c,ci)=>{
            const bg = ci%2===0?"#f5fbf4":"#ebfae8";
            const t = totalCerc(c);
            return `<tr style="background:${bg}">
              <td style="text-align:center;font-weight:bold;color:#1e4a18;
                background:#d4ead0;border:1px solid #a0c8a0;padding:4px 8px">
                ⭕ ${c}
              </td>
              ${species.map(sp=>`
                <td style="text-align:center;border:1px solid #c8dcc4;padding:3px">
                  ${totalCercSp(c,sp.cod)||""}
                </td>`).join("")}
              <td style="text-align:center;font-weight:bold;background:#c8e8c4;
                border:1px solid #a0c8a0;padding:3px">${t||""}</td>
            </tr>`;
          }).join("")}
          <!-- Total row -->
          <tr style="background:#a8d8a4">
            <td style="text-align:center;font-weight:bold;color:#1a3a16;
              background:#2d5a27;color:white;border:1px solid #1a3a16;padding:4px">
              TOTAL
            </td>
            ${species.map(sp=>{
              const t = cercs.reduce((s,c)=>s+totalCercSp(c,sp.cod),0);
              return `<td style="text-align:center;font-weight:bold;
                border:1px solid #80a880;padding:3px">${t||""}</td>`;
            }).join("")}
            <td style="text-align:center;font-size:16px;font-weight:bold;
              background:#1e4a18;color:white;border:2px solid #1a3a16;padding:4px">
              ${totalGeneral()}
            </td>
          </tr>
        </tbody>
      </table>
    </div>`;

    // ── Extrapolare N/ha ──
    html += `
    <div style="margin-bottom:20px">
      <div style="font-size:13px;font-weight:bold;color:#1e4a18;
        border-bottom:2px solid #2d5a27;padding-bottom:4px;margin-bottom:8px;
        display:flex;justify-content:space-between;align-items:center">
        Extrapolare arbori/hectar
        <span style="font-size:11px;font-weight:normal;color:#3a6e34">
          ${nC} cercuri × 500 m² = ${nC*C500_AREA} m² eșantionată
        </span>
      </div>
      <div style="overflow-x:auto">
        <table style="border-collapse:collapse;width:100%;font-size:11px">
          <thead>
            <tr>
              <th style="background:#2d5a27;color:white;padding:5px 8px;border:1px solid #5a8a52">Specia</th>
              <th style="background:#2d5a27;color:white;padding:5px 8px;border:1px solid #5a8a52">Σ total</th>
              <th style="background:#1a5a3a;color:white;padding:5px 8px;border:1px solid #5a8a52">N / ha</th>
              ${sup?`<th style="background:#1a3d5a;color:white;padding:5px 8px;border:1px solid #5a8a52">
                N total (${sup} ha)</th>`:""}
            </tr>
          </thead>
          <tbody>
            ${species.map((sp,si)=>{
              const t = cercs.reduce((s,c)=>s+totalCercSp(c,sp.cod),0);
              if (!t) return "";
              const nha = nHa(t, nC);
              const bg = si%2===0?"#f5fbf4":"#ebfae8";
              return `<tr style="background:${bg}">
                <td style="padding:4px 8px;border:1px solid #c8dcc4;font-weight:bold">
                  ${sp.cod} — ${sp.n}
                </td>
                <td style="text-align:center;border:1px solid #c8dcc4;padding:4px">${t}</td>
                <td style="text-align:center;border:1px solid #c8dcc4;font-weight:bold;
                  color:#1e4a18;padding:4px;background:#e8f4e4">${nha}</td>
                ${sup?`<td style="text-align:center;border:1px solid #c8dcc4;
                  font-weight:bold;color:#1a3d5a;padding:4px;background:#e8f0f8">
                  ${Math.round(nha*sup)}
                </td>`:""}
              </tr>`;
            }).join("")}
            <!-- Grand total -->
            <tr style="background:#b4d8b0">
              <td style="font-weight:bold;padding:4px 8px;border:1px solid #80a880;
                background:#2d5a27;color:white">TOTAL</td>
              <td style="text-align:center;font-weight:bold;border:1px solid #80a880;
                padding:4px">${totalGeneral()}</td>
              <td style="text-align:center;font-weight:bold;border:1px solid #80a880;
                padding:4px;background:#1e4a18;color:white;font-size:14px">
                ${nHa(totalGeneral(),nC)}
              </td>
              ${sup?`<td style="text-align:center;font-weight:bold;
                border:1px solid #80a880;padding:4px;
                background:#1a3d5a;color:white;font-size:14px">
                ${Math.round(nHa(totalGeneral(),nC)*sup)}
              </td>`:""}
            </tr>
          </tbody>
        </table>
      </div>
      ${!sup?`<div style="margin-top:8px;font-size:11px;color:#888;font-style:italic">
        Completează suprafața (ha) în antet pentru a vedea totalul pe parchet.
      </div>`:""}
    </div>`;

    // ── Rezumat per clasă de diametru (total parchet) ──
    html += `
    <div style="margin-bottom:20px">
      <div style="font-size:13px;font-weight:bold;color:#1e4a18;
        border-bottom:2px solid #2d5a27;padding-bottom:4px;margin-bottom:8px">
        Distribuție pe clase de diametru (N/ha)
      </div>
      <div style="overflow-x:auto">
        <table style="border-collapse:collapse;font-size:10px">
          <thead>
            <tr>
              <th style="background:#2d5a27;color:white;padding:3px 6px;
                border:1px solid #5a8a52">Specia</th>
              ${DIAMETERS.map(d=>`
                <th style="background:#2d5a27;color:white;padding:3px 3px;
                  border:1px solid #5a8a52;min-width:28px;text-align:center">
                  ${d}</th>`).join("")}
              <th style="background:#1a3d16;color:white;padding:3px 6px;
                border:1px solid #5a8a52">Σ N/ha</th>
            </tr>
          </thead>
          <tbody>
            ${species.map((sp,si)=>{
              const hasData = cercs.some(c=>DIAMETERS.some(d=>
                QUALITIES.some((_,q)=>getN(c,sp.cod,d,q)>0)));
              if (!hasData) return "";
              const bg = si%2===0?"#f5fbf4":"#ebfae8";
              return `<tr style="background:${bg}">
                <td style="font-weight:bold;padding:3px 6px;border:1px solid #c8dcc4;
                  font-size:10px">${sp.cod}</td>
                ${DIAMETERS.map(d=>{
                  const t = cercs.reduce((s,c)=>s+QUALITIES.reduce((ss,_,q)=>ss+getN(c,sp.cod,d,q),0),0);
                  const v = nHa(t,nC);
                  return `<td style="text-align:center;border:1px solid #c8dcc4;
                    padding:2px;background:${v>0?"#e8f4e4":"white"};font-weight:${v>0?"bold":"normal"}">
                    ${v||""}
                  </td>`;
                }).join("")}
                <td style="text-align:center;font-weight:bold;background:#c8e8c4;
                  border:1px solid #a0c8a0;padding:3px">
                  ${nHa(cercs.reduce((s,c)=>s+totalCercSp(c,sp.cod),0),nC)}
                </td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>`;

  } else {
    // Inventariere integrală — tabel simplu
    html += `
    <div style="overflow-x:auto;margin-bottom:20px">
      <div style="font-size:13px;font-weight:bold;color:#1e4a18;
        border-bottom:2px solid #2d5a27;padding-bottom:4px;margin-bottom:8px">
        Total arbori pe specie și calitate
      </div>
      <table style="border-collapse:collapse;font-size:11px;width:100%">
        <thead>
          <tr>
            <th style="background:#2d5a27;color:white;padding:5px 8px;border:1px solid #5a8a52">Specia</th>
            ${QUALITIES.map((q,qi)=>`<th style="background:${Q_COLOR[qi]};color:${Q_FONT[qi]};
              padding:5px 6px;border:1px solid #5a8a52">${q}</th>`).join("")}
            <th style="background:#1a3d16;color:white;padding:5px 8px;border:1px solid #5a8a52">TOTAL</th>
          </tr>
        </thead>
        <tbody>
          ${species.map((sp,si)=>{
            const qTots = QUALITIES.map((_,qi)=>
              DIAMETERS.reduce((s,d)=>s+getN("INT",sp.cod,d,qi),0));
            const t = qTots.reduce((a,b)=>a+b,0);
            if (!t) return "";
            const bg = si%2===0?"#f5fbf4":"#ebfae8";
            return `<tr style="background:${bg}">
              <td style="font-weight:bold;padding:4px 8px;border:1px solid #c8dcc4">
                ${sp.cod} — ${sp.n}</td>
              ${qTots.map((v,qi)=>`<td style="text-align:center;border:1px solid #c8dcc4;
                padding:4px;background:${Q_COLOR[qi]};color:${Q_FONT[qi]};font-weight:bold">
                ${v||""}</td>`).join("")}
              <td style="text-align:center;font-weight:bold;background:#c8e8c4;
                border:1px solid #a0c8a0;padding:4px">${t}</td>
            </tr>`;
          }).join("")}
          <tr style="background:#b4d8b0">
            <td style="font-weight:bold;padding:4px 8px;background:#2d5a27;
              color:white;border:1px solid #1a3a16">TOTAL</td>
            ${QUALITIES.map((_,qi)=>{
              const t = species.reduce((s,sp)=>
                s+DIAMETERS.reduce((ss,d)=>ss+getN("INT",sp.cod,d,qi),0),0);
              return `<td style="text-align:center;font-weight:bold;
                border:1px solid #80a880;padding:4px">${t||""}</td>`;
            }).join("")}
            <td style="text-align:center;font-size:16px;font-weight:bold;
              background:#1e4a18;color:white;border:2px solid #1a3a16;padding:4px">
              ${totalGeneral()}
            </td>
          </tr>
        </tbody>
      </table>
    </div>`;
  }

  html += `</div></div>`;
  document.getElementById("app").innerHTML = html;
}

// ── Export CSV ────────────────────────────────────────────────────────────────
function exportCSV() {
  const species = selSp();
  const isC500 = S.mode==="C500";
  const cercs = isC500 ? cercKeys() : ["INT"];
  const rows = [];

  // Header
  rows.push(["Mod",S.mode,"Ocol",S.meta.ocol,"UA",S.meta.ua,
    "Suprafata",S.meta.suprafata,"Data",S.meta.data]);
  rows.push([]);
  rows.push(["Cerc","Specia","Calitate",...DIAMETERS,"TOTAL"]);

  cercs.forEach(c => {
    species.forEach(sp => {
      QUALITIES.forEach((q,qi) => {
        const vals = DIAMETERS.map(d=>getN(c,sp.cod,d,qi));
        const tot = vals.reduce((a,b)=>a+b,0);
        if (tot > 0) {
          rows.push([isC500?`Cerc ${c}`:"Integrala",
            `${sp.cod} - ${sp.n}`, q, ...vals, tot]);
        }
      });
    });
  });

  const csv = rows.map(r=>r.join(",")).join("\n");
  const blob = new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `FisaPunctaj_${S.meta.ua||"ua"}_${Date.now()}.csv`;
  a.click();
}

// ── Navigation ────────────────────────────────────────────────────────────────
function setMode(m)    { S.mode=m; S.meta.procedeul=m==="C500"?"C500":"Integrală"; save(); render(); }
function toggleSp(cod) {
  const i=S.selectedCods.indexOf(cod);
  if(i>=0) S.selectedCods.splice(i,1); else S.selectedCods.push(cod);
  save(); render();
}
function toggleGroup(tip) {
  const cods=allSp().filter(s=>s.t===tip).map(s=>s.cod);
  const allIn=cods.every(c=>S.selectedCods.includes(c));
  if(allIn) S.selectedCods=S.selectedCods.filter(c=>!cods.includes(c));
  else cods.forEach(c=>{ if(!S.selectedCods.includes(c)) S.selectedCods.push(c); });
  save(); render();
}
function addCustom() {
  const cod=document.getElementById("custom-cod").value.trim().toUpperCase();
  const n=document.getElementById("custom-nume").value.trim();
  if(!cod||!n) return;
  if(allSp().find(s=>s.cod===cod)){alert(`Codul "${cod}" există deja!`);return;}
  S.extras.push({cod,n,l:"—",t:"Foioase moi"});
  S.selectedCods.push(cod);
  save(); render();
}
function addCerc() {
  const cercs = cercKeys();
  const next = cercs.length ? Math.max(...cercs)+1 : 1;
  S.activeCerc = next;
  if (!S.data[next]) S.data[next] = {};
  save(); render();
}
function goSetup()   { S.screen="setup";  save(); render(); }
function goFisa()    {
  if (S.mode==="C500" && cercKeys().length===0) {
    S.data[1]={};  S.activeCerc=1;
  }
  S.screen="fisa"; save(); render();
}
function goCentral() { S.screen="centralizator"; save(); render(); }
function goBack()    { S.screen="picker"; save(); render(); }

// ── Main render ───────────────────────────────────────────────────────────────
function render() {
  const screens = {
    picker:"renderPicker",
    setup:"renderSetup",
    fisa:"renderFisa",
    centralizator:"renderCentral",
  };
  window[screens[S.screen]||"renderPicker"]();
}

// ── Boot ──────────────────────────────────────────────────────────────────────
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(()=>{});
}
load();
render();
