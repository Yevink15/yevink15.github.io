window.EVENTS = [
  {
    slug: "gmu-esports-award-ceremony-2026",
    title: "GMU Esports Award Ceremony 2026",
    date: "2026-05-04",
    category: "esports",
    folder: "gmu-esports-award-ceremony-2026",
    count: 81,
    location: "George Mason University",
    description: "GMU Esports End of Year Award Ceremony coverage with team moments, honorees, and community celebration.",
    featured: true
  },
  {
    slug: "gmu-vsa-cs-2026",
    title: "GMU VSA Culture Show 2026",
    date: "2026-04-25",
    category: "events",
    folder: "gmu-vsa-cs-2026",
    count: 230,
    location: "George Mason University",
    description: "Culture show coverage with performances, portraits, community giveaways, and shared moments.",
    featured: true
  },
  {
    slug: "mason-day-2026",
    title: "Mason Day 2026",
    date: "2026-04-24",
    category: "events",
    folder: "mason-day-2026",
    count: 33,
    location: "George Mason University",
    description: "Mason Day 2026 coverage featuring JT and The Aces, concert atmosphere, community giveaways, student moments, and campus energy.",
    coverPosition: "50% 20%",
    featured: true
  },
  {
    slug: "apac-night-market-2026",
    title: "APAC Night Market 2026",
    date: "2026-04-18",
    category: "events",
    folder: "apac-night-market-2026",
    count: 126,
    location: "George Mason University",
    description: "Night-market atmosphere, student performances, headliner Bixby, food, and community moments under warm event light.",
    featured: true
  },
  {
    slug: "the-bloom-2026",
    title: "The Bloom 2026",
    date: "2026-04-10",
    category: "esports",
    folder: "the-bloom-2026",
    count: 177,
    location: "Collegiate esports event",
    description: "High-energy tournament coverage with player reactions, stage moments, and community candids.",
    coverPosition: "50% 10%",
    featured: true
  },
  {
    slug: "leadership-legion-spring-2026",
    title: "Leadership Legion Spring 2026",
    date: "2026-03-21",
    category: "events",
    folder: "leadership-legion-spring-2026",
    count: 34,
    location: "George Mason University",
    description: "GMU Esports leadership tryouts reimagined as a field day of sports, teamwork, and campus connection.",
    coverPosition: "50% 10%"
  },
  {
    slug: "mizzou-lan",
    title: "Mizzou LAN",
    date: "2026-03-14",
    category: "esports",
    folder: "mizzou-lan",
    count: 83,
    duplicateOf: {"82": "01"},
    location: "Mizzou",
    description: "LAN coverage with competitive setups, team moments, and the texture of the venue.",
    featured: true
  },
  {
    slug: "nintendo-night",
    title: "Nintendo Night",
    date: "2026-02-21",
    category: "events",
    folder: "nintendo-night",
    count: 14,
    duplicateOf: {"04": "02"},
    location: "George Mason University",
    description: "A compact gallery of casual play, group moments, and colorful campus energy."
  },
  {
    slug: "gmu-esports-x-gmu-basketball-collab-2026",
    title: "GMU Esports x GMU Basketball Collab 2026",
    date: "2026-02-20",
    category: "sports",
    folder: "gmu-esports-x-gmu-basketball-collab-2026",
    count: 102,
    duplicateOf: {"11": "05"},
    location: "George Mason University",
    description: "Basketball game-day coverage blended with GMU Esports community storytelling.",
    featured: true
  },
  {
    slug: "beale-afb-airshow",
    title: "Beale AFB Airshow",
    date: "2025-10-14",
    category: "events",
    folder: "beale-afb-airshow",
    count: 25,
    duplicateOf: {"11": "01", "18": "01"},
    location: "Beale Air Force Base",
    description: "Aircraft, crowd reactions, and the scale of an airshow captured in crisp daylight."
  },
  {
    slug: "nyc-2025",
    title: "NYC 2025",
    date: "2025-09-22",
    category: "travel",
    folder: "nyc-2025",
    count: 95,
    duplicateOf: {"95": "21"},
    location: "New York City",
    description: "Street scenes, city texture, and travel frames from a New York photo walk."
  },
  {
    slug: "game-mason",
    title: "Game Mason",
    date: "2025-09-21",
    category: "esports",
    folder: "game-mason",
    count: 90,
    duplicateOf: {"90": "41"},
    location: "George Mason University",
    description: "Collegiate gaming coverage with competition, spectators, setups, and candid moments."
  },
  {
    slug: "bloom",
    title: "Bloom",
    date: "2025-04-14",
    category: "events",
    folder: "bloom",
    count: 89,
    duplicateOf: {"87": "50"},
    location: "George Mason University",
    description: "Campus event coverage with portraits, crowd energy, and spring atmosphere."
  },
  {
    slug: "gmu-esports-x-gmu-basketball-collab-2025",
    title: "GMU Esports x GMU Basketball Collab 2025",
    date: "2025-04-06",
    category: "sports",
    folder: "gmu-esports-x-gmu-basketball-collab-2025",
    count: 32,
    duplicateOf: {"20": "05"},
    location: "George Mason University",
    description: "A sports and esports crossover gallery focused on crowd energy and game-day details."
  },
  {
    slug: "dc-x-lantern-festival",
    title: "DC X Lantern Festival",
    date: "2025-03-30",
    category: "events",
    folder: "dc-x-lantern-festival",
    count: 93,
    duplicateOf: {"92": "30"},
    location: "Washington, DC",
    description: "Festival details, glowing lanterns, and cultural performances in a night-event setting."
  },
  {
    slug: "philly-lan-edited",
    title: "Philly LAN",
    date: "2025-02-23",
    category: "esports",
    folder: "philly-lan-edited",
    count: 41,
    duplicateOf: {"30": "06", "16": "15"},
    location: "Philadelphia, PA",
    description: "LAN tournament storytelling with setups, players, reactions, and venue details."
  }
];

// Keep stored favorites and original download URLs stable when identical frames are merged.
for (const event of window.EVENTS) {
  event.photoIds = Array.from({ length: event.count }, (_, i) => String(i + 1).padStart(2, "0"))
    .filter(id => !Object.hasOwn(event.duplicateOf || {}, id));
}
