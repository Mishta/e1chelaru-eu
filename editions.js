
export const SOURCES = {
  cal2023: { label: 'Ministerul Educației, Calendarul olimpiadelor naționale 2023 (nr. 24347/19.01.2023) + erata', url: 'https://cnprsv.ro/documente/02_Calendar_Olimpiade_nationale_scolare_2023.pdf' },
  cal2024: { label: 'Ministerul Educației, Calendarul olimpiadelor 2023-2024 (nr. 24747/29.01.2024)', url: 'https://cdn.edupedu.ro/wp-content/uploads/2024/01/02_Calendar_olimpiade_nationale_2024.pdf' },
  cal2025: { label: 'Ministerul Educației, Calendarul olimpiadelor naționale 2025 (nr. 24184/2/15.01.2025)', url: 'https://isj.vs.edu.ro/download/2_Calendar_-Olimpiade-nationale_2025.pdf' },
  cal2026: { label: 'Calendarul olimpiadelor 2026 (nr. 24410/02/28.01.2026), via edupedu.ro', url: 'https://www.edupedu.ro/ultima-ora-listele-olimpiadelor-nationale-si-concursurilor-scolare-2026-au-fost-publicate-de-ministerul-educatiei/' },
  onia2026: { label: 'ONIA 2026, calendar anunțat de organizatori (edupedu.ro)', url: 'https://www.edupedu.ro/organizatorii-olimpiadei-de-inteligenta-artificiala-2026-anunta-un-concurs-de-incalzire-pe-6-decembrie-si-simularea-oficiala-pe-17-ianuarie-evaluarea-va-fi-facuta-automat-de-o-platforma-noua/' },
  alba2026: { label: 'Calendar olimpiade 2026 (alba24.ro)', url: 'https://alba24.ro/calendar-olimpiade-2026-disciplinele-si-datele-la-care-sunt-organizate-olimpiade-judetene-si-nationale-in-alba-si-in-tara-1117746.html' },
  acadnet26: { label: 'Programul AcadNet 2026 (copie a documentului organizatorului; etapa locală online, 31 ianuarie 2026)', url: 'https://docs.google.com/document/d/12__IZIfBdcft7BQ90-1hVFGIti6Cjsvv' },
  acadnet: { label: 'AcadNet, programul ediției', url: 'https://acadnet.ro/program' },
  doc: { label: 'Datele tipărite pe diplomele lui Ioan Cristian', url: '' },
};

export const STAGES = [
  { key: 'local',   zone: 1, en: 'Local',         ro: 'Locală' },
  { key: 'county',  zone: 2, en: 'County',        ro: 'Județeană' },
  { key: 'national',zone: 3, en: 'National',      ro: 'Națională' },
  { key: 'intl',    zone: 4, en: 'International', ro: 'Internațională' },
];

export const OLYMPIADS = [
  { id: 'OI', line: 'info', en: 'National Informatics Olympiad', ro: 'Olimpiada Națională de Informatică', editions: [
    { year: 2023, stops: [
      { stage: 'county',   code: 'ONI', date: '2023-03-19', place: 'București', status: 'diploma',  awards: ['2023-03_ONI_Informatica_Premiul2'], src: 'cal2023' },
      { stage: 'national', code: 'ONI', date: '2023-04-01/05', place: 'Târgu Mureș', status: 'diploma', awards: ['2023-04-05_ONI_Informatica_Bronz', '2023-04-05_ONI_Informatica_Participare'], src: 'cal2023' },
    ]},
    { year: 2025, stops: [
      { stage: 'county',   code: 'ONI', date: '2025-03-16', place: 'București', status: 'diploma', awards: ['2025-03_ONI_Informatica_Premiul2'], src: 'cal2025' },
      { stage: 'national', code: 'ONI', date: '2025-04-14/18', place: 'Botoșani', status: 'diploma', awards: ['2025-04-18_ONI_Informatica_Aur', '2025-04-18_ONI_Informatica_Mentiune'], src: 'cal2025' },
    ]},
    { year: 2026, stops: [
      { stage: 'county',   code: 'ONI', date: '2026-03-02', place: 'București', status: 'diploma',  awards: ['2026-03_ONI_Informatica_Mentiune'], src: 'cal2026' },
      { stage: 'national', code: 'ONI', date: '2026-03-22/26', place: 'Baia Mare', status: 'diploma', awards: ['2026-03-26_ONI_Informatica_Bronz', '2026-03-26_ONI_Informatica_Participare'], src: 'alba2026' },
    ]},
  ]},
  { id: 'OM', line: 'math', en: 'Mathematics Olympiad', ro: 'Olimpiada de Matematică', editions: [
    { year: 2023, stops: [
      { stage: 'local',    code: 'OLM', date: '2023-02-11', place: 'București', status: 'diploma', awards: ['2023-02-11_OLM_Matematica_Mentiune'], src: 'cal2023' },
      { stage: 'county',   code: 'OJM', date: '2023-03-11', status: 'next', src: 'cal2023' },
      { stage: 'national', code: 'ONM', date: '2023-04-10/13', place: 'Slobozia', status: 'next', src: 'cal2023' },
    ]},
  ]},
  { id: 'ONAA', line: 'astron', en: 'Astronomy & Astrophysics Olympiad', ro: 'Olimpiada de Astronomie și Astrofizică', editions: [
    { year: 2024, stops: [
      { stage: 'county',   code: 'ONAA', date: '2024-04-20', place: 'București', status: 'diploma', awards: ['2024-04-20_ONAA_Astronomie_Premiul2', '2024-04-20_ONAA_Astronomie_Premiul2-CalificatNational'], src: 'cal2024' },
      { stage: 'national', code: 'ONAA', date: '2024-05-24/29', place: 'Iași', status: 'diploma', awards: ['2024-05-29_ONAA_Astronomie_Bronz', '2024-05-29_ONAA_Astronomie_Participare'], src: 'cal2024' },
    ]},
    { year: 2025, stops: [
      { stage: 'county',   code: 'ONAA', date: '2025-02-10', place: 'București', status: 'diploma', awards: ['2025-02-10_ONAA_Astronomie_Mentiune'], src: 'cal2025' },
      { stage: 'national', code: 'ONAA', date: '2025-05-05/10', place: 'Timișoara', status: 'diploma', awards: ['2025-05-10_ONAA_Astronomie_Participare'], src: 'cal2025' },
    ]},
  ]},
  { id: 'ONIA', line: 'ai', en: 'National AI Olympiad', ro: 'Olimpiada Națională de Inteligență Artificială', editions: [
    { year: 2026, stops: [
      { stage: 'county',   code: 'ONIA', date: '2026-03-14', place: 'online', status: 'inferred', src: 'onia2026' },
      { stage: 'national', code: 'ONIA', date: '2026-04-17/20', place: 'București', status: 'diploma', awards: ['2026-04-20_ONIA_IA_PremiuSpecial', '2026-04-20_ONIA_IA_Participare'], src: 'onia2026' },
    ]},
  ]},
  { id: 'ACADNET', line: 'info', en: 'AcadNet Applied Informatics Olympiad', ro: 'Olimpiada de Informatică Aplicată AcadNet', editions: [
    { year: 2026, stops: [
      { stage: 'local',    code: 'AcadNet', date: '2026-01-31', place: 'online', status: 'inferred', src: 'acadnet26' },
      { stage: 'county',   code: 'AcadNet', date: '2026-03-21', status: 'inferred', src: 'alba2026' },
      { stage: 'national', code: 'AcadNet', date: '2026-05-09/12', place: 'București', status: 'diploma', awards: ['2026_AcadNet_Informatica_Argint-MentiuneOnoare'], src: 'alba2026' },
      { stage: 'national', code: 'Lot AcadNet', date: '2026-09-08/11', place: 'București', status: 'diploma', awards: ['2026-09-11_AcadNet_Informatica_CalificareInternationala', '2026-09-11_AcadNet_Informatica_Participare'], src: 'doc' },
      { stage: 'intl',     code: 'AcadNet', date: '2026-10-29/11-01', status: 'diploma', awards: ['2026-11-01_AcadNet_Informatica_Aur-Locul1', '2026-11-01_AcadNet_Informatica_Participare'], src: 'doc' },
    ]},
  ]},
  { id: 'ONCS', line: 'astro', en: 'Scientific Creativity Olympiad', ro: 'Olimpiada Națională de Creativitate Științifică', editions: [
    { year: 2026, stops: [
      { stage: 'county',   code: 'ONCS', date: '2026-04-28', place: 'București', status: 'diploma', awards: ['2026-04-28_ONCS_Stiinte_Premiul2'], src: 'doc' },
      { stage: 'national', code: 'ONCS', date: '2026-05-26/29', place: 'Iași', status: 'diploma', awards: ['2026-05-29_ONCS_Stiinte_Premiul2'], src: 'doc' },
    ]},
  ]},
  { id: 'FLL', line: 'ai', en: 'FIRST LEGO League', ro: 'FIRST LEGO League', editions: [
    { year: 2023, label: 'Explore SUPERPOWERED', stops: [
      { stage: 'county',   code: 'FLL Explore', date: '2023-03-26', place: 'București', status: 'diploma', awards: ['2023-03-26_FLLExplore_Robotica_Participare'], src: 'doc' },
      { stage: 'national', code: 'FLL Explore', date: '2023-04-02', place: 'București', status: 'diploma', awards: ['2023-04-02_FLLExplore_Robotica_Participare'], src: 'doc' },
    ]},
    { year: 2024, stops: [
      { stage: 'county',   code: 'FLL Regional', date: '2024-02', status: 'diploma', awards: ['2024-02_FLL_Robotica_Premiul1'], src: 'doc' },
    ]},
    { year: 2025, label: 'Challenge SUBMERGED', stops: [
      { stage: 'county',   code: 'FLL Regional 2', date: '2025-02-23', place: 'București', status: 'diploma', awards: ['2025-02-23_FLL_Robotica_ChampionAward', '2025-02-23_FLL_Robotica_RobotPerformance', '2025-02-23_FLL_Robotica_Participare'], src: 'doc' },
      { stage: 'national', code: 'FLL National', date: '2025-03', place: 'România', status: 'diploma', awards: ['2025-03_FLL_Robotica_Locul2'], src: 'doc' },
      { stage: 'intl',     code: 'FLL Greece', date: '2025-05-04', place: 'Grecia', status: 'diploma', awards: ['2025-05-04_FLL_Robotica_Locul1-ChampionsAward', '2025-05-04_FLL_Robotica_Locul2-AlliancesCup', '2025-05-04_FLL_Robotica_Locul2-RobotPerformance', '2025-05-04_FLL_Robotica_Participare'], src: 'doc' },
    ]},
  ]},
];

export const SINGLE_LINE = {
  Informatica: 'info', Hackathon: 'info', Matematica: 'math', Astronomie: 'astro', Fizica: 'astro',
  IA: 'ai', Robotica: 'ai', Inovatie: 'ai', Proiecte: 'ai', Engleza: 'math',
  Stiinte: 'astro', Astronomie: 'astron', Romana: 'math', Voluntariat: 'ai',
};

export const NEXT = [
  { code: 'AcadNet', year: 2027, stage: 'local', date: '2027-01-16', src: 'acadnet' },
  { code: 'AcadNet', year: 2027, stage: 'county', date: '2027-02-06', src: 'acadnet' },
  { code: 'AcadNet', year: 2027, stage: 'national', date: '2027-05-08/11', src: 'acadnet' },
];
