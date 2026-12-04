// "In real life" cards. Wording: exposure and association, never cause. Sources checked on 4 Dec 2026.
export interface RealWorldCard {
  id: string;
  title: string;
  claim: string;
  short: string; // one line for the results slide
  shortCaveat: string;
  caveat: string;
  source: string;
  url: string;
}

export const REAL_WORLD_CARDS: RealWorldCard[] = [
  {
    id: 'escalation',
    short: 'Test accounts set up as 13-year-olds were shown mostly mental-health videos within 3 to 20 minutes (Amnesty, 2023).',
    shortCaveat: '3 test accounts, not all teens.',
    title: 'Escalation',
    claim: 'In a 2023 Amnesty International test, accounts set up to look like 13-year-olds were shown mostly mental-health-related videos within 3 to 20 minutes of watching such content. Within an hour, some videos romanticised or encouraged suicide.',
    caveat: 'Three test accounts. This shows what a feed can serve, not what happens to every teenager.',
    source: 'Amnesty International, "Driven into the Darkness", 2023 (France follow-up, 2025)',
    url: 'https://www.amnesty.org/en/latest/news/2023/11/tiktok-risks-pushing-children-towards-harmful-content/',
  },
  {
    id: 'bubble',
    short: 'Facebook users saw strongly segregated political news (Science and Nature, 2023).',
    shortCaveat: 'A chronological feed did not change attitudes in 3 months.',
    title: 'Bubble',
    claim: 'Studies of Facebook data from the 2020 US election found strong ideological segregation in what people saw.',
    caveat: 'Moving users to a chronological feed for 3 months changed what they saw but did not measurably change their political attitudes. Our model compares mechanisms. It does not predict.',
    source: 'Meta-collaborative studies in Science and Nature, 2023',
    url: 'https://pubmed.ncbi.nlm.nih.gov/37498999/',
  },
  {
    id: 'addictive',
    short: 'The EU preliminarily found infinite scroll and autoplay breach the DSA: TikTok (Feb 2026), Meta (Jul 2026).',
    shortCaveat: 'Preliminary, no final decision.',
    title: 'Addictive design',
    claim: 'The European Commission preliminarily found that infinite scroll, autoplay and highly personalised recommendations breach the Digital Services Act: TikTok on 6 Feb 2026, Meta (Instagram, Facebook) on 10 Jul 2026.',
    caveat: 'Preliminary findings. No final decision has been made.',
    source: 'European Commission, press release IP/26/312 and Meta summary',
    url: 'https://digital-strategy.ec.europa.eu/en/news/commission-preliminarily-finds-tiktoks-addictive-design-breach-digital-services-act',
  },
  {
    id: 'profiling',
    short: 'How long you linger was the main signal a short-video feed used to profile bot accounts (WSJ, 2021).',
    shortCaveat: 'A 2021 test on bots.',
    title: 'Profiling',
    claim: 'A 2021 Wall Street Journal experiment with more than 100 automated accounts found that how long an account lingered on videos was the main signal used to tailor its feed.',
    caveat: 'A 2021 method on bot accounts. The "under 2 hours" figure comes from reports of the experiment.',
    source: 'Wall Street Journal, 2021',
    url: 'https://www.wsj.com/tech/tiktok-algorithm-video-investigation-11626877477',
  },
  {
    id: 'mental-health',
    short: 'More short-video use is associated with somewhat poorer mental health, r = -0.21 (71 studies, 2025).',
    shortCaveat: 'Correlation, not cause.',
    title: 'Mental health',
    claim: 'A 2025 meta-analysis of 71 studies (98,299 participants) found that more short-form video use was associated with somewhat poorer mental health (r = -0.21, a weak association).',
    caveat: 'Correlational studies: the direction is unknown. The same analysis found no association with body image or self-esteem.',
    source: 'Nguyen et al., Psychological Bulletin 151(9), 2025',
    url: 'https://pubmed.ncbi.nlm.nih.gov/41231585',
  },
  {
    id: 'manosphere',
    short: 'All 10 test accounts set up as teenage boys were shown masculinist content within about 23 minutes (DCU, 2024).',
    shortCaveat: '10 accounts only.',
    title: 'Manosphere',
    claim: 'In a 2024 Dublin City University test, 10 accounts set up as teenage boys (5 on TikTok, 5 on YouTube Shorts) were all shown masculinist or anti-feminist content within about 23 minutes.',
    caveat: 'Ten accounts only. It measures what the feeds showed, not the effect on real boys.',
    source: 'Dublin City University, Anti-Bullying Centre, 2024',
    url: 'https://gcn.ie/tiktok-youtube-target-male-users-misogynistic-content/',
  },
  {
    id: 'population',
    short: 'Research does not show social media causes changes in teen health at population level (National Academies, 2023).',
    shortCaveat: 'Paraphrased.',
    title: 'Population level',
    claim: 'A 2023 National Academies report found that the research does not support concluding that social media causes changes in adolescent health at the population level. It also says social media can both harm and benefit young people.',
    caveat: 'Paraphrased. Check the verbatim wording in the report before quoting.',
    source: 'National Academies of Sciences, Engineering, and Medicine, 2023',
    url: 'https://www.nationalacademies.org/publications/27396',
  },
];

export const HELPLINES = [
  { label: 'Find a helpline (international directory)', value: 'findahelpline.com', url: 'https://findahelpline.com' },
  { label: 'United States: Suicide & Crisis Lifeline', value: '988', url: 'https://988lifeline.org' },
  { label: 'United Kingdom and Ireland: Samaritans', value: '116 123', url: 'https://www.samaritans.org' },
  { label: 'France: national suicide prevention line', value: '3114', url: 'https://3114.fr' },
];
