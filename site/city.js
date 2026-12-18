// The city — every fact that makes this calendar Pioneer Square's rather than
// another neighbourhood's, in one place (2026-10-15: a sister of lqa-events,
// the second Seattle neighbourhood after Lower Queen Anne). The browser
// (filter.js, app.js) and the build (scripts/*.mjs) both read it; nothing
// else names a venue or a team. The shared files (app.js, filter.js,
// styles.css bar its --v-* hues, scripts/*.mjs bar fetch-events.mjs and
// sources.mjs) are lqa-events' own, byte for byte — see README "Sister sites".
//
// Pioneer Square: Seattle's first neighbourhood, the brick blocks between
// the waterfront, Yesler Way and the stadiums. Its rooms are small and few
// sell through Ticketmaster — Baba Yaga and the Central Saloon are club
// shows, the Jazz Fellowship a listening room, Trinity a nightclub, Nordo a
// dinner theatre — so most of the listing is read from the rooms' own
// pages; the Alliance for Pioneer Square's neighbourhood calendar fills in
// the galleries, markets and walks. Lumen Field, T-Mobile Park, WAMU and
// Showbox SoDo are a few blocks south and have their own group.
//
// Loaded before filter.js (a plain script, so the tests can share it): it
// sets globalThis.LQACity (the name is the shared code's, not the city's).
(function (global) {
  'use strict';

  // The home teams, matched on the event title whatever the venue. Order =
  // the Teams strip, left to right. The six Seattle clubs: the Seahawks,
  // Sounders and Reign play at Lumen Field and the Mariners at T-Mobile
  // Park, both rooms here, so their home games arrive through Ticketmaster
  // like any other night (no `inject`); the Kraken and Storm play at
  // Climate Pledge Arena, up in Lower Queen Anne, so they are Teams-view-only.
  // Per team:
  //   re        the title match
  //   venue     the home building; schedule = the club's own schedule page
  //   sport     keys the strip icon (app.js SPORT_ICONS), the game clock,
  //             the leader categories
  //   colors    [primary, accent] — the season calendar's home cells and
  //             card frames
  //   espn      ESPN's sport/league/team id — the season, the form block,
  //             news and transactions (schedules.mjs); the Mariners' season
  //             comes from MLB's stats API and the Kraken's from the NHL's
  //   division  (baseball) the division rivals by the abbreviations the
  //             schedule carries, for the standings line
  //   club      the club's name on Ticketmaster; news the outlets' feeds;
  //             wiki the article; opens when the season usually starts
  // The entries are lqa-events' verbatim — keep them in step.
  var ST = function (s) { return ['https://www.seattletimes.com/sports/' + s + '/feed/', 'Seattle Times']; }; // the Seattle clubs' beat
  var TEAMS = [
    { slug: 'seahawks', label: 'Seahawks', re: /seahawks/i, sport: 'football', venue: 'Lumen Field', colors: ['#002244', '#69be28'],
      espn: { sport: 'football', league: 'nfl', id: '26' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/nfl/500/sea.png', schedule: 'https://www.seahawks.com/schedule/',
      club: 'Seattle Seahawks', opens: 'September', wiki: { title: 'Seattle Seahawks', startYear: true },
      news: [ST('seahawks'), ['https://www.seahawks.com/rss/news', 'Seahawks.com'], ['https://www.fieldgulls.com/rss/current.xml', 'Field Gulls']],
      youtube: ['UCzkFCRiMcOBeef8xcaqipmw', 'UCDVYQ4Zhbm3S2dlz7P1GBDg'] }, // @Seahawks, @NFL
    { slug: 'mariners', label: 'Mariners', re: /mariners/i, sport: 'baseball', venue: 'T-Mobile Park', colors: ['#0c2c56', '#005c5c'],
      espn: { sport: 'baseball', league: 'mlb', id: '12' }, season: { kind: 'mlb', id: 136 }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/mlb/500/sea.png', schedule: 'https://www.mlb.com/mariners/schedule',
      club: 'Seattle Mariners', opens: 'late March', wiki: { title: 'Seattle Mariners' },
      division: ['HOU', 'LAA', 'ATH', 'TEX'], // AL West, by the abbreviations the schedule carries (ATH since the Athletics left Oakland)
      news: [ST('mariners'), ['https://www.mlb.com/mariners/feeds/news/rss.xml', 'MLB.com'], ['https://www.lookoutlanding.com/rss/current.xml', 'Lookout Landing']],
      youtube: ['UCWWLs-O8JGYYcNea7AgumAA'] }, // @mariners (MLB's clips come from statsapi)
    { slug: 'kraken', label: 'Kraken', re: /kraken/i, sport: 'hockey', venue: 'Climate Pledge Arena', colors: ['#001628', '#99d9d9'],
      espn: { sport: 'hockey', league: 'nhl', id: '124292' }, season: { kind: 'nhl', abbrev: 'SEA' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/nhl/500/sea.png', schedule: 'https://www.nhl.com/kraken/schedule',
      club: 'Seattle Kraken', opens: 'early October', wiki: { title: 'Seattle Kraken' },
      news: [ST('kraken'), ['https://soundofhockey.com/feed/', 'Sound Of Hockey'], ['https://www.davyjoneslockerroom.com/feed/', "Davy Jones' Locker Room"]],
      youtube: ['UCxspiBq2xf5pLjz9_NMjoyw'] }, // @seattlekraken (the NHL's clips come from api-web)
    { slug: 'storm', label: 'Storm', re: /seattle storm/i, sport: 'basketball', venue: 'Climate Pledge Arena', colors: ['#2c5234', '#fee11a'],
      espn: { sport: 'basketball', league: 'wnba', id: '14' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/wnba/500/sea.png', schedule: 'https://storm.wnba.com/schedule/',
      club: 'Seattle Storm', opens: 'May', wiki: { title: 'Seattle Storm' },
      news: [ST('storm')],
      youtube: ['UCv4xLXLA_aElluuaTWXN1jA', 'UCO9a_ryN_l7DIDS-VIt-zmw'] }, // @SeattleStormOfficial, @WNBA
    { slug: 'reign', label: 'Reign', re: /reign fc|seattle reign/i, sport: 'soccer', venue: 'Lumen Field', colors: ['#0a2240', '#c5a05a'],
      espn: { sport: 'soccer', league: 'usa.nwsl', id: '15363' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/15363.png', schedule: 'https://www.reignfc.com/schedule',
      club: 'Seattle Reign', opens: 'March', wiki: { title: 'Seattle Reign FC' },
      news: [ST('reign')],
      youtube: ['UCokzki4ovbASTy0MGok5DpQ', 'UCL4xu08EDu0ZFZsBJUB0chw'] }, // @reignfc, @nwslsoccer
    { slug: 'sounders', label: 'Sounders', re: /sounders/i, sport: 'soccer', venue: 'Lumen Field', colors: ['#236192', '#5d9741'],
      espn: { sport: 'soccer', league: 'usa.1', id: '9726' }, season: { kind: 'espn' }, form: { kind: 'espn' },
      logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/9726.png', schedule: 'https://www.soundersfc.com/schedule/',
      club: 'Seattle Sounders', opens: 'late February', wiki: { title: 'Seattle Sounders FC' },
      news: [ST('sounders'), ['https://www.sounderatheart.com/feed', 'Sounder at Heart']],
      youtube: ['UCVhbRUhe_hfmgi-UN1gcQzw', 'UCSZbXT5TLLW_i-5W8FZpFsg'] }, // @SoundersFC, @MLS
  ];

  // The venues. Keys are the display names the feeds are folded to. Per venue:
  //   area     'town' = SoDo and the stadiums, south of King Street (the
  //            panel's second group); unmarked = Pioneer Square itself
  //   capacity the Capacity rows' thresholds (the share-code 'cap' bits)
  //   type     the default event type when the feed names none
  //   cssVar   the hue in styles.css (light and dark values live there);
  //            color is the light one for the places that read it directly
  //   url      the room's own events page (the sheet's venue link)
  //   icon     the favicon, through Google's cache
  //   tm       the Ticketmaster venue id and the name test (every page is
  //            read; `match` is a lower-case substring of the venue's TM
  //            name); exclude drops tours and memberships; fallbackUrl when
  //            a listing has no link of its own
  //   feed     the room's own calendar, read by scripts/feeds.mjs by `kind`
  //   alias    the other spellings the feeds use for it, folded to this name
  var VENUES = {
    'Baba Yaga': { // 124 S Washington St — the cocktail bar with a stage: shows on TicketWeb, karaoke and trivia on ma.to
      geo: [47.601, -122.33315],
      capacity: 200,
      type: 'concert',
      cssVar: '--v-baba',
      color: '#ea8686',
      url: 'https://babayagaseattle.com/seattle-pioneer-square-baba-yaga-events-days',
      icon: 'marks/venues/babayagaseattle.com.png',
      tm: { id: 'rZ7HnEZ17jbAS', match: 'baba yaga', fallbackUrl: 'https://babayagaseattle.com/seattle-pioneer-square-baba-yaga-events-days' },
      // no soldOut tag: its TicketWeb pages answer 506 to a plain fetch and a bare page to a browser-impersonating one (2026-10-15), so there is no status to read
      // the bar's own site says "we are updating our events" (SpotHopper, empty API); ma.to's venue page carries the weekly nights as schema.org Events
      feed: { kind: 'jsonld', url: 'https://ma.to/venue/babayagaseattle', drop: /taco tuesday/i },
      alias: /baba yaga/i,
    },
    'Axis Pioneer Square': { // 308 1st Ave S — the club with two rooms (North 400, South 150), both Baba Obscura stages (Nov 2026); its own calendar not scouted yet
      geo: [47.59935, -122.33425], // placed by hand, from the address
      capacity: 550,
      type: 'concert',
      cssVar: '--v-axis',
      color: '#86a6ea',
      url: 'https://babaobscura.com/schedule',
      icon: 'marks/venues/babaobscura.com.png',
    },
    'Baba Obscura': { // Baba Yaga & Desert Daze's roving festival, Nov 5–8 2026: six stages at Baba Yaga, Axis, the Central and the Showbox at the Market (Steve, 2026-10-29)
      geo: [47.6003, -122.3338], // placed by hand: Pioneer Square, between its stages
      capacity: 2500, // the six stages together (the festival's own capacities)
      festival: true,
      cssVar: '--v-obscura',
      color: '#c79bea',
      url: 'https://babaobscura.com/schedule',
      icon: 'marks/venues/babaobscura.com.png',
    },
    'Seattle SantaCon': {
      geo: [47.6017, -122.3343],
      capacity: 2000,
      festival: true,
      type: 'community',
      cssVar: '--v-santacon',
      color: '#ff9aa8',
      url: 'https://seattlesantacon.org/',
      feed: { kind: 'linked', url: 'https://seattlesantacon.org/', match: /eventbrite\.com\/e\/seattle-santacon/, max: 2, weekly: true },
      icon: 'marks/venues/seattlesantacon.org.png',
    },
    'Central Saloon': { // 207 1st Ave S, Seattle's oldest bar (1892) and a 300-cap club; its own WordPress calendar
      geo: [47.6006, -122.3344],
      capacity: 300,
      type: 'concert',
      cssVar: '--v-central',
      color: '#eab486',
      url: 'https://centralsaloon.com/events/',
      icon: 'marks/venues/centralsaloon.com.jpg',
      // Modern Events Calendar list: its JSON-LD has the dates but no clocks, so the cards are read (date span + time span); TM KovZpZA1kaJA is empty
      feed: { kind: 'cards', url: 'https://centralsaloon.com/events/', item: /<article class="mec-event-article/, title: /class="mec-event-title"><a[^>]*href="([^"]+)"[^>]*>([^<]+)</, when: /mec-start-date-label">([^<]+)<\/span>[\s\S]{0,800}?mec-start-time">([^<]+)</ },
      alias: /central saloon/i,
    },
    'Seattle Jazz Fellowship': { // 109 S Washington St — the listening room, five nights a week; Squarespace
      geo: [47.59993, -122.33364],
      capacity: 100,
      type: 'concert',
      cssVar: '--v-sjf',
      color: '#eadb86',
      url: 'https://seattlejazzfellowship.org/events',
      icon: 'marks/venues/seattlejazzfellowship.org.png',
      feed: { kind: 'squarespace', url: 'https://seattlejazzfellowship.org/events' },
      alias: /jazz fellowship/i,
    },
    'Trinity Nightclub': { // 111 Yesler Way — three rooms, the weekend parties on Eventbrite
      geo: [47.6016, -122.33325],
      capacity: 1000,
      type: 'concert',
      cssVar: '--v-trinity',
      color: '#c486ea',
      url: 'https://www.trinitynightclub.com/',
      feed: { kind: 'linked', url: 'https://www.trinitynightclub.com/', match: /eventbrite\.com\/e\//, max: 40 },
      alias: /trinity nightclub|trinity seattle/i,
    },
    'Nordo': { // Café Nordo's Culinarium, 109 S Main St — dinner theatre; Squarespace calendar
      geo: [47.59993, -122.33364],
      capacity: 100,
      type: 'arts',
      cssVar: '--v-nordo',
      color: '#ea86c8',
      url: 'https://www.cafenordo.com/calendar',
      icon: 'marks/venues/cafenordo.com.png',
      feed: { kind: 'squarespace', url: 'https://www.cafenordo.com/calendar' },
      alias: /caf[eé] nordo|nordo'?s? culinarium|culinarium/i,
    },
    'Occidental Square': { // the park — markets, the flea, the art walk; the Downtown Seattle Association programs it
      geo: [47.60048, -122.33315],
      capacity: 2000,
      type: 'community',
      cssVar: '--v-occidental',
      color: '#86ea9a',
      url: 'https://www.downtownseattle.org/places/occidental-square/',
      icon: 'marks/venues/downtownseattle.org.png',
      feed: { kind: 'tribe', chrome: true, url: 'https://www.downtownseattle.org/wp-json/tribe/events/v1/events?venue=53729' },
      alias: /occidental (square|park)/i,
    },
    "Owl 'n Thistle": { // 808 Post Ave — the Irish pub with music most nights; its site prints a weekly schedule, no dates, so the build writes the week out (fetch-events.mjs)
      geo: [47.60334, -122.33567],
      capacity: 100,
      type: 'concert',
      cssVar: '--v-owl',
      color: '#b8ea86',
      url: 'https://owlnthistle.com/live-music-schedule',
      icon: 'marks/venues/owlnthistle.com.png',
      alias: /owl ?'?n'? ?thistle/i,
    },
    'Klondike Gold Rush NHP': { // 319 2nd Ave S — the National Park Service's Seattle unit, in the Cadillac Hotel: ranger talks, Living Voices
      geo: [47.59938, -122.33186],
      capacity: 100,
      type: 'community',
      cssVar: '--v-klondike',
      color: '#eac786',
      url: 'https://www.nps.gov/klse/planyourvisit/calendar.htm',
      icon: 'marks/venues/nps.gov.png',
      feed: { kind: 'nps', url: 'https://developer.nps.gov/api/v1/events?parkCode=klse' },
      alias: /klondike|cadillac hotel/i,
    },
    'Around Pioneer Square': { // everything else the Alliance's neighbourhood calendar lists — galleries, museums, walks, pop-ups (groundsVenue)
      geo: [47.60186, -122.33392],
      capacity: 500,
      type: 'community',
      cssVar: '--v-around',
      color: '#86d9ea',
      url: 'https://pioneersquare.org/events/',
      icon: 'marks/venues/pioneersquare.org.png',
    },
    'Lumen Field': {
      geo: [47.59535, -122.33164],
      capacity: 68700,
      area: 'town',
      type: 'concert',
      cssVar: '--v-lumen',
      color: '#8b8fe8',
      url: 'https://www.lumenfield.com/events-tickets/event-calendar',
      icon: 'marks/venues/lumenfield.com.png',
      tm: { id: 'KovZpZAEknnA', match: 'lumen field', fallbackUrl: 'https://www.lumenfield.com/events-tickets/event-calendar', exclude: /stadium tour|notification list/i },
      soldOut: 'tm',
    },
    'T-Mobile Park': {
      geo: [47.5914, -122.33251],
      capacity: 47900,
      area: 'town',
      type: 'concert',
      cssVar: '--v-tmobile',
      color: '#8ad8e0',
      url: 'https://www.mlb.com/mariners/ballpark/events',
      icon: 'marks/venues/mariners.png',
      tm: { id: 'KovZpZAEevAA', match: 't-mobile park', fallbackUrl: 'https://www.mlb.com/mariners', exclude: /ballpark tour|flex membership/i },
      soldOut: 'tm',
    },
    'WAMU Theater': { // inside Lumen Field's event centre, 7,000 standing
      geo: [47.59315, -122.3329],
      capacity: 7000,
      area: 'town',
      type: 'concert',
      cssVar: '--v-wamu',
      color: '#a6a1ea',
      url: 'https://www.wamutheater.com/event-calendar',
      icon: 'marks/venues/wamutheater.com.jpg',
      tm: { id: 'KovZpZAFFE7A', match: 'wamu', fallbackUrl: 'https://www.wamutheater.com/event-calendar', exclude: /amplified access|parking/i },
      alias: /wamu theat/i,
    },
    'Waterfront Park': { // Pier 62 and the new park along Alaskan Way, a ten-minute walk west — Friends of Waterfront Park's tours, films, dances and markets, from the cards on its events page
      geo: [47.60711, -122.34142],
      capacity: 2000,
      type: 'community',
      cssVar: '--v-waterfront',
      color: '#86c9ea',
      area: 'town',
      url: 'https://waterfrontparkseattle.org/events/',
      icon: 'marks/venues/waterfrontparkseattle.org.png',
      feed: { kind: 'cards', url: 'https://waterfrontparkseattle.org/events/',
        item: /<div class="grid-item"/, title: /<a href="([^"]+)">[\s\S]*?<h4 class="widont ">([\s\S]*?)<\/h4>/,
        when: /<h3 class="widont ">([\s\S]*?)<\/h3><h3 class="widont date-time">([^<]*)<\/h3>/ },
      alias: /waterfront park|pier 62/i,
    },
    'Showbox SoDo': { // AEG's 1,800-cap room on 1st Ave S; box office on AXS, read from showboxpresents.com (Ticketmaster has only resale)
      geo: [47.58805, -122.33393],
      capacity: 1800,
      area: 'town',
      type: 'concert',
      cssVar: '--v-sodo',
      color: '#aab8d6',
      url: 'https://www.showboxpresents.com/events/all',
      tm: { id: 'KovZpa6Mee,KovZpZAE777A,KovZpZAJvEJA', match: '', fallbackUrl: 'https://www.showboxpresents.com/events', secondary: true },
      icon: 'marks/venues/showboxpresents.com.png',
      alias: /showbox sodo/i,
    },
    // --- On DICE (2026-11-03, Steve: "add all dice venues in cities/neighborhoods covered"): every venue on DICE's Seattle city page inside the map, read from its public DICE venue page ---
    'Victory Hall': { // on DICE (1201 1st Avenue South, Seattle, Washington 98134); its DICE venue page is the listing (2026-11-03)
      geo: [47.59192, -122.33478],
      area: 'town',
      type: 'concert',
      cssVar: '--v-victoryhall',
      color: '#86eac5',
      url: 'https://dice.fm/venue/16066',
      icon: 'marks/venues/victoryhallsea.com.png',
      feed: { kind: 'dice', url: 'https://dice.fm/venue/16066' },
    },
  };

  // City-wide feeds — listings that name their rooms, folded by `alias` or
  // into groundsVenue. The Alliance for Pioneer Square's calendar
  // (pioneersquare.org/events): a custom theme with no API, so the page is
  // cut into cards (scripts/feeds.mjs `cards`).
  var FEEDS = [
    { kind: 'cards', label: 'Alliance for Pioneer Square', url: 'https://pioneersquare.org/events/', type: 'community',
      item: /<div class="grid-item"/, title: /<h3><a href="([^"]+)">([^<]+)<\/a>/, when: /<strong>([^<]+)<\/strong>/, place: /<\/strong><\/p>\s*<p>([^<]*)<\/p>/,
      drop: /office hours/i }, // the Alliance's own drop-in hours are not events
    // First Thursday Art Walk — the Alliance lists each month's walk on its own page, dated but with no clock (5 to 8 PM every first Thursday)
    { kind: 'cards', label: 'First Thursday Art Walk', url: 'https://pioneersquare.org/art-walks/', type: 'arts', time: '17:00',
      item: /<div class="grid-item"/, title: /<h3><a href="([^"]+)">([^<]+)<\/a>/, when: /<strong>([^<]+)<\/strong>/ },
  ];

  // The filter panel's starting state: every room on, nothing off.
  var DEFAULT_ON = ['Baba Yaga', 'Axis Pioneer Square', 'Central Saloon', 'Seattle Jazz Fellowship', 'Trinity Nightclub', 'Nordo', 'Occidental Square', "Owl 'n Thistle", 'Klondike Gold Rush NHP', 'Around Pioneer Square', 'Lumen Field', 'T-Mobile Park', 'WAMU Theater', 'Showbox SoDo', 'Waterfront Park', 'Baba Obscura', 'Victory Hall', 'Seattle SantaCon'];
  var DEFAULT_OFF = [];
  var PREFS_KNOWN_FROM = null; // no default-off venue yet, so nothing for saved prefs to be told about

  // The event types (the panel's Event Type rows; badges.mjs assigns them).
  var TYPES = [
    { key: 'concert', label: 'Concerts', title: 'Live music and club nights — Baba Yaga, the Central, the Jazz Fellowship, Trinity, Showbox SoDo, WAMU' },
    { key: 'sports', label: 'Sports', title: 'Seahawks, Sounders and Reign at Lumen Field, Mariners at T-Mobile Park' },
    { key: 'arts', label: 'Arts & Theater', title: 'Nordo, the galleries, First Thursday' },
    { key: 'community', label: 'Community', title: 'Occidental Square markets, walks, pop-ups, the neighbourhood calendar' },
  ];
  var MOVIE_VENUE = null; // no cinema here

  // Share codes (?f=CODE): REGISTRY is every filterable key in a fixed
  // order and a code is a bitmask over it, so the list is APPEND-ONLY —
  // adding an entry adds a bit and every existing code keeps meaning what
  // it meant; removing or reordering one changes every link out there.
  // 25 slots from the first build, three rooms appended the same afternoon (28): six base-36 digits
  // (five hold 25 bits; the 26th needs the sixth).
  var CODE_LENGTH = 6;
  var REGISTRY = [
    ['venue', 'Baba Yaga'], ['venue', 'Central Saloon'], ['venue', 'Seattle Jazz Fellowship'], ['venue', 'Trinity Nightclub'], ['venue', 'Nordo'], ['venue', 'Occidental Square'], ['venue', 'Around Pioneer Square'],
    ['venue', 'Lumen Field'], ['venue', 'T-Mobile Park'], ['venue', 'WAMU Theater'], ['venue', 'Showbox SoDo'],
    ['badge', 'concert'], ['badge', 'sports'], ['badge', 'arts'], ['badge', 'community'],
    ['team', 'seahawks'], ['team', 'mariners'], ['team', 'kraken'], ['team', 'storm'], ['team', 'reign'], ['team', 'sounders'],
    ['cap', 'stadium'], ['cap', 'arena'], ['cap', 'hall'], ['cap', 'room'],
    // appended 2026-10-15 afternoon (the registry is append-only: old share codes keep their meaning)
    ['venue', "Owl 'n Thistle"], ['venue', 'Klondike Gold Rush NHP'], ['venue', 'Waterfront Park'],
    ['venue', 'Axis Pioneer Square'], ['venue', 'Baba Obscura'], // 2026-10-29: 30 slots, still six digits
    ['venue', 'Victory Hall'], // 2026-11-03: the DICE venues, 31 slots, 6 digits
    ['venue', 'Seattle SantaCon'],
  ];

  var WORDS = {
    teamCity: 'Seattle', // the board drops it from the clubs' names ("Seattle Kraken" → Kraken)
    presetDefault: 'Every venue — Pioneer Square and the stadiums — every team and type',
    presetNeighborhood: 'Pioneer Square only — Baba Yaga, the Central, the Jazz Fellowship, Trinity, Nordo, the Owl, Klondike, Occidental Square',
    presetBig: 'Only the places that hold 2,000 or more — Lumen Field, T-Mobile Park and WAMU',
    phrases: { all: 'Showing everything.', none: 'Showing nothing yet — open Filter and pick some venues.', neighborhood: 'Showing Pioneer Square only.', big: 'Showing the big venues only — the stadiums and WAMU.' },
  };

  global.LQACity = {
    key: 'pioneersquare',
    name: 'Pioneer Square',
    site: 'https://pioneersquare.seattle.here.events/', // a neighbourhood sits under its city (Steve, 2026-10-11)
    userAgent: 'Mozilla/5.0 (compatible; pioneersquare-events/1.0; +https://pioneersquare.seattle.here.events/)',
    tz: 'America/Los_Angeles', tzName: 'Pacific', // the city's time zone: the ICS feed's TZID, the game clocks, the poster's footer
    state: "Washington", stateOutline: 'M6.9 5.6L9.4 5.6L12.6 5.6L15.9 5.6L19.2 5.6L21.6 5.6L21.6 7.4L21.6 9.2L21.7 11.0L21.7 12.8L21.7 14.7L21.6 15.4L21.9 16.3L22.0 16.9L20.0 16.9L18.0 16.9L16.6 16.9L15.5 17.1L13.2 17.9L11.0 18.2L9.8 18.0L8.6 18.4L7.5 18.3L7.0 17.8L6.3 16.3L5.7 16.3L5.2 15.9L4.1 15.9L3.7 15.5L3.8 14.9L4.1 14.4L3.5 13.6L3.7 13.0L3.5 13.3L3.3 12.3L2.6 10.1L2.0 8.7L2.2 7.9L3.6 8.6L5.7 8.9L6.3 9.0L6.7 9.0L7.0 9.0L7.3 9.8L6.9 10.1L6.0 11.4L6.1 11.8L6.6 11.5L6.2 11.4L6.6 10.8L7.1 10.2L7.4 9.6L7.6 10.0L7.3 10.5L7.2 10.8L7.5 11.4L7.4 12.1L7.1 12.0L6.9 11.9L6.5 12.2L6.6 12.6L7.1 12.7L7.5 12.1L7.9 11.9L8.0 11.1L7.9 10.6L8.0 10.3L8.1 9.7L8.3 9.2L7.9 8.7L7.9 9.0L7.6 8.7L7.7 8.3L7.7 7.9L7.3 7.7L7.3 7.5L7.7 7.4L7.6 6.8L7.5 6.4L7.2 6.3Z', // the masthead's small state, linking to here.events (scripts/state-outline.mjs, Natural Earth 1:50m)
    ics: { name: 'Pioneer Square Events', short: 'Pioneer Square Events', teams: 'Seattle home teams — every season', prodid: '-//here.events//pioneersquare-events//EN', uidDomain: 'fosdal.net', // the UID domain the whole family issues (the shared ics test pins it)
      desc: 'Upcoming events in Pioneer Square\\, Seattle — the clubs\\, the Jazz Fellowship\\, Occidental Square and the stadiums\\, with the Seattle clubs\' seasons' },
    teams: TEAMS,
    map: { // the Map view (local-map.js; the ground drawn once by scripts/build-local-map.mjs from OpenStreetMap, committed as site/local-map.json) — Steve, 2026-10-25
      kind: 'urban',
      // the neighbourhood's own line, always drawn (Steve, 2026-11-02): OpenStreetMap has none for Pioneer Square, so the City of
      // Seattle's Neighborhood Map Atlas (sub-neighbourhood "Pioneer Square"), read once at build
      boundary: { geojson: 'https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/nma_nhoods_sub/FeatureServer/0/query?where=S_HOOD%3D%27Pioneer+Square%27&outFields=S_HOOD&outSR=4326&f=geojson', credit: 'Neighbourhood line from the City of Seattle’s Neighborhood Map Atlas.' },
      bbox: [47.2, -122.56, 47.76, -122.05], // south, west, north, east — the whole of Seattle's ground — the city's own bbox (seattle-events), since the Map shows every room in the city, the neighbourhood's own first
      home: [47.584, -122.35, 47.612, -122.32], // the view at first; the fit button shows the whole frame
      focus: 'hood', // a neighbourhood site: the Map opens fitted to its own rooms (those without area: 'town')
      city: { key: 'seattle', name: 'Seattle', url: 'https://seattle.here.events/' }, // the rest of the city's rooms and events, read from this site's feed at build time (scripts/city-map.mjs → city-map.json)
      roads: ['motorway', 'trunk', 'primary'],
      tolerance: 0.8,
      labels: [
        { name: 'Ballard', lat: 47.6685, lon: -122.3846, anchor: 'end' },
        { name: 'Fremont', lat: 47.651, lon: -122.35, anchor: 'start' },
        { name: 'Greenwood', lat: 47.6905, lon: -122.355, anchor: 'end' },
        { name: 'University District', lat: 47.661, lon: -122.313, anchor: 'start' },
        { name: 'Capitol Hill', lat: 47.623, lon: -122.318, anchor: 'start' },
        { name: 'Queen Anne', lat: 47.637, lon: -122.357, anchor: 'end' },
        { name: 'Downtown', lat: 47.608, lon: -122.336, anchor: 'end' },
        { name: 'Pioneer Square', lat: 47.6015, lon: -122.333, anchor: 'end' },
        { name: 'SoDo', lat: 47.588, lon: -122.33, anchor: 'end' },
        { name: 'Beacon Hill', lat: 47.566, lon: -122.311, anchor: 'start' },
        { name: 'Columbia City', lat: 47.559, lon: -122.287, anchor: 'start' },
        { name: 'West Seattle', lat: 47.568, lon: -122.386, anchor: 'end' },
        { name: 'Shoreline', lat: 47.756, lon: -122.341, anchor: 'end' },
        { name: 'Kirkland', lat: 47.677, lon: -122.206, anchor: 'start' },
        { name: 'Bellevue', lat: 47.61, lon: -122.201, anchor: 'start' },
        { name: 'Redmond', lat: 47.674, lon: -122.121, anchor: 'start' },
        { name: 'Woodinville', lat: 47.754, lon: -122.163, anchor: 'start' },
        { name: 'Renton', lat: 47.483, lon: -122.217, anchor: 'start' },
        { name: 'Tukwila', lat: 47.474, lon: -122.26, anchor: 'end' },
        { name: 'Kent', lat: 47.381, lon: -122.235, anchor: 'start' },
        { name: 'Federal Way', lat: 47.322, lon: -122.313, anchor: 'end' },
        { name: 'Auburn', lat: 47.307, lon: -122.229, anchor: 'start' },
        { name: 'Tacoma', lat: 47.253, lon: -122.444, anchor: 'end' },
        { name: 'Puget Sound', lat: 47.52, lon: -122.47, kind: 'water', anchor: 'middle' },
        { name: 'Elliott Bay', lat: 47.603, lon: -122.368, kind: 'water', anchor: 'middle' },
        { name: 'Lake Washington', lat: 47.62, lon: -122.25, kind: 'water', anchor: 'middle' },
        { name: 'Lake Union', lat: 47.639, lon: -122.335, kind: 'water', anchor: 'middle' },
        { name: 'Lake Sammamish', lat: 47.6, lon: -122.09, kind: 'water', anchor: 'middle' },
        { name: 'Commencement Bay', lat: 47.285, lon: -122.43, kind: 'water', anchor: 'middle' },
      ],
    },
    venues: VENUES,
    feeds: FEEDS,
    defaultOn: DEFAULT_ON,
    defaultOff: DEFAULT_OFF,
    prefsKnownFrom: PREFS_KNOWN_FROM,
    types: TYPES,
    movieVenue: MOVIE_VENUE,
    groundsVenue: 'Around Pioneer Square', // the Alliance calendar's rooms that are not rows of their own
    codeLength: CODE_LENGTH,
    registry: REGISTRY,
    words: WORDS,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
