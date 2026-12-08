import { QB_DOCS } from './echipe.js';

export const PROJECTS = [
  { id: 'polaris-bears', years: '2026', img: './proiecte/polaris.jpg', wide: true, alt: { en: 'Render of the concept: mirrors near the Sun, satellites and laser beams to Earth', ro: 'Randare a conceptului: oglinzi lângă Soare, sateliți și fascicule laser spre Pământ' },
    credit: { en: 'Image: the project site', ro: 'Imagine: site-ul proiectului' },
    title: { en: 'POLARIS Bears', ro: 'POLARIS Bears' },
    text: {
      en: 'A team concept study on collecting solar energy in space: orbital mirrors and satellites, laser transmission and distribution on Earth through superconducting cables. Presented at the National Scientific Creativity Olympiad. Ioan Cristian worked on the visual modelling, the Kardashev scale, the Star Power Grid network and the presentation.',
      ro: 'Un studiu de concept, făcut în echipă, despre energie solară colectată în spațiu: oglinzi și sateliți pe orbită, transmisie prin laser și distribuție pe Pământ prin cabluri supraconductoare. Prezentat la Olimpiada Națională de Creativitate Științifică. Ioan Cristian s-a ocupat de modelarea vizuală, scala Kardashev, rețeaua Star Power Grid și prezentare.' },
    link: { href: 'https://polaris-bears.ro/en/', en: 'The project site', ro: 'Site-ul proiectului' },
    awards: ['2026-04-28_ONCS_Stiinte_Premiul2', '2026-05-29_ONCS_Stiinte_Premiul2'] },
  { id: 'robin-food', years: '2025', img: './proiecte/robin-food.jpg', wide: true, alt: { en: 'The Robin Food logo: a bowl with an arrow', ro: 'Logo-ul Robin Food: un bol cu o săgeată' },
    title: { en: 'Robin Food', ro: 'Robin Food' },
    text: {
      en: 'A web app against food waste, built by a team of two at the Infomatrix 2025 hackathon: restaurants, hotels or hospitals log surplus food, it is matched with shelters, pantries or registered people, and delivered by bicycle. Ioan Cristian worked on the front end and contributed to the concept, presentation and design. Made with Next.js, TypeScript and Git.',
      ro: 'O aplicație web împotriva risipei de mâncare, făcută în echipă de doi la hackathonul Infomatrix 2025: restaurantele, hotelurile sau spitalele anunță surplusul, acesta este potrivit cu adăposturi, bănci de alimente sau persoane înscrise și livrat cu bicicleta. Ioan Cristian a lucrat la front-end și a contribuit la concept, prezentare și design. Realizată cu Next.js, TypeScript și Git.' },
    awards: ['2025-05-26_Infomatrix_Hackathon_Argint'] },
  { id: 'flashlearn', years: '2024', img: './proiecte/flashlearn.jpg', wide: true, alt: { en: 'The FlashLearn logo', ro: 'Logo-ul FlashLearn' },
    title: { en: 'FlashLearn', ro: 'FlashLearn' },
    text: {
      en: 'A web app that helps pupils learn and test themselves before exams, built by a team of three at the Infomatrix 2024 hackathon. Ioan Cristian worked on the front end and contributed to the concept, presentation and design. Made with React, Next.js, TypeScript and Git.',
      ro: 'O aplicație web care îi ajută pe elevi să învețe și să se testeze înaintea examenelor, făcută în echipă de trei la hackathonul Infomatrix 2024. Ioan Cristian a lucrat la front-end și a contribuit la concept, prezentare și design. Realizată cu React, Next.js, TypeScript și Git.' },
    awards: ['2024-06-04_Infomatrix_Hackathon_Platina'] },
  { id: 'quantumbits', docs: QB_DOCS, years: '2022 – 2025', img: './proiecte/qb-lego.png', wide: true, logo: './proiecte/qb-logo.jpg',
    alt: { en: 'Portrait of Ioan Cristian built from LEGO bricks', ro: 'Portretul lui Ioan Cristian din piese LEGO' },
    title: { en: 'QuantumBits, FIRST LEGO League', ro: 'QuantumBits, FIRST LEGO League' },
    text: {
      en: 'The robotics team Ioan Cristian was a member of from 12 July 2022 to 7 September 2025. The portrait is built from LEGO bricks.',
      ro: 'Echipa de robotică din care Ioan Cristian a făcut parte de la 12 iulie 2022 până la 7 septembrie 2025. Portretul este făcut din piese LEGO.' },
    awards: ['2025-02-23_FLL_Robotica_ChampionAward', '2025-05-04_FLL_Robotica_Locul1-ChampionsAward'] },
  { id: 'statia-smart', years: '2024', img: './proiecte/statia-smart.jpg', alt: { en: 'Model of the smart bus stop', ro: 'Macheta stației de autobuz inteligente' },
    title: { en: 'Smart bus stop', ro: 'Stația de autobuz inteligentă' },
    text: {
      en: 'Station of the Future: a piezoelectric floor, photovoltaic panels, USB phone charging, vertical screens on both sides for ads and bus information, and a surveillance camera that reports incidents on its own. A QuantumBits team project; Ioan Cristian worked on building it, 3D printing and programming the display.',
      ro: 'Station of the Future: podea piezoelectrică, panouri fotovoltaice, încărcarea telefonului prin USB, ecrane verticale pe ambele părți pentru reclame și informații despre autobuz și cameră de supraveghere care raportează singură incidentele. Proiect al echipei QuantumBits; Ioan Cristian a contribuit la construcție, imprimări 3D și programarea afișajului.' },
    awards: ['2024-05-11_DaVinci_Inovatie_Premiul3'] },
  { id: 'maglev-100-ev', years: '2024', img: './proiecte/maglev-ev.jpg', alt: { en: 'The MAGLEV 100% EV poster and model', ro: 'Panoul și macheta MAGLEV 100% EV' },
    title: { en: 'MAGLEV 100% EV', ro: 'MAGLEV 100% EV' },
    text: {
      en: 'A project on magnetic-levitation trains and a proposal for a solar-powered maglev, with photovoltaic panels under the rail and in the stations. It includes a 3D model designed in Fusion 360 and 3D-printed, and a discussion of the 17 UN Sustainable Development Goals.',
      ro: 'Un proiect despre trenurile cu levitație magnetică și o propunere de maglev alimentat cu energie solară, din panouri fotovoltaice sub șină și în stații. Include un model 3D proiectat în Fusion 360 și tipărit 3D, plus o discuție despre cele 17 Obiective de Dezvoltare Durabilă ale ONU.' },
    awards: ['2024_FirSTep_Stiinte_Aur-Locul1'] },
  { id: 'maglev', years: '2019 · 2021', img: './proiecte/maglev-2019.jpg', alt: { en: 'Ioan Cristian with a maglev model', ro: 'Ioan Cristian cu un model maglev' },
    title: { en: 'MAGLEV trains', ro: 'Trenuri MAGLEV' },
    text: {
      en: 'Running without wheels, flying without wings: how the fastest trains work, when the first maglev appeared, how many run today and what comes next (hyperloop, solar maglev). One project, presented in 2019 and again in 2021, with a presentation, a video of assembling a model and a drawing with magnets.',
      ro: 'Fără roți și fără aripi: cum funcționează cele mai rapide trenuri, când a apărut primul maglev, câte circulă azi și ce urmează (hyperloop, maglev solar). Un singur proiect, prezentat în 2019 și din nou în 2021, cu o prezentare, un videoclip de asamblare a unui model și un desen cu magneți.' },
    awards: ['2021-03-27_FirSTep_Stiinte_Aur'] },
  { id: 'how-animation', years: '2022', img: './proiecte/how-animation.jpg', alt: { en: 'Ioan Cristian drawing an animation on a tablet', ro: 'Ioan Cristian desenând o animație pe tabletă' },
    title: { en: 'How Animation Is Made', ro: 'Cum se face o animație' },
    text: {
      en: 'How an animated film is made, step by step: the story, the drawings and the movement. Presented as a video and as a written PowerPoint project.',
      ro: 'Cum se face un film de animație, pas cu pas: povestea, desenele și mișcarea. Prezentat ca videoclip și ca proiect scris în PowerPoint.' },
    link: { href: 'https://youtu.be/TfUCccuwBHo', en: 'Watch the video', ro: 'Vezi videoclipul' },
    awards: ['2022-03-19_FirSTep_Stiinte_Aur', '2022-02-24_FirSTep_Stiinte_Participare'] },
];
