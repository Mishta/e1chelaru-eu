const S = {
  oi: 'https://www.edu.ro/sites/default/files/_fi%C8%99iere/Minister/2024/olimpiade_concursuri_24/regulamente_olimpiade/Regulament_ONI_2024.pdf',
  acad: 'https://www.edu.ro/sites/default/files/_fi%C8%99iere/Minister/2024/olimpiade_concursuri_24/regulamente_olimpiade/Regulament_AcadNet_2024.pdf',
  onaa: 'https://cdn.edupedu.ro/wp-content/uploads/2024/02/Regulament_ONAA_2024.pdf',
  fll: 'https://www.firstinspires.org/resource-library/fll/challenge-and-resources',
};
const OI = { en: 'The Ministry of Education’s olympiad in informatics: algorithmic programming, from the county round to the national final.', ro: 'Olimpiada de informatică a Ministerului Educației: programare algoritmică, de la etapa județeană la finala națională.', src: S.oi };
const OAA = { en: 'The Ministry of Education’s olympiad in astronomy and astrophysics, with county and national stages.', ro: 'Olimpiada de astronomie și astrofizică a Ministerului Educației, cu etape județene și națională.', src: S.onaa };
const FLL = { en: 'FIRST LEGO League: a team robotics programme; teams build and program a LEGO robot and present an innovation project.', ro: 'FIRST LEGO League: program de robotică pe echipe; echipele construiesc și programează un robot LEGO și prezintă un proiect de inovare.', src: S.fll };
export const ABOUT = {
  OI, ONI: OI,
  AcadNet: { en: 'The Applied Informatics Olympiad, organised with Politehnica University of Bucharest.', ro: 'Olimpiada de Informatică Aplicată, organizată cu Universitatea Politehnica din București.', src: S.acad },
  ONIA: { en: 'The National Artificial Intelligence Olympiad for school pupils, launched in 2023. A team for the international stage of IOAI is selected from it.', ro: 'Olimpiada Națională de Inteligență Artificială pentru elevi, lansată în 2023. Din ea se alcătuiește un lot pentru etapa internațională a IOAI.', src: 'https://www.edupedu.ro/tag/onia/' },
  ONCS: { en: 'The Ministry of Education’s Scientific Creativity Olympiad: pupils present their own research or technical projects.', ro: 'Olimpiada de Creativitate Științifică a Ministerului Educației: elevii își prezintă propriile proiecte de cercetare sau tehnice.', src: 'https://isjtulcea.ro/wp-content/uploads/2025/04/Regulament_specific_ONCS_2025.pdf' },
  OAA, ONAA: OAA,
  OM: { en: 'The Ministry of Education’s mathematics olympiad, with local, county and national stages.', ro: 'Olimpiada de matematică a Ministerului Educației, cu etape locală, județeană și națională.', src: 'https://www.edu.ro/node/7528' },
  FLL, FLLExplore: FLL,
  IATI: { en: 'International Advanced Tournament in Informatics, Bulgaria: an international programming tournament with junior and senior groups.', ro: 'International Advanced Tournament in Informatics, Bulgaria: turneu internațional de programare, cu grupe de juniori și seniori.', src: 'https://www.shu.bg/en/news-en/the-international-advanced-informatics-tournament-john-atanasoff/' },
  Infomatrix: { en: 'International computer science and robotics project competition; Platinum is its top medal, above Gold (about 10% of medallists).', ro: 'Competiție internațională de proiecte de informatică și robotică; Platina e medalia cea mai înaltă, peste Aur (aproximativ 10% dintre medaliați).', src: 'https://infomatrix.ro/guide/awards.html' },
  SteleleInformaticii: { en: 'Junior informatics contest hosted by ICHB.', ro: 'Concurs de informatică pentru juniori, organizat de ICHB.', src: 'https://www.steleleinformaticii.ichb.ro/' },
  NeoScienceOlympiad: { en: 'International olympiad of science and mathematics built around applied, real-world problems.', ro: 'Olimpiadă internațională de științe și matematică, cu probleme aplicate, din viața reală.', src: 'https://www.edupedu.ro/tag/neo-science-olympiad/' },
  LuminaMath: { en: 'Romanian national mathematics competition run by the Lumina schools for more than 25 years.', ro: 'Concurs național de matematică organizat de instituțiile Lumina de peste 25 de ani.', src: 'https://isj.vs.edu.ro/download/LuminaMath_XXVIII_2024_RO_ONLINE_fara_raspunsuri-2.pdf' },
  Comper: { en: 'Large Romanian school competition in mathematics and Romanian, with county and national stages.', ro: 'Concurs școlar național de amploare, la matematică și limba română, cu etape județene și națională.', src: 'https://www.concursurilecomper.ro/wp-content/uploads/2025/11/REGULAMENT-GENERAL-COMPER.pdf' },
  BrioChallenge: { en: 'A free digital mathematics olympiad, taken online.', ro: 'Olimpiadă digitală de matematică, gratuită, susținută online.', src: 'https://www.edupedu.ro/tag/brio-challenge/' },
  STEMOlympiad: { en: 'A coding and computer science olympiad for grades 1–12 run by Main Team Organisation, with qualification rules per track and an in-person Grand Final.', ro: 'Olimpiadă de programare și informatică pentru clasele I–XII, organizată de Main Team Organisation, cu calificări pe secțiuni și o Mare Finală cu prezență fizică.', src: 'https://hub.main-team.org/olympiads/coding' },
  FirSTep: { en: 'A science, technology and design project competition for grades 3–12, run by Lumina Educational Institutions with partner schools: school rounds, then an online final.', ro: 'Competiție de proiecte de știință, tehnologie și design pentru clasele III–XII, organizată de Instituțiile de Învățământ Lumina cu școli partenere: etape pe școli, apoi finală online.', src: 'https://www.firstep.ro/' },
  MathChallenge: { en: 'An international mathematics competition for grades 1–12, started in Bangkok in 2012: a multiple-choice online round, then a Global Round for the top scorers.', ro: 'Competiție internațională de matematică pentru clasele I–XII, pornită la Bangkok în 2012: o etapă online cu grilă, apoi Global Round pentru cei mai buni.', src: 'https://mathchallenge.in.th/' },
  Pangea: { en: 'A mathematics competition for grades 3–10 run by Pangea Wettbewerbe e.V. (Frankfurt), in three rounds: preliminary, intermediate and final.', ro: 'Concurs de matematică pentru clasele III–X, organizat de Pangea Wettbewerbe e.V. (Frankfurt), în trei etape: preliminară, intermediară și finală.', src: 'https://www.pangea-wettbewerb.de/runden/' },
  LIMOC: { en: 'An online international mathematics competition run by the non-profit Organizing Center for STEM Olympiad (OCSO).', ro: 'Competiție internațională online de matematică, organizată de Organizing Center for STEM Olympiad (OCSO), organizație non-profit.', src: 'https://www.ocsolympiad.org/p/limoc.html' },
  STEMCO: { en: 'An international mathematics competition for grades 1–12 run by StemCo, Singapore: online qualifying rounds, then Global Finals in Singapore by invitation.', ro: 'Competiție internațională de matematică pentru clasele I–XII, organizată de StemCo, Singapore: calificări online, apoi Global Finals la Singapore, pe bază de invitație.', src: 'https://www.stemco.org/' },
  UpperSchool: { en: 'A free online mathematics competition for grades 2–8 in Romania, run by Fundația Upper Education in two or three stages.', ro: 'Concurs de matematică online și gratuit pentru clasele II–VIII, organizat de Fundația Upper Education în două sau trei etape.', src: 'https://upper.school/concursuri/concursuri-upper-school/' },
  Mirunette: { en: 'A national English competition for pupils aged 10–17, run by Mirunette Education in three stages: an online form, a video and an interview.', ro: 'Concurs național de limba engleză pentru elevi de 10–17 ani, organizat de Mirunette Education în trei etape: formular online, videoclip și interviu.', src: 'https://www.mirunette.ro/concurs' },
  DaVinci: { en: 'A national technical innovation and IT project competition for grades 5–12, run by Rotary Club București, with a local and a national judging stage.', ro: 'Concurs național de proiecte de inovație tehnică și IT pentru clasele V–XII, organizat de Rotary Club București, cu jurizare locală și națională.', src: 'https://www.rotarybucuresti.ro/da-vinci-contest-editia-x' },
  Algolympiada: { en: 'The Algolympiada final: a competition in algorithmics, artificial intelligence and cybersecurity, run by the Algolymp Association in Bucharest.', ro: 'Finala Algolympiadei: competiție de algoritmică, inteligență artificială și securitate cibernetică, organizată de Asociația Algolymp, la București.', src: 'https://www.algolymp.com/ro/algolympiada' },
  ROAI: { en: 'An AI olympiad with a national stage, run with the Nitro Association and Genesis College. Separate from ONIA; it also selects a team for the international stage of IOAI.', ro: 'Olimpiadă de IA cu etapă națională, organizată cu Asociația Nitro și Genesis College. Distinctă de ONIA; și din ea se alcătuiește un lot pentru etapa internațională a IOAI.', src: 'https://unibuc.ro/rezultate-remarcabile-pentru-romania-la-olimpiada-internationala-de-inteligenta-artificiala-de-iarna-iaio/?lang=en' },
};
export const NOTES = {
  '2023-02-19_STEMOlympiad_Informatica_Argint': {
    en: 'Final exam report: 100 out of 100 points, 12th of 103 participants in grade 5.',
    ro: 'Raportul examenului final: 100 din 100 de puncte, locul 12 din 103 participanți la clasa a V-a.',
  },
  '2026-05-03_NEOAI_IA_Argint-Echivalent': {
    en: 'Entered through ONIA. Online result card, not a diploma. 49th of 210, 288.59 points: equivalent to a silver medal.',
    ro: 'Participare prin ONIA. Card de rezultat online, nu diplomă. Locul 49 din 210, 288,59 puncte: echivalent medalie de argint.',
    link: { href: 'https://olimpiada-ai.ro/neoai-live', en: 'Results (ONIA)', ro: 'Rezultate (ONIA)' },
  },
  '2024-05-11_DaVinci_Inovatie_Premiul3': {
    en: 'The same day: an autograph from Dumitru-Dorin Prunariu, the first Romanian cosmonaut.',
    ro: 'În aceeași zi: autograf de la Dumitru-Dorin Prunariu, primul cosmonaut român.',
    img: './thumbs/2024-05-11_DaVinci_Autograf_DumitruPrunariu.jpg',
  },
  '2026-04-28_ONCS_Stiinte_Premiul2': {
    en: 'Presented with the POLARIS Bears research project.',
    ro: 'Prezentat cu proiectul de cercetare POLARIS Bears.',
    link: { href: 'https://polaris-bears.ro/en/', en: 'POLARIS Bears', ro: 'POLARIS Bears' },
  },
  '2026-05-29_ONCS_Stiinte_Premiul2': {
    en: 'Presented with the POLARIS Bears research project.',
    ro: 'Prezentat cu proiectul de cercetare POLARIS Bears.',
    link: { href: 'https://polaris-bears.ro/en/', en: 'POLARIS Bears', ro: 'POLARIS Bears' },
  },
  '2026-11-01_AcadNet_Informatica_Aur-Locul1': {
    en: 'The youngest competitor at the first international edition of AcadNet.',
    ro: 'Cel mai tânăr participant la prima ediție internațională AcadNet.',
    link: { href: 'https://www.instagram.com/reel/Dd0odaLqv35/', en: 'The award ceremony (Instagram)', ro: 'Momentul premierii (Instagram)' },
  },
  '2026-04-20_ONIA_IA_PremiuSpecial': {
    en: 'Special prize from UPIR-HRIA-UPB at the national stage of ONIA, 17–20 April 2026. It earned a place in Romania’s team for NeoAI.',
    ro: 'Premiu special din partea UPIR-HRIA-UPB la etapa națională ONIA, 17–20 aprilie 2026. În urma lui, calificare în lotul României pentru NeoAI.',
  },
};

export const INTERCHANGES = [
  { code: 'IATI', line: 'info', title: { en: 'IATI 2026, Bulgaria · Bronze', ro: 'IATI 2026, Bulgaria · Bronz' },
    to: { en: 'Change here for ICHB', ro: 'Corespondență spre ICHB' },
    text: { en: 'Admitted to ICHB without the National Evaluation exam, under the rule for international medallists.', ro: 'Admis la ICHB fără Evaluare Națională, după regula pentru medaliații internaționali.' },
    src: { label: 'OM 3.490/2026 (admitere în liceu)', url: '' } },
  { code: 'AcadNet', line: 'info', title: { en: 'AcadNet 2026 · Gold, 1st place', ro: 'AcadNet 2026 · Aur, locul I' }, note: '2026-11-01_AcadNet_Informatica_Aur-Locul1',
    to: { en: 'Change here for UPB, Automatic Control and Computers', ro: 'Corespondență spre UPB, Automatică și Calculatoare' },
    text: { en: 'Pre-admitted without exam to the Faculty of Automatic Control and Computers (UPB). The BAC still lies ahead. :-)', ro: 'Pre-admis fără concurs la Automatică și Calculatoare (UPB). Mai rămâne BAC-ul. :-)' },
    src: { label: 'UPB, Regulament admitere 2026, Anexa VI', url: 'https://admitere.pub.ro/docs/Anexa_VI_Regulament_2026.pdf' } },
  { code: 'ELINP', line: 'astro', title: { en: 'ELI-NP 2026 · Honorary Researcher', ro: 'ELI-NP 2026 · Cercetător Onorific' },
    to: { en: 'Change here for ELI-NP, Măgurele', ro: 'Corespondență spre ELI-NP, Măgurele' },
    text: { en: 'Entitles him to a one-week summer internship at ELI-NP once he becomes a university student.', ro: 'Dă dreptul la un stagiu de vară de o săptămână la ELI-NP, după obținerea statutului de student.' },
    src: { label: 'Diploma IFIN-HH / ELI-NP, Săptămâna Diplomației Științifice, 27.10.2026', url: '' } },
];

export const QB_DOCS = [
  { img: './proiecte/fll-2024-inovatie.jpg', en: 'Best innovation · Bucharest II regional', ro: 'Cea mai bună inovație · regională București II' },
  { img: './proiecte/fll-2024-regional1.jpg', en: 'Participation · Bucharest I regional', ro: 'Participare · regională București I' },
];
export const TEAMS = [
  { name: 'QuantumBits', olympiad: 'FLL', docs: QB_DOCS,
    en: 'The team he competed with at FIRST LEGO League.', ro: 'Echipa cu care a concurat la FIRST LEGO League.' },
  { name: 'POLARIS Bears', olympiad: 'ONCS',
    en: 'The research project presented at the National Scientific Creativity Olympiad.', ro: 'Proiectul de cercetare prezentat la Olimpiada Națională de Creativitate Științifică.',
    link: { href: 'https://polaris-bears.ro/en/', en: 'The POLARIS project', ro: 'Proiectul POLARIS' } },
];
