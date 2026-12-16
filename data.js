// Melting Clouds — project data for the sphere.
// Content collected from meltingclouds.com (Dec 2026). Images are served from Tilda's CDN for now.
//
// Fields:
//   id      — slug, also used as URL hash (#dnepr)
//   cat     — category id (see CATEGORIES)
//   title, kind, when (optional), short (hover card), about (project view), credits (optional)
//   img     — Tilda path "tildXXXX/file.ext"
//   media   — { type: 'youtube', id } | { type: 'soundcloud', url } | { type: 'bandcamp', kind, id } | null
//   link    — external page (optional)

// lat / lon of each category "continent" on the sphere (degrees; lon 0 faces the viewer).
export const CATEGORIES = [
  { id: 'film', name: 'Film', lat: 14, lon: 0 },
  { id: 'games', name: 'Games', lat: -34, lon: 54 },
  { id: 'fashion', name: 'Fashion', lat: 28, lon: 106 },
  { id: 'brands', name: 'Brands', lat: -18, lon: 164 },
  { id: 'art', name: 'Art', lat: 24, lon: -136 },
  { id: 'records', name: 'Records', lat: -14, lon: -66 },
];

const yt = (id) => ({ type: 'youtube', id });
const sc = (url) => ({ type: 'soundcloud', url });
const bc = (kind, id) => ({ type: 'bandcamp', kind, id });

export const PROJECTS = [
  // ── Film ───────────────────────────────────────────────
  {
    id: 'dnepr', cat: 'film', title: 'Dnepr', kind: 'Film score', when: '2010',
    short: 'Score for O. Shapiro’s film, shown in the programme of the 63rd Cannes Film Festival.',
    about: 'Original music for the film Dnepr directed by O. Shapiro. The film was part of the programme of the 63rd Cannes Film Festival.',
    credits: 'Director — O. Shapiro',
    img: 'tild3435-3235-4864-b035-643934386638/111111111.png', media: yt('ip4CJJHFLTM'),
  },
  {
    id: 'ashes', cat: 'film', title: 'Ashes', kind: 'Film soundtrack',
    short: 'Soundtrack for a film by Bradgate Films, UK.',
    about: 'Soundtrack for the film Ashes, produced by Bradgate Films (UK).',
    credits: 'Bradgate Films (UK)',
    img: 'tild3236-6466-4632-a564-376239323936/photo_2021-03-28_19-.jpg', media: yt('ritqmpKUK4E'),
  },
  {
    id: 'day-before', cat: 'film', title: 'The Day Before the Fight', kind: 'Short documentary', when: '2014',
    short: 'Music for a short documentary about the 2014 revolution in Ukraine.',
    about: 'Music for “The Day Before the Fight”, a short documentary about the 2014 revolution in Ukraine.',
    img: 'tild6266-3334-4430-b537-646538393265/11111.png', media: yt('LAOAx4vuhrU'),
  },
  {
    id: 'year-of-war', cat: 'film', title: 'Year of the War', kind: 'Documentary',
    short: 'Score for “Highly mobile landing troops. Year of the war.” — Ukrainian Military TV.',
    about: 'Soundtrack for the documentary “Highly mobile landing troops. Year of the war.”, made for Ukrainian Military TV.',
    credits: 'Ukrainian Military TV',
    img: 'tild6332-3036-4231-b261-656563323638/__2021-04-19__31244_.png', media: yt('NEqIJRDPLyM'),
  },

  // ── Games ──────────────────────────────────────────────
  {
    id: 'hello-guest', cat: 'games', title: 'Hello Guest', kind: 'Video game',
    short: 'Music for the game published by tinyBuild and developed by Eerie Guest.',
    about: 'Music for the video game Hello Guest, published by tinyBuild and developed by Eerie Guest.',
    credits: 'Publisher — tinyBuild · Developer — Eerie Guest',
    img: 'tild3662-6665-4161-b063-643030343965/photo_2021-03-28_18-.jpg', media: yt('7tXtecFvPWQ'),
  },
  {
    id: 'escape-ship', cat: 'games', title: 'Escape Ship', kind: 'Video game',
    short: 'Original music for the video game Escape Ship.',
    about: 'Original music for the video game Escape Ship.',
    img: 'tild6538-3239-4263-b135-633761336465/Game.png', media: yt('McRzaNc6ZLU'),
  },

  // ── Fashion ────────────────────────────────────────────
  {
    id: 'lara-quint-london', cat: 'fashion', title: 'Lara Quint', kind: 'Runway show', when: 'AW 2014',
    short: 'Show music for Lara Quint at Fashion Scout, London Fashion Week.',
    about: 'Show music for designer Lara Quint at Fashion Scout during London Fashion Week, AW 2014.',
    credits: 'Designer — Lara Quint · Fashion Scout, London',
    img: 'tild3639-6635-4665-b962-386532646437/__2021-04-19__24603_.png', media: yt('iPX2aJmLMig'),
  },
  {
    id: 'hannibal', cat: 'fashion', title: 'Hannibal', kind: 'Runway show',
    short: 'Music for Lara Quint’s “Hannibal” show at Ukrainian Fashion Week.',
    about: 'Music for the “Hannibal” show by designer Lara Quint, part of the 36th season of Ukrainian Fashion Week.',
    credits: 'Designer — Lara Quint',
    img: 'tild6634-3432-4763-b763-666331656361/__2021-04-19__25016_.png', media: yt('ZCY8B6MuOj0'),
  },
  {
    id: 'mbkfd-2013', cat: 'fashion', title: 'Mercedes-Benz Kyiv Fashion Days', kind: 'Runway show', when: '2013',
    short: 'Show music for Mercedes-Benz Kyiv Fashion Days 2013.',
    about: 'Show music for Mercedes-Benz Kyiv Fashion Days 2013.',
    img: 'tild3237-3461-4137-b436-303032363830/MeltingCloudsMercede.png', media: yt('bcsqWQWHTV4'),
  },
  {
    id: 'monstra', cat: 'fashion', title: 'Monstra', kind: 'Runway show', when: 'FW 17/18',
    short: 'The Monstra show at Mercedes-Benz Kyiv Fashion Days.',
    about: 'Music for the Monstra show at Mercedes-Benz Kyiv Fashion Days, FW17/18.',
    img: 'tild3064-3566-4434-b238-323562636662/MeltingCloudsMonstra.png', media: yt('j6xkYtLIEhA'),
  },

  // ── Brands ─────────────────────────────────────────────
  {
    id: 'ditch', cat: 'brands', title: 'Ditch', kind: 'Commercial',
    short: 'Music for the youth clothing brand DITCH.',
    about: 'Music for the clothing brand DITCH.',
    img: 'tild3630-3139-4163-a238-633966373633/photo_2021-03-28_19-.jpg', media: yt('y_h3pAb_NaA'),
  },
  {
    id: 'belinski', cat: 'brands', title: 'Anton Belinski', kind: 'Commercial',
    short: 'Music for the fashion brand founded by Anton Belinskiy.',
    about: 'Music for the clothing brand founded by Anton Belinskiy in 2009.',
    img: 'tild3037-6231-4435-b235-303037613134/__2021-04-19__14903_.png', media: yt('n3HTGIeLV_Y'),
  },
  {
    id: 'yes', cat: 'brands', title: 'YES', kind: 'Commercial',
    short: 'Music for a commercial for the brand YES.',
    about: 'Music for a commercial for the brand YES.',
    img: 'tild6638-3333-4238-a631-316464656139/Yes.jpg', media: yt('Gwo7J4-LdnQ'),
  },
  {
    id: 'platforma', cat: 'brands', title: 'Platform Svidomo', kind: 'Teaser',
    short: 'Teaser music for the social project Platform Svidomo.',
    about: 'Music for the teaser of the social project Platform Svidomo.',
    img: 'tild3233-3336-4131-b933-653937616233/MeltingCloudsPlatfor.png', media: yt('WFt8_7NobdE'),
  },

  // ── Art ────────────────────────────────────────────────
  {
    id: 'balance', cat: 'art', title: 'Balance', kind: 'Exhibition sound design',
    short: 'Arrangement and sound design for Anton Logov’s exhibition.',
    about: 'Musical arrangement and sound design for “Balance”, an exhibition by abstract artist Anton Logov.',
    credits: 'Artist — Anton Logov',
    img: 'tild3362-6430-4430-b365-313236633738/MeltingCloudsGebdome.jpeg', media: yt('xQPJMAHBy0E'),
  },
  {
    id: 'labyrinth', cat: 'art', title: 'Labyrinth', kind: 'Live performance',
    short: 'A performance inside Anton Logov’s Geo project at Ya Gallery.',
    about: 'A live musical performance called Labyrinth, staged within Anton Logov’s Geo project at the Ya Gallery art center.',
    credits: 'Anton Logov · Ya Gallery',
    img: 'tild3066-6138-4432-a463-323264626363/photo_2021-03-28_18-.jpg', media: yt('1jASh1JwRSA'),
  },
  {
    id: 'feel', cat: 'art', title: 'Feel!', kind: 'Concert',
    short: 'Abstract art vs contemporary music — a concert at Ya Gallery.',
    about: 'Feel! Abstract art vs contemporary music — a Melting Clouds concert at the Ya Gallery art center, where painting and live sound work as a tandem.',
    credits: 'Ya Gallery',
    img: 'tild3835-3430-4561-a538-623332386166/59979_large.jpg', media: yt('DuBRAnUma3E'),
  },
  {
    id: 'punkt', cat: 'art', title: 'Punkt', kind: 'Performance',
    short: 'Concert-performance with improvisational dance artist Viktor Makarov.',
    about: 'A concert-performance with Viktor Makarov, an actor of improvisational movement and spontaneous dance. Built on events nobody could predict.',
    credits: 'With Viktor Makarov',
    img: 'tild3833-6366-4139-b039-373336626530/MeltingCloudsPunkt.png', media: yt('J5ffM-InRz0'),
  },
  {
    id: 'dog', cat: 'art', title: 'Dog', kind: 'Abstract play',
    short: 'A sonic piece about transition and letting go.',
    about: 'An abstract play about transition and letting go, told through sound.',
    img: 'tild3266-3866-4335-b761-633331363836/MeltingCloudsDog.png', media: yt('xMYmLG1raec'),
  },
  {
    id: 'time', cat: 'art', title: 'Time', kind: 'Theatre',
    short: 'Music for the theatrical performance “Time”.',
    about: 'Music for the theatrical performance Time.',
    img: 'tild3034-3938-4939-b639-396133643363/MeltingCloudstime.jpeg', media: yt('3gzBrYLREjk'),
  },
  {
    id: 'syn', cat: 'art', title: 'SYN × Melting Clouds', kind: 'Laser installation',
    short: 'Five hours of live lasers and music at M17 Contemporary Art Center.',
    about: 'A five-hour live laser installation with music, made with SYN Art Group at the M17 Contemporary Art Center as part of “Those who came at the start of 2000”.',
    credits: 'SYN Art Group · M17 Contemporary Art Center',
    img: 'tild3930-3763-4063-b163-346431626363/MeltingCloudsSyn.png', media: yt('MTDo2NsisDs'),
  },

  // ── Records ────────────────────────────────────────────
  {
    id: 'melting-clouds', cat: 'records', title: 'Melting Clouds', kind: 'Alternative · ambient · psych rock',
    short: 'The band itself — alternative, ambient, soundtrack, fusion, psychedelic rock.',
    about: 'Melting Clouds as a band: alternative, ambient, soundtrack, fusion and psychedelic rock.',
    img: 'tild3430-3237-4466-b263-393865636136/Melting_Clouds.jpg', media: bc('album', '2603288917'),
  },
  {
    id: 'sound-reel', cat: 'records', title: 'Sound Design & Songs', kind: 'Showreel',
    short: 'Music for films, sound design and songs — a selection.',
    about: 'Music for films, sound design and songs from Melting Clouds Production.',
    img: 'tild3461-6530-4962-a134-393933343266/6_MeltingClouds_iden.png',
    media: sc('https://soundcloud.com/melting_clouds1'), link: 'https://soundcloud.com/melting_clouds1',
  },
  {
    id: 'lazy-speaks', cat: 'records', title: 'Lazy Speaks', kind: 'Electronic',
    short: 'Electronic project from Melting Clouds Production.',
    about: 'Lazy Speaks — an electronic project from Melting Clouds Production.',
    img: 'tild6435-3363-4938-b561-346261303532/MeltingCloudsmusicLa.jpg', media: bc('album', '1670511819'),
  },
  {
    id: 'urge', cat: 'records', title: 'Urge', kind: 'Indie · folk · country',
    short: 'Indie, folk and country from Melting Clouds Production.',
    about: 'Urge — an indie, folk and country project from Melting Clouds Production.',
    img: 'tild6436-3030-4530-b862-613662343536/MeltingCloudsUrgemus.jpg',
    media: sc('https://api.soundcloud.com/tracks/1667731011'), link: 'https://soundcloud.com/urge-demo',
  },
  {
    id: 'sad', cat: 'records', title: 'S/\\D', kind: 'Electronic · dream pop · indie',
    short: 'Electronic, dream pop and indie.',
    about: 'S/\\D — electronic, dream pop and indie from Melting Clouds Production.',
    img: 'tild6466-3331-4335-b235-376236313864/MeltingClouds_Sad_ba.png',
    media: sc('https://api.soundcloud.com/tracks/297225861'), link: 'https://soundcloud.com/samanthacollective',
  },
  {
    id: 'fin', cat: 'records', title: 'ФIN', kind: 'Hip-hop · trip-hop',
    short: 'Hip-hop and trip-hop.',
    about: 'ФIN — hip-hop and trip-hop from Melting Clouds Production.',
    img: 'tild3931-6333-4566-b763-363836386361/Melting_Clouds_Fin.jpg',
    media: sc('https://api.soundcloud.com/playlists/1678418508'), link: 'https://soundcloud.com/finhopmusic',
  },
  {
    id: 'peter-wolves', cat: 'records', title: 'Peter and the Wolves', kind: 'Garage pop · indie rock',
    short: 'Garage pop and indie rock — the Mojo Diet LP and an EP.',
    about: 'Peter and the Wolves — garage pop and indie rock: the Mojo Diet LP and the Peter and the Wolves EP.',
    img: 'tild6432-6364-4030-b966-316435646364/peter_and_the_wolves.jpeg',
    media: sc('https://api.soundcloud.com/playlists/279749272'), link: 'https://soundcloud.com/peterandthewolvesproject',
  },
  {
    id: 'polyvoda', cat: 'records', title: 'Polyvoda', kind: 'Electronic · hip-hop · soul',
    short: 'Electronic, hip-hop and soul.',
    about: 'Polyvoda — electronic, hip-hop and soul from Melting Clouds Production.',
    img: 'tild3931-6261-4530-a333-623835393835/Polyvoda.jpg', media: null,
  },
  {
    id: '8liss', cat: 'records', title: '8LISS', kind: 'Music video',
    short: 'A Melting Clouds Production project.',
    about: '8LISS — a Melting Clouds Production project.',
    img: 'tild3165-3834-4366-b433-613435663436/__2024-01-23__60805_.png', media: yt('Lz0oKn4OCJc'),
  },
];

export const thumb = (p, w = 640) => {
  const [dir, file] = p.img.split('/');
  return `https://thb.tildacdn.net/${dir}/-/resize/${w}x/${file}`;
};
export const full = (p) => `https://static.tildacdn.net/${p.img}`;
