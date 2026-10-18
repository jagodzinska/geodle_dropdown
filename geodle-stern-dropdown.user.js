// ==UserScript==
// @name         Geodle Stern-Dropdown
// @namespace    https://github.com/jagodzinska/geodle_dropdown
// @version      1.1.1
// @description  Stern (*) ins Geodle-Suchfeld tippen zeigt alle noch möglichen Länder als Dropdown. Auswahl löst den normalen Rateversuch der Seite aus.
// @author       jago/claude
// @license      MIT
// @homepageURL  https://github.com/jagodzinska/geodle_dropdown
// @supportURL   https://github.com/jagodzinska/geodle_dropdown/issues
// @downloadURL  https://raw.githubusercontent.com/jagodzinska/geodle_dropdown/main/geodle-stern-dropdown.user.js
// @updateURL    https://raw.githubusercontent.com/jagodzinska/geodle_dropdown/main/geodle-stern-dropdown.user.js
// @match        https://geotrivia.com/*
// @icon         https://geotrivia.com/favicon.ico
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  'use strict';
  if (window.top !== window.self) return; // nicht in Ad-iframes laufen

  const LIST_ID = 'geodle-star-dropdown';

  // Alle im Spiel ratbaren Länder (UN-Mitglieder + PS/VA/XK/TW), Namen exakt
  // aus den Spieldaten von geotrivia.com (restcountries: name.common bzw.
  // translations.<lang>.common). Reihenfolge: [en, de, es, fr, it, pt].
  // Die Namen MÜSSEN mit der Anzeige der Seite übereinstimmen, weil die
  // Auswahl über das Original-Dropdown eingelöst wird (siehe clickSiteOption()).
  const NAMES = {
    AD: ["Andorra","Andorra","Andorra","Andorre","Andorra","Andorra"],
    AE: ["United Arab Emirates","Vereinigte Arabische Emirate","Emiratos Árabes Unidos","Émirats arabes unis","Emirati Arabi Uniti","Emirados Árabes Unidos"],
    AF: ["Afghanistan","Afghanistan","Afganistán","Afghanistan","Afghanistan","Afeganistão"],
    AG: ["Antigua and Barbuda","Antigua und Barbuda","Antigua y Barbuda","Antigua-et-Barbuda","Antigua e Barbuda","Antígua e Barbuda"],
    AL: ["Albania","Albanien","Albania","Albanie","Albania","Albânia"],
    AM: ["Armenia","Armenien","Armenia","Arménie","Armenia","Arménia"],
    AO: ["Angola","Angola","Angola","Angola","Angola","Angola"],
    AR: ["Argentina","Argentinien","Argentina","Argentine","Argentina","Argentina"],
    AT: ["Austria","Österreich","Austria","Autriche","Austria","Áustria"],
    AU: ["Australia","Australien","Australia","Australie","Australia","Austrália"],
    AZ: ["Azerbaijan","Aserbaidschan","Azerbaiyán","Azerbaïdjan","Azerbaijan","Azerbeijão"],
    BA: ["Bosnia and Herzegovina","Bosnien und Herzegowina","Bosnia y Herzegovina","Bosnie-Herzégovine","Bosnia ed Erzegovina","Bósnia e Herzegovina"],
    BB: ["Barbados","Barbados","Barbados","Barbade","Barbados","Barbados"],
    BD: ["Bangladesh","Bangladesch","Bangladesh","Bangladesh","Bangladesh","Bangladesh"],
    BE: ["Belgium","Belgien","Bélgica","Belgique","Belgio","Bélgica"],
    BF: ["Burkina Faso","Burkina Faso","Burkina Faso","Burkina Faso","Burkina Faso","Burkina Faso"],
    BG: ["Bulgaria","Bulgarien","Bulgaria","Bulgarie","Bulgaria","Bulgária"],
    BH: ["Bahrain","Bahrain","Bahrein","Bahreïn","Bahrein","Bahrein"],
    BI: ["Burundi","Burundi","Burundi","Burundi","Burundi","Burundi"],
    BJ: ["Benin","Benin","Benín","Bénin","Benin","Benin"],
    BN: ["Brunei","Brunei","Brunei","Brunei","Brunei","Brunei"],
    BO: ["Bolivia","Bolivien","Bolivia","Bolivie","Bolivia","Bolívia"],
    BR: ["Brazil","Brasilien","Brasil","Brésil","Brasile","Brasil"],
    BS: ["Bahamas","Bahamas","Bahamas","Bahamas","Bahamas","Bahamas"],
    BT: ["Bhutan","Bhutan","Bután","Bhoutan","Bhutan","Butão"],
    BW: ["Botswana","Botswana","Botswana","Botswana","Botswana","Botswana"],
    BY: ["Belarus","Belarus","Bielorrusia","Biélorussie","Bielorussia","Bielorússia"],
    BZ: ["Belize","Belize","Belice","Belize","Belize","Belize"],
    CA: ["Canada","Kanada","Canadá","Canada","Canada","Canadá"],
    CD: ["DR Congo","Kongo (Dem. Rep.)","Congo (Rep. Dem.)","Congo (Rép. dém.)","Congo (Rep. Dem.)","República Democrática do Congo"],
    CF: ["Central African Republic","Zentralafrikanische Republik","República Centroafricana","République centrafricaine","Repubblica Centrafricana","República Centro-Africana"],
    CG: ["Republic of the Congo","Kongo","Congo","Congo","Congo","Congo"],
    CH: ["Switzerland","Schweiz","Suiza","Suisse","Svizzera","Suíça"],
    CI: ["Ivory Coast","Elfenbeinküste","Costa de Marfil","Côte d'Ivoire","Costa d'Avorio","Costa do Marfim"],
    CL: ["Chile","Chile","Chile","Chili","Cile","Chile"],
    CM: ["Cameroon","Kamerun","Camerún","Cameroun","Camerun","Camarões"],
    CN: ["China","China","China","Chine","Cina","China"],
    CO: ["Colombia","Kolumbien","Colombia","Colombie","Colombia","Colômbia"],
    CR: ["Costa Rica","Costa Rica","Costa Rica","Costa Rica","Costa Rica","Costa Rica"],
    CU: ["Cuba","Kuba","Cuba","Cuba","Cuba","Cuba"],
    CV: ["Cape Verde","Kap Verde","Cabo Verde","Îles du Cap-Vert","Capo Verde","Cabo Verde"],
    CY: ["Cyprus","Zypern","Chipre","Chypre","Cipro","Chipre"],
    CZ: ["Czechia","Tschechien","Chequia","Tchéquie","Cechia","Chéquia"],
    DE: ["Germany","Deutschland","Alemania","Allemagne","Germania","Alemanha"],
    DJ: ["Djibouti","Dschibuti","Djibouti","Djibouti","Gibuti","Djibouti"],
    DK: ["Denmark","Dänemark","Dinamarca","Danemark","Danimarca","Dinamarca"],
    DM: ["Dominica","Dominica","Dominica","Dominique","Dominica","Dominica"],
    DO: ["Dominican Republic","Dominikanische Republik","República Dominicana","République dominicaine","Repubblica Dominicana","República Dominicana"],
    DZ: ["Algeria","Algerien","Argelia","Algérie","Algeria","Argélia"],
    EC: ["Ecuador","Ecuador","Ecuador","Équateur","Ecuador","Equador"],
    EE: ["Estonia","Estland","Estonia","Estonie","Estonia","Estónia"],
    EG: ["Egypt","Ägypten","Egipto","Égypte","Egitto","Egito"],
    ER: ["Eritrea","Eritrea","Eritrea","Érythrée","Eritrea","Eritreia"],
    ES: ["Spain","Spanien","España","Espagne","Spagna","Espanha"],
    ET: ["Ethiopia","Äthiopien","Etiopía","Éthiopie","Etiopia","Etiópia"],
    FI: ["Finland","Finnland","Finlandia","Finlande","Finlandia","Finlândia"],
    FJ: ["Fiji","Fidschi","Fiyi","Fidji","Figi","Fiji"],
    FM: ["Micronesia","Mikronesien","Micronesia","Micronésie","Micronesia","Micronésia"],
    FR: ["France","Frankreich","Francia","France","Francia","França"],
    GA: ["Gabon","Gabun","Gabón","Gabon","Gabon","Gabão"],
    GB: ["United Kingdom","Vereinigtes Königreich","Reino Unido","Royaume-Uni","Regno Unito","Reino Unido"],
    GD: ["Grenada","Grenada","Grenada","Grenade","Grenada","Granada"],
    GE: ["Georgia","Georgien","Georgia","Géorgie","Georgia","Geórgia"],
    GH: ["Ghana","Ghana","Ghana","Ghana","Ghana","Gana"],
    GM: ["Gambia","Gambia","Gambia","Gambie","Gambia","Gâmbia"],
    GN: ["Guinea","Guinea","Guinea","Guinée","Guinea","Guiné"],
    GQ: ["Equatorial Guinea","Äquatorialguinea","Guinea Ecuatorial","Guinée équatoriale","Guinea Equatoriale","Guiné Equatorial"],
    GR: ["Greece","Griechenland","Grecia","Grèce","Grecia","Grécia"],
    GT: ["Guatemala","Guatemala","Guatemala","Guatemala","Guatemala","Guatemala"],
    GW: ["Guinea-Bissau","Guinea-Bissau","Guinea-Bisáu","Guinée-Bissau","Guinea-Bissau","Guiné-Bissau"],
    GY: ["Guyana","Guyana","Guyana","Guyana","Guyana","Guiana"],
    HN: ["Honduras","Honduras","Honduras","Honduras","Honduras","Honduras"],
    HR: ["Croatia","Kroatien","Croacia","Croatie","Croazia","Croácia"],
    HT: ["Haiti","Haiti","Haití","Haïti","Haiti","Haiti"],
    HU: ["Hungary","Ungarn","Hungría","Hongrie","Ungheria","Hungria"],
    ID: ["Indonesia","Indonesien","Indonesia","Indonésie","Indonesia","Indonésia"],
    IE: ["Ireland","Irland","Irlanda","Irlande","Irlanda","Irlanda"],
    IL: ["Israel","Israel","Israel","Israël","Israele","Israel"],
    IN: ["India","Indien","India","Inde","India","Índia"],
    IQ: ["Iraq","Irak","Irak","Irak","Iraq","Iraque"],
    IR: ["Iran","Iran","Iran","Iran","Iran","Irão"],
    IS: ["Iceland","Island","Islandia","Islande","Islanda","Islândia"],
    IT: ["Italy","Italien","Italia","Italie","Italia","Itália"],
    JM: ["Jamaica","Jamaika","Jamaica","Jamaïque","Giamaica","Jamaica"],
    JO: ["Jordan","Jordanien","Jordania","Jordanie","Giordania","Jordânia"],
    JP: ["Japan","Japan","Japón","Japon","Giappone","Japão"],
    KE: ["Kenya","Kenia","Kenia","Kenya","Kenya","Quénia"],
    KG: ["Kyrgyzstan","Kirgisistan","Kirguizistán","Kirghizistan","Kirghizistan","Quirguistão"],
    KH: ["Cambodia","Kambodscha","Camboya","Cambodge","Cambogia","Camboja"],
    KI: ["Kiribati","Kiribati","Kiribati","Kiribati","Kiribati","Kiribati"],
    KM: ["Comoros","Komoren","Comoras","Comores","Comore","Comores"],
    KN: ["Saint Kitts and Nevis","St. Kitts und Nevis","San Cristóbal y Nieves","Saint-Christophe-et-Niévès","Saint Kitts e Nevis","São Cristóvão e Nevis"],
    KP: ["North Korea","Nordkorea","Corea del Norte","Corée du Nord","Corea del Nord","Coreia do Norte"],
    KR: ["South Korea","Südkorea","Corea del Sur","Corée du Sud","Corea del Sud","Coreia do Sul"],
    KW: ["Kuwait","Kuwait","Kuwait","Koweït","Kuwait","Kuwait"],
    KZ: ["Kazakhstan","Kasachstan","Kazajistán","Kazakhstan","Kazakistan","Cazaquistão"],
    LA: ["Laos","Laos","Laos","Laos","Laos","Laos"],
    LB: ["Lebanon","Libanon","Líbano","Liban","Libano","Líbano"],
    LC: ["Saint Lucia","St. Lucia","Santa Lucía","Sainte-Lucie","Santa Lucia","Santa Lúcia"],
    LI: ["Liechtenstein","Liechtenstein","Liechtenstein","Liechtenstein","Liechtenstein","Liechtenstein"],
    LK: ["Sri Lanka","Sri Lanka","Sri Lanka","Sri Lanka","Sri Lanka","Sri Lanka"],
    LR: ["Liberia","Liberia","Liberia","Liberia","Liberia","Libéria"],
    LS: ["Lesotho","Lesotho","Lesotho","Lesotho","Lesotho","Lesoto"],
    LT: ["Lithuania","Litauen","Lituania","Lituanie","Lituania","Lituânia"],
    LU: ["Luxembourg","Luxemburg","Luxemburgo","Luxembourg","Lussemburgo","Luxemburgo"],
    LV: ["Latvia","Lettland","Letonia","Lettonie","Lettonia","Letónia"],
    LY: ["Libya","Libyen","Libia","Libye","Libia","Líbia"],
    MA: ["Morocco","Marokko","Marruecos","Maroc","Marocco","Marrocos"],
    MC: ["Monaco","Monaco","Mónaco","Monaco","Principato di Monaco","Mónaco"],
    MD: ["Moldova","Moldawien","Moldavia","Moldavie","Moldavia","Moldávia"],
    ME: ["Montenegro","Montenegro","Montenegro","Monténégro","Montenegro","Montenegro"],
    MG: ["Madagascar","Madagaskar","Madagascar","Madagascar","Madagascar","Madagáscar"],
    MH: ["Marshall Islands","Marshallinseln","Islas Marshall","Îles Marshall","Isole Marshall","Ilhas Marshall"],
    MK: ["North Macedonia","Nordmazedonien","Macedonia del Norte","Macédoine du Nord","Macedonia del Nord","Macedónia do Norte"],
    ML: ["Mali","Mali","Mali","Mali","Mali","Mali"],
    MM: ["Myanmar","Myanmar","Myanmar","Birmanie","Birmania","Myanmar"],
    MN: ["Mongolia","Mongolei","Mongolia","Mongolie","Mongolia","Mongólia"],
    MR: ["Mauritania","Mauretanien","Mauritania","Mauritanie","Mauritania","Mauritânia"],
    MT: ["Malta","Malta","Malta","Malte","Malta","Malta"],
    MU: ["Mauritius","Mauritius","Mauricio","Île Maurice","Mauritius","Maurício"],
    MV: ["Maldives","Malediven","Maldivas","Maldives","Maldive","Maldivas"],
    MW: ["Malawi","Malawi","Malawi","Malawi","Malawi","Malawi"],
    MX: ["Mexico","Mexiko","México","Mexique","Messico","México"],
    MY: ["Malaysia","Malaysia","Malasia","Malaisie","Malesia","Malásia"],
    MZ: ["Mozambique","Mosambik","Mozambique","Mozambique","Mozambico","Moçambique"],
    NA: ["Namibia","Namibia","Namibia","Namibie","Namibia","Namíbia"],
    NE: ["Niger","Niger","Níger","Niger","Niger","Níger"],
    NG: ["Nigeria","Nigeria","Nigeria","Nigéria","Nigeria","Nigéria"],
    NI: ["Nicaragua","Nicaragua","Nicaragua","Nicaragua","Nicaragua","Nicarágua"],
    NL: ["Netherlands","Niederlande","Países Bajos","Pays-Bas","Paesi Bassi","Holanda"],
    NO: ["Norway","Norwegen","Noruega","Norvège","Norvegia","Noruega"],
    NP: ["Nepal","Nepal","Nepal","Népal","Nepal","Nepal"],
    NR: ["Nauru","Nauru","Nauru","Nauru","Nauru","Nauru"],
    NZ: ["New Zealand","Neuseeland","Nueva Zelanda","Nouvelle-Zélande","Nuova Zelanda","Nova Zelândia"],
    OM: ["Oman","Oman","Omán","Oman","oman","Omã"],
    PA: ["Panama","Panama","Panamá","Panama","Panama","Panamá"],
    PE: ["Peru","Peru","Perú","Pérou","Perù","Perú"],
    PG: ["Papua New Guinea","Papua-Neuguinea","Papúa Nueva Guinea","Papouasie-Nouvelle-Guinée","Papua Nuova Guinea","Papua Nova Guiné"],
    PH: ["Philippines","Philippinen","Filipinas","Philippines","Filippine","Filipinas"],
    PK: ["Pakistan","Pakistan","Pakistán","Pakistan","Pakistan","Paquistão"],
    PL: ["Poland","Polen","Polonia","Pologne","Polonia","Polónia"],
    PS: ["Palestine","Palästina","Palestina","Palestine","Palestina","Palestina"],
    PT: ["Portugal","Portugal","Portugal","Portugal","Portogallo","Portugal"],
    PW: ["Palau","Palau","Palau","Palaos (Palau)","Palau","Palau"],
    PY: ["Paraguay","Paraguay","Paraguay","Paraguay","Paraguay","Paraguai"],
    QA: ["Qatar","Katar","Catar","Qatar","Qatar","Catar"],
    RO: ["Romania","Rumänien","Rumania","Roumanie","Romania","Roménia"],
    RS: ["Serbia","Serbien","Serbia","Serbie","Serbia","Sérvia"],
    RU: ["Russia","Russland","Rusia","Russie","Russia","Rússia"],
    RW: ["Rwanda","Ruanda","Ruanda","Rwanda","Ruanda","Ruanda"],
    SA: ["Saudi Arabia","Saudi-Arabien","Arabia Saudí","Arabie Saoudite","Arabia Saudita","Arábia Saudita"],
    SB: ["Solomon Islands","Salomonen","Islas Salomón","Îles Salomon","Isole Salomone","Ilhas Salomão"],
    SC: ["Seychelles","Seychellen","Seychelles","Seychelles","Seychelles","Seicheles"],
    SD: ["Sudan","Sudan","Sudán","Soudan","Sudan","Sudão"],
    SE: ["Sweden","Schweden","Suecia","Suède","Svezia","Suécia"],
    SG: ["Singapore","Singapur","Singapur","Singapour","Singapore","Singapura"],
    SI: ["Slovenia","Slowenien","Eslovenia","Slovénie","Slovenia","Eslovénia"],
    SK: ["Slovakia","Slowakei","Eslovaquia","Slovaquie","Slovacchia","Eslováquia"],
    SL: ["Sierra Leone","Sierra Leone","Sierra Leone","Sierra Leone","Sierra Leone","Serra Leoa"],
    SM: ["San Marino","San Marino","San Marino","Saint-Marin","San Marino","San Marino"],
    SN: ["Senegal","Senegal","Senegal","Sénégal","Senegal","Senegal"],
    SO: ["Somalia","Somalia","Somalia","Somalie","Somalia","Somália"],
    SR: ["Suriname","Suriname","Surinam","Surinam","Suriname","Suriname"],
    SS: ["South Sudan","Südsudan","Sudán del Sur","Soudan du Sud","Sudan del sud","Sudão do Sul"],
    ST: ["São Tomé and Príncipe","São Tomé und Príncipe","Santo Tomé y Príncipe","São Tomé et Príncipe","São Tomé e Príncipe","São Tomé e Príncipe"],
    SV: ["El Salvador","El Salvador","El Salvador","Salvador","El Salvador","El Salvador"],
    SY: ["Syria","Syrien","Siria","Syrie","Siria","Síria"],
    SZ: ["Eswatini","Eswatini","Eswatini","Eswatini","Eswatini","Eswatini"],
    TD: ["Chad","Tschad","Chad","Tchad","Ciad","Chade"],
    TG: ["Togo","Togo","Togo","Togo","Togo","Togo"],
    TH: ["Thailand","Thailand","Tailandia","Thaïlande","Tailandia","Tailândia"],
    TJ: ["Tajikistan","Tadschikistan","Tayikistán","Tadjikistan","Tagikistan","Tajiquistão"],
    TL: ["Timor-Leste","Osttimor","Timor Oriental","Timor oriental","Timor Est","Timor-Leste"],
    TM: ["Turkmenistan","Turkmenistan","Turkmenistán","Turkménistan","Turkmenistan","Turquemenistão"],
    TN: ["Tunisia","Tunesien","Túnez","Tunisie","Tunisia","Tunísia"],
    TO: ["Tonga","Tonga","Tonga","Tonga","Tonga","Tonga"],
    TR: ["Türkiye","Türkei","Turquía","Turquie","Turchia","Turquia"],
    TT: ["Trinidad and Tobago","Trinidad und Tobago","Trinidad y Tobago","Trinité-et-Tobago","Trinidad e Tobago","Trinidade e Tobago"],
    TV: ["Tuvalu","Tuvalu","Tuvalu","Tuvalu","Tuvalu","Tuvalu"],
    TW: ["Taiwan","Taiwan","Taiwán","Taïwan","Taiwan","Ilha Formosa"],
    TZ: ["Tanzania","Tansania","Tanzania","Tanzanie","Tanzania","Tanzânia"],
    UA: ["Ukraine","Ukraine","Ucrania","Ukraine","Ucraina","Ucrânia"],
    UG: ["Uganda","Uganda","Uganda","Ouganda","Uganda","Uganda"],
    US: ["United States","Vereinigte Staaten","Estados Unidos","États-Unis","Stati Uniti d'America","Estados Unidos"],
    UY: ["Uruguay","Uruguay","Uruguay","Uruguay","Uruguay","Uruguai"],
    UZ: ["Uzbekistan","Usbekistan","Uzbekistán","Ouzbékistan","Uzbekistan","Uzbequistão"],
    VA: ["Vatican City","Vatikanstadt","Ciudad del Vaticano","Cité du Vatican","Città del Vaticano","Cidade do Vaticano"],
    VC: ["Saint Vincent and the Grenadines","St. Vincent und die Grenadinen","San Vicente y Granadinas","Saint-Vincent-et-les-Grenadines","Saint Vincent e Grenadine","São Vincente e Granadinas"],
    VE: ["Venezuela","Venezuela","Venezuela","Venezuela","Venezuela","Venezuela"],
    VN: ["Vietnam","Vietnam","Vietnam","Viêt Nam","Vietnam","Vietname"],
    VU: ["Vanuatu","Vanuatu","Vanuatu","Vanuatu","Vanuatu","Vanuatu"],
    WS: ["Samoa","Samoa","Samoa","Samoa","Samoa","Samoa"],
    XK: ["Kosovo","Kosovo","Kosovo","Kosovo","Kosovo","Kosovo"],
    YE: ["Yemen","Jemen","Yemen","Yémen","Yemen","Iémen"],
    ZA: ["South Africa","Südafrika","Sudáfrica","Afrique du Sud","Sud Africa","África do Sul"],
    ZM: ["Zambia","Sambia","Zambia","Zambie","Zambia","Zâmbia"],
    ZW: ["Zimbabwe","Simbabwe","Zimbabue","Zimbabwe","Zimbabwe","Zimbabwe"],
  };
  const LOCALES = ['en', 'de', 'es', 'fr', 'it', 'pt'];

  const locale = () => {
    const seg = location.pathname.split('/')[1];
    return LOCALES.includes(seg) ? seg : 'en';
  };

  // ---- Bereits geratene Länder aus dem localStorage ----------------
  function guessedCodes() {
    const cand = [
      'geodle-storage',
      ...Object.keys(localStorage).filter((k) => /geodle/i.test(k)),
    ];
    for (const k of cand) {
      try {
        const o = JSON.parse(localStorage.getItem(k));
        const st = o.state || o;
        if (Array.isArray(st.guesses)) {
          return new Set(st.guesses.map((g) => g.countryCode));
        }
      } catch {}
    }
    return new Set();
  }

  // ---- Auswahl einlösen: Name eintippen, Original-Eintrag klicken --
  // React (controlled input) braucht den nativen Value-Setter + input-Event,
  // sonst verwirft es den Wert. Danach rendert die Seite ihr eigenes Dropdown
  // mit dem exakten Treffer, dessen Klick den echten Rateversuch auslöst.
  const nativeSetValue = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  ).set;

  function typeInto(input, text) {
    nativeSetValue.call(input, text);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // Klickt NUR den exakten Namenstreffer. Kein Fallback auf den ersten
  // Eintrag: Sollte geotrivia.com einen Ländernamen ändern, passiert dann
  // schlicht nichts (Name bleibt im Suchfeld stehen), statt dass ein
  // Teilstring-Treffer das falsche Land rät und einen Versuch verbraucht.
  function clickSiteOption(wrap, name, tries = 0) {
    const buttons = [
      ...wrap.querySelectorAll('div[data-allow-wheel] button'),
    ].filter((b) => !b.closest('#' + LIST_ID));
    const hit = buttons.find((b) => b.textContent.trim() === name);
    if (hit) {
      hit.click();
      return;
    }
    if (tries < 20) setTimeout(() => clickSiteOption(wrap, name, tries + 1), 50);
  }

  // ---- Eigenes Dropdown (gleiche Tailwind-Klassen wie das Original) -
  // Klassen 1:1 aus dem Original übernehmen: Die Seite liefert nur CSS für
  // Klassen, die sie selbst benutzt (z. B. gibt es max-h-60 nicht mehr).
  const close = () => document.getElementById(LIST_ID)?.remove();

  function open(input) {
    close();
    const wrap = input.parentElement; // div.relative um Input + Dropdown
    if (!wrap) return;

    const li = LOCALES.indexOf(locale());
    const guessed = guessedCodes();
    const entries = Object.keys(NAMES)
      .filter((c) => !guessed.has(c))
      .map((c) => ({ code: c, name: NAMES[c][li] }))
      .sort((a, b) => a.name.localeCompare(b.name, locale()));

    const box = document.createElement('div');
    box.id = LIST_ID;
    box.dataset.allowWheel = 'true';
    box.className =
      'absolute top-full left-0 right-0 mt-1 max-h-[210px] overflow-y-auto rounded-[10.5px] border border-border bg-card z-50 touch-pan-y [-webkit-overflow-scrolling:touch]';

    for (const { name } of entries) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'flex min-h-12 w-full items-center gap-3 border-b border-border px-4 py-3 text-left last:border-0 hover:bg-secondary';
      const span = document.createElement('span');
      span.className = 'font-sans font-semibold text-foreground sm:text-lg';
      span.textContent = name;
      btn.appendChild(span);
      // Fokus im Input lassen (sonst klappt auf Mobilgeräten die Tastatur zu)
      btn.addEventListener('pointerdown', (e) => e.preventDefault());
      btn.addEventListener('click', () => {
        close();
        typeInto(input, name);
        clickSiteOption(wrap, name);
      });
      box.appendChild(btn);
    }
    wrap.appendChild(box);
  }

  // ---- Ereignisse ---------------------------------------------------
  // Das Geodle-Suchfeld ist das Textfeld im relativen Container der Seite;
  // Erkennung über Pfad + Elternelement, klassenunabhängig.
  function isGeodleInput(t) {
    return (
      t instanceof HTMLInputElement &&
      t.type === 'text' &&
      /geodle/.test(location.pathname) &&
      t.parentElement?.classList.contains('relative')
    );
  }

  document.addEventListener(
    'input',
    (e) => {
      if (!isGeodleInput(e.target)) return;
      if (e.target.value.trim() === '*') open(e.target);
      else close();
    },
    true,
  );

  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') close();
    },
    true,
  );

  // Klick außerhalb von Dropdown und Suchfeld schließt die Liste
  document.addEventListener(
    'pointerdown',
    (e) => {
      const box = document.getElementById(LIST_ID);
      if (!box) return;
      if (box.contains(e.target) || isGeodleInput(e.target)) return;
      close();
    },
    true,
  );
})();
