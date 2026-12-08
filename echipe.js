
export const INTERCHANGES = [
  { code: 'IATI', line: 'info', title: { en: 'IATI 2026, Bulgaria · Bronze', ro: 'IATI 2026, Bulgaria · Bronz' },
    to: { en: 'Change here for ICHB', ro: 'Corespondență spre ICHB' },
    text: { en: 'Admitted to ICHB without the National Evaluation exam, under the rule for international medallists.', ro: 'Admis la ICHB fără Evaluare Națională, după regula pentru medaliații internaționali.' },
    src: { label: 'OM 3.490/2026 (admitere în liceu)', url: '' } },
  { code: 'AcadNet', line: 'info', title: { en: 'AcadNet 2026 · Gold, 1st place', ro: 'AcadNet 2026 · Aur, locul I' }, note: '2026-11-01_AcadNet_Informatica_Aur-Locul1',
    to: { en: 'Change here for UPB, Automatic Control and Computers', ro: 'Corespondență spre UPB, Automatică și Calculatoare' },
    text: { en: 'Pre-admitted without exam to the Faculty of Automatic Control and Computers (UPB). The BAC still lies ahead. :-)', ro: 'Pre-admis fără concurs la Automatică și Calculatoare (UPB). Mai rămâne BAC-ul. :-)' },
    src: { label: 'UPB, Regulament admitere 2026, Anexa VI', url: 'https://admitere.pub.ro/docs/Anexa_VI_Regulament_2026.pdf' } },
  { code: 'ELINP', line: 'astro', title: { en: 'ELI-NP 2026 · honorary researcher title', ro: 'ELI-NP 2026 · titlu onorific de cercetător' },
    to: { en: 'Change here for ELI-NP, Măgurele', ro: 'Corespondență spre ELI-NP, Măgurele' },
    text: { en: 'Entitles him to a one-week summer internship at ELI-NP once he becomes a university student.', ro: 'Dă dreptul la un stagiu de vară de o săptămână la ELI-NP, după obținerea statutului de student.' },
    src: { label: 'Diploma IFIN-HH / ELI-NP, Săptămâna Diplomației Științifice, 27.10.2026', url: '' } },
];

export const QB_DOCS = [
  { img: './proiecte/fll-2024-inovatie.jpg', en: 'Best innovation · Bucharest II regional', ro: 'Cea mai bună inovație · regională București II' },
  { img: './proiecte/fll-2024-regional1.jpg', en: 'Participation · Bucharest I regional', ro: 'Participare · regională București I' },
];
export const TEAMS = [
  { name: 'QuantumBits', years: '2022 – 2025', docs: QB_DOCS,
    en: 'The robotics team he competed with at FIRST LEGO League. Eight students in 2025.', ro: 'Echipa de robotică cu care a concurat la FIRST LEGO League. Opt elevi în 2025.',
    projects: [
      { title: { en: 'FIRST LEGO League', ro: 'FIRST LEGO League' }, has: a => a.code.startsWith('FLL'),
        en: 'In 2025: programmed the drone that used AI to spot a drowning person, and contributed to the concept.', ro: 'În 2025: programarea dronei care folosea IA pentru a identifica o persoană care se îneacă și contribuție la concept.' },
      { title: { en: 'Smart bus stop · DaVinci', ro: 'Stația de autobuz inteligentă · DaVinci' }, has: a => a.id === '2024-05-11_DaVinci_Inovatie_Premiul3',
        en: 'Building, 3D printing and programming the display, among others.', ro: 'Construcție, imprimare 3D și programarea afișajului, printre altele.' },
    ] },
  { name: 'POLARIS Bears', years: '2026',
    en: 'A theoretical model of a space solar power system: mirrors near the Sun, laser satellites, relay nodes at Lagrange points L4 and L5 and superconducting cables down to Earth. Presented at the National Scientific Creativity Olympiad 2026, fundamental sciences section.', ro: 'Model teoretic al unui sistem de energie solară spațială: oglinzi lângă Soare, sateliți laser, noduri în punctele Lagrange L4 și L5 și cabluri supraconductoare spre Pământ. Prezentat la Olimpiada Națională de Creativitate Științifică 2026, secțiunea Științe fundamentale.',
    link: { href: 'https://polaris-bears.ro/en/', en: 'The POLARIS project', ro: 'Proiectul POLARIS' },
    projects: [
      { title: { en: 'National Scientific Creativity Olympiad', ro: 'Olimpiada de Creativitate Științifică' }, has: a => a.code.startsWith('ONCS'),
        en: 'In a team of two: visual modelling, the Kardashev scale, the Star Power Grid network and the presentation.', ro: 'Într-o echipă de doi: modelare vizuală, scala Kardashev, rețeaua Star Power Grid și prezentare.' },
    ] },
  { name: 'Hackathon Infomatrix', years: '2024 – 2025', byProject: true,
    en: 'Two web apps, built with two different teams at the Infomatrix hackathon.', ro: 'Două aplicații web, făcute cu două echipe diferite la hackathonul Infomatrix.',
    projects: [
      { name: 'FlashLearn', title: { en: 'FlashLearn · 2024, team of three', ro: 'FlashLearn · 2024, echipă de trei' }, has: a => a.id === '2024-06-04_Infomatrix_Hackathon_Platina',
        en: 'Front end, with contributions to the concept, presentation and design.', ro: 'Front-end și contribuție la concept, prezentare și design.' },
      { name: 'Robin Food', title: { en: 'Robin Food · 2025, team of two', ro: 'Robin Food · 2025, echipă de doi' }, has: a => a.id === '2025-05-26_Infomatrix_Hackathon_Argint',
        en: 'Front end, with contributions to the concept, presentation and design.', ro: 'Front-end și contribuție la concept, prezentare și design.' },
    ] },
];
export const teamOf = a => { for (const team of TEAMS) { const p = team.projects.find(x => x.has(a)); if (p) return { team, label: team.byProject ? p.name : team.name }; } return null; };
