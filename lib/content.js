// All copy comes from lilates.com (Phase 1: docs/source-audit/03-content-inventory.md).
// Condensed where the build plan says so; no facts added.

export const MARKETING = {
  phone: '+62 813 2277 2206',
  tel: '+6281322772206',
  email: 'marketing@lilates.com',
  instagram: 'https://www.instagram.com/lilatesofficial/',
};

export const NAV = [
  { href: '#story', label: 'Story' },
  { href: '#classes', label: 'Classes' },
  { href: '#studios', label: 'Studios' },
  { href: '#equipment', label: 'Equipment' },
  { href: '#reviews', label: 'Reviews' },
];

export const HERO_SLIDES = [
  { id: 'hero-reformer', alt: 'A client working on a reformer in a warm, wood-floored Lilates studio', pos: '50% 50%' },
  { id: 'hero-sumbing', alt: 'Rows of reformers by the windows at Lilates Studio Sumbing', pos: '50% 50%' },
  { id: 'hero-cadillac-art', alt: 'A Cadillac trapeze table beneath an expressive body painting', pos: '50% 50%' },
  { id: 'hero-renon', alt: 'Reformer and Cadillac apparatus in the wood-accented Renon studio', pos: '50% 50%' },
];

export const STORY_TABS = [
  {
    id: 'lila',
    label: 'Lila',
    body: [
      'I founded Lilates in 2010 out of a deep passion for health and movement. My journey began as a personal trainer in Jakarta (1999–2004), where I discovered Pilates.',
      'Its precision, its connection to posture and its impact on flexibility revealed the human body as a masterpiece of resilience and grace.',
    ],
    sign: 'Lila, founder',
    photos: [
      { id: 'lila', w: 800, alt: 'Lila, founder of Lilates, smiling in her studio' },
      { id: 'strap-detail', w: 800, alt: 'Hands adjusting a reformer strap' },
    ],
  },
  {
    id: 'trainers',
    label: 'Our trainers',
    body: [
      'All of our trainers are certified physiotherapists. At Lilates Academy, a private programme for Lilates team members only, they keep training in:',
    ],
    chips: [
      'Physical and mental health education',
      'Advanced physiotherapy knowledge',
      'Fascia Release techniques using the Lila Lilates Method',
      'Human anatomy and functional movement',
      'Mindful movement and fitness techniques',
    ],
    photos: [
      { id: 'academy-anatomy', w: 800, alt: 'A Lilates trainer studying spine anatomy on a skeleton model' },
      { id: 'academy-session', w: 1200, alt: 'Trainers practising together during an Academy session' },
    ],
  },
  {
    id: 'method',
    label: 'The method',
    body: [
      'We go beyond traditional Pilates: trainers from physiotherapy backgrounds, intimate class settings and personalised posture assessments, so every session fits your body.',
    ],
    quote: 'Movement is not just about the body. It’s about how you connect your body, mind, soul, and your understanding of yourself.',
    photos: [
      { id: 'class-1on1', w: 650, alt: 'A trainer guiding a client’s plank on the reformer' },
      { id: 'team', w: 1200, alt: 'The Lilates team seated together in the studio' },
    ],
  },
];

export const CLASSES = [
  {
    id: '1on1',
    name: '1-on-1',
    springs: 1,
    tagline: 'Your body. Your pace. Your goals.',
    text: 'Fully personalised, whether you’re recovering from injury, managing scoliosis, navigating pre/postnatal changes or just beginning.',
    img: 'class-1on1',
    alt: 'A trainer correcting a client’s position on the reformer',
    price: { standard: 'Personal', renon: 'Personal' },
  },
  {
    id: 'duo',
    name: 'Duo',
    springs: 2,
    tagline: 'Move together. Grow stronger together.',
    text: 'Semi-private sessions for two (partners, friends, or even a parent and teen) working side by side.',
    img: 'class-duo',
    alt: 'Two clients training side by side on Pilates chairs',
    price: { standard: 'Duo', renon: 'Couple' },
  },
  {
    id: 'group',
    name: 'Group',
    springs: 3,
    tagline: 'Energizing. Social. Fun.',
    text: 'A small, intimate group and a full-body workout that builds strength, improves posture and lifts your mood.',
    img: 'class-group',
    alt: 'A small group class on reformers',
    price: { standard: 'Group', renon: 'Group' },
  },
];

export const PRICING = {
  standard: {
    label: 'Kerobokan & Pererenan',
    studio: 'kerobokan',
    rows: {
      Personal: [['1 session', '650K'], ['5 sessions', '2.900K'], ['10 sessions', '5.600K']],
      Duo: [['1 session', '750K'], ['5 sessions', '3.600K'], ['10 sessions', '6.900K']],
      Group: [['1 session', '345K'], ['5 sessions', '1.375K'], ['10 sessions', '2.600K']],
    },
  },
  renon: {
    label: 'Renon',
    studio: 'renon',
    rows: {
      Personal: [['1 session', '650K'], ['3 sessions', '1.800K'], ['5 sessions', '2.900K'], ['10 sessions', '5.600K']],
      Couple: [['1 session', '750K'], ['3 sessions', '2.200K'], ['5 sessions', '3.600K'], ['10 sessions', '6.900K']],
      Group: [['1 session', '345K'], ['3 sessions', '550K'], ['10 sessions', '1.650K']],
    },
  },
};

const MAP = (pb) => `https://www.google.com/maps/embed?pb=${pb}`;

export const STUDIOS = [
  {
    id: 'sumbing', name: 'Studio Sumbing', full: 'Lilates Studio Sumbing', town: 'Semarang', island: 'Central Java',
    text: 'Located in Semarang, Central Java.',
    address: 'Jl. Sumbing No.313, Bendungan, Gajahmungkur, Semarang, Jawa Tengah 50231',
    phone: '+62 812 2599 9935', wa: '6281225999935', email: null, booking: 'whatsapp', video: null,
    map: MAP('!1m18!1m12!1m3!1d3960.105507116599!2d110.40969587628628!3d-6.9968545685296775!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e708b001d031063%3A0x56d59e31f1dcab31!2sPILATES%20LILATES%20STUDIO%20SUMBING!5e0!3m2!1sid!2sid!4v1791329499112!5m2!1sid!2sid'),
  },
  {
    id: 'purwokerto', name: 'Purwokerto', full: 'Lilates Purwokerto', town: 'Purwokerto', island: 'Central Java',
    text: 'Modern Pilates in a vibrant, welcoming space, with a fully equipped studio and thoughtfully curated facilities.',
    address: 'Jl. KH. Wahid Hasyim No.96, Windusara, Karangklesem, Purwokerto Selatan, Banyumas, Jawa Tengah 53144',
    phone: '+62 812 3688 9777', wa: '6281236889777', email: 'purwokerto@lilates.com', booking: 'whatsapp', video: null,
    map: MAP('!1m18!1m12!1m3!1d15825.357672646522!2d109.23478331846876!3d-7.427639653607079!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e655dc96d94cbd9%3A0xfe0f53707a717201!2sLilates%20Studio%20Purwokerto!5e0!3m2!1sid!2sid!4v1742166608285!5m2!1sid!2sid'),
  },
  {
    id: 'thamrin', name: 'Semarang Thamrin', full: 'Lilates Semarang Thamrin', town: 'Semarang', island: 'Central Java',
    text: 'The flagship: three fully equipped floors in Thamrin Square, a dedicated Indiba treatment room and spacious parking.',
    address: 'Jl. Thamrin Square A1, Sekayu, Semarang Tengah, Semarang, Central Java 50132',
    phone: '+62 853 2900 2399', wa: '6285329002399', email: 'semarang.tamrin@lilates.com', booking: 'whatsapp', video: 'thamrin',
    map: MAP('!1m18!1m12!1m3!1d3960.2392078138582!2d110.41441397628607!3d-6.981075168365316!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e708b517fbf4677%3A0xbe0de3e9d8a5e467!2sPILATES%20STUDIO%20LILATES%20THAMRIN!5e0!3m2!1sid!2sid!4v1742167011586!5m2!1sid!2sid'),
  },
  {
    id: 'puri', name: 'Semarang Puri', full: 'Lilates Semarang Puri', town: 'Semarang', island: 'Central Java',
    text: 'A spacious, homey studio with private class rooms and a semi-private room for groups of up to three.',
    address: 'Jl. Puri Eksekutif 1 Blok. A No.53, Tawangsari, Semarang Barat, Semarang, Jawa Tengah 50144',
    phone: '+62 821 3803 1226', wa: '6282138031226', email: 'semarang.puri@lilates.com', booking: 'whatsapp', video: 'puri',
    map: MAP('!1m18!1m12!1m3!1d3960.371778034338!2d110.38206687628609!3d-6.965394068202489!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e70f5a6b1079c31%3A0xa460d9cd1041726e!2sPILATES%20STUDIO%20LILATES%20PURI!5e0!3m2!1sid!2sid!4v1742167251850!5m2!1sid!2sid'),
  },
  {
    id: 'kerobokan', name: 'Kerobokan', full: 'Lilates Kerobokan', town: 'Canggu', island: 'Bali',
    text: 'A traditional Joglo house with breathtaking views of mountains and rice fields, and a complete range of Pilates equipment.',
    address: 'Gg. Berkat No.28, Kerobokan Kaja, Kuta Utara, Badung, Bali 80361',
    phone: '+62 813 9886 8966', wa: '6281398868966', email: 'canggu@lilates.com', booking: 'rezerv', video: 'kerobokan',
    rezerv: { id: 'b6d4c3d7-e151-4303-85c9-813d5ca90f19', url: 'https://lilates-studio-canggu.rezerv.co' },
    map: MAP('!1m18!1m12!1m3!1d15778.05003870409!2d115.14645678715823!3d-8.64270809999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd2398086477f3d%3A0x538967ec98b4b2af!2sPILATES%20STUDIO%20LILATES%20CANGGU!5e0!3m2!1sid!2sid!4v1742167404124!5m2!1sid!2sid'),
  },
  {
    id: 'pererenan', name: 'Pererenan', full: 'Lilates Pererenan', town: 'Badung', island: 'Bali',
    text: 'A boutique studio in an intimate setting, fully equipped for a refined and personalised practice.',
    address: 'Jl. Sempol No. 27X, Pererenan, Mengwi, Badung, Bali 80351',
    phone: '+62 813 2277 2269', wa: '6281322772269', email: 'pererenan@lilates.com', booking: 'rezerv', video: 'pererenan',
    rezerv: { id: '0c83eb2d-205c-4d3c-b2e9-91b0476849eb', url: 'https://lilates-studio.rezerv.co' },
    map: MAP('!1m18!1m12!1m3!1d15778.175651234884!2d115.11755828715816!3d-8.639706599999991!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd239c16a395981%3A0x6245c3531964de50!2sPILATES%20STUDIO%20LILATES%20PERERENAN!5e0!3m2!1sid!2sid!4v1742167376903!5m2!1sid!2sid'),
  },
  {
    id: 'renon', name: 'Renon', full: 'Lilates Renon', town: 'Denpasar', island: 'Bali',
    text: 'A warm, spacious studio with a wood-accented interior, fully equipped with the latest Pilates apparatus.',
    address: 'Jl. Tukad Barito No.23B, Panjer, Denpasar Selatan, Denpasar, Bali 80225',
    phone: '+62 823 3921 0522', wa: '6282339210522', email: 'renon@lilates.com', booking: 'rezerv', video: 'renon',
    rezerv: { id: '041e2bdf-a426-43e5-bb27-cddf3c2df4a0', url: 'https://lilates-studio-renon.rezerv.co' },
    map: MAP('!1m18!1m12!1m3!1d3944.0778161619774!2d115.2263330763057!3d-8.684150188439116!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd240fb8b55755d%3A0x3a9f44dd81206e28!2sJl.%20Tukad%20Barito%20No.23%2C%20Panjer%2C%20Denpasar%20Selatan%2C%20Kota%20Denpasar%2C%20Bali%2080225!5e0!3m2!1sen!2sid!4v1770855368956!5m2!1sen!2sid'),
  },
];

export function rezervSrc(studio) {
  const p = new URLSearchParams({
    businessId: studio.rezerv.id,
    businessUrl: studio.rezerv.url,
    gaEnabled: 'false',
    hideBranding: 'false',
    layout: 'list',
    noClassDisplay: '2',
    openInNewTab: 'true',
    outlinedButtonColor: '#1F1F24',
    primaryBackground: '#F2EBDD',
    secondaryBackground: '#FBF8F2',
    solidButtonBackground: '#1F1F24',
    solidButtonText: '#F2EBDD',
    textColor: '#1F1F24',
    showRatings: 'false',
    showSlotsLeft: 'false',
    scheduleViewType: 'list',
  });
  return `https://widgets.rezerv.co/timetable?${p.toString()}`;
}

export const EQUIPMENT = [
  { name: 'Reformer', img: 'eq-reformer', alt: 'A client working on a reformer', text: 'A bed-like machine with a moving platform, equipped with springs, straps, and handles for various exercises.' },
  { name: 'Cadillac', sub: 'Trapeze table', img: 'eq-cadillac', alt: 'A client hanging from the Cadillac trapeze bars', text: 'A large frame with multiple bars, handles, and springs for more complex exercises, often used in rehabilitation.' },
  { name: 'Wunda Chair', img: 'eq-chair', alt: 'A client balancing on a Pilates chair', text: 'A small chair with springs and a pedal, used for strength and balance exercises.' },
  { name: 'Magic Circle', sub: 'Pilates ring', img: 'eq-ring', alt: 'A trainer guiding a client with a Pilates ring', text: 'A flexible ring used to add resistance to exercises.' },
];

export const PROPS = [
  ['Ladder Barrel', 'A curved apparatus with a ladder for flexibility and core-strengthening exercises.'],
  ['Spine Corrector', 'A barrel-shaped tool that helps improve spinal mobility and posture.'],
  ['Swiss Ball', 'A large exercise ball for balance and core strengthening workouts.'],
  ['Foam Roller', 'A cylindrical foam tool used for muscle release and stabilization exercises.'],
  ['TheraBand', 'A stretchy band used for light resistance training.'],
  ['Small Pilates Ball', 'A small ball that targets specific areas like the core and inner thighs.'],
];

export const REVIEWS = [
  { name: 'Albertha Dita', text: 'Had a great and eye-opening session with kak Lila. Lila is able to make my my body more balanced and I’m able to breathe easier after just one private session. She does have a miracle touch. The plus point is the studio also has beautiful view of paddy field. Will def come back!' },
  { name: 'Sofie RF', text: 'This is my favourite Reformer class from all of the studios that I tried! Authentic, non-pretentious, lovely woman and an excellent and tough workout! Bonus: you will have amazing views of the rice fields and a mountain.' },
  { name: 'Dewa Ayu Oka D', text: 'Forever will be my favourite pilates studio in Bali. The studio is well-equipped and offers a cosy and inviting atmosphere. Whether you’re a beginner or an advanced practitioner, Lilates offers a supportive environment to improve strength and flexibility. Highly recommended for those looking to enhance their pilates journey in Bali!' },
  { name: 'Ying Hu', text: 'It’s an amazing peaceful pilates gym. I always started my morning here and the environment and decoration made my mind very calm during my classes. The instructors are so sweet, I definitely gonna miss this place. I hope to be back soon!' },
  { name: 'Ira Maya', text: 'First time trying Pilates here and it turned out to be the best experience! the staffs were very welcoming and the instructor was so nice and patient with me, who’s a newbie haha. I actually registered in a group class, but since it’s a weekday I guess, the person was only me, which made it feel like a private class haha. the location is a bit far from the main road but you’ll get a nice view of the rice field. You’ll also get free water to drink and a towel to wipe your sweat after doing such a ‘simple’ movement yet very impactful. love it here, definitely will come back when I have a chance to be in Bali next time.' },
];

export const POLICIES = {
  refund: [
    'At Lilates, we are committed to providing the best experience for all our clients. Please read our refund policy carefully before purchasing any package.',
    'All class packages are non-refundable. Once a package has been purchased, payments cannot be refunded for any reason.',
    'Packages are non-transferable and cannot be shared. All packages are registered to the original purchaser and may only be used by that individual.',
    'Packages cannot be exchanged for cash or other services.',
    'Any unused sessions are subject to the package validity period. Clients are responsible for booking and using their sessions before the expiry date.',
    'By purchasing a package, clients acknowledge and agree to these terms and conditions.',
    'Lilates reserves the right to amend this policy at any time.',
  ],
  cancellation: [
    'To ensure a fair and smooth scheduling experience for all clients, please take note of our cancellation policy:',
    'Cancellations must be made at least 12 hours before the scheduled class or session.',
    'Cancellations made less than 12 hours before the scheduled session will be considered a late cancellation.',
    'Late cancellations and no-shows will result in the session being deducted from the client’s package.',
    'Clients who arrive late may still join the session; however, the session will end at the scheduled time and cannot be extended.',
    'In the event that a client is unable to attend due to an emergency, please contact the studio as soon as possible. Exceptions may be considered at the studio’s discretion.',
    'The studio reserves the right to cancel or reschedule a class or session due to unforeseen circumstances. Clients will be notified and offered an alternative booking option.',
    'By booking a class or session at Lilates, clients acknowledge and agree to this cancellation policy.',
  ],
};

export const img = (id, w) => `/img/${id}-${w}.webp`;
