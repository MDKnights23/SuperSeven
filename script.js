const loginForm = document.getElementById('login-form');
const loginCard = document.getElementById('login-card');
const protectedCard = document.getElementById('protected-card');
const logoutButton = document.getElementById('logout-button');
const formTitle = document.getElementById('form-title');
const submitButton = document.getElementById('submit-button');
const toggleFormButton = document.getElementById('toggle-form');
const formMessage = document.getElementById('form-message');
const confirmPasswordField = document.getElementById('confirm-password-field');
const confirmPasswordInput = document.getElementById('confirm-password');
const navLinks = document.querySelectorAll('.nav-link');
const pageTitle = document.getElementById('page-title');
const pageText = document.getElementById('page-text');
const pageBody = document.getElementById('page-body');
const siteStatusBar = document.getElementById('site-status-bar');
const popupOverlay = document.getElementById('popup-overlay');
const popupMessage = document.getElementById('popup-message');
const popupCloseButton = document.getElementById('popup-close-button');
const popupCancelButton = document.getElementById('popup-cancel-button');

let isSignUpMode = false;
let currentPage = 'home';
let selectedContest = null;
let currentUserEmail = null;
let currentEditingPlayerName = null;
let activeEntryId = null;
let selectedWeek = 1;
let homeDisplayWeek = null;
let selectedTeam = null;
let selectedTeams = [];
let selectedLock = null;
let myPicks = loadPicks();
let superLocks = loadSuperLocks();
let joinedContests = loadJoinedContests();
let popupConfirmHandler = null;
let popupBusy = false;

const COMMISSIONER_EMAIL = 'matthewhellmann2013@gmail.com';
const SMACK_TALK_MAX_CHARS = 500;
const SMACK_TALK_MAX_GIF_URL_CHARS = 1000;
const SMACK_TALK_GIF_SEARCH_LIMIT = 18;
const SMACK_TALK_REACTION_CHOICES = ['🔥', '😂', '💯', '🏈', '👏', '👀', '😮', '🤡'];
const SMACK_TALK_REACTION_SEARCH_LIMIT = 24;
const SMACK_TALK_EMOJI_LIBRARY = [
  { emoji: '😀', keywords: 'grinning smile happy' },
  { emoji: '😎', keywords: 'cool sunglasses' },
  { emoji: '🔥', keywords: 'fire lit hot' },
  { emoji: '💯', keywords: 'hundred score perfect' },
  { emoji: '🤣', keywords: 'laughing funny tears' },
  { emoji: '😂', keywords: 'laugh cry tears' },
  { emoji: '😏', keywords: 'smirk sass' },
  { emoji: '😤', keywords: 'huff mad' },
  { emoji: '🤯', keywords: 'mind blown wow' },
  { emoji: '🤔', keywords: 'thinking hmm' },
  { emoji: '😬', keywords: 'grimace awkward' },
  { emoji: '🙌', keywords: 'celebrate hands up' },
  { emoji: '👏', keywords: 'clap applause' },
  { emoji: '🫡', keywords: 'salute respect' },
  { emoji: '👀', keywords: 'eyes watching' },
  { emoji: '😴', keywords: 'sleep boring' },
  { emoji: '🤡', keywords: 'clown joke' },
  { emoji: '🧠', keywords: 'brain smart' },
  { emoji: '🏈', keywords: 'football nfl' },
  { emoji: '🏆', keywords: 'trophy win champion' },
  { emoji: '🥇', keywords: 'gold first place' },
  { emoji: '🥈', keywords: 'silver second place' },
  { emoji: '🥉', keywords: 'bronze third place' },
  { emoji: '✅', keywords: 'check correct good' },
  { emoji: '❌', keywords: 'x wrong no' },
  { emoji: '⚠️', keywords: 'warning alert' },
  { emoji: '😈', keywords: 'devil trash talk' },
  { emoji: '👑', keywords: 'king crown winner' },
  { emoji: '🧹', keywords: 'sweep' },
  { emoji: '💪', keywords: 'strong flex' },
  { emoji: '🍿', keywords: 'popcorn watch' },
  { emoji: '🚨', keywords: 'siren breaking news' },
  { emoji: '📉', keywords: 'down fail' },
  { emoji: '📈', keywords: 'up rise' },
  { emoji: '💸', keywords: 'money lose bet' },
  { emoji: '🫵', keywords: 'you finger point' },
  { emoji: '🤝', keywords: 'handshake deal' },
  { emoji: '🙏', keywords: 'pray please' },
  { emoji: '🎯', keywords: 'target hit' },
  { emoji: '🧊', keywords: 'cold ice' }
];
const USER_ROLES = {
  PLAYER: 'Player',
  COMMISSIONER: 'Commissioner'
};

function getCurrentUserRole(email = currentUserEmail) {
  if (email && email.toLowerCase() === COMMISSIONER_EMAIL.toLowerCase()) {
    return USER_ROLES.COMMISSIONER;
  }
  return USER_ROLES.PLAYER;
}

function isCurrentUserCommissioner(email = currentUserEmail) {
  return getCurrentUserRole(email) === USER_ROLES.COMMISSIONER;
}

function updateCommissionerNavVisibility() {
  navLinks.forEach(function (link) {
    const isCommishLink = link.dataset.page === 'commish';
    link.classList.toggle('hidden', isCommishLink && !isCurrentUserCommissioner());
  });
}

function updateLoggedInUserDisplay() {
  const loggedInEmail = document.getElementById('logged-in-email');
  if (!loggedInEmail) {
    return;
  }

  if (!currentUserEmail) {
    loggedInEmail.textContent = 'Not signed in';
    return;
  }

  const role = getCurrentUserRole();
  const ownedEntries = getCurrentUserEntries();
  const activeEntry = ensureActiveEntryId();
  const activeEntryName = activeEntry?.name || getCurrentUserDisplayLabel();
  const activeEntryMarkup = ownedEntries.length > 1
    ? `<br /><span class="logged-in-active-entry">Active entry: ${escapeHtml(activeEntryName)}</span>`
    : '';
  loggedInEmail.innerHTML = `${currentUserEmail}<br /><span class="logged-in-role">Role: ${role}</span>${activeEntryMarkup}`;
}

const nflBaseSpreads = [
  { name: 'Buffalo Bills', base: -5.5 },
  { name: 'Miami Dolphins', base: -3.5 },
  { name: 'New England Patriots', base: +1.5 },
  { name: 'New York Jets', base: +3.5 },
  { name: 'Baltimore Ravens', base: -4.0 },
  { name: 'Cincinnati Bengals', base: -2.5 },
  { name: 'Cleveland Browns', base: +0.5 },
  { name: 'Pittsburgh Steelers', base: +4.0 },
  { name: 'Houston Texans', base: +6.5 },
  { name: 'Indianapolis Colts', base: +2.5 },
  { name: 'Jacksonville Jaguars', base: -1.5 },
  { name: 'Tennessee Titans', base: +2.0 },
  { name: 'Kansas City Chiefs', base: -6.5 },
  { name: 'Los Angeles Chargers', base: -3.0 },
  { name: 'Las Vegas Raiders', base: +4.0 },
  { name: 'Denver Broncos', base: +5.5 },
  { name: 'Philadelphia Eagles', base: -7.0 },
  { name: 'Dallas Cowboys', base: -4.0 },
  { name: 'New York Giants', base: +6.0 },
  { name: 'Washington Commanders', base: +7.5 },
  { name: 'Green Bay Packers', base: -1.0 },
  { name: 'Minnesota Vikings', base: -0.5 },
  { name: 'Chicago Bears', base: +5.5 },
  { name: 'Detroit Lions', base: +2.5 },
  { name: 'Tampa Bay Buccaneers', base: +1.0 },
  { name: 'New Orleans Saints', base: -1.5 },
  { name: 'Carolina Panthers', base: +6.0 },
  { name: 'Atlanta Falcons', base: +3.5 },
  { name: 'San Francisco 49ers', base: -8.0 },
  { name: 'Seattle Seahawks', base: -2.0 },
  { name: 'Los Angeles Rams', base: +1.5 },
  { name: 'Arizona Cardinals', base: +8.0 }
];

const teamAbbreviations = {
  'Buffalo Bills': 'BUF',
  'Miami Dolphins': 'MIA',
  'New England Patriots': 'NE',
  'New York Jets': 'NYJ',
  'Baltimore Ravens': 'BAL',
  'Cincinnati Bengals': 'CIN',
  'Cleveland Browns': 'CLE',
  'Pittsburgh Steelers': 'PIT',
  'Houston Texans': 'HOU',
  'Indianapolis Colts': 'IND',
  'Jacksonville Jaguars': 'JAX',
  'Tennessee Titans': 'TEN',
  'Kansas City Chiefs': 'KC',
  'Los Angeles Chargers': 'LAC',
  'Las Vegas Raiders': 'LV',
  'Denver Broncos': 'DEN',
  'Philadelphia Eagles': 'PHI',
  'Dallas Cowboys': 'DAL',
  'New York Giants': 'NYG',
  'Washington Commanders': 'WAS',
  'Green Bay Packers': 'GB',
  'Minnesota Vikings': 'MIN',
  'Chicago Bears': 'CHI',
  'Detroit Lions': 'DET',
  'Tampa Bay Buccaneers': 'TB',
  'New Orleans Saints': 'NO',
  'Carolina Panthers': 'CAR',
  'Atlanta Falcons': 'ATL',
  'San Francisco 49ers': 'SF',
  'Seattle Seahawks': 'SEA',
  'Los Angeles Rams': 'LAR',
  'Arizona Cardinals': 'ARI'
};

const teamNameAliases = {
  Patriots: 'New England Patriots',
  'New England Patriots': 'New England Patriots',
  Seahawks: 'Seattle Seahawks',
  'Seattle Seahawks': 'Seattle Seahawks',
  '49ers': 'San Francisco 49ers',
  'San Francisco 49ers': 'San Francisco 49ers',
  Rams: 'Los Angeles Rams',
  'Los Angeles Rams': 'Los Angeles Rams',
  Saints: 'New Orleans Saints',
  'New Orleans Saints': 'New Orleans Saints',
  Lions: 'Detroit Lions',
  'Detroit Lions': 'Detroit Lions',
  Bills: 'Buffalo Bills',
  'Buffalo Bills': 'Buffalo Bills',
  Texans: 'Houston Texans',
  'Houston Texans': 'Houston Texans',
  Ravens: 'Baltimore Ravens',
  'Baltimore Ravens': 'Baltimore Ravens',
  Colts: 'Indianapolis Colts',
  'Indianapolis Colts': 'Indianapolis Colts',
  Bears: 'Chicago Bears',
  'Chicago Bears': 'Chicago Bears',
  Panthers: 'Carolina Panthers',
  'Carolina Panthers': 'Carolina Panthers',
  Buccaneers: 'Tampa Bay Buccaneers',
  'Tampa Bay Buccaneers': 'Tampa Bay Buccaneers',
  Bengals: 'Cincinnati Bengals',
  'Cincinnati Bengals': 'Cincinnati Bengals',
  Falcons: 'Atlanta Falcons',
  'Atlanta Falcons': 'Atlanta Falcons',
  Steelers: 'Pittsburgh Steelers',
  'Pittsburgh Steelers': 'Pittsburgh Steelers',
  Jets: 'New York Jets',
  'New York Jets': 'New York Jets',
  Titans: 'Tennessee Titans',
  'Tennessee Titans': 'Tennessee Titans',
  Browns: 'Cleveland Browns',
  'Cleveland Browns': 'Cleveland Browns',
  Jaguars: 'Jacksonville Jaguars',
  'Jacksonville Jaguars': 'Jacksonville Jaguars',
  Commanders: 'Washington Commanders',
  'Washington Commanders': 'Washington Commanders',
  Eagles: 'Philadelphia Eagles',
  'Philadelphia Eagles': 'Philadelphia Eagles',
  Cardinals: 'Arizona Cardinals',
  'Arizona Cardinals': 'Arizona Cardinals',
  Chargers: 'Los Angeles Chargers',
  'Los Angeles Chargers': 'Los Angeles Chargers',
  Dolphins: 'Miami Dolphins',
  'Miami Dolphins': 'Miami Dolphins',
  Raiders: 'Las Vegas Raiders',
  'Las Vegas Raiders': 'Las Vegas Raiders',
  Packers: 'Green Bay Packers',
  'Green Bay Packers': 'Green Bay Packers',
  Vikings: 'Minnesota Vikings',
  'Minnesota Vikings': 'Minnesota Vikings',
  Cowboys: 'Dallas Cowboys',
  'Dallas Cowboys': 'Dallas Cowboys',
  Giants: 'New York Giants',
  'New York Giants': 'New York Giants',
  Broncos: 'Denver Broncos',
  'Denver Broncos': 'Denver Broncos',
  Chiefs: 'Kansas City Chiefs',
  'Kansas City Chiefs': 'Kansas City Chiefs'
};

function normalizeEntryName(value) {
  if (typeof value !== 'string') {
    return '';
  }

  return value
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function normalizeEntryId(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(normalizeEntryId(value));
}

function getServerEntryId(value) {
  const normalized = normalizeEntryId(value);
  return isUuid(normalized) ? normalized : null;
}

function getEntryId(user) {
  return normalizeEntryId(user?.entryId || user?.id || '');
}

function getOwnerEmail(user) {
  const owner = typeof user?.ownerEmail === 'string' && user.ownerEmail.trim()
    ? user.ownerEmail
    : user?.email;
  return typeof owner === 'string' ? owner.trim().toLowerCase() : '';
}

function isOwnedByCurrentUser(user) {
  return getOwnerEmail(user) === (currentUserEmail || '').trim().toLowerCase();
}

function getCurrentUserEntries() {
  return loadStandingsUsers().filter((user) => isOwnedByCurrentUser(user));
}

function getEntryById(entryId) {
  const normalizedId = normalizeEntryId(entryId);
  if (!normalizedId) {
    return null;
  }
  return loadStandingsUsers().find((user) => getEntryId(user) === normalizedId) || null;
}

function hydrateLocalStateFromEntry(entry) {
  myPicks = Array.isArray(entry?.picks) ? entry.picks : [];
  superLocks = entry?.superLocks && typeof entry.superLocks === 'object' ? entry.superLocks : {};
  joinedContests = Array.isArray(entry?.joinedContests) ? entry.joinedContests : ['super7'];
  savePicks();
  saveSuperLocks();
  saveJoinedContests();
}

function ensureActiveEntryId() {
  const ownedEntries = getCurrentUserEntries();
  if (!ownedEntries.length) {
    activeEntryId = null;
    return null;
  }

  const existing = ownedEntries.find((entry) => getEntryId(entry) === normalizeEntryId(activeEntryId));
  const activeEntry = existing || ownedEntries[0];
  activeEntryId = getEntryId(activeEntry);
  return activeEntry;
}

function normalizeTeamName(team) {
  if (!team || typeof team !== 'string') {
    return team;
  }
  return teamNameAliases[team] || team;
}

function getMatchupKey(matchup) {
  if (!matchup) {
    return null;
  }
  return [normalizeTeamName(matchup.away), normalizeTeamName(matchup.home)].sort().join('||');
}

const weekZeroWinTotals = [
  { team: 'Arizona Cardinals', winTotal: 3.5 },
  { team: 'Atlanta Falcons', winTotal: 7.5 },
  { team: 'Baltimore Ravens', winTotal: 11.5 },
  { team: 'Buffalo Bills', winTotal: 10.5 },
  { team: 'Carolina Panthers', winTotal: 7.5 },
  { team: 'Chicago Bears', winTotal: 9.5 },
  { team: 'Cincinnati Bengals', winTotal: 10.5 },
  { team: 'Cleveland Browns', winTotal: 5.5 },
  { team: 'Dallas Cowboys', winTotal: 9.5 },
  { team: 'Denver Broncos', winTotal: 9.5 },
  { team: 'Detroit Lions', winTotal: 10.5 },
  { team: 'Green Bay Packers', winTotal: 9.5 },
  { team: 'Houston Texans', winTotal: 9.5 },
  { team: 'Indianapolis Colts', winTotal: 7.5 },
  { team: 'Jacksonville Jaguars', winTotal: 8.5 },
  { team: 'Kansas City Chiefs', winTotal: 10.5 },
  { team: 'Las Vegas Raiders', winTotal: 5.5 },
  { team: 'Los Angeles Chargers', winTotal: 9.5 },
  { team: 'Los Angeles Rams', winTotal: 11.5 },
  { team: 'Miami Dolphins', winTotal: 3.5 },
  { team: 'Minnesota Vikings', winTotal: 8.5 },
  { team: 'New England Patriots', winTotal: 10 },
  { team: 'New Orleans Saints', winTotal: 7.5 },
  { team: 'New York Giants', winTotal: 7.5 },
  { team: 'New York Jets', winTotal: 5.5 },
  { team: 'Philadelphia Eagles', winTotal: 11.5 },
  { team: 'Pittsburgh Steelers', winTotal: 8.5 },
  { team: 'San Francisco 49ers', winTotal: 9.5 },
  { team: 'Seattle Seahawks', winTotal: 10.5 },
  { team: 'Tampa Bay Buccaneers', winTotal: 8.5 },
  { team: 'Tennessee Titans', winTotal: 6.5 },
  { team: 'Washington Commanders', winTotal: 7.5 }
];

const weeklyByes = {
  5: ['Carolina Panthers', 'Kansas City Chiefs'],
  6: ['Cincinnati Bengals', 'Detroit Lions', 'Miami Dolphins', 'Minnesota Vikings'],
  7: ['Buffalo Bills', 'Jacksonville Jaguars', 'Los Angeles Chargers', 'Washington Commanders'],
  8: ['Houston Texans', 'New Orleans Saints', 'New York Giants', 'San Francisco 49ers'],
  9: ['Pittsburgh Steelers', 'Tennessee Titans'],
  10: ['Chicago Bears', 'Denver Broncos', 'Philadelphia Eagles', 'Tampa Bay Buccaneers'],
  11: ['Atlanta Falcons', 'Cleveland Browns', 'Green Bay Packers', 'Los Angeles Rams', 'New England Patriots', 'Seattle Seahawks'],
  13: ['Baltimore Ravens', 'Indianapolis Colts', 'Las Vegas Raiders', 'New York Jets'],
  14: ['Arizona Cardinals', 'Dallas Cowboys']
};

function isWeekZero(week) {
  return Number(week) === 0;
}

function getWeekData(week) {
  const weekNumber = Number(week);
  if (!Number.isFinite(weekNumber)) {
    return null;
  }
  return contests.super7.weeks.find((entry) => entry.week === weekNumber) || null;
}

function getWeekByes(week) {
  const byes = weeklyByes[Number(week)];
  return Array.isArray(byes) ? [...byes] : [];
}

function getWeekZeroSelectionKey(team, choice) {
  return `${normalizeTeamName(team)}::${choice}`;
}

function parseWeekZeroSelectionKey(selectionKey) {
  if (!selectionKey || typeof selectionKey !== 'string' || !selectionKey.includes('::')) {
    return null;
  }
  const [team, choice] = selectionKey.split('::');
  if (!team || (choice !== 'under' && choice !== 'over')) {
    return null;
  }
  return {
    team: normalizeTeamName(team),
    choice
  };
}

function getPickSelectionKey(pick) {
  if (isWeekZero(pick?.week) && (pick?.choice === 'under' || pick?.choice === 'over')) {
    return getWeekZeroSelectionKey(pick.team, pick.choice);
  }
  return normalizeTeamName(pick?.team);
}

function normalizeSelectedLockForWeek(week, lockValue, selections) {
  if (!lockValue) {
    return null;
  }

  if (!isWeekZero(week)) {
    const normalizedLock = normalizeTeamName(lockValue);
    return selections.includes(normalizedLock) ? normalizedLock : null;
  }

  if (selections.includes(lockValue)) {
    return lockValue;
  }

  const normalizedLockTeam = normalizeTeamName(lockValue);
  const inferred = selections.find((selectionKey) => {
    const parsed = parseWeekZeroSelectionKey(selectionKey);
    return parsed && parsed.team === normalizedLockTeam;
  });
  return inferred || null;
}

function getWeekZeroChoiceForTeam(team, selections = selectedTeams) {
  const normalizedTeam = normalizeTeamName(team);
  for (const selectionKey of selections) {
    const parsed = parseWeekZeroSelectionKey(selectionKey);
    if (parsed && parsed.team === normalizedTeam) {
      return parsed.choice;
    }
  }
  return null;
}

function getFirstGameKickoffForTeam(team) {
  const normalizedTeam = normalizeTeamName(team);
  if (!normalizedTeam) {
    return null;
  }

  let earliestKickoff = null;
  for (const weekData of contests.super7.weeks || []) {
    if (!weekData || isWeekZero(weekData.week)) {
      continue;
    }

    const matchups = Array.isArray(weekData.matchups) ? weekData.matchups : [];
    for (const matchup of matchups) {
      if (!matchup) {
        continue;
      }

      const awayTeam = normalizeTeamName(matchup.away);
      const homeTeam = normalizeTeamName(matchup.home);
      if (awayTeam !== normalizedTeam && homeTeam !== normalizedTeam) {
        continue;
      }

      const kickoff = getMatchupKickoffDate(matchup, weekData.week);
      if (!earliestKickoff || kickoff < earliestKickoff) {
        earliestKickoff = kickoff;
      }
    }
  }

  return earliestKickoff;
}

function isWeekZeroTeamLocked(team, now = new Date()) {
  const kickoff = getFirstGameKickoffForTeam(team);
  if (!kickoff) {
    return false;
  }
  return now >= kickoff;
}

function canUserPickWeekZeroTeam(team, email = currentUserEmail) {
  if (isCurrentUserCommissioner(email)) {
    return true;
  }
  return !isWeekZeroTeamLocked(team);
}

function formatLockLabel(week, lockValue) {
  if (!lockValue) {
    return '';
  }
  if (!isWeekZero(week)) {
    return lockValue;
  }

  const parsed = parseWeekZeroSelectionKey(lockValue);
  if (!parsed) {
    return lockValue;
  }
  return `${parsed.team} ${parsed.choice.toUpperCase()}`;
}

const week1Matchups = [
  { away: 'New England Patriots', home: 'Seattle Seahawks', homeLine: '-3.5', day: 'Wed', date: '9/9', time: '7:20 PM CT', notes: 'Wednesday Night Kickoff' },
  { away: 'San Francisco 49ers', home: 'Los Angeles Rams', homeLine: '-3.5', day: 'Thu', date: '9/10', time: '7:35 PM CT', notes: 'Game in Melbourne, AUS' },
  { away: 'Cleveland Browns', home: 'Jacksonville Jaguars', homeLine: '-8', day: 'Sun', date: '9/13', time: '12:00 PM CT' },
  { away: 'Tampa Bay Buccaneers', home: 'Cincinnati Bengals', homeLine: '-3.5', day: 'Sun', date: '9/13', time: '12:00 PM CT' },
  { away: 'Baltimore Ravens', home: 'Indianapolis Colts', homeLine: '+3.5', day: 'Sun', date: '9/13', time: '12:00 PM CT' },
  { away: 'Atlanta Falcons', home: 'Pittsburgh Steelers', homeLine: '-3.5', day: 'Sun', date: '9/13', time: '12:00 PM CT' },
  { away: 'Buffalo Bills', home: 'Houston Texans', homeLine: '+0.5', day: 'Sun', date: '9/13', time: '12:00 PM CT' },
  { away: 'Chicago Bears', home: 'Carolina Panthers', homeLine: '-2.5', day: 'Sun', date: '9/13', time: '12:00 PM CT' },
  { away: 'New York Jets', home: 'Tennessee Titans', homeLine: '-2.5', day: 'Sun', date: '9/13', time: '12:00 PM CT' },
  { away: 'New Orleans Saints', home: 'Detroit Lions', homeLine: '-7', day: 'Sun', date: '9/13', time: '12:00 PM CT' },
  { away: 'Arizona Cardinals', home: 'Los Angeles Chargers', homeLine: '-10.5', day: 'Sun', date: '9/13', time: '3:25 PM CT' },
  { away: 'Miami Dolphins', home: 'Las Vegas Raiders', homeLine: '-3.5', day: 'Sun', date: '9/13', time: '3:25 PM CT' },
  { away: 'Washington Commanders', home: 'Philadelphia Eagles', homeLine: '-4.5', day: 'Sun', date: '9/13', time: '3:25 PM CT' },
  { away: 'Green Bay Packers', home: 'Minnesota Vikings', homeLine: '-1', day: 'Sun', date: '9/13', time: '3:25 PM CT' },
  { away: 'Dallas Cowboys', home: 'New York Giants', homeLine: '-2.5', day: 'Sun', date: '9/13', time: '7:20 PM CT' },
  { away: 'Denver Broncos', home: 'Kansas City Chiefs', homeLine: '-3', day: 'Mon', date: '9/14', time: '7:15 PM CT' }
];

const week2Matchups = [
  { away: 'Detroit Lions', home: 'Buffalo Bills', homeLine: '-4.5', day: 'Thu', date: '9/17', time: '7:15 PM CT', notes: 'Amazon' },
  { away: 'Minnesota Vikings', home: 'Chicago Bears', homeLine: '-5.5', day: 'Sun', date: '9/20', time: '12:00 PM CT', notes: 'Fox' },
  { away: 'Philadelphia Eagles', home: 'Tennessee Titans', homeLine: '+7', day: 'Sun', date: '9/20', time: '12:00 PM CT', notes: 'Fox' },
  { away: 'Green Bay Packers', home: 'New York Jets', homeLine: '+4', day: 'Sun', date: '9/20', time: '12:00 PM CT', notes: 'Fox' },
  { away: 'Carolina Panthers', home: 'Atlanta Falcons', homeLine: '+2.5', day: 'Sun', date: '9/20', time: '12:00 PM CT', notes: 'Fox' },
  { away: 'New Orleans Saints', home: 'Baltimore Ravens', homeLine: '-8.5', day: 'Sun', date: '9/20', time: '12:00 PM CT', notes: 'CBS' },
  { away: 'Cincinnati Bengals', home: 'Houston Texans', homeLine: '-3', day: 'Sun', date: '9/20', time: '12:00 PM CT', notes: 'CBS' },
  { away: 'Cleveland Browns', home: 'Tampa Bay Buccaneers', homeLine: '-8.5', day: 'Sun', date: '9/20', time: '12:00 PM CT', notes: 'CBS' },
  { away: 'Pittsburgh Steelers', home: 'New England Patriots', homeLine: '-5.5', day: 'Sun', date: '9/20', time: '12:00 PM CT', notes: 'CBS' },
  { away: 'Las Vegas Raiders', home: 'Los Angeles Chargers', homeLine: '-7', day: 'Sun', date: '9/20', time: '3:05 PM CT', notes: 'CBS' },
  { away: 'Jacksonville Jaguars', home: 'Denver Broncos', homeLine: '-3', day: 'Sun', date: '9/20', time: '3:05 PM CT', notes: 'CBS' },
  { away: 'Washington Commanders', home: 'Dallas Cowboys', homeLine: '-4', day: 'Sun', date: '9/20', time: '3:25 PM CT', notes: 'Fox' },
  { away: 'Seattle Seahawks', home: 'Arizona Cardinals', homeLine: '+4', day: 'Sun', date: '9/20', time: '3:25 PM CT', notes: 'Fox' },
  { away: 'Miami Dolphins', home: 'San Francisco 49ers', homeLine: '-13.5', day: 'Sun', date: '9/20', time: '3:25 PM CT', notes: 'Fox' },
  { away: 'Indianapolis Colts', home: 'Kansas City Chiefs', homeLine: '-6.5', day: 'Sun', date: '9/20', time: '7:20 PM CT', notes: 'NBC' },
  { away: 'New York Giants', home: 'Los Angeles Rams', homeLine: '-7', day: 'Mon', date: '9/21', time: '7:15 PM CT', notes: 'ESPN/ABC' }
];

const week3Matchups = [
  { away: 'Atlanta Falcons', home: 'Green Bay Packers', homeLine: '-6.5', day: 'Thu', date: '9/24', time: '7:15 PM CT' },
  { away: 'Kansas City Chiefs', home: 'Miami Dolphins', homeLine: '+11.5', day: 'Sun', date: '9/27', time: '12:00 PM CT' },
  { away: 'Houston Texans', home: 'Indianapolis Colts', homeLine: '+2.5', day: 'Sun', date: '9/27', time: '12:00 PM CT' },
  { away: 'Tennessee Titans', home: 'New York Giants', homeLine: '-3', day: 'Sun', date: '9/27', time: '12:00 PM CT' },
  { away: 'New England Patriots', home: 'Jacksonville Jaguars', homeLine: '-3', day: 'Sun', date: '9/27', time: '12:00 PM CT' },
  { away: 'Cincinnati Bengals', home: 'Pittsburgh Steelers', homeLine: '+3.5', day: 'Sun', date: '9/27', time: '12:00 PM CT' },
  { away: 'Carolina Panthers', home: 'Cleveland Browns', homeLine: '+2.5', day: 'Sun', date: '9/27', time: '12:00 PM CT' },
  { away: 'New York Jets', home: 'Detroit Lions', homeLine: '-6.5', day: 'Sun', date: '9/27', time: '12:00 PM CT' },
  { away: 'Seattle Seahawks', home: 'Washington Commanders', homeLine: '+7', day: 'Sun', date: '9/27', time: '12:00 PM CT' },
  { away: 'Los Angeles Chargers', home: 'Buffalo Bills', homeLine: '-7', day: 'Sun', date: '9/27', time: '12:00 PM CT' },
  { away: 'Minnesota Vikings', home: 'Tampa Bay Buccaneers', homeLine: '+1.5', day: 'Sun', date: '9/27', time: '3:05 PM CT' },
  { away: 'Arizona Cardinals', home: 'San Francisco 49ers', homeLine: '-8.5', day: 'Sun', date: '9/27', time: '3:05 PM CT' },
  { away: 'Baltimore Ravens', home: 'Dallas Cowboys', homeLine: '+3', day: 'Sun', date: '9/27', time: '3:25 PM CT', notes: 'Rio De Janeiro' },
  { away: 'Las Vegas Raiders', home: 'New Orleans Saints', homeLine: '-3', day: 'Sun', date: '9/27', time: '3:25 PM CT' },
  { away: 'Los Angeles Rams', home: 'Denver Broncos', homeLine: '+2.5', day: 'Sun', date: '9/27', time: '7:20 PM CT' },
  { away: 'Philadelphia Eagles', home: 'Chicago Bears', homeLine: '+3.5', day: 'Mon', date: '9/28', time: '7:15 PM CT' }
];

const week4Matchups = [
  { away: 'Pittsburgh Steelers', home: 'Cleveland Browns', homeLine: '+2.5', day: 'Thu', date: '10/1', time: '7:15 PM CT' },
  { away: 'Indianapolis Colts', home: 'Washington Commanders', homeLine: '+3.5', day: 'Sun', date: '10/4', time: '8:30 AM CT', notes: 'London' },
  { away: 'Tennessee Titans', home: 'Baltimore Ravens', homeLine: '-11.5', day: 'Sun', date: '10/4', time: '12:00 PM CT' },
  { away: 'Arizona Cardinals', home: 'New York Giants', homeLine: '+1.5', day: 'Sun', date: '10/4', time: '12:00 PM CT' },
  { away: 'Jacksonville Jaguars', home: 'Cincinnati Bengals', homeLine: '+2.5', day: 'Sun', date: '10/4', time: '12:00 PM CT' },
  { away: 'New England Patriots', home: 'Buffalo Bills', homeLine: '-6.5', day: 'Sun', date: '10/4', time: '12:00 PM CT' },
  { away: 'Dallas Cowboys', home: 'Houston Texans', homeLine: '-2.5', day: 'Sun', date: '10/4', time: '12:00 PM CT' },
  { away: 'Los Angeles Rams', home: 'Philadelphia Eagles', homeLine: '+3', day: 'Sun', date: '10/4', time: '12:00 PM CT' },
  { away: 'Green Bay Packers', home: 'Tampa Bay Buccaneers', homeLine: '+4', day: 'Sun', date: '10/4', time: '12:00 PM CT' },
  { away: 'New York Jets', home: 'Chicago Bears', homeLine: '-3.5', day: 'Sun', date: '10/4', time: '12:00 PM CT' },
  { away: 'Miami Dolphins', home: 'Minnesota Vikings', homeLine: '-10.5', day: 'Sun', date: '10/4', time: '3:05 PM CT' },
  { away: 'Denver Broncos', home: 'San Francisco 49ers', homeLine: '-2.5', day: 'Sun', date: '10/4', time: '3:25 PM CT' },
  { away: 'Los Angeles Chargers', home: 'Seattle Seahawks', homeLine: '-7', day: 'Sun', date: '10/4', time: '3:25 PM CT' },
  { away: 'Kansas City Chiefs', home: 'Las Vegas Raiders', homeLine: '+4.5', day: 'Sun', date: '10/4', time: '3:25 PM CT' },
  { away: 'Detroit Lions', home: 'Carolina Panthers', homeLine: '+3.5', day: 'Sun', date: '10/4', time: '7:20 PM CT' },
  { away: 'Atlanta Falcons', home: 'New Orleans Saints', homeLine: '-3', day: 'Mon', date: '10/5', time: '7:15 PM CT' }
];

const week5Matchups = [
  { away: 'Tampa Bay Buccaneers', home: 'Dallas Cowboys', homeLine: '-8.5', day: 'Thu', date: '10/8', time: '7:15 PM CT' },
  { away: 'Philadelphia Eagles', home: 'Jacksonville Jaguars', homeLine: '-7.5', day: 'Sun', date: '10/11', time: '8:30 AM CT', notes: 'London' },
  { away: 'Las Vegas Raiders', home: 'New England Patriots', homeLine: '-3.5', day: 'Sun', date: '10/11', time: '12:00 PM CT' },
  { away: 'Houston Texans', home: 'Tennessee Titans', homeLine: '+7', day: 'Sun', date: '10/11', time: '12:00 PM CT' },
  { away: 'Cleveland Browns', home: 'New York Jets', homeLine: '-2.5', day: 'Sun', date: '10/11', time: '12:00 PM CT' },
  { away: 'Indianapolis Colts', home: 'Pittsburgh Steelers', homeLine: '-2.5', day: 'Sun', date: '10/11', time: '12:00 PM CT' },
  { away: 'Cincinnati Bengals', home: 'Miami Dolphins', homeLine: '+7', day: 'Sun', date: '10/11', time: '12:00 PM CT' },
  { away: 'Minnesota Vikings', home: 'New Orleans Saints', homeLine: '+2', day: 'Sun', date: '10/11', time: '12:00 PM CT' },
  { away: 'New York Giants', home: 'Washington Commanders', homeLine: '-3.5', day: 'Sun', date: '10/11', time: '12:00 PM CT' },
  { away: 'Denver Broncos', home: 'Los Angeles Chargers', homeLine: '+3.5', day: 'Sun', date: '10/11', time: '3:05 PM CT' },
  { away: 'Chicago Bears', home: 'Green Bay Packers', homeLine: '+3', day: 'Sun', date: '10/11', time: '3:25 PM CT' },
  { away: 'Detroit Lions', home: 'Arizona Cardinals', homeLine: '+5.5', day: 'Sun', date: '10/11', time: '3:25 PM CT' },
  { away: 'San Francisco 49ers', home: 'Seattle Seahawks', homeLine: '+4', day: 'Sun', date: '10/11', time: '3:25 PM CT' },
  { away: 'Baltimore Ravens', home: 'Atlanta Falcons', homeLine: '-3.5', day: 'Sun', date: '10/11', time: '7:20 PM CT' },
  { away: 'Buffalo Bills', home: 'Los Angeles Rams', homeLine: '-3', day: 'Mon', date: '10/12', time: '7:15 PM CT' }
];

const week6Matchups = [
  { away: 'Seattle Seahawks', home: 'Denver Broncos', homeLine: '+2.5', day: 'Thu', date: '10/15', time: '7:15 PM CT' },
  { away: 'Houston Texans', home: 'Jacksonville Jaguars', homeLine: '-2.5', day: 'Sun', date: '10/18', time: '8:30 AM CT', notes: 'London' },
  { away: 'New York Jets', home: 'New England Patriots', homeLine: '-7', day: 'Sun', date: '10/18', time: '12:00 PM CT' },
  { away: 'Pittsburgh Steelers', home: 'Tampa Bay Buccaneers', homeLine: '+2.5', day: 'Sun', date: '10/18', time: '12:00 PM CT' },
  { away: 'Carolina Panthers', home: 'Philadelphia Eagles', homeLine: '+1', day: 'Sun', date: '10/18', time: '12:00 PM CT' },
  { away: 'Chicago Bears', home: 'Atlanta Falcons', homeLine: '+1', day: 'Sun', date: '10/18', time: '12:00 PM CT' },
  { away: 'Tennessee Titans', home: 'Indianapolis Colts', homeLine: '-7', day: 'Sun', date: '10/18', time: '12:00 PM CT' },
  { away: 'New Orleans Saints', home: 'New York Giants', homeLine: '+1', day: 'Sun', date: '10/18', time: '12:00 PM CT' },
  { away: 'Baltimore Ravens', home: 'Cleveland Browns', homeLine: '+5.5', day: 'Sun', date: '10/18', time: '12:00 PM CT' },
  { away: 'Arizona Cardinals', home: 'Los Angeles Rams', homeLine: '-12.5', day: 'Sun', date: '10/18', time: '3:05 PM CT' },
  { away: 'Los Angeles Chargers', home: 'Kansas City Chiefs', homeLine: '-8.5', day: 'Sun', date: '10/18', time: '3:25 PM CT' },
  { away: 'Buffalo Bills', home: 'Las Vegas Raiders', homeLine: '+5.5', day: 'Sun', date: '10/18', time: '3:25 PM CT' },
  { away: 'Dallas Cowboys', home: 'Green Bay Packers', homeLine: '-1.5', day: 'Sun', date: '10/18', time: '7:20 PM CT' },
  { away: 'Washington Commanders', home: 'San Francisco 49ers', homeLine: '-7.5', day: 'Mon', date: '10/19', time: '7:15 PM CT' }
];

const week7Matchups = [
  { away: 'New England Patriots', home: 'Chicago Bears', homeLine: '-3', day: 'Thu', date: '10/22', time: '7:15 PM CT' },
  { away: 'Pittsburgh Steelers', home: 'New Orleans Saints', homeLine: '+3.5', day: 'Sun', date: '10/25', time: '8:30 AM CT', notes: 'Paris' },
  { away: 'Tampa Bay Buccaneers', home: 'Carolina Panthers', homeLine: '-3.5', day: 'Sun', date: '10/25', time: '12:00 PM CT' },
  { away: 'Miami Dolphins', home: 'New York Jets', homeLine: '-5', day: 'Sun', date: '10/25', time: '12:00 PM CT' },
  { away: 'Cleveland Browns', home: 'Tennessee Titans', homeLine: '+2', day: 'Sun', date: '10/25', time: '12:00 PM CT' },
  { away: 'New York Giants', home: 'Houston Texans', homeLine: '-10', day: 'Sun', date: '10/25', time: '12:00 PM CT' },
  { away: 'San Francisco 49ers', home: 'Atlanta Falcons', homeLine: '+3', day: 'Sun', date: '10/25', time: '12:00 PM CT' },
  { away: 'Indianapolis Colts', home: 'Minnesota Vikings', homeLine: '-6.5', day: 'Sun', date: '10/25', time: '12:00 PM CT' },
  { away: 'Cincinnati Bengals', home: 'Baltimore Ravens', homeLine: '+3', day: 'Sun', date: '10/25', time: '12:00 PM CT' },
  { away: 'Denver Broncos', home: 'Arizona Cardinals', homeLine: '+4', day: 'Sun', date: '10/25', time: '3:05 PM CT' },
  { away: 'Los Angeles Rams', home: 'Las Vegas Raiders', homeLine: '+4', day: 'Sun', date: '10/25', time: '3:25 PM CT' },
  { away: 'Green Bay Packers', home: 'Detroit Lions', homeLine: '-3', day: 'Sun', date: '10/25', time: '3:25 PM CT' },
  { away: 'Kansas City Chiefs', home: 'Seattle Seahawks', homeLine: '-2.5', day: 'Sun', date: '10/25', time: '7:20 PM CT' },
  { away: 'Dallas Cowboys', home: 'Philadelphia Eagles', homeLine: '+4.5', day: 'Mon', date: '10/26', time: '7:15 PM CT' }
];

const week8Matchups = [
  { away: 'Carolina Panthers', home: 'Green Bay Packers', homeLine: '-3.5', day: 'Thu', date: '10/29', time: '7:15 PM CT' },
  { away: 'Minnesota Vikings', home: 'Detroit Lions', homeLine: '-3.5', day: 'Sun', date: '11/1', time: '12:00 PM CT' },
  { away: 'Las Vegas Raiders', home: 'New York Jets', homeLine: '-1.5', day: 'Sun', date: '11/1', time: '12:00 PM CT' },
  { away: 'Arizona Cardinals', home: 'Dallas Cowboys', homeLine: '-7', day: 'Sun', date: '11/1', time: '12:00 PM CT' },
  { away: 'Atlanta Falcons', home: 'Tampa Bay Buccaneers', homeLine: '-2.5', day: 'Sun', date: '11/1', time: '12:00 PM CT' },
  { away: 'Baltimore Ravens', home: 'Buffalo Bills', homeLine: '-3', day: 'Sun', date: '11/1', time: '12:00 PM CT' },
  { away: 'Indianapolis Colts', home: 'Jacksonville Jaguars', homeLine: '-10.5', day: 'Sun', date: '11/1', time: '12:00 PM CT' },
  { away: 'Cleveland Browns', home: 'Pittsburgh Steelers', homeLine: '-3.5', day: 'Sun', date: '11/1', time: '12:00 PM CT' },
  { away: 'Tennessee Titans', home: 'Cincinnati Bengals', homeLine: '-11.5', day: 'Sun', date: '11/1', time: '12:00 PM CT' },
  { away: 'Los Angeles Chargers', home: 'Los Angeles Rams', homeLine: '-6.5', day: 'Sun', date: '11/1', time: '3:05 PM CT' },
  { away: 'Kansas City Chiefs', home: 'Denver Broncos', homeLine: '+1.5', day: 'Sun', date: '11/1', time: '3:25 PM CT' },
  { away: 'New England Patriots', home: 'Miami Dolphins', homeLine: '+7', day: 'Sun', date: '11/1', time: '3:25 PM CT' },
  { away: 'Philadelphia Eagles', home: 'Washington Commanders', homeLine: '-6', day: 'Sun', date: '11/1', time: '7:20 PM CT' },
  { away: 'Chicago Bears', home: 'Seattle Seahawks', homeLine: '-3', day: 'Mon', date: '11/2', time: '7:15 PM CT' }
];

const week9Matchups = [
  { away: 'Jacksonville Jaguars', home: 'Baltimore Ravens', homeLine: '+10', day: 'Thu', date: '11/5', time: '7:15 PM CT' },
  { away: 'Cincinnati Bengals', home: 'Atlanta Falcons', homeLine: '+3', day: 'Sun', date: '11/8', time: '8:30 AM CT', notes: 'Madrid' },
  { away: 'Cleveland Browns', home: 'New Orleans Saints', homeLine: '-3', day: 'Sun', date: '11/8', time: '12:00 PM CT' },
  { away: 'Detroit Lions', home: 'Miami Dolphins', homeLine: '+7', day: 'Sun', date: '11/8', time: '12:00 PM CT' },
  { away: 'Los Angeles Rams', home: 'Washington Commanders', homeLine: '+5.5', day: 'Sun', date: '11/8', time: '12:00 PM CT' },
  { away: 'Dallas Cowboys', home: 'Indianapolis Colts', homeLine: '+6', day: 'Sun', date: '11/8', time: '12:00 PM CT' },
  { away: 'New York Giants', home: 'Philadelphia Eagles', homeLine: '+3.5', day: 'Sun', date: '11/8', time: '12:00 PM CT' },
  { away: 'New York Jets', home: 'Kansas City Chiefs', homeLine: '-9.5', day: 'Sun', date: '11/8', time: '12:00 PM CT' },
  { away: 'Denver Broncos', home: 'Carolina Panthers', homeLine: '+3', day: 'Sun', date: '11/8', time: '12:00 PM CT' },
  { away: 'Houston Texans', home: 'Los Angeles Chargers', homeLine: '+4.5', day: 'Sun', date: '11/8', time: '3:05 PM CT' },
  { away: 'Las Vegas Raiders', home: 'San Francisco 49ers', homeLine: '-10', day: 'Sun', date: '11/8', time: '3:05 PM CT' },
  { away: 'Green Bay Packers', home: 'New England Patriots', homeLine: '-3', day: 'Sun', date: '11/8', time: '3:25 PM CT' },
  { away: 'Arizona Cardinals', home: 'Seattle Seahawks', homeLine: '-12.5', day: 'Sun', date: '11/8', time: '3:25 PM CT' },
  { away: 'Tampa Bay Buccaneers', home: 'Chicago Bears', homeLine: '-3', day: 'Sun', date: '11/8', time: '7:20 PM CT' },
  { away: 'Buffalo Bills', home: 'Minnesota Vikings', homeLine: '+3', day: 'Mon', date: '11/9', time: '7:15 PM CT' }
];

const week10Matchups = [
  { away: 'Washington Commanders', home: 'New York Giants', homeLine: '-2.5', day: 'Thu', date: '11/12', time: '7:15 PM CT' },
  { away: 'New England Patriots', home: 'Detroit Lions', homeLine: '-2.5', day: 'Sun', date: '11/15', time: '8:30 AM CT', notes: 'Munich, Germany' },
  { away: 'Buffalo Bills', home: 'New York Jets', homeLine: '+7.5', day: 'Sun', date: '11/15', time: '12:00 PM CT' },
  { away: 'Miami Dolphins', home: 'Indianapolis Colts', homeLine: '-4', day: 'Sun', date: '11/15', time: '12:00 PM CT' },
  { away: 'Kansas City Chiefs', home: 'Atlanta Falcons', homeLine: '+3.5', day: 'Sun', date: '11/15', time: '12:00 PM CT' },
  { away: 'Minnesota Vikings', home: 'Green Bay Packers', homeLine: '-3.5', day: 'Sun', date: '11/15', time: '12:00 PM CT' },
  { away: 'Jacksonville Jaguars', home: 'Tennessee Titans', homeLine: '+10.5', day: 'Sun', date: '11/15', time: '12:00 PM CT' },
  { away: 'Houston Texans', home: 'Cleveland Browns', homeLine: '+4.5', day: 'Sun', date: '11/15', time: '12:00 PM CT' },
  { away: 'Carolina Panthers', home: 'New Orleans Saints', homeLine: '-2.5', day: 'Sun', date: '11/15', time: '12:00 PM CT' },
  { away: 'Los Angeles Rams', home: 'Arizona Cardinals', homeLine: '+9', day: 'Sun', date: '11/15', time: '3:05 PM CT' },
  { away: 'Seattle Seahawks', home: 'Las Vegas Raiders', homeLine: '+6.5', day: 'Sun', date: '11/15', time: '3:05 PM CT' },
  { away: 'San Francisco 49ers', home: 'Dallas Cowboys', homeLine: '+4.5', day: 'Sun', date: '11/15', time: '3:25 PM CT' },
  { away: 'Pittsburgh Steelers', home: 'Cincinnati Bengals', homeLine: '-3.5', day: 'Sun', date: '11/15', time: '7:20 PM CT' },
  { away: 'Los Angeles Chargers', home: 'Baltimore Ravens', homeLine: '-4', day: 'Mon', date: '11/16', time: '7:15 PM CT' }
];

const week11Matchups = [
  { away: 'Indianapolis Colts', home: 'Houston Texans', homeLine: '-13.5', day: 'Thu', date: '11/19', time: '7:15 PM CT' },
  { away: 'Arizona Cardinals', home: 'Kansas City Chiefs', homeLine: '-16.5', day: 'Sun', date: '11/22', time: '12:00 PM CT' },
  { away: 'Tampa Bay Buccaneers', home: 'Detroit Lions', homeLine: '-6.5', day: 'Sun', date: '11/22', time: '12:00 PM CT' },
  { away: 'Jacksonville Jaguars', home: 'New York Giants', homeLine: '+5.5', day: 'Sun', date: '11/22', time: '12:00 PM CT' },
  { away: 'Miami Dolphins', home: 'Buffalo Bills', homeLine: '-16.5', day: 'Sun', date: '11/22', time: '12:00 PM CT' },
  { away: 'Tennessee Titans', home: 'Dallas Cowboys', homeLine: '-8', day: 'Sun', date: '11/22', time: '12:00 PM CT' },
  { away: 'Baltimore Ravens', home: 'Carolina Panthers', homeLine: '-2.5', day: 'Sun', date: '11/22', time: '12:00 PM CT' },
  { away: 'New Orleans Saints', home: 'Chicago Bears', homeLine: '-11.5', day: 'Sun', date: '11/22', time: '12:00 PM CT' },
  { away: 'New York Jets', home: 'Los Angeles Chargers', homeLine: '-3.5', day: 'Sun', date: '11/22', time: '3:05 PM CT' },
  { away: 'Pittsburgh Steelers', home: 'Philadelphia Eagles', homeLine: '+4.5', day: 'Sun', date: '11/22', time: '3:25 PM CT' },
  { away: 'Las Vegas Raiders', home: 'Denver Broncos', homeLine: '-10', day: 'Sun', date: '11/22', time: '3:25 PM CT' },
  { away: 'Minnesota Vikings', home: 'San Francisco 49ers', homeLine: '-3', day: 'Sun', date: '11/22', time: '7:20 PM CT', notes: 'Mexico City' },
  { away: 'Cincinnati Bengals', home: 'Washington Commanders', homeLine: '+5.5', day: 'Mon', date: '11/23', time: '7:15 PM CT' }
];

const week12Matchups = [
  { away: 'Green Bay Packers', home: 'Los Angeles Rams', homeLine: '-2.5', day: 'Wed', date: '11/25', time: '7:00 PM CT', notes: 'Thanksgiving Eve' },
  { away: 'Chicago Bears', home: 'Detroit Lions', homeLine: '+2.5', day: 'Thu', date: '11/26', time: '12:00 PM CT', notes: 'Thanksgiving' },
  { away: 'Philadelphia Eagles', home: 'Dallas Cowboys', homeLine: '-8.5', day: 'Thu', date: '11/26', time: '3:30 PM CT', notes: 'Thanksgiving' },
  { away: 'Kansas City Chiefs', home: 'Buffalo Bills', homeLine: '-3', day: 'Thu', date: '11/26', time: '7:20 PM CT', notes: 'Thanksgiving' },
  { away: 'Denver Broncos', home: 'Pittsburgh Steelers', homeLine: '+2.5', day: 'Fri', date: '11/27', time: '2:00 PM CT', notes: 'Black Friday' },
  { away: 'Baltimore Ravens', home: 'Houston Texans', homeLine: '-6.5', day: 'Sun', date: '11/29', time: '12:00 PM CT' },
  { away: 'New Orleans Saints', home: 'Cincinnati Bengals', homeLine: '-10', day: 'Sun', date: '11/29', time: '12:00 PM CT' },
  { away: 'New York Jets', home: 'Miami Dolphins', homeLine: '+3.5', day: 'Sun', date: '11/29', time: '12:00 PM CT' },
  { away: 'Atlanta Falcons', home: 'Minnesota Vikings', homeLine: '-7', day: 'Sun', date: '11/29', time: '12:00 PM CT' },
  { away: 'New York Giants', home: 'Indianapolis Colts', homeLine: '+6.5', day: 'Sun', date: '11/29', time: '12:00 PM CT' },
  { away: 'Las Vegas Raiders', home: 'Cleveland Browns', homeLine: '-4.5', day: 'Sun', date: '11/29', time: '12:00 PM CT' },
  { away: 'Tennessee Titans', home: 'Jacksonville Jaguars', homeLine: '-14.5', day: 'Sun', date: '11/29', time: '3:05 PM CT' },
  { away: 'Washington Commanders', home: 'Arizona Cardinals', homeLine: '+7.5', day: 'Sun', date: '11/29', time: '3:25 PM CT' },
  { away: 'Seattle Seahawks', home: 'San Francisco 49ers', homeLine: '-3', day: 'Sun', date: '11/29', time: '3:25 PM CT' },
  { away: 'New England Patriots', home: 'Los Angeles Chargers', homeLine: '-1.5', day: 'Sun', date: '11/29', time: '7:20 PM CT' },
  { away: 'Carolina Panthers', home: 'Tampa Bay Buccaneers', homeLine: '-3', day: 'Mon', date: '11/30', time: '7:15 PM CT' }
];

const week13Matchups = [
  { away: 'Kansas City Chiefs', home: 'Los Angeles Rams', homeLine: '+2.5', day: 'Thu', date: '12/3', time: '7:15 PM CT' },
  { away: 'Detroit Lions', home: 'Atlanta Falcons', homeLine: '+5.5', day: 'Sun', date: '12/6', time: '12:00 PM CT' },
  { away: 'Los Angeles Chargers', home: 'Tampa Bay Buccaneers', homeLine: '-7', day: 'Sun', date: '12/6', time: '12:00 PM CT' },
  { away: 'Washington Commanders', home: 'Tennessee Titans', homeLine: '+5.5', day: 'Sun', date: '12/6', time: '12:00 PM CT' },
  { away: 'Cincinnati Bengals', home: 'Cleveland Browns', homeLine: '+7', day: 'Sun', date: '12/6', time: '12:00 PM CT' },
  { away: 'San Francisco 49ers', home: 'New York Giants', homeLine: '+5.5', day: 'Sun', date: '12/6', time: '12:00 PM CT' },
  { away: 'Green Bay Packers', home: 'New Orleans Saints', homeLine: '+7', day: 'Sun', date: '12/6', time: '12:00 PM CT' },
  { away: 'Jacksonville Jaguars', home: 'Chicago Bears', homeLine: '-3.5', day: 'Sun', date: '12/6', time: '12:00 PM CT' },
  { away: 'Philadelphia Eagles', home: 'Arizona Cardinals', homeLine: '+4.5', day: 'Sun', date: '12/6', time: '3:05 PM CT' },
  { away: 'Miami Dolphins', home: 'Denver Broncos', homeLine: '-16.5', day: 'Sun', date: '12/6', time: '3:05 PM CT' },
  { away: 'Carolina Panthers', home: 'Minnesota Vikings', homeLine: '-6.5', day: 'Sun', date: '12/6', time: '3:25 PM CT' },
  { away: 'Buffalo Bills', home: 'New England Patriots', homeLine: '+10', day: 'Sun', date: '12/6', time: '3:25 PM CT' },
  { away: 'Houston Texans', home: 'Pittsburgh Steelers', homeLine: '+2.5', day: 'Sun', date: '12/6', time: '7:20 PM CT' },
  { away: 'Dallas Cowboys', home: 'Seattle Seahawks', homeLine: '-6.5', day: 'Mon', date: '12/7', time: '7:15 PM CT' }
];

const week14Matchups = [
  { away: 'Minnesota Vikings', home: 'New England Patriots', homeLine: '-4.5', day: 'Thu', date: '12/10', time: '7:15 PM CT' },
  { away: 'Denver Broncos', home: 'New York Jets', homeLine: '+5.5', day: 'Sun', date: '12/13', time: '12:00 PM CT' },
  { away: 'Atlanta Falcons', home: 'Cleveland Browns', homeLine: '-3.5', day: 'Sun', date: '12/13', time: '12:00 PM CT' },
  { away: 'Chicago Bears', home: 'Miami Dolphins', homeLine: '+16.5', day: 'Sun', date: '12/13', time: '12:00 PM CT' },
  { away: 'Houston Texans', home: 'Washington Commanders', homeLine: '+2.5', day: 'Sun', date: '12/13', time: '12:00 PM CT' },
  { away: 'New Orleans Saints', home: 'Carolina Panthers', homeLine: '-5.5', day: 'Sun', date: '12/13', time: '12:00 PM CT' },
  { away: 'Indianapolis Colts', home: 'Philadelphia Eagles', homeLine: '-3', day: 'Sun', date: '12/13', time: '12:00 PM CT' },
  { away: 'Tampa Bay Buccaneers', home: 'Baltimore Ravens', homeLine: '-2.5', day: 'Sun', date: '12/13', time: '12:00 PM CT' },
  { away: 'Tennessee Titans', home: 'Detroit Lions', homeLine: '-9.5', day: 'Sun', date: '12/13', time: '12:00 PM CT' },
  { away: 'Los Angeles Chargers', home: 'Las Vegas Raiders', homeLine: '-3', day: 'Sun', date: '12/13', time: '3:05 PM CT' },
  { away: 'Kansas City Chiefs', home: 'Cincinnati Bengals', homeLine: '+3', day: 'Sun', date: '12/13', time: '3:25 PM CT' },
  { away: 'Los Angeles Rams', home: 'San Francisco 49ers', homeLine: '-5.5', day: 'Sun', date: '12/13', time: '3:25 PM CT' },
  { away: 'New York Giants', home: 'Seattle Seahawks', homeLine: '-7', day: 'Sun', date: '12/13', time: '3:25 PM CT' },
  { away: 'Buffalo Bills', home: 'Green Bay Packers', homeLine: '+2.5', day: 'Sun', date: '12/13', time: '7:20 PM CT' },
  { away: 'Pittsburgh Steelers', home: 'Jacksonville Jaguars', homeLine: '-6.5', day: 'Mon', date: '12/14', time: '7:15 PM CT' }
];

const week15Matchups = [
  { away: 'San Francisco 49ers', home: 'Los Angeles Chargers', homeLine: '+10.5', day: 'Thu', date: '12/17', time: '7:15 PM CT' },
  { away: 'Seattle Seahawks', home: 'Philadelphia Eagles', homeLine: '+10.5', day: 'Sat', date: '12/19', time: '4:00 PM CT' },
  { away: 'Chicago Bears', home: 'Buffalo Bills', homeLine: '+2.5', day: 'Sat', date: '12/19', time: '7:20 PM CT' },
  { away: 'Jacksonville Jaguars', home: 'Houston Texans', homeLine: '+3.5', day: 'Sun', date: '12/20', time: '12:00 PM CT' },
  { away: 'Baltimore Ravens', home: 'Pittsburgh Steelers', homeLine: '-2.5', day: 'Sun', date: '12/20', time: '12:00 PM CT' },
  { away: 'Cleveland Browns', home: 'New York Giants', homeLine: '-3', day: 'Sun', date: '12/20', time: '12:00 PM CT' },
  { away: 'Indianapolis Colts', home: 'Tennessee Titans', homeLine: '-1', day: 'Sun', date: '12/20', time: '12:00 PM CT' },
  { away: 'Miami Dolphins', home: 'Green Bay Packers', homeLine: '-13.5', day: 'Sun', date: '12/20', time: '12:00 PM CT' },
  { away: 'New Orleans Saints', home: 'Tampa Bay Buccaneers', homeLine: '-6.5', day: 'Sun', date: '12/20', time: '12:00 PM CT' },
  { away: 'Cincinnati Bengals', home: 'Carolina Panthers', homeLine: '+3.5', day: 'Sun', date: '12/20', time: '12:00 PM CT' },
  { away: 'Atlanta Falcons', home: 'Washington Commanders', homeLine: '-5.5', day: 'Sun', date: '12/20', time: '12:00 PM CT' },
  { away: 'New York Jets', home: 'Arizona Cardinals', homeLine: '+3.5', day: 'Sun', date: '12/20', time: '3:05 PM CT' },
  { away: 'Dallas Cowboys', home: 'Los Angeles Rams', homeLine: '-3.5', day: 'Sun', date: '12/20', time: '3:25 PM CT' },
  { away: 'Denver Broncos', home: 'Las Vegas Raiders', homeLine: '+4.5', day: 'Sun', date: '12/20', time: '3:25 PM CT' },
  { away: 'Detroit Lions', home: 'Minnesota Vikings', homeLine: '-4.5', day: 'Sun', date: '12/20', time: '7:20 PM CT' },
  { away: 'New England Patriots', home: 'Kansas City Chiefs', homeLine: '-10.5', day: 'Mon', date: '12/21', time: '7:15 PM CT' }
];

const week16Matchups = [
  { away: 'Houston Texans', home: 'Philadelphia Eagles', homeLine: '+7', day: 'Thu', date: '12/24', time: '7:00 PM CT' },
  { away: 'Green Bay Packers', home: 'Chicago Bears', homeLine: '-3.5', day: 'Fri', date: '12/25', time: '12:00 PM CT' },
  { away: 'Buffalo Bills', home: 'Denver Broncos', homeLine: '+3', day: 'Fri', date: '12/25', time: '3:30 PM CT' },
  { away: 'Los Angeles Rams', home: 'Seattle Seahawks', homeLine: '-3.5', day: 'Fri', date: '12/25', time: '7:15 PM CT' },
  { away: 'Cincinnati Bengals', home: 'Indianapolis Colts', homeLine: '+7', day: 'Sat', date: '12/26', time: '3:25 PM CT' },
  { away: 'Washington Commanders', home: 'Minnesota Vikings', homeLine: '-7', day: 'Sat', date: '12/26', time: '12:00 PM CT' },
  { away: 'Tampa Bay Buccaneers', home: 'Atlanta Falcons', homeLine: '+3', day: 'Sun', date: '12/27', time: '12:00 PM CT' },
  { away: 'Carolina Panthers', home: 'Pittsburgh Steelers', homeLine: '+3', day: 'Sun', date: '12/27', time: '12:00 PM CT' },
  { away: 'Arizona Cardinals', home: 'New Orleans Saints', homeLine: '-6.5', day: 'Sun', date: '12/27', time: '12:00 PM CT' },
  { away: 'Cleveland Browns', home: 'Baltimore Ravens', homeLine: '-3', day: 'Sun', date: '12/27', time: '12:00 PM CT' },
  { away: 'Los Angeles Chargers', home: 'Miami Dolphins', homeLine: '+3.5', day: 'Sun', date: '12/27', time: '12:00 PM CT' },
  { away: 'New England Patriots', home: 'New York Jets', homeLine: '-2', day: 'Sun', date: '12/27', time: '12:00 PM CT' },
  { away: 'Tennessee Titans', home: 'Las Vegas Raiders', homeLine: '-2.5', day: 'Sun', date: '12/27', time: '3:05 PM CT' },
  { away: 'San Francisco 49ers', home: 'Kansas City Chiefs', homeLine: '+3', day: 'Sun', date: '12/27', time: '3:25 PM CT' },
  { away: 'Jacksonville Jaguars', home: 'Dallas Cowboys', homeLine: '+3.5', day: 'Sun', date: '12/27', time: '7:20 PM CT' },
  { away: 'New York Giants', home: 'Detroit Lions', homeLine: '-5.5', day: 'Mon', date: '12/28', time: '7:15 PM CT' }
];

const week17Matchups = [
  { away: 'Baltimore Ravens', home: 'Cincinnati Bengals', homeLine: 'OFF', day: 'Thu', date: '12/31', time: '7:15 PM CT' },
  { away: 'TBA', home: 'TBA', homeLine: 'OFF', day: 'Sat', date: '1/2', time: '3:30 PM CT' },
  { away: 'TBA', home: 'TBA', homeLine: 'OFF', day: 'Sat', date: '1/2', time: '7:00 PM CT' },
  { away: 'Los Angeles Rams', home: 'Tampa Bay Buccaneers', homeLine: 'OFF', day: 'Sun', date: '1/3', time: 'TBD' },
  { away: 'Denver Broncos', home: 'New England Patriots', homeLine: 'OFF', day: 'Sun', date: '1/3', time: 'TBD' },
  { away: 'Kansas City Chiefs', home: 'Los Angeles Chargers', homeLine: 'OFF', day: 'Sun', date: '1/3', time: 'TBD' },
  { away: 'Washington Commanders', home: 'Jacksonville Jaguars', homeLine: 'OFF', day: 'Sun', date: '1/3', time: 'TBD' },
  { away: 'Buffalo Bills', home: 'Miami Dolphins', homeLine: 'OFF', day: 'Sun', date: '1/3', time: '12:00 PM CT' },
  { away: 'Pittsburgh Steelers', home: 'Tennessee Titans', homeLine: 'OFF', day: 'Sun', date: '1/3', time: '12:00 PM CT' },
  { away: 'Minnesota Vikings', home: 'New York Jets', homeLine: 'OFF', day: 'Sun', date: '1/3', time: '12:00 PM CT' },
  { away: 'New Orleans Saints', home: 'Atlanta Falcons', homeLine: 'OFF', day: 'Sun', date: '1/3', time: '12:00 PM CT' },
  { away: 'Seattle Seahawks', home: 'Carolina Panthers', homeLine: 'OFF', day: 'Sun', date: '1/3', time: '12:00 PM CT' },
  { away: 'Indianapolis Colts', home: 'Cleveland Browns', homeLine: 'OFF', day: 'Sun', date: '1/3', time: '12:00 PM CT' },
  { away: 'New York Giants', home: 'Dallas Cowboys', homeLine: 'OFF', day: 'Sun', date: '1/3', time: '12:00 PM CT' },
  { away: 'Las Vegas Raiders', home: 'Arizona Cardinals', homeLine: 'OFF', day: 'Sun', date: '1/3', time: '3:05 PM CT' },
  { away: 'Detroit Lions', home: 'Chicago Bears', homeLine: 'OFF', day: 'Sun', date: '1/3', time: '3:25 PM CT' },
  { away: 'Philadelphia Eagles', home: 'San Francisco 49ers', homeLine: 'OFF', day: 'Sun', date: '1/3', time: '7:20 PM CT' },
  { away: 'Houston Texans', home: 'Green Bay Packers', homeLine: 'OFF', day: 'Mon', date: '1/4', time: '7:15 PM CT' }
];

const week18Matchups = [
  { away: 'TBA', home: 'TBA', homeLine: 'OFF', day: 'Sat', date: '1/9', time: '12:00 PM CT' },
  { away: 'TBA', home: 'TBA', homeLine: 'OFF', day: 'Sat', date: '1/9', time: '3:30 PM CT' },
  { away: 'TBA', home: 'TBA', homeLine: 'OFF', day: 'Sat', date: '1/9', time: '7:00 PM CT' },
  { away: 'New York Jets', home: 'Buffalo Bills', homeLine: 'OFF', day: 'Sun', date: '1/10', time: 'TBD' },
  { away: 'Jacksonville Jaguars', home: 'Indianapolis Colts', homeLine: 'OFF', day: 'Sun', date: '1/10', time: 'TBD' },
  { away: 'Las Vegas Raiders', home: 'Kansas City Chiefs', homeLine: 'OFF', day: 'Sun', date: '1/10', time: 'TBD' },
  { away: 'Tennessee Titans', home: 'Houston Texans', homeLine: 'OFF', day: 'Sun', date: '1/10', time: 'TBD' },
  { away: 'Los Angeles Chargers', home: 'Denver Broncos', homeLine: 'OFF', day: 'Sun', date: '1/10', time: 'TBD' },
  { away: 'Miami Dolphins', home: 'New England Patriots', homeLine: 'OFF', day: 'Sun', date: '1/10', time: 'TBD' },
  { away: 'Cleveland Browns', home: 'Cincinnati Bengals', homeLine: 'OFF', day: 'Sun', date: '1/10', time: 'TBD' },
  { away: 'Pittsburgh Steelers', home: 'Baltimore Ravens', homeLine: 'OFF', day: 'Sun', date: '1/10', time: 'TBD' },
  { away: 'Chicago Bears', home: 'Minnesota Vikings', homeLine: 'OFF', day: 'Sun', date: '1/10', time: 'TBD' },
  { away: 'Detroit Lions', home: 'Green Bay Packers', homeLine: 'OFF', day: 'Sun', date: '1/10', time: 'TBD' },
  { away: 'Dallas Cowboys', home: 'Washington Commanders', homeLine: 'OFF', day: 'Sun', date: '1/10', time: 'TBD' },
  { away: 'Tampa Bay Buccaneers', home: 'New Orleans Saints', homeLine: 'OFF', day: 'Sun', date: '1/10', time: 'TBD' },
  { away: 'Philadelphia Eagles', home: 'New York Giants', homeLine: 'OFF', day: 'Sun', date: '1/10', time: 'TBD' },
  { away: 'Seattle Seahawks', home: 'Los Angeles Rams', homeLine: 'OFF', day: 'Sun', date: '1/10', time: 'TBD' },
  { away: 'Atlanta Falcons', home: 'Carolina Panthers', homeLine: 'OFF', day: 'Sun', date: '1/10', time: 'TBD' },
  { away: 'San Francisco 49ers', home: 'Arizona Cardinals', homeLine: 'OFF', day: 'Sun', date: '1/10', time: 'TBD' },
  { away: 'TBA', home: 'TBA', homeLine: 'OFF', day: 'Sun', date: '1/10', time: '7:20 PM CT', notes: "Teams for Week 18 primetime won't be announced until January." }
];

function formatSpread(value) {
  const formatted = value.toFixed(1).replace('.0', '');
  return value >= 0 ? `+${formatted}` : `${formatted}`;
}

function invertLine(line) {
  if (line === 'OFF') {
    return 'OFF';
  }
  return line.startsWith('-') ? `+${line.slice(1)}` : `-${line.replace('+', '')}`;
}

function updateSiteStatusBar() {
  if (!siteStatusBar) {
    return;
  }

  const now = new Date();
  const currentWeek = getCurrentContestWeek(now);
  const dateFormatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
  const timeFormatter = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
  siteStatusBar.textContent = `Week ${currentWeek} - ${dateFormatter.format(now)} • ${timeFormatter.format(now)}`;
}

function startLiveClock() {
  updateSiteStatusBar();
  setInterval(updateSiteStatusBar, 1000);
}

function getMatchupSortValue(matchup) {
  const dayOrder = { Wed: 1, Thu: 2, Fri: 3, Sat: 4, Sun: 5, Mon: 6, Tue: 7 };
  const dayValue = dayOrder[matchup.day] ?? 99;
  const timeValue = matchup.time || '00:00 PM CT';
  const parsedTime = parseClockTime(timeValue);
  const numericTime = parsedTime ? parsedTime.hours * 60 + parsedTime.minutes : 0;
  return [dayValue, numericTime, timeValue];
}

function parseClockTime(timeLabel) {
  const match = String(timeLabel || '').match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
  if (!match) {
    return null;
  }

  let hours = Number(match[1]);
  const minutes = Number(match[2] || 0);
  const meridiem = match[3].toUpperCase();

  if (meridiem === 'PM' && hours < 12) {
    hours += 12;
  }
  if (meridiem === 'AM' && hours === 12) {
    hours = 0;
  }

  return { hours, minutes };
}

function getTimeZoneOffsetMinutes(date, timeZone) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  const parts = formatter.formatToParts(date).reduce((acc, part) => {
    if (part.type !== 'literal') {
      acc[part.type] = part.value;
    }
    return acc;
  }, {});

  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second)
  );

  return (asUtc - date.getTime()) / 60000;
}

function createDateFromTimeZoneWallClock(year, month, day, hour, minute, timeZone) {
  const utcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
  const offsetMinutes = getTimeZoneOffsetMinutes(utcGuess, timeZone);
  return new Date(utcGuess.getTime() - offsetMinutes * 60000);
}

function getMatchupDateLabel(matchup, week) {
  if (matchup?.date) {
    return matchup.date;
  }

  const kickoff = getMatchupKickoffDate(matchup, week);
  const month = kickoff.getMonth() + 1;
  const day = kickoff.getDate();
  return `${month}/${day}`;
}

function getLocalKickoffLabel(matchup, week) {
  if (!matchup?.time || matchup.time === 'TBD') {
    const fallbackDate = getMatchupDateLabel(matchup, week);
    return `${matchup.day || 'TBD'} ${fallbackDate} • Time TBD`;
  }

  const parsedTime = parseClockTime(matchup.time);
  if (!parsedTime) {
    const fallbackDate = getMatchupDateLabel(matchup, week);
    return `${matchup.day || 'TBD'} ${fallbackDate} • ${matchup.time}`;
  }

  const dateLabel = getMatchupDateLabel(matchup, week);
  const [monthString, dayString] = String(dateLabel).split('/');
  const month = Number(monthString);
  const day = Number(dayString);
  const year = new Date().getFullYear();

  if (!Number.isFinite(month) || !Number.isFinite(day)) {
    return `${matchup.day || 'TBD'} ${dateLabel} • ${matchup.time}`;
  }

  const kickoffInstant = createDateFromTimeZoneWallClock(
    year,
    month,
    day,
    parsedTime.hours,
    parsedTime.minutes,
    'America/Chicago'
  );

  const localDate = new Intl.DateTimeFormat(undefined, {
    month: 'numeric',
    day: 'numeric'
  }).format(kickoffInstant);

  const localTime = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZoneName: 'short'
  }).format(kickoffInstant);

  return `${matchup.day || 'TBD'} ${localDate} • ${localTime}`;
}

function getCurrentContestWeek(date = new Date()) {
  return 16;
}

function loadPicks() {
  try {
    return JSON.parse(localStorage.getItem('super7-picks') || '[]');
  } catch {
    return [];
  }
}

function savePicks() {
  localStorage.setItem('super7-picks', JSON.stringify(myPicks));
}

function clearAllSavedPicks() {
  myPicks = [];
  superLocks = {};
  joinedContests = [];
  localStorage.removeItem('super7-picks');
  localStorage.removeItem('super7-super-locks');
  localStorage.removeItem('super7-joined-contests');
  localStorage.removeItem('super7-standings-users');
  savePicks();
  saveSuperLocks();
  saveJoinedContests();
  saveStandingsUsers([]);
  syncCurrentUserStandingsRow();
}

function loadSuperLocks() {
  try {
    return JSON.parse(localStorage.getItem('super7-super-locks') || '{}');
  } catch {
    return {};
  }
}

function saveSuperLocks() {
  localStorage.setItem('super7-super-locks', JSON.stringify(superLocks));
}

function loadJoinedContests() {
  try {
    return JSON.parse(localStorage.getItem('super7-joined-contests') || '[]');
  } catch {
    return [];
  }
}

function saveJoinedContests() {
  localStorage.setItem('super7-joined-contests', JSON.stringify(joinedContests));
}

function joinContest(contestId) {
  if (!joinedContests.includes(contestId)) {
    joinedContests.push(contestId);
    saveJoinedContests();
    syncCurrentUserStandingsRow();
  }
}

function ensureDefaultContestJoined() {
  if (!joinedContests.includes('super7')) {
    joinedContests.push('super7');
    saveJoinedContests();
  }
}

function isContestJoined(contestId) {
  return joinedContests.includes(contestId);
}

function loadTestScores() {
  const seededScores = {
    '1|New England Patriots@Seattle Seahawks': {
      awayScore: 10,
      homeScore: 13
    },
    '1|San Francisco 49ers@Los Angeles Rams': {
      awayScore: 27,
      homeScore: 7
    },
    '1|Miami Dolphins@Las Vegas Raiders': {
      awayScore: 13,
      homeScore: 27
    },
    '1|Tampa Bay Buccaneers@Cincinnati Bengals': {
      awayScore: 27,
      homeScore: 33
    },
    '1|New Orleans Saints@Detroit Lions': {
      awayScore: 30,
      homeScore: 31
    },
    '1|New York Jets@Tennessee Titans': {
      awayScore: 23,
      homeScore: 10
    },
    '1|Baltimore Ravens@Indianapolis Colts': {
      awayScore: 41,
      homeScore: 23
    },
    '1|Atlanta Falcons@Pittsburgh Steelers': {
      awayScore: 13,
      homeScore: 20
    },
    '1|Chicago Bears@Carolina Panthers': {
      awayScore: 59,
      homeScore: 37
    },
    '1|Cleveland Browns@Jacksonville Jaguars': {
      awayScore: 10,
      homeScore: 34
    },
    '1|Buffalo Bills@Houston Texans': {
      awayScore: 36,
      homeScore: 31
    },
    '1|Green Bay Packers@Minnesota Vikings': {
      awayScore: 22,
      homeScore: 39
    },
    '1|Washington Commanders@Philadelphia Eagles': {
      awayScore: 22,
      homeScore: 24
    },
    '1|Arizona Cardinals@Los Angeles Chargers': {
      awayScore: 26,
      homeScore: 14
    },
    '1|Dallas Cowboys@New York Giants': {
      awayScore: 20,
      homeScore: 28
    },
    '1|Denver Broncos@Kansas City Chiefs': {
      awayScore: 10,
      homeScore: 31
    },
    '2|Detroit Lions@Buffalo Bills': {
      awayScore: 31,
      homeScore: 41
    },
    '2|Minnesota Vikings@Chicago Bears': {
      awayScore: 9,
      homeScore: 3
    },
    '2|Philadelphia Eagles@Tennessee Titans': {
      awayScore: 24,
      homeScore: 20
    },
    '2|Green Bay Packers@New York Jets': {
      awayScore: 20,
      homeScore: 17
    },
    '2|Carolina Panthers@Atlanta Falcons': {
      awayScore: 34,
      homeScore: 3
    },
    '2|New Orleans Saints@Baltimore Ravens': {
      awayScore: 24,
      homeScore: 17
    },
    '2|Cincinnati Bengals@Houston Texans': {
      awayScore: 20,
      homeScore: 6
    },
    '2|Cleveland Browns@Tampa Bay Buccaneers': {
      awayScore: 23,
      homeScore: 19
    },
    '2|Pittsburgh Steelers@New England Patriots': {
      awayScore: 3,
      homeScore: 20
    },
    '2|Las Vegas Raiders@Los Angeles Chargers': {
      awayScore: 26,
      homeScore: 14
    },
    '2|Jacksonville Jaguars@Denver Broncos': {
      awayScore: 13,
      homeScore: 20
    },
    '2|Washington Commanders@Dallas Cowboys': {
      awayScore: 20,
      homeScore: 37
    },
    '2|Seattle Seahawks@Arizona Cardinals': {
      awayScore: 31,
      homeScore: 7
    },
    '2|Miami Dolphins@San Francisco 49ers': {
      awayScore: 13,
      homeScore: 35
    },
    '2|Indianapolis Colts@Kansas City Chiefs': {
      awayScore: 30,
      homeScore: 33
    },
    '2|New York Giants@Los Angeles Rams': {
      awayScore: 6,
      homeScore: 28
    },
    '3|Atlanta Falcons@Green Bay Packers': {
      awayScore: 35,
      homeScore: 14
    },
    '3|Kansas City Chiefs@Miami Dolphins': {
      awayScore: 24,
      homeScore: 10
    },
    '3|Los Angeles Chargers@Buffalo Bills': {
      awayScore: 16,
      homeScore: 24
    },
    '3|Carolina Panthers@Cleveland Browns': {
      awayScore: 18,
      homeScore: 21
    },
    '3|New York Jets@Detroit Lions': {
      awayScore: 24,
      homeScore: 31
    },
    '3|Houston Texans@Indianapolis Colts': {
      awayScore: 17,
      homeScore: 19
    },
    '3|Tennessee Titans@New York Giants': {
      awayScore: 7,
      homeScore: 12
    },
    '3|Cincinnati Bengals@Pittsburgh Steelers': {
      awayScore: 27,
      homeScore: 30
    },
    '3|Seattle Seahawks@Washington Commanders': {
      awayScore: 31,
      homeScore: 33
    },
    '3|New England Patriots@Jacksonville Jaguars': {
      awayScore: 6,
      homeScore: 35
    },
    '3|Arizona Cardinals@San Francisco 49ers': {
      awayScore: 30,
      homeScore: 36
    },
    '3|Minnesota Vikings@Tampa Bay Buccaneers': {
      awayScore: 23,
      homeScore: 16
    },
    '3|Baltimore Ravens@Dallas Cowboys': {
      awayScore: 34,
      homeScore: 31
    },
    '3|Las Vegas Raiders@New Orleans Saints': {
      awayScore: 35,
      homeScore: 27
    },
    '3|Los Angeles Rams@Denver Broncos': {
      awayScore: 26,
      homeScore: 30
    },
    '3|Philadelphia Eagles@Chicago Bears': {
      awayScore: 7,
      homeScore: 27
    },
    '4|Pittsburgh Steelers@Cleveland Browns': {
      awayScore: 24,
      homeScore: 27
    },
    '4|Indianapolis Colts@Washington Commanders': {
      awayScore: 30,
      homeScore: 13
    },
    '4|Tennessee Titans@Baltimore Ravens': {
      awayScore: 18,
      homeScore: 24
    },
    '4|Arizona Cardinals@New York Giants': {
      awayScore: 24,
      homeScore: 36
    },
    '4|Jacksonville Jaguars@Cincinnati Bengals': {
      awayScore: 21,
      homeScore: 17
    },
    '4|New England Patriots@Buffalo Bills': {
      awayScore: 29,
      homeScore: 26
    },
    '4|Dallas Cowboys@Houston Texans': {
      awayScore: 34,
      homeScore: 30
    },
    '4|Los Angeles Rams@Philadelphia Eagles': {
      awayScore: 24,
      homeScore: 20
    },
    '4|Green Bay Packers@Tampa Bay Buccaneers': {
      awayScore: 17,
      homeScore: 14
    },
    '4|New York Jets@Chicago Bears': {
      awayScore: 12,
      homeScore: 23
    },
    '4|Miami Dolphins@Minnesota Vikings': {
      awayScore: 10,
      homeScore: 15
    },
    '4|Denver Broncos@San Francisco 49ers': {
      awayScore: 14,
      homeScore: 24
    },
    '4|Los Angeles Chargers@Seattle Seahawks': {
      awayScore: 23,
      homeScore: 30
    },
    '4|Kansas City Chiefs@Las Vegas Raiders': {
      awayScore: 30,
      homeScore: 27
    },
    '4|Detroit Lions@Carolina Panthers': {
      awayScore: 26,
      homeScore: 32
    },
    '4|Atlanta Falcons@New Orleans Saints': {
      awayScore: 45,
      homeScore: 24
    },
    '5|Tampa Bay Buccaneers@Dallas Cowboys': {
      awayScore: 24,
      homeScore: 16
    },
    '5|Philadelphia Eagles@Jacksonville Jaguars': {
      awayScore: 17,
      homeScore: 19
    },
    '5|Las Vegas Raiders@New England Patriots': {
      awayScore: 17,
      homeScore: 45
    },
    '5|Houston Texans@Tennessee Titans': {
      awayScore: 26,
      homeScore: 3
    },
    '5|Cleveland Browns@New York Jets': {
      awayScore: 12,
      homeScore: 17
    },
    '5|Indianapolis Colts@Pittsburgh Steelers': {
      awayScore: 22,
      homeScore: 34
    },
    '5|Cincinnati Bengals@Miami Dolphins': {
      awayScore: 31,
      homeScore: 24
    },
    '5|Minnesota Vikings@New Orleans Saints': {
      awayScore: 23,
      homeScore: 13
    },
    '5|New York Giants@Washington Commanders': {
      awayScore: 27,
      homeScore: 27
    },
    '5|Denver Broncos@Los Angeles Chargers': {
      awayScore: 23,
      homeScore: 17
    },
    '5|Chicago Bears@Green Bay Packers': {
      awayScore: 7,
      homeScore: 31
    },
    '5|Detroit Lions@Arizona Cardinals': {
      awayScore: 45,
      homeScore: 21
    },
    '5|San Francisco 49ers@Seattle Seahawks': {
      awayScore: 32,
      homeScore: 29
    },
    '5|Baltimore Ravens@Atlanta Falcons': {
      awayScore: 30,
      homeScore: 23
    },
    '5|Buffalo Bills@Los Angeles Rams': {
      awayScore: 37,
      homeScore: 34
    },
    '6|Seattle Seahawks@Denver Broncos': {
      awayScore: 14,
      homeScore: 17
    },
    '6|Houston Texans@Jacksonville Jaguars': {
      awayScore: 34,
      homeScore: 31
    },
    '6|New York Jets@New England Patriots': {
      awayScore: 19,
      homeScore: 26
    },
    '6|Pittsburgh Steelers@Tampa Bay Buccaneers': {
      awayScore: 26,
      homeScore: 19
    },
    '6|Carolina Panthers@Philadelphia Eagles': {
      awayScore: 25,
      homeScore: 14
    },
    '6|Chicago Bears@Atlanta Falcons': {
      awayScore: 31,
      homeScore: 23
    },
    '6|Tennessee Titans@Indianapolis Colts': {
      awayScore: 26,
      homeScore: 20
    },
    '6|New Orleans Saints@New York Giants': {
      awayScore: 34,
      homeScore: 27
    },
    '6|Baltimore Ravens@Cleveland Browns': {
      awayScore: 10,
      homeScore: 13
    },
    '6|Arizona Cardinals@Los Angeles Rams': {
      awayScore: 18,
      homeScore: 16
    },
    '6|Los Angeles Chargers@Kansas City Chiefs': {
      awayScore: 6,
      homeScore: 22
    },
    '6|Buffalo Bills@Las Vegas Raiders': {
      awayScore: 33,
      homeScore: 30
    },
    '6|Dallas Cowboys@Green Bay Packers': {
      awayScore: 13,
      homeScore: 23
    },
    '6|Washington Commanders@San Francisco 49ers': {
      awayScore: 17,
      homeScore: 23
    },
    '7|New England Patriots@Chicago Bears': {
      awayScore: 24,
      homeScore: 30
    },
    '7|Pittsburgh Steelers@New Orleans Saints': {
      awayScore: 16,
      homeScore: 10
    },
    '7|Tampa Bay Buccaneers@Carolina Panthers': {
      awayScore: 43,
      homeScore: 13
    },
    '7|Miami Dolphins@New York Jets': {
      awayScore: 28,
      homeScore: 25
    },
    '7|Cleveland Browns@Tennessee Titans': {
      awayScore: 27,
      homeScore: 24
    },
    '7|New York Giants@Houston Texans': {
      awayScore: 27,
      homeScore: 21
    },
    '7|San Francisco 49ers@Atlanta Falcons': {
      awayScore: 20,
      homeScore: 29
    },
    '7|Indianapolis Colts@Minnesota Vikings': {
      awayScore: 10,
      homeScore: 16
    },
    '7|Cincinnati Bengals@Baltimore Ravens': {
      awayScore: 35,
      homeScore: 13
    },
    '7|Denver Broncos@Arizona Cardinals': {
      awayScore: 30,
      homeScore: 16
    },
    '7|Los Angeles Rams@Las Vegas Raiders': {
      awayScore: 35,
      homeScore: 21
    },
    '7|Green Bay Packers@Detroit Lions': {
      awayScore: 17,
      homeScore: 20
    },
    '7|Kansas City Chiefs@Seattle Seahawks': {
      awayScore: 3,
      homeScore: 20
    },
    '7|Dallas Cowboys@Philadelphia Eagles': {
      awayScore: 38,
      homeScore: 21
    },
    '8|Carolina Panthers@Green Bay Packers': {
      awayScore: 19,
      homeScore: 27
    },
    '8|New England Patriots@Miami Dolphins': {
      awayScore: 24,
      homeScore: 19
    },
    '8|Baltimore Ravens@Buffalo Bills': {
      awayScore: 10,
      homeScore: 36
    },
    '8|Tennessee Titans@Cincinnati Bengals': {
      awayScore: 36,
      homeScore: 43
    },
    '8|Arizona Cardinals@Dallas Cowboys': {
      awayScore: 33,
      homeScore: 30
    },
    '8|Minnesota Vikings@Detroit Lions': {
      awayScore: 15,
      homeScore: 19
    },
    '8|Las Vegas Raiders@New York Jets': {
      awayScore: 38,
      homeScore: 33
    },
    '8|Cleveland Browns@Pittsburgh Steelers': {
      awayScore: 6,
      homeScore: 27
    },
    '8|Atlanta Falcons@Tampa Bay Buccaneers': {
      awayScore: 0,
      homeScore: 16
    },
    '8|Indianapolis Colts@Jacksonville Jaguars': {
      awayScore: 7,
      homeScore: 42
    },
    '8|Los Angeles Chargers@Los Angeles Rams': {
      awayScore: 9,
      homeScore: 24
    },
    '8|Kansas City Chiefs@Denver Broncos': {
      awayScore: 24,
      homeScore: 28
    },
    '8|Philadelphia Eagles@Washington Commanders': {
      awayScore: 10,
      homeScore: 27
    },
    '8|Chicago Bears@Seattle Seahawks': {
      awayScore: 34,
      homeScore: 17
    },
    '9|Jacksonville Jaguars@Baltimore Ravens': {
      awayScore: 33,
      homeScore: 10
    },
    '9|Cincinnati Bengals@Atlanta Falcons': {
      awayScore: 34,
      homeScore: 17
    },
    '9|New York Jets@Kansas City Chiefs': {
      awayScore: 12,
      homeScore: 35
    },
    '9|Cleveland Browns@New Orleans Saints': {
      awayScore: 22,
      homeScore: 23
    },
    '9|Denver Broncos@Carolina Panthers': {
      awayScore: 26,
      homeScore: 21
    },
    '9|Dallas Cowboys@Indianapolis Colts': {
      awayScore: 27,
      homeScore: 23
    },
    '9|Detroit Lions@Miami Dolphins': {
      awayScore: 19,
      homeScore: 9
    },
    '9|New York Giants@Philadelphia Eagles': {
      awayScore: 19,
      homeScore: 11
    },
    '9|Los Angeles Rams@Washington Commanders': {
      awayScore: 20,
      homeScore: 13
    },
    '9|Las Vegas Raiders@San Francisco 49ers': {
      awayScore: 17,
      homeScore: 38
    },
    '9|Houston Texans@Los Angeles Chargers': {
      awayScore: 44,
      homeScore: 22
    },
    '9|Arizona Cardinals@Seattle Seahawks': {
      awayScore: 3,
      homeScore: 17
    },
    '9|Green Bay Packers@New England Patriots': {
      awayScore: 27,
      homeScore: 27
    },
    '9|Tampa Bay Buccaneers@Chicago Bears': {
      awayScore: 24,
      homeScore: 27
    },
    '9|Buffalo Bills@Minnesota Vikings': {
      awayScore: 23,
      homeScore: 6
    },
    '10|Washington Commanders@New York Giants': {
      awayScore: 24,
      homeScore: 21
    },
    '10|Miami Dolphins@Indianapolis Colts': {
      awayScore: 22,
      homeScore: 24
    },
    '10|New England Patriots@Detroit Lions': {
      awayScore: 10,
      homeScore: 35
    },
    '10|Kansas City Chiefs@Atlanta Falcons': {
      awayScore: 35,
      homeScore: 13
    },
    '10|Houston Texans@Cleveland Browns': {
      awayScore: 24,
      homeScore: 27
    },
    '10|Minnesota Vikings@Green Bay Packers': {
      awayScore: 30,
      homeScore: 10
    },
    '10|Jacksonville Jaguars@Tennessee Titans': {
      awayScore: 40,
      homeScore: 23
    },
    '10|Carolina Panthers@New Orleans Saints': {
      awayScore: 20,
      homeScore: 17
    },
    '10|Buffalo Bills@New York Jets': {
      awayScore: 31,
      homeScore: 12
    },
    '10|Seattle Seahawks@Las Vegas Raiders': {
      awayScore: 21,
      homeScore: 13
    },
    '10|Los Angeles Rams@Arizona Cardinals': {
      awayScore: 34,
      homeScore: 6
    },
    '10|San Francisco 49ers@Dallas Cowboys': {
      awayScore: 46,
      homeScore: 40
    },
    '10|Pittsburgh Steelers@Cincinnati Bengals': {
      awayScore: 18,
      homeScore: 38
    },
    '10|Los Angeles Chargers@Baltimore Ravens': {
      awayScore: 23,
      homeScore: 20
    },
    '11|Indianapolis Colts@Houston Texans': {
      awayScore: 3,
      homeScore: 26
    },
    '11|Arizona Cardinals@Kansas City Chiefs': {
      awayScore: 7,
      homeScore: 34
    },
    '11|Tampa Bay Buccaneers@Detroit Lions': {
      awayScore: 21,
      homeScore: 31
    },
    '11|Jacksonville Jaguars@New York Giants': {
      awayScore: 18,
      homeScore: 23
    },
    '11|Miami Dolphins@Buffalo Bills': {
      awayScore: 9,
      homeScore: 26
    },
    '11|Tennessee Titans@Dallas Cowboys': {
      awayScore: 30,
      homeScore: 51
    },
    '11|Baltimore Ravens@Carolina Panthers': {
      awayScore: 33,
      homeScore: 35
    },
    '11|New Orleans Saints@Chicago Bears': {
      awayScore: 13,
      homeScore: 21
    },
    '11|New York Jets@Los Angeles Chargers': {
      awayScore: 27,
      homeScore: 24
    },
    '11|Pittsburgh Steelers@Philadelphia Eagles': {
      awayScore: 16,
      homeScore: 19
    },
    '11|Las Vegas Raiders@Denver Broncos': {
      awayScore: 24,
      homeScore: 38
    },
    '11|Minnesota Vikings@San Francisco 49ers': {
      awayScore: 10,
      homeScore: 35
    },
    '11|Cincinnati Bengals@Washington Commanders': {
      awayScore: 20,
      homeScore: 22
    },
    '12|Green Bay Packers@Los Angeles Rams': {
      awayScore: 13,
      homeScore: 26
    },
    '12|Chicago Bears@Detroit Lions': {
      awayScore: 39,
      homeScore: 35
    },
    '12|Philadelphia Eagles@Dallas Cowboys': {
      awayScore: 39,
      homeScore: 38
    },
    '12|Kansas City Chiefs@Buffalo Bills': {
      awayScore: 10,
      homeScore: 13
    },
    '12|Denver Broncos@Pittsburgh Steelers': {
      awayScore: 5,
      homeScore: 27
    },
    '12|New York Jets@Miami Dolphins': {
      awayScore: 23,
      homeScore: 12
    },
    '12|New Orleans Saints@Cincinnati Bengals': {
      awayScore: 9,
      homeScore: 19
    },
    '12|New York Giants@Indianapolis Colts': {
      awayScore: 34,
      homeScore: 30
    },
    '12|Atlanta Falcons@Minnesota Vikings': {
      awayScore: 14,
      homeScore: 28
    },
    '12|Tennessee Titans@Jacksonville Jaguars': {
      awayScore: 20,
      homeScore: 37
    },
    '12|Baltimore Ravens@Houston Texans': {
      awayScore: 23,
      homeScore: 26
    },
    '12|New England Patriots@Los Angeles Chargers': {
      awayScore: 35,
      homeScore: 10
    },
    '12|Washington Commanders@Arizona Cardinals': {
      awayScore: 27,
      homeScore: 17
    },
    '12|Seattle Seahawks@San Francisco 49ers': {
      awayScore: 17,
      homeScore: 20
    },
    '12|Las Vegas Raiders@Cleveland Browns': {
      awayScore: 16,
      homeScore: 13
    },
    '12|Carolina Panthers@Tampa Bay Buccaneers': {
      awayScore: 38,
      homeScore: 20
    },
    '13|Kansas City Chiefs@Los Angeles Rams': {
      awayScore: 17,
      homeScore: 10
    },
    '13|Detroit Lions@Atlanta Falcons': {
      awayScore: 20,
      homeScore: 12
    },
    '13|Los Angeles Chargers@Tampa Bay Buccaneers': {
      awayScore: 12,
      homeScore: 20
    },
    '13|Washington Commanders@Tennessee Titans': {
      awayScore: 20,
      homeScore: 27
    },
    '13|Cincinnati Bengals@Cleveland Browns': {
      awayScore: 10,
      homeScore: 27
    },
    '13|San Francisco 49ers@New York Giants': {
      awayScore: 33,
      homeScore: 23
    },
    '13|Green Bay Packers@New Orleans Saints': {
      awayScore: 33,
      homeScore: 20
    },
    '13|Jacksonville Jaguars@Chicago Bears': {
      awayScore: 9,
      homeScore: 27
    },
    '13|Philadelphia Eagles@Arizona Cardinals': {
      awayScore: 38,
      homeScore: 39
    },
    '13|Miami Dolphins@Denver Broncos': {
      awayScore: 10,
      homeScore: 41
    },
    '13|Carolina Panthers@Minnesota Vikings': {
      awayScore: 17,
      homeScore: 30
    },
    '13|Buffalo Bills@New England Patriots': {
      awayScore: 24,
      homeScore: 26
    },
    '13|Houston Texans@Pittsburgh Steelers': {
      awayScore: 10,
      homeScore: 13
    },
    '13|Dallas Cowboys@Seattle Seahawks': {
      awayScore: 10,
      homeScore: 36
    },
    '14|Minnesota Vikings@New England Patriots': {
      awayScore: 10,
      homeScore: 9
    },
    '14|Denver Broncos@New York Jets': {
      awayScore: 24,
      homeScore: 22
    },
    '14|Atlanta Falcons@Cleveland Browns': {
      awayScore: 13,
      homeScore: 27
    },
    '14|Chicago Bears@Miami Dolphins': {
      awayScore: 29,
      homeScore: 23
    },
    '14|Houston Texans@Washington Commanders': {
      awayScore: 19,
      homeScore: 22
    },
    '14|New Orleans Saints@Carolina Panthers': {
      awayScore: 35,
      homeScore: 52
    },
    '14|Indianapolis Colts@Philadelphia Eagles': {
      awayScore: 27,
      homeScore: 0
    },
    '14|Tampa Bay Buccaneers@Baltimore Ravens': {
      awayScore: 33,
      homeScore: 32
    },
    '14|Tennessee Titans@Detroit Lions': {
      awayScore: 24,
      homeScore: 31
    },
    '14|Los Angeles Chargers@Las Vegas Raiders': {
      awayScore: 41,
      homeScore: 18
    },
    '14|Kansas City Chiefs@Cincinnati Bengals': {
      awayScore: 20,
      homeScore: 30
    },
    '14|Los Angeles Rams@San Francisco 49ers': {
      awayScore: 12,
      homeScore: 27
    },
    '14|New York Giants@Seattle Seahawks': {
      awayScore: 10,
      homeScore: 38
    },
    '14|Buffalo Bills@Green Bay Packers': {
      awayScore: 40,
      homeScore: 37
    },
    '14|Pittsburgh Steelers@Jacksonville Jaguars': {
      awayScore: 9,
      homeScore: 27
    },
    '15|San Francisco 49ers@Los Angeles Chargers': {
      awayScore: 31,
      homeScore: 21
    },
    '15|Seattle Seahawks@Philadelphia Eagles': {
      awayScore: 25,
      homeScore: 17
    },
    '15|Chicago Bears@Buffalo Bills': {
      awayScore: 28,
      homeScore: 34
    },
    '15|Jacksonville Jaguars@Houston Texans': {
      awayScore: 16,
      homeScore: 10
    },
    '15|Baltimore Ravens@Pittsburgh Steelers': {
      awayScore: 13,
      homeScore: 13
    },
    '15|Cleveland Browns@New York Giants': {
      awayScore: 13,
      homeScore: 21
    },
    '15|Indianapolis Colts@Tennessee Titans': {
      awayScore: 14,
      homeScore: 20
    },
    '15|Miami Dolphins@Green Bay Packers': {
      awayScore: 7,
      homeScore: 28
    },
    '15|New Orleans Saints@Tampa Bay Buccaneers': {
      awayScore: 32,
      homeScore: 20
    },
    '15|Cincinnati Bengals@Carolina Panthers': {
      awayScore: 20,
      homeScore: 45
    },
    '15|Atlanta Falcons@Washington Commanders': {
      awayScore: 22,
      homeScore: 21
    },
    '15|New York Jets@Arizona Cardinals': {
      awayScore: 35,
      homeScore: 14
    },
    '15|Dallas Cowboys@Los Angeles Rams': {
      awayScore: 23,
      homeScore: 30
    },
    '15|Denver Broncos@Las Vegas Raiders': {
      awayScore: 31,
      homeScore: 30
    },
    '15|Detroit Lions@Minnesota Vikings': {
      awayScore: 27,
      homeScore: 24
    },
    '16|Houston Texans@Philadelphia Eagles': { awayScore: 17, homeScore: 13 }, '16|Green Bay Packers@Chicago Bears': { awayScore: 19, homeScore: 21 }, '16|Buffalo Bills@Denver Broncos': { awayScore: 24, homeScore: 20 }, '16|Los Angeles Rams@Seattle Seahawks': { awayScore: 13, homeScore: 20 }, '16|Cincinnati Bengals@Indianapolis Colts': { awayScore: 41, homeScore: 23 }, '16|Washington Commanders@Minnesota Vikings': { awayScore: 17, homeScore: 10 }, '16|Tampa Bay Buccaneers@Atlanta Falcons': { awayScore: 26, homeScore: 9 }, '16|Arizona Cardinals@New Orleans Saints': { awayScore: 16, homeScore: 41 }, '16|New England Patriots@New York Jets': { awayScore: 0, homeScore: 34 }, '16|Carolina Panthers@Pittsburgh Steelers': { awayScore: 16, homeScore: 6 }, '16|Cleveland Browns@Baltimore Ravens': { awayScore: 20, homeScore: 23 }, '16|Tennessee Titans@Las Vegas Raiders': { awayScore: 10, homeScore: 16 }, '16|Los Angeles Chargers@Miami Dolphins': { awayScore: 22, homeScore: 20 }, '16|San Francisco 49ers@Kansas City Chiefs': { awayScore: 9, homeScore: 20 }, '16|Jacksonville Jaguars@Dallas Cowboys': { awayScore: 30, homeScore: 24 }, '16|New York Giants@Detroit Lions': { awayScore: 10, homeScore: 17 }, '15|New England Patriots@Kansas City Chiefs': {
      awayScore: 23,
      homeScore: 20
    }
  };

  try {
    const savedScores = JSON.parse(localStorage.getItem('super7-test-scores') || '{}');
    if (!savedScores || typeof savedScores !== 'object') {
      return seededScores;
    }
    return {
      ...seededScores,
      ...savedScores, ...Object.fromEntries(Object.entries(seededScores).filter(([key]) => key.startsWith('15|') || key.startsWith('16|')))
    };
  } catch {
    return seededScores;
  }
}

function saveTestScores() {
  try {
    localStorage.setItem('super7-test-scores', JSON.stringify(testScores || {}));
  } catch {
    // ignore storage errors
  }
}

function getDisplayName(email = currentUserEmail) {
  if (!email) {
    return 'You';
  }

  const key = `super7-display-name:${email}`;
  const stored = localStorage.getItem(key);
  if (stored && stored.trim()) {
    return stored.trim();
  }

  return email;
}

function saveDisplayName(name, email = currentUserEmail) {
  if (!email) {
    return;
  }

  const trimmed = (name || '').trim();
  const key = `super7-display-name:${email}`;
  if (trimmed) {
    localStorage.setItem(key, trimmed);
  } else {
    localStorage.removeItem(key);
  }
}

function getAvatarDefaults(name = '') {
  const fallbackName = typeof name === 'string' && name.trim() ? name.trim() : 'Player';
  const initial = fallbackName.charAt(0).toUpperCase() || 'P';
  const palette = ['#4338ca', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#10b981', '#f97316'];
  const colorIndex = [...fallbackName].reduce((sum, character) => sum + character.charCodeAt(0), 0) % palette.length;
  const color = palette[colorIndex];
  return {
    initial,
    color,
    textColor: getContrastTextColor(color)
  };
}

function getContrastTextColor(backgroundColor) {
  const hex = typeof backgroundColor === 'string' ? backgroundColor.trim() : '';
  if (!hex) {
    return '#ffffff';
  }

  const normalized = hex.startsWith('#') ? hex.slice(1) : hex;
  if (normalized.length === 3) {
    const expanded = normalized.split('').map((character) => character + character).join('');
    return getContrastTextColor(`#${expanded}`);
  }

  if (normalized.length !== 6) {
    return '#ffffff';
  }

  const red = parseInt(normalized.slice(0, 2), 16);
  const green = parseInt(normalized.slice(2, 4), 16);
  const blue = parseInt(normalized.slice(4, 6), 16);
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  return luminance > 0.6 ? '#111827' : '#ffffff';
}

function normalizeAvatarInitial(initial) {
  const cleaned = (typeof initial === 'string' ? initial.trim() : '').replace(/[^A-Za-z0-9]/g, '').slice(0, 3);
  return cleaned ? cleaned.toUpperCase() : 'P';
}

function getAvatarConfigForEntry(entry) {
  const label = typeof entry?.name === 'string' && entry.name.trim()
    ? entry.name
    : (typeof entry?.email === 'string' ? entry.email : 'Player');
  const fallback = getAvatarDefaults(label);
  const baseColor = typeof entry?.avatarColor === 'string' && entry.avatarColor
    ? entry.avatarColor
    : (typeof entry?.avatar_color === 'string' && entry.avatar_color ? entry.avatar_color : fallback.color);
  return {
    initial: normalizeAvatarInitial(entry?.avatarInitial || entry?.avatar_initial || fallback.initial),
    color: baseColor,
    textColor: typeof entry?.avatarTextColor === 'string' && entry.avatarTextColor
      ? entry.avatarTextColor
      : (typeof entry?.avatar_text_color === 'string' && entry.avatar_text_color ? entry.avatar_text_color : getContrastTextColor(baseColor))
  };
}

function getAvatarConfigForEmail(email = currentUserEmail) {
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const fallback = getAvatarDefaults(getDisplayName(email));
  const entryByEmail = loadStandingsUsers().find((user) => getOwnerEmail(user) === normalizedEmail);
  if (entryByEmail) {
    return getAvatarConfigForEntry(entryByEmail);
  }

  const storageKey = normalizedEmail ? `super7-avatar:${normalizedEmail}` : '';

  try {
    const standingsUsers = loadStandingsUsers();
    const standingsUser = standingsUsers.find((user) => (user.email || '').trim().toLowerCase() === normalizedEmail);
    if (standingsUser) {
      const baseInitial = normalizeAvatarInitial(standingsUser.avatarInitial || standingsUser.avatar_initial || fallback.initial);
      const baseColor = typeof standingsUser.avatarColor === 'string' && standingsUser.avatarColor ? standingsUser.avatarColor : fallback.color;
      const baseTextColor = typeof standingsUser.avatarTextColor === 'string' && standingsUser.avatarTextColor ? standingsUser.avatarTextColor : getContrastTextColor(baseColor);
      const avatar = {
        initial: baseInitial,
        color: baseColor,
        textColor: baseTextColor
      };

      if (storageKey) {
        localStorage.setItem(storageKey, JSON.stringify({
          initial: avatar.initial,
          color: avatar.color,
          textColor: avatar.textColor
        }));
      }

      return avatar;
    }

    if (storageKey) {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        const baseInitial = typeof parsed.initial === 'string' && parsed.initial.trim() ? normalizeAvatarInitial(parsed.initial) : fallback.initial;
        const baseColor = typeof parsed.color === 'string' && parsed.color ? parsed.color : fallback.color;
        const baseTextColor = typeof parsed.textColor === 'string' && parsed.textColor ? parsed.textColor : getContrastTextColor(baseColor);
        return {
          initial: baseInitial,
          color: baseColor,
          textColor: baseTextColor
        };
      }
    }

    return fallback;
  } catch {
    return fallback;
  }
}

async function saveAvatarConfig(config, entry = null) {
  const targetEntry = entry || ensureActiveEntryId();
  const normalizedEmail = getOwnerEmail(targetEntry) || (typeof currentUserEmail === 'string' ? currentUserEmail.trim().toLowerCase() : '');
  if (!normalizedEmail) {
    return;
  }

  const fallback = targetEntry ? getAvatarConfigForEntry(targetEntry) : getAvatarDefaults(getDisplayName(currentUserEmail));
  const baseColor = (config && typeof config.color === 'string' && config.color) ? config.color : fallback.color;
  const avatar = {
    initial: normalizeAvatarInitial(config && typeof config.initial === 'string' ? config.initial : fallback.initial),
    color: baseColor,
    textColor: (config && typeof config.textColor === 'string' && config.textColor) ? config.textColor : getContrastTextColor(baseColor)
  };

  const storageKey = targetEntry && getEntryId(targetEntry)
    ? `super7-avatar:${getEntryId(targetEntry)}`
    : `super7-avatar:${normalizedEmail}`;
  localStorage.setItem(storageKey, JSON.stringify(avatar));

  try {
    await fetch('/api/avatar-me', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        entryId: getServerEntryId(targetEntry ? getEntryId(targetEntry) : ''),
        initial: avatar.initial,
        color: avatar.color,
        textColor: avatar.textColor
      })
    });
  } catch {
    // keep the local avatar working even if the server sync fails
  }

  return avatar;
}

function loadStandingsUsers() {
  try {
    const stored = JSON.parse(localStorage.getItem('super7-standings-users') || 'null');
    if (stored) {
      return stored;
    }
  } catch {
    // ignore
  }

  return [
    {
      id: 'local-primary',
      entryId: 'local-primary',
      ownerEmail: currentUserEmail,
      email: currentUserEmail,
      name: getDisplayName(currentUserEmail),
      picks: myPicks,
      superLocks: superLocks,
      joinedContests: joinedContests,
      paid: false
    }
  ];
}

function saveStandingsUsers(users) {
  const normalizedUsers = Array.isArray(users) ? users : [];
  localStorage.setItem('super7-standings-users', JSON.stringify(normalizedUsers));

  normalizedUsers.forEach((user) => {
    const avatar = getAvatarConfigForEntry(user);
    const entryId = getEntryId(user);
    const ownerEmail = getOwnerEmail(user);
    if (entryId) {
      localStorage.setItem(`super7-avatar:${entryId}`, JSON.stringify(avatar));
      return;
    }

    if (!ownerEmail) {
      return;
    }

    localStorage.setItem(`super7-avatar:${ownerEmail}`, JSON.stringify(avatar));
  });
}

async function refreshStandingsUsersFromServer() {
  if (!currentUserEmail) {
    return loadStandingsUsers();
  }

  try {
    const response = await fetch('/api/standings-users', { credentials: 'same-origin' });
    if (!response.ok) {
      return loadStandingsUsers();
    }

    const payload = await response.json();
    const users = Array.isArray(payload.users)
      ? payload.users.map((user) => ({
          ...user,
          id: getEntryId(user) || '',
          entryId: getEntryId(user) || '',
          ownerEmail: getOwnerEmail(user),
          email: getOwnerEmail(user) || user.email
        }))
      : [];
    saveStandingsUsers(users);
    return users;
  } catch {
    return loadStandingsUsers();
  }
}

async function syncCurrentUserStandingsRowToServer() {
  const activeEntry = ensureActiveEntryId();
  if (!currentUserEmail || !activeEntry) {
    return;
  }

  const avatar = getAvatarConfigForEntry(activeEntry);

  try {
    await fetch('/api/standings-me', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        entryId: getServerEntryId(getEntryId(activeEntry)),
        displayName: activeEntry.name || getCurrentUserDisplayLabel(),
        picks: myPicks,
        superLocks: superLocks,
        joinedContests: joinedContests,
        avatarInitial: avatar.initial,
        avatarColor: avatar.color,
        avatarTextColor: avatar.textColor
      })
    });
  } catch {
    // ignore network sync errors; local state remains usable
  }
}

async function hydrateCurrentUserStateFromServer() {
  if (!currentUserEmail) {
    return false;
  }

  try {
    const response = await fetch('/api/standings-me', { credentials: 'same-origin' });
    if (!response.ok) {
      return false;
    }

    const payload = await response.json();
    const entries = Array.isArray(payload?.entries) ? payload.entries : (payload?.user ? [payload.user] : []);
    if (!entries.length) {
      return false;
    }

    const existingUsers = loadStandingsUsers().filter((user) => !isOwnedByCurrentUser(user));
    const normalizedEntries = entries.map((entry) => ({
      ...entry,
      id: getEntryId(entry),
      entryId: getEntryId(entry),
      ownerEmail: getOwnerEmail(entry),
      email: getOwnerEmail(entry)
    }));
    saveStandingsUsers([...normalizedEntries, ...existingUsers]);

    const activeEntry = normalizedEntries.find((entry) => getEntryId(entry) === normalizeEntryId(activeEntryId)) || normalizedEntries[0];
    activeEntryId = getEntryId(activeEntry);
    hydrateLocalStateFromEntry(activeEntry);
    saveDisplayName(activeEntry.name, currentUserEmail);
    return true;
  } catch {
    return false;
  }
}

function pruneStandingsProfilesToOwner(keepEmail = COMMISSIONER_EMAIL) {
  const keepEmailNormalized = (keepEmail || '').trim().toLowerCase();
  if (!keepEmailNormalized) {
    return;
  }

  const standingsUsers = loadStandingsUsers();
  const ownerDisplayName = getDisplayName(keepEmail).trim();
  const ownerDisplayNameNormalized = ownerDisplayName.toLowerCase();

  const matchingProfiles = standingsUsers.filter((user) => {
    const userEmailNormalized = (user.email || '').trim().toLowerCase();
    const userNameNormalized = (user.name || '').trim().toLowerCase();
    return userEmailNormalized === keepEmailNormalized
      || userNameNormalized === keepEmailNormalized
      || userNameNormalized === ownerDisplayNameNormalized;
  });

  const sourceProfile = matchingProfiles[0] || {};
  const isOwnerSession = (currentUserEmail || '').trim().toLowerCase() === keepEmailNormalized;
  const ownerRecord = {
    ...sourceProfile,
    email: keepEmail,
    name: ownerDisplayName || keepEmail,
    picks: isOwnerSession ? myPicks : (Array.isArray(sourceProfile.picks) ? sourceProfile.picks : []),
    superLocks: isOwnerSession ? superLocks : (sourceProfile.superLocks || {}),
    paid: Boolean(sourceProfile.paid)
  };

  saveStandingsUsers([ownerRecord]);
}

function syncCurrentUserStandingsRow() {
  const activeEntry = ensureActiveEntryId();
  if (!activeEntry) {
    return;
  }

  const standingsUsers = loadStandingsUsers();
  const activeEntryIdNormalized = getEntryId(activeEntry);
  const currentUserIndex = standingsUsers.findIndex((user) => getEntryId(user) === activeEntryIdNormalized);

  const currentUserRecord = {
    ...activeEntry,
    id: activeEntryIdNormalized,
    entryId: activeEntryIdNormalized,
    ownerEmail: currentUserEmail,
    email: currentUserEmail,
    name: activeEntry.name || getCurrentUserDisplayLabel(),
    picks: myPicks,
    superLocks: superLocks,
    joinedContests: joinedContests,
    paid: Boolean(currentUserIndex >= 0 ? standingsUsers[currentUserIndex].paid : false)
  };

  const updatedStandingsUsers = standingsUsers.slice();
  if (currentUserIndex >= 0) {
    updatedStandingsUsers[currentUserIndex] = currentUserRecord;
  } else {
    updatedStandingsUsers.unshift(currentUserRecord);
  }
  saveStandingsUsers(updatedStandingsUsers);
  syncCurrentUserStandingsRowToServer();
}

async function setPaidStatusForStandingsUser(entryId, isPaid) {
  const standingsUsers = loadStandingsUsers();
  const normalizedEntryId = getServerEntryId(entryId);
  const userIndex = standingsUsers.findIndex((user) => getEntryId(user) === normalizedEntryId);
  if (userIndex < 0) {
    return;
  }

  if (normalizedEntryId) {
    try {
      const response = await fetch('/api/standings-paid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ entryId: normalizedEntryId, isPaid })
      });
      if (response.ok) {
        await refreshStandingsUsersFromServer();
        return;
      }
    } catch {
      // fall through to local fallback
    }
  }

  standingsUsers[userIndex] = {
    ...standingsUsers[userIndex],
    paid: Boolean(isPaid)
  };
  saveStandingsUsers(standingsUsers);
}

async function saveStandingsUserPicksToServer(entryId, targetEmail, displayName, picks, superLocks) {
  const normalizedEntryId = getServerEntryId(entryId);
  const email = typeof targetEmail === 'string' ? targetEmail.trim().toLowerCase() : '';
  if (!normalizedEntryId && !email) {
    return false;
  }

  try {
    const response = await fetch('/api/standings-user-picks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        entryId: normalizedEntryId || undefined,
        email,
        displayName,
        picks,
        superLocks
      })
    });

    if (!response.ok) {
      return false;
    }

    await refreshStandingsUsersFromServer();
    return true;
  } catch {
    return false;
  }
}

function getCurrentUserDisplayLabel() {
  const activeEntry = ensureActiveEntryId();
  if (activeEntry && activeEntry.name) {
    return activeEntry.name;
  }
  return getDisplayName(currentUserEmail);
}

function setTestScore(week, away, home, awayScore, homeScore) {
  saveTestScores();
  return;
}

let testScores = loadTestScores();

function getPicksForWeek(week) {
  return myPicks.filter((pick) => pick.week === week);
}

function getSuperLockForWeek(week) {
  return superLocks[week] || null;
}

function getLatestSavedWeek() {
  if (!myPicks.length) {
    return 0;
  }
  return myPicks.reduce((latest, pick) => Math.max(latest, pick.week), 0);
}

function hasSavedPicksForCurrentWeek() {
  return myPicks.some((pick) => pick.week === getLatestSavedWeek());
}

function getWeekStartDate(week, date = new Date()) {
  const weekStart = new Date(date);
  const currentDay = weekStart.getDay();
  const daysToWednesday = (currentDay + 5) % 7;
  weekStart.setDate(weekStart.getDate() - daysToWednesday);
  weekStart.setHours(0, 0, 0, 0);

  const weekOffset = week - getCurrentContestWeek(date);
  weekStart.setDate(weekStart.getDate() + (weekOffset * 7));
  return weekStart;
}

function getMatchupKickoffDate(matchup, week) {
  const weekStart = getWeekStartDate(week);
  const kickoff = new Date(weekStart);

  const explicitDateMatch = String(matchup?.date || '').match(/^(\d{1,2})\/(\d{1,2})$/);
  if (explicitDateMatch) {
    const month = Number(explicitDateMatch[1]);
    const day = Number(explicitDateMatch[2]);
    let year = weekStart.getFullYear();

    // Handle year crossover windows (for example, late-December week start and January kickoff date).
    const weekStartMonth = weekStart.getMonth() + 1;
    if (weekStartMonth === 12 && month === 1) {
      year += 1;
    } else if (weekStartMonth === 1 && month === 12) {
      year -= 1;
    }

    kickoff.setFullYear(year, month - 1, day);
  } else {
    const dayOffsets = { Wed: 0, Thu: 1, Fri: 2, Sat: 3, Sun: 4, Mon: 5, Tue: 6 };
    const dayOffset = dayOffsets[matchup.day] ?? 0;
    kickoff.setDate(weekStart.getDate() + dayOffset);
  }

  const timeMatch = (matchup.time || '').match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
  if (timeMatch) {
    let hours = Number(timeMatch[1]);
    const minutes = Number(timeMatch[2] || 0);
    const meridiem = timeMatch[3].toUpperCase();
    if (meridiem === 'PM' && hours < 12) {
      hours += 12;
    }
    if (meridiem === 'AM' && hours === 12) {
      hours = 0;
    }
    kickoff.setHours(hours, minutes, 0, 0);
  }

  return kickoff;
}

function canEditMatchup(matchup, week) {
  return canEditPicksForWeek(week);
}

function canEditPicksForWeek(week, email = currentUserEmail, playerId = 'me') {
  const weekNumber = Number(week);
  if (!Number.isFinite(weekNumber) || weekNumber < 0 || weekNumber > 18) {
    return false;
  }

  if (isCurrentUserCommissioner(email)) {
    return true;
  }

  const targetEntry = getEntryById(playerId);
  if (!targetEntry) {
    return normalizeEntryId(playerId) === normalizeEntryId(activeEntryId);
  }

  return getOwnerEmail(targetEntry) === (email || '').trim().toLowerCase();
}

function getMatchupForPick(pick) {
  const weekData = getWeekData(pick.week);
  if (!weekData) {
    return null;
  }

  if (isWeekZero(pick.week)) {
    return weekData.winTotals?.find((entry) => normalizeTeamName(entry.team) === normalizeTeamName(pick.team)) || null;
  }

  return weekData.matchups?.find(
    (matchup) =>
      (matchup.home === pick.home && matchup.away === pick.away) ||
      (matchup.home === pick.away && matchup.away === pick.home)
  ) || null;
}

function generateActualScore(week, matchup) {
  const seed = [...matchup.away, ...matchup.home].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) + week * 13;
  const awayScore = 14 + (seed % 17);
  const desiredMargin = Number(matchup.homeLine);
  const homeScore = Math.max(awayScore - 7, Math.min(awayScore + 14, awayScore + Math.round(desiredMargin + ((seed % 9) - 4))));
  return { awayScore, homeScore };
}

function getPickOutcome(pick, matchup) {
  if (isWeekZero(pick?.week)) {
    return {
      awayScore: null,
      homeScore: null,
      score: '',
      correct: false,
      push: false,
      hasResult: false
    };
  }

  if (!matchup) {
    return {
      awayScore: null,
      homeScore: null,
      score: '',
      correct: false,
      push: false,
      hasResult: false
    };
  }

  const key = `${pick.week}|${matchup.away}@${matchup.home}`;
  const override = testScores && testScores[key];
  if (!override) {
    return {
      awayScore: null,
      homeScore: null,
      score: '',
      correct: false,
      push: false,
      hasResult: false
    };
  }

  const awayScore = Number(override.awayScore);
  const homeScore = Number(override.homeScore);
  const spread = Number(matchup.homeLine);
  const cover = pick.team === matchup.home ? homeScore - awayScore + spread : awayScore - homeScore - spread;
  const push = Math.abs(cover) < 0.5;
  const correct = !push && cover > 0;
  return {
    awayScore,
    homeScore,
    score: `${awayScore}-${homeScore}`,
    correct,
    push,
    hasResult: true
  };
}

function getMatchupSpreadScoreResult(week, matchup) {
  const key = `${week}|${matchup.away}@${matchup.home}`;
  const override = testScores && testScores[key];
  if (!override) {
    return {
      hasResult: false,
      awayScore: null,
      homeScore: null,
      awayClass: '',
      homeClass: ''
    };
  }

  const awayScore = Number(override.awayScore);
  const homeScore = Number(override.homeScore);
  const spread = Number(matchup.homeLine);

  if (!Number.isFinite(awayScore) || !Number.isFinite(homeScore) || !Number.isFinite(spread)) {
    return {
      hasResult: false,
      awayScore: null,
      homeScore: null,
      awayClass: '',
      homeClass: ''
    };
  }

  const homeCoverMargin = homeScore - awayScore + spread;
  const isPush = Math.abs(homeCoverMargin) < 0.5;
  if (isPush) {
    return {
      hasResult: true,
      awayScore,
      homeScore,
      awayClass: 'push',
      homeClass: 'push'
    };
  }

  if (homeCoverMargin > 0) {
    return {
      hasResult: true,
      awayScore,
      homeScore,
      awayClass: 'loss',
      homeClass: 'win'
    };
  }

  return {
    hasResult: true,
    awayScore,
    homeScore,
    awayClass: 'win',
    homeClass: 'loss'
  };
}

function getStandingsRows() {
  const activeEntry = ensureActiveEntryId();
  const activeId = getEntryId(activeEntry);
  const standingsUsers = loadStandingsUsers().map((user) => {
    if (!activeId || getEntryId(user) !== activeId) {
      return user;
    }

    return {
      ...user,
      picks: myPicks,
      superLocks: superLocks
    };
  });
  const currentWeek = getCurrentContestWeek();
  const standings = standingsUsers.map((user) => {
    const userPicks = Array.isArray(user.picks) ? user.picks : [];
    const userSuperLocks = user.superLocks || {};
    const currentWeekPicks = userPicks.filter((pick) => Number(pick.week) === Number(currentWeek));
    const hasWeeklyPicksMade = currentWeekPicks.length >= 7 && Boolean(userSuperLocks[currentWeek]);
    const isPaid = Boolean(user.paid);
    let correct = 0;
    let pushes = 0;
    let incorrect = 0;
    let superLockCorrect = 0;
    let superLockPushes = 0;
    let superLockIncorrect = 0;
    let points = 0;

    userPicks.forEach((pick) => {
      const matchup = getMatchupForPick(pick);
      if (!matchup) {
        return;
      }

      const outcome = getPickOutcome(pick, matchup);
      if (!outcome.hasResult) {
        return;
      }
      const isSuperLock = userSuperLocks[pick.week] === pick.team;
      const pickPoints = outcome.push ? 0.5 : outcome.correct ? 1 : 0;
      const totalPoints = isSuperLock ? pickPoints * 2 : pickPoints;

      points += totalPoints;
      if (outcome.push) {
        pushes += 1;
        if (isSuperLock) {
          superLockPushes += 1;
        }
      } else if (outcome.correct) {
        correct += 1;
        if (isSuperLock) {
          superLockCorrect += 1;
        }
      } else {
        incorrect += 1;
        if (isSuperLock) {
          superLockIncorrect += 1;
        }
      }
    });

    return {
      id: getEntryId(user),
      name: user.name,
      email: user.email || '',
      ownerEmail: getOwnerEmail(user),
      points: Number(points.toFixed(1)),
      correct,
      pushes,
      incorrect,
      isPaid,
      paidStatus: isPaid
        ? '<span class="result-mark correct" title="Paid">✅</span>'
        : '<span class="result-mark incorrect" title="Not paid">❌</span>',
      weeklyPicksMade: hasWeeklyPicksMade
        ? '<span class="result-mark correct" title="Weekly picks made">✅</span>'
        : '<span class="result-mark incorrect" title="Weekly picks not complete">❌</span>',
      pickRecord: `${correct} - ${incorrect} - ${pushes}`,
      superLockRecord: `${superLockCorrect} - ${superLockIncorrect} - ${superLockPushes}`,
      superLockCorrect,
      superLockIncorrect,
      superLockPushes
    };
  });

  return standings.sort((a, b) => (
    b.points - a.points
    || b.superLockCorrect - a.superLockCorrect
    || a.superLockIncorrect - b.superLockIncorrect
    || b.superLockPushes - a.superLockPushes
    || a.name.localeCompare(b.name)
  ));
}

function getPerfectWeekBonusRows() {
  const activeEntry = ensureActiveEntryId();
  const activeId = getEntryId(activeEntry);
  const entries = loadStandingsUsers().map((user) => (
    activeId && getEntryId(user) === activeId
      ? { ...user, picks: myPicks, superLocks }
      : user
  ));

  const qualifyingEntries = entries.map((entry) => {
    const picksByWeek = (Array.isArray(entry.picks) ? entry.picks : []).reduce((groups, pick) => {
      const week = Number(pick.week);
      if (!Number.isFinite(week) || week < 1) {
        return groups;
      }
      if (!groups[week]) {
        groups[week] = [];
      }
      groups[week].push(pick);
      return groups;
    }, {});

    const perfectWeekCount = Object.values(picksByWeek).filter((picks) => (
      picks.length === 7 && picks.every((pick) => {
        const outcome = getPickOutcome(pick, getMatchupForPick(pick));
        return outcome.hasResult && outcome.correct;
      })
    ));

    return {
      name: entry.name || entry.email || 'Player',
      perfectWeekCount: perfectWeekCount.length
    };
  }).filter((entry) => entry.perfectWeekCount > 0).sort((a, b) => (
    b.perfectWeekCount - a.perfectWeekCount || a.name.localeCompare(b.name)
  ));

  const totalPerfectWeeks = qualifyingEntries.reduce((total, entry) => total + entry.perfectWeekCount, 0);
  return qualifyingEntries.map((entry) => ({
    ...entry,
    bonusPercentage: (entry.perfectWeekCount / totalPerfectWeeks) * 100,
    bonusAmount: (entry.perfectWeekCount / totalPerfectWeeks) * 200
  }));
}

function formatSelection(matchups, selectedTeam) {
  const pick = myPicks.find((item) => item.team === selectedTeam);
  if (pick) {
    return `${pick.team} (${pick.matchup}, ${pick.line})`;
  }

  for (const matchup of matchups) {
    if (matchup.away === selectedTeam) {
      return `${matchup.away} @ ${matchup.home} (${matchup.home} ${matchup.homeLine})`;
    }
    if (matchup.home === selectedTeam) {
      return `${matchup.home} @ ${matchup.away} (${matchup.home} ${matchup.homeLine})`;
    }
  }
  return selectedTeam;
}

function normalizeSelectedTeamsForWeek(week, teams) {
  if (isWeekZero(week)) {
    const latestSelectionByTeam = new Map();

    teams.forEach((selectionKey) => {
      const parsed = parseWeekZeroSelectionKey(selectionKey);
      if (!parsed) {
        return;
      }
      latestSelectionByTeam.set(parsed.team, getWeekZeroSelectionKey(parsed.team, parsed.choice));
    });

    return Array.from(latestSelectionByTeam.values());
  }

  const matchups = getWeekData(week)?.matchups || [];
  const cleaned = [];
  const matchupIndexByKey = new Map();

  teams.forEach((team) => {
    const normalizedTeam = normalizeTeamName(team);
    const matchup = matchups.find((item) => normalizeTeamName(item.away) === normalizedTeam || normalizeTeamName(item.home) === normalizedTeam);
    if (!matchup) {
      cleaned.push(normalizedTeam);
      return;
    }

    const matchupKey = getMatchupKey(matchup);
    if (matchupIndexByKey.has(matchupKey)) {
      const existingIndex = matchupIndexByKey.get(matchupKey);
      cleaned[existingIndex] = normalizedTeam;
      return;
    }

    matchupIndexByKey.set(matchupKey, cleaned.length);
    cleaned.push(normalizedTeam);
  });

  return cleaned;
}

function getMatchupForKey(week, matchupKey) {
  const matchups = getWeekData(week)?.matchups || [];
  return matchups.find((matchup) => getMatchupKey(matchup) === matchupKey);
}

function updatePickedTeam(week, matchupIdentifier, team) {
  const matchup = typeof matchupIdentifier === 'string'
    ? getMatchupForKey(week, matchupIdentifier)
    : getWeekData(week)?.matchups?.[matchupIdentifier];

  if (!matchup) {
    return;
  }

  if (matchup.homeLine === 'OFF') {
    showMessage('This game is OFF and cannot be selected yet.');
    return;
  }

  const matchupTeams = [normalizeTeamName(matchup.away), normalizeTeamName(matchup.home)];
  const normalizedTeam = normalizeTeamName(team);

  selectedTeams = normalizeSelectedTeamsForWeek(week, selectedTeams);

  if (selectedTeams.includes(normalizedTeam)) {
    selectedTeams = selectedTeams.filter((item) => item !== normalizedTeam);
    if (selectedLock && !selectedTeams.includes(selectedLock)) {
      selectedLock = null;
    }
    return;
  }

  selectedTeams = selectedTeams.filter((item) => !matchupTeams.includes(normalizeTeamName(item)));

  if (selectedTeams.length >= 7) {
    showMessage('You must select exactly 7 games before saving.');
    return;
  }

  selectedTeams.push(normalizedTeam);
  if (selectedLock && !selectedTeams.includes(selectedLock)) {
    selectedLock = null;
  }
}

function updateWeekZeroPickedTeam(week, team, choice) {
  const normalizedTeam = normalizeTeamName(team);
  if (!canUserPickWeekZeroTeam(normalizedTeam, currentUserEmail)) {
    showMessage(`${normalizedTeam} is locked because its first game has already started.`);
    return;
  }

  const selectionKey = getWeekZeroSelectionKey(normalizedTeam, choice);
  selectedTeams = normalizeSelectedTeamsForWeek(week, selectedTeams);

  const existingSelectionKey = selectedTeams.find((item) => {
    const parsed = parseWeekZeroSelectionKey(item);
    return parsed && parsed.team === normalizedTeam;
  });

  if (existingSelectionKey === selectionKey) {
    selectedTeams = selectedTeams.filter((item) => item !== selectionKey);
    if (selectedLock && !selectedTeams.includes(selectedLock)) {
      selectedLock = null;
    }
    return;
  }

  if (!existingSelectionKey && selectedTeams.length >= 7) {
    showMessage('You must select exactly 7 games before saving.');
    return;
  }

  selectedTeams = selectedTeams.filter((item) => {
    const parsed = parseWeekZeroSelectionKey(item);
    return !(parsed && parsed.team === normalizedTeam);
  });

  selectedTeams.push(selectionKey);
  if (selectedLock && !selectedTeams.includes(selectedLock)) {
    selectedLock = null;
  }
}

async function saveWeekPicks(playerId = null) {
  selectedTeams = normalizeSelectedTeamsForWeek(selectedWeek, selectedTeams);
  const weekData = getWeekData(selectedWeek);
  if (!weekData) {
    showMessage('Unable to save picks for this week.');
    return false;
  }

  if (!isWeekZero(selectedWeek)) {
    const offTeams = new Set(
      (weekData.matchups || [])
        .filter((matchup) => matchup.homeLine === 'OFF')
        .flatMap((matchup) => [normalizeTeamName(matchup.away), normalizeTeamName(matchup.home)])
    );
    selectedTeams = selectedTeams.filter((team) => !offTeams.has(normalizeTeamName(team)));
    if (selectedLock && offTeams.has(normalizeTeamName(selectedLock))) {
      selectedLock = null;
    }
  } else {
    const lockedTeams = new Set(
      (weekData.winTotals || [])
        .map((entry) => normalizeTeamName(entry.team))
        .filter((team) => !canUserPickWeekZeroTeam(team, currentUserEmail))
    );

    selectedTeams = selectedTeams.filter((selectionKey) => {
      const parsed = parseWeekZeroSelectionKey(selectionKey);
      return parsed && !lockedTeams.has(parsed.team);
    });

    if (selectedLock) {
      const parsedLock = parseWeekZeroSelectionKey(selectedLock);
      if (!parsedLock || lockedTeams.has(parsedLock.team)) {
        selectedLock = null;
      }
    }
  }

  if (selectedTeams.length !== 7) {
    showMessage('You must select exactly 7 games before saving.');
    return false;
  }

  if (!selectedLock || !selectedTeams.includes(selectedLock)) {
    showMessage('You must choose a Super Lock before saving.');
    return false;
  }

  if (selectedLock && !selectedTeams.includes(selectedLock)) {
    selectedLock = null;
  }

  const picksForWeek = isWeekZero(selectedWeek)
    ? selectedTeams
      .map((selectionKey) => {
        const parsed = parseWeekZeroSelectionKey(selectionKey);
        if (!parsed) {
          return null;
        }
        const teamEntry = weekData.winTotals?.find((entry) => normalizeTeamName(entry.team) === parsed.team);
        if (!teamEntry) {
          return null;
        }

        return {
          week: selectedWeek,
          team: parsed.team,
          choice: parsed.choice,
          line: String(teamEntry.winTotal),
          matchup: `${parsed.team} Win Total ${teamEntry.winTotal}`,
          awayScore: null,
          homeScore: null,
          score: '',
          correct: false,
          push: false
        };
      })
      .filter(Boolean)
    : selectedTeams.map((team) => {
      const matchup = weekData.matchups.find((m) => m.away === team || m.home === team);
      const line = team === matchup.home ? matchup.homeLine : invertLine(matchup.homeLine);
      const outcome = getPickOutcome({ week: selectedWeek, team, home: matchup.home, away: matchup.away }, matchup);
      return {
        week: selectedWeek,
        away: matchup.away,
        home: matchup.home,
        team,
        line,
        matchup: `${matchup.away} @ ${matchup.home}`,
        awayScore: outcome.awayScore,
        homeScore: outcome.homeScore,
        score: outcome.score,
        correct: outcome.correct,
        push: outcome.push
      };
    });

  const standingsUsers = loadStandingsUsers();
  const explicitTarget = playerId ? standingsUsers.find((user) => getEntryId(user) === playerId || user.name === playerId) : null;
  const activeEntry = ensureActiveEntryId();
  const targetUser = explicitTarget || activeEntry;
  if (!targetUser) {
    showMessage('Could not determine which entry to save.');
    return false;
  }

  const targetEntryId = getEntryId(targetUser);
  const targetName = targetUser.name || getCurrentUserDisplayLabel();
  const updatedPicks = (Array.isArray(targetUser.picks) ? targetUser.picks : []).filter((pick) => pick.week !== selectedWeek).concat(picksForWeek);
  const updatedSuperLocks = {
    ...(targetUser.superLocks && typeof targetUser.superLocks === 'object' ? targetUser.superLocks : {})
  };
  if (selectedLock) {
    updatedSuperLocks[selectedWeek] = selectedLock;
  } else {
    delete updatedSuperLocks[selectedWeek];
  }

  const isActiveTarget = targetEntryId && targetEntryId === normalizeEntryId(activeEntryId);
  if (isActiveTarget) {
    myPicks = updatedPicks;
    superLocks = updatedSuperLocks;
    savePicks();
    saveSuperLocks();
  }

  const userIndex = standingsUsers.findIndex((user) => getEntryId(user) === targetEntryId);
  const mergedUser = {
    ...targetUser,
    picks: updatedPicks,
    superLocks: updatedSuperLocks
  };
  if (userIndex >= 0) {
    standingsUsers[userIndex] = mergedUser;
  } else {
    standingsUsers.unshift(mergedUser);
  }
  saveStandingsUsers(standingsUsers);

  let serverSaved = false;
  let serverSaveError = '';
  if (isOwnedByCurrentUser(mergedUser)) {
    try {
      const avatar = getAvatarConfigForEntry(mergedUser);
      const response = await fetch('/api/standings-me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          entryId: getServerEntryId(targetEntryId),
          displayName: mergedUser.name,
          picks: updatedPicks,
          superLocks: updatedSuperLocks,
          joinedContests: Array.isArray(mergedUser.joinedContests) ? mergedUser.joinedContests : ['super7'],
          avatarInitial: avatar.initial,
          avatarColor: avatar.color,
          avatarTextColor: avatar.textColor
        })
      });
      serverSaved = response.ok;
      if (!serverSaved) {
        const payload = await response.json().catch(() => null);
        serverSaveError = payload?.error || 'The server rejected the save request.';
      }
    } catch {
      serverSaved = false;
      serverSaveError = 'Unable to reach the server.';
    }
  } else if (isCurrentUserCommissioner() && targetEntryId) {
    serverSaved = await saveStandingsUserPicksToServer(
      targetEntryId,
      mergedUser.email,
      mergedUser.name,
      updatedPicks,
      updatedSuperLocks
    );
    if (!serverSaved) {
      serverSaveError = 'The server rejected the save request.';
    }
  }

  if ((isOwnedByCurrentUser(mergedUser) || targetEntryId) && !serverSaved) {
    const syncError = serverSaveError || 'Server sync failed.';
    showMessage(`Saved ${selectedTeams.length} picks for ${targetName} in Week ${selectedWeek} locally. ${syncError}`);
    return { localSaved: true, serverSaved: false, error: syncError };
  }

  if (isActiveTarget) {
    syncCurrentUserStandingsRow();
  }
  showMessage(`Saved ${selectedTeams.length} picks for ${targetName} in Week ${selectedWeek}.`);
  return true;
}

function generateWeekMatchups(week) {
  if (week === 1) {
    return week1Matchups;
  }

  if (week === 2) {
    return week2Matchups;
  }

  if (week === 3) {
    return week3Matchups;
  }

  if (week === 4) {
    return week4Matchups;
  }

  if (week === 5) {
    return week5Matchups;
  }

  if (week === 6) {
    return week6Matchups;
  }

  if (week === 7) {
    return week7Matchups;
  }

  if (week === 8) {
    return week8Matchups;
  }

  if (week === 9) {
    return week9Matchups;
  }

  if (week === 10) {
    return week10Matchups;
  }

  if (week === 11) {
    return week11Matchups;
  }

  if (week === 12) {
    return week12Matchups;
  }

  if (week === 13) {
    return week13Matchups;
  }

  if (week === 14) {
    return week14Matchups;
  }

  if (week === 15) {
    return week15Matchups;
  }

  if (week === 16) {
    return week16Matchups;
  }

  if (week === 17) {
    return week17Matchups;
  }

  if (week === 18) {
    return week18Matchups;
  }

  const adjustment = ((week - 1) % 7 - 3) * 0.5;
  const matchupTimes = ['1:00 PM CT', '4:05 PM CT', '4:25 PM CT', '8:20 PM CT'];
  const matchupDays = ['Sun', 'Sun', 'Sun', 'Mon'];
  return Array.from({ length: 16 }, (_, index) => {
    const away = nflBaseSpreads[index * 2];
    const home = nflBaseSpreads[index * 2 + 1];
    return {
      away: away.name,
      home: home.name,
      homeLine: formatSpread(home.base + adjustment),
      day: matchupDays[index % matchupDays.length],
      time: matchupTimes[index % matchupTimes.length]
    };
  });
}

const contests = {
  super7: {
    id: 'super7',
    name: 'Super 7',
    description: 'Pick seven teams each week. Week 0 uses season win totals (over/under), and Weeks 1-18 use game spreads.',
    weeks: [
      {
        week: 0,
        winTotals: weekZeroWinTotals.map((entry) => ({ ...entry }))
      },
      ...Array.from({ length: 18 }, (_, index) => ({
        week: index + 1,
        matchups: generateWeekMatchups(index + 1),
        byes: getWeekByes(index + 1)
      }))
    ]
  }
};

checkSession();
startLiveClock();

loginForm.addEventListener('submit', function (event) {
  event.preventDefault();
  const email = document.getElementById('email').value.trim().toLowerCase();
  const password = document.getElementById('password').value;

  const endpoint = isSignUpMode ? '/api/signup' : '/api/login';
  const body = { email, password };

  if (isSignUpMode) {
    const confirmPassword = confirmPasswordInput.value;

    if (password !== confirmPassword) {
      showMessage('Passwords do not match.');
      return;
    }
  }

  fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(body)
  })
    .then(async function (response) {
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Unable to complete the request.');
      }
      return result;
    })
    .then(function (result) {
      currentUserEmail = result.email;
      ensureDefaultContestJoined();
      updateLoggedInUserDisplay();
      updateCommissionerNavVisibility();
      loginForm.reset();
      showProtectedPage();
    })
    .catch(function (error) {
      showMessage(error.message);
    });
});

toggleFormButton.addEventListener('click', function () {
  isSignUpMode = !isSignUpMode;
  formTitle.textContent = isSignUpMode ? 'Create your account' : 'Log in';
  submitButton.textContent = isSignUpMode ? 'Create account' : 'Log in';
  toggleFormButton.textContent = isSignUpMode ? 'Back to login' : 'Create an account';
  confirmPasswordField.classList.toggle('hidden', !isSignUpMode);
  confirmPasswordInput.required = isSignUpMode;
  formMessage.textContent = '';
  loginForm.reset();
});

logoutButton.addEventListener('click', function () {
  fetch('/api/logout', { method: 'POST', credentials: 'same-origin' })
    .finally(function () {
      currentUserEmail = null;
      updateLoggedInUserDisplay();
      updateCommissionerNavVisibility();
      formMessage.textContent = '';
      loginCard.classList.remove('hidden');
      protectedCard.classList.add('hidden');
      currentPage = 'home';
    });
});

navLinks.forEach(function (link) {
  link.addEventListener('click', function () {
    selectPage(link.dataset.page);
  });
});

function checkSession() {
  fetch('/api/session', { credentials: 'same-origin' })
    .then(function (response) {
      if (!response.ok) {
        return null;
      }
      return response.json();
    })
    .then(function (result) {
      if (result?.email) {
        currentUserEmail = result.email;
        updateLoggedInUserDisplay();
        updateCommissionerNavVisibility();
        showProtectedPage();
      }
    });
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getAvatarMarkup(player, fallbackLabel = 'P') {
  const candidateEmail = typeof player?.email === 'string' && player.email.trim() ? player.email.trim() : (typeof player?.name === 'string' && player.name.includes('@') ? player.name : '');
  const sourceEmail = candidateEmail || currentUserEmail;
  const hasEntryAvatar = player && (getEntryId(player) || player.avatarInitial || player.avatarColor || player.avatarTextColor || player.avatar_initial || player.avatar_color || player.avatar_text_color);
  const avatarConfig = hasEntryAvatar
    ? getAvatarConfigForEntry(player)
    : (sourceEmail ? getAvatarConfigForEmail(sourceEmail) : getAvatarDefaults(typeof player?.name === 'string' ? player.name : fallbackLabel));
  const label = typeof player?.name === 'string' && player.name.trim() ? player.name.trim() : (sourceEmail ? getDisplayName(sourceEmail) : fallbackLabel);
  const initial = avatarConfig.initial || getAvatarDefaults(label).initial;
  const tooltip = escapeHtml(typeof player?.email === 'string' && player.email.trim() ? player.email : label);
  return `<span class="player-avatar" title="${tooltip}" style="background:${avatarConfig.color}; color:${avatarConfig.textColor};">${escapeHtml(initial)}</span>`;
}

function getLockedAvatarMarkup() {
  return '<span class="player-avatar player-avatar-locked" title="Pick locked until kickoff" aria-label="Locked pick"><span class="padlock">🔒</span></span>';
}

function getHomePageSelectionMarkup(player, pick) {
  const playerEmail = getOwnerEmail(player);
  const currentUserEmailNormalized = (currentUserEmail || '').trim().toLowerCase();
  const currentPlayerView = Boolean(playerEmail && playerEmail === currentUserEmailNormalized);
  const canReveal = Boolean(pick) && canRevealPickForViewer(pick, {
    isCurrentPlayerView: currentPlayerView,
    isCommissioner: isCurrentUserCommissioner(),
    now: new Date()
  });
  return canReveal ? getAvatarMarkup(player) : getLockedAvatarMarkup();
}

function renderHomePage() {
  pageTitle.textContent = 'Home';
  pageText.textContent = 'Current-week matchups and who picked each side.';
  updateSiteStatusBar();

  const currentWeek = getCurrentContestWeek();
  const availableWeeks = (contests.super7.weeks || [])
    .map((weekData) => Number(weekData.week))
    .filter((week) => Number.isFinite(week) && week > 0);
  if (!availableWeeks.includes(Number(homeDisplayWeek))) {
    homeDisplayWeek = currentWeek;
  }
  const displayWeek = homeDisplayWeek;
  const weekData = getWeekData(displayWeek);
  const allPlayers = Array.isArray(loadStandingsUsers()) ? loadStandingsUsers() : [];
  const selectionsByTeam = new Map();

  allPlayers.forEach((player) => {
    const picks = Array.isArray(player?.picks) ? player.picks : [];
    picks.forEach((pick) => {
      if (Number(pick.week) !== Number(displayWeek)) {
        return;
      }

      const teamName = normalizeTeamName(pick.team || pick.home || pick.away || '');
      if (!teamName) {
        return;
      }

      if (!selectionsByTeam.has(teamName)) {
        selectionsByTeam.set(teamName, []);
      }
      selectionsByTeam.get(teamName).push({ player, pick });
    });
  });

  const matchups = [...(weekData?.matchups || [])].sort((a, b) => {
    const left = getMatchupSortValue(a);
    const right = getMatchupSortValue(b);
    return left[0] - right[0] || left[1] - right[1] || left[2].localeCompare(right[2]);
  });

  pageBody.innerHTML = `
    <div class="contest-card home-matchups-card">
      <div class="contest-card-header home-matchups-header">
        <div>
          <h2>Week ${displayWeek} Matchups</h2>
          <p>See the spread and which players picked each side.</p>
        </div>
        <div class="picks-filter-field home-week-filter">
          <label for="home-week-select">Week</label>
          <select id="home-week-select">
            ${availableWeeks.map((week) => `
              <option value="${week}" ${week === displayWeek ? 'selected' : ''}>Week ${week}</option>
            `).join('')}
          </select>
        </div>
      </div>
      <div class="home-matchups-grid">
        ${matchups.map((matchup) => {
          const awayTeam = normalizeTeamName(matchup.away);
          const homeTeam = normalizeTeamName(matchup.home);
          const awayPlayers = (selectionsByTeam.get(awayTeam) || []).map(({ player, pick }) => getHomePageSelectionMarkup(player, pick)).join('');
          const homePlayers = (selectionsByTeam.get(homeTeam) || []).map(({ player, pick }) => getHomePageSelectionMarkup(player, pick)).join('');
          const awayPickers = awayPlayers ? `<div class="avatar-row">${awayPlayers}</div>` : '<div class="avatar-row empty">No picks</div>';
          const homePickers = homePlayers ? `<div class="avatar-row">${homePlayers}</div>` : '<div class="avatar-row empty">No picks</div>';
          const spreadScoreResult = getMatchupSpreadScoreResult(displayWeek, matchup);
          const scoreMarkup = spreadScoreResult.hasResult
            ? `<div class="mini-matchup-scoreboard"><span class="mini-score mini-score-${spreadScoreResult.awayClass}">${escapeHtml(awayTeam)} ${spreadScoreResult.awayScore}</span><span class="mini-score-divider">-</span><span class="mini-score mini-score-${spreadScoreResult.homeClass}">${escapeHtml(homeTeam)} ${spreadScoreResult.homeScore}</span></div>`
            : '<div class="mini-matchup-scoreboard"><span class="mini-score mini-score-pending">No final score yet</span></div>';
          return `
            <div class="mini-matchup-card">
              <div class="mini-matchup-row">
                <div class="mini-team-block">
                  <div class="mini-team-topline">
                    <span class="mini-team-name">${escapeHtml(awayTeam)}</span>
                    <span class="mini-team-line">${escapeHtml(invertLine(matchup.homeLine))}</span>
                  </div>
                  ${awayPickers}
                </div>
                <div class="mini-vs">@</div>
                <div class="mini-team-block mini-team-right">
                  <div class="mini-team-topline">
                    <span class="mini-team-name">${escapeHtml(homeTeam)}</span>
                    <span class="mini-team-line">${escapeHtml(matchup.homeLine)}</span>
                  </div>
                  ${homePickers}
                </div>
              </div>
              ${scoreMarkup}
              <div class="mini-matchup-time">${escapeHtml(getLocalKickoffLabel(matchup, currentWeek))}</div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  const homeWeekSelect = pageBody.querySelector('#home-week-select');
  if (homeWeekSelect) {
    homeWeekSelect.addEventListener('change', function () {
      homeDisplayWeek = Number(homeWeekSelect.value);
      renderHomePage();
    });
  }
}

async function renderCommishPage() {
  pageTitle.textContent = 'Commish';
  pageText.textContent = 'Manage site members.';

  if (!isCurrentUserCommissioner()) {
    pageBody.innerHTML = '<p class="help-text">Only the commissioner can access this page.</p>';
    return;
  }

  updateSiteStatusBar();

  try {
    const response = await fetch('/api/commish-users', { credentials: 'same-origin' });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || 'Unable to load member list.');
    }

    const users = Array.isArray(payload.users) ? payload.users : [];
    pageBody.innerHTML = `
      <div class="contest-card">
        <div class="contest-card-header">
          <h2>Site members</h2>
          <p>Review each account and remove a user from the website when needed.</p>
        </div>
        <table class="mypicks-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Standings name</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${users.length
              ? users.map((user) => {
                  const email = String(user.email || '');
                  const displayName = String(user.displayName || user.email || '');
                  const isCommissioner = email.toLowerCase() === COMMISSIONER_EMAIL.toLowerCase();
                  return `
                    <tr>
                      <td>${escapeHtml(email)}</td>
                      <td>${escapeHtml(displayName)}</td>
                      <td>
                        ${isCommissioner
                          ? '<span class="result-mark correct" title="Commissioner">👑</span>'
                          : `<button type="button" class="secondary-button remove-user-button" data-email="${escapeHtml(email)}">Remove</button>`}
                      </td>
                    </tr>
                  `;
                }).join('')
              : '<tr><td colspan="3">No members found.</td></tr>'}
          </tbody>
        </table>
      </div>
    `;

    pageBody.querySelectorAll('.remove-user-button').forEach((button) => {
      button.addEventListener('click', async function () {
        const email = button.dataset.email;
        if (!email) {
          return;
        }

        const confirmed = window.confirm(`Remove ${email} from the website? This will delete their account and associated data.`);
        if (!confirmed) {
          return;
        }

        try {
          const response = await fetch('/api/commish-remove-user', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ email })
          });
          const payload = await response.json();
          if (!response.ok) {
            throw new Error(payload.error || 'Unable to remove user.');
          }
          showMessage(`${email} removed.`);
          renderCommishPage();
        } catch (error) {
          showMessage(error.message);
        }
      });
    });
  } catch (error) {
    pageBody.innerHTML = `<p class="help-text">Unable to load the member list.</p>`;
    showMessage(error.message);
  }
}

function renderNewsPage() {
  pageTitle.textContent = 'Standings';
  pageText.textContent = 'Current conference standings.';
  updateSiteStatusBar();
  pageBody.innerHTML = `
    <div class="contest-card">
      <div class="contest-card-header">
        <h2>NFL Standings</h2>
        <p>Live-style standings view for the current season.</p>
      </div>
      <div class="contest-card">
        <p><strong>AFC East</strong></p>
        <p>Buffalo Bills 4-2</p>
        <p>Miami Dolphins 3-3</p>
        <p>New England Patriots 2-4</p>
        <p>New York Jets 2-4</p>
      </div>
      <div class="contest-card">
        <p><strong>NFC North</strong></p>
        <p>Green Bay Packers 4-2</p>
        <p>Detroit Lions 4-2</p>
        <p>Chicago Bears 2-4</p>
        <p>Minnesota Vikings 2-4</p>
      </div>
    </div>
  `;
}

function renderMyInfoPage() {
  pageTitle.textContent = 'My Info';
  pageText.textContent = 'Manage your entries, name, and avatar settings.';
  updateSiteStatusBar();

  const ownedEntries = getCurrentUserEntries();
  const activeEntry = ensureActiveEntryId() || ownedEntries[0];
  if (!activeEntry) {
    pageBody.innerHTML = '<p class="help-text">No entries found for your account yet.</p>';
    return;
  }

  const currentName = activeEntry.name || getDisplayName(currentUserEmail);
  const avatarConfig = getAvatarConfigForEntry(activeEntry);
  pageBody.innerHTML = `
    <div class="contest-card">
      <div class="contest-card-header">
        <h2>Entry profile</h2>
        <p>Create extra entries and customize each entry's display name and avatar.</p>
      </div>
      <div class="entry-select-wrap">
        <div class="entry-select-field">
          <label for="entry-select">Active entry</label>
          <select id="entry-select">
            ${ownedEntries.map((entry) => {
              const entryId = getEntryId(entry);
              const selected = entryId === getEntryId(activeEntry) ? 'selected' : '';
              const fullLabel = String(entry.name || entry.email || 'Entry');
              const displayLabel = fullLabel.length > 50 ? fullLabel.slice(0, 50) : fullLabel;
              return `<option value="${escapeHtml(entryId)}" ${selected}>${escapeHtml(displayLabel)}</option>`;
            }).join('')}
          </select>
        </div>
      </div>
      <div class="button-row">
        <button type="button" class="secondary-button" id="add-entry-button">Add Entry</button>
      </div>
      <div class="button-row">
        <button type="button" class="secondary-button" id="remove-entry-button">Remove Entry</button>
      </div>
      <div class="avatar-preview-wrap">
        <span class="player-avatar avatar-preview" style="background:${avatarConfig.color}; color:${avatarConfig.textColor};">${escapeHtml(avatarConfig.initial)}</span>
      </div>
      <form id="display-name-form">
        <label for="display-name">Name</label>
        <input type="text" id="display-name" name="display-name" value="${escapeHtml(currentName)}" maxlength="40" />

        <div class="avatar-config-row">
          <div class="avatar-config-field">
            <label for="avatar-initial">Avatar initials (up to 3)</label>
            <input type="text" id="avatar-initial" name="avatar-initial" value="${escapeHtml(avatarConfig.initial)}" maxlength="3" />
          </div>

          <div class="avatar-config-field">
            <label for="avatar-color">Avatar color</label>
            <input type="color" id="avatar-color" name="avatar-color" value="${escapeHtml(avatarConfig.color)}" />
          </div>

          <div class="avatar-config-field">
            <label for="avatar-text-color">Text color</label>
            <input type="color" id="avatar-text-color" name="avatar-text-color" value="${escapeHtml(avatarConfig.textColor)}" />
          </div>
        </div>

        <button type="submit" class="secondary-button">Save profile</button>
      </form>
    </div>
  `;

  const entrySelect = pageBody.querySelector('#entry-select');
  if (entrySelect) {
    entrySelect.addEventListener('change', function () {
      const selectedEntry = getEntryById(entrySelect.value);
      if (!selectedEntry || !isOwnedByCurrentUser(selectedEntry)) {
        return;
      }
      activeEntryId = getEntryId(selectedEntry);
      hydrateLocalStateFromEntry(selectedEntry);
      updateLoggedInUserDisplay();
      renderMyInfoPage();
    });
  }

  const addEntryButton = pageBody.querySelector('#add-entry-button');
  if (addEntryButton) {
    addEntryButton.addEventListener('click', async function () {
      const latestOwnedEntries = getCurrentUserEntries();
      if (latestOwnedEntries.length >= 3) {
        showPopupMessage('A single email can only have a maximum of 3 entries. Please use an existing entry or remove one before adding another.');
        return;
      }

      const baseName = (getCurrentUserDisplayLabel() || currentUserEmail || 'Entry').replace(/\s+\d+$/, '').trim();
      let proposedName = `${baseName} ${latestOwnedEntries.length + 1}`;
      const existingNames = new Set(latestOwnedEntries.map((entry) => normalizeEntryName(entry.name || '')));
      let suffix = latestOwnedEntries.length + 1;
      while (existingNames.has(normalizeEntryName(proposedName))) {
        suffix += 1;
        proposedName = `${baseName} ${suffix}`;
      }

      try {
        const response = await fetch('/api/entries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ displayName: proposedName })
        });
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.error || 'Unable to create a new entry.');
        }

        await refreshStandingsUsersFromServer();
        const newEntry = payload.entry || getCurrentUserEntries()[0];
        activeEntryId = getEntryId(newEntry);
        if (newEntry) {
          hydrateLocalStateFromEntry(newEntry);
        }
        updateLoggedInUserDisplay();
        showMessage('New entry created.');
        renderMyInfoPage();
      } catch (error) {
        if ((error.message || '').toLowerCase().includes('maximum of 3 entries')) {
          showPopupMessage('A single email can only have a maximum of 3 entries. Please use an existing entry or remove one before adding another.');
        } else if ((error.message || '').toLowerCase().includes('already exists')) {
          showPopupMessage('That entry name is already being used by another entry on this email. Choose a unique name and try again.');
        } else {
          showMessage(error.message);
        }
      }
    });
  }

  const removeEntryButton = pageBody.querySelector('#remove-entry-button');
  if (removeEntryButton) {
    removeEntryButton.addEventListener('click', async function () {
      const latestOwnedEntries = getCurrentUserEntries();
      if (latestOwnedEntries.length <= 1) {
        showPopupMessage('You must keep at least one entry for this email address.');
        return;
      }

      const selectedEntry = ensureActiveEntryId() || activeEntry;
      const selectedEntryId = getServerEntryId(getEntryId(selectedEntry));
      if (!selectedEntryId) {
        showPopupMessage('Unable to determine which entry to remove.');
        return;
      }

      const entryName = selectedEntry.name || 'Entry';
      showConfirmPopup({
        title: 'Remove Entry',
        message: `Remove the entry "${entryName}"? This will delete its picks and avatar. This cannot be undone.`,
        confirmText: 'Remove Entry',
        onConfirm: async function () {
          try {
            const response = await fetch('/api/entries-delete', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'same-origin',
              body: JSON.stringify({ entryId: selectedEntryId, entryName: entryName })
            });
            const payload = await response.json();
            if (!response.ok) {
              throw new Error(payload.error || 'Unable to remove entry.');
            }

            activeEntryId = null;
            await refreshStandingsUsersFromServer();
            const remainingEntries = getCurrentUserEntries();
            const nextActiveEntry = remainingEntries[0] || null;
            if (nextActiveEntry) {
              activeEntryId = getEntryId(nextActiveEntry);
              hydrateLocalStateFromEntry(nextActiveEntry);
            }
            updateLoggedInUserDisplay();
            showMessage('Entry removed.');
            renderMyInfoPage();
            return true;
          } catch (error) {
            if ((error.message || '').toLowerCase().includes('at least one entry')) {
              throw new Error('You must keep at least one entry for this email address.');
            }

            throw new Error(error.message || 'Unable to remove entry.');
          }
        }
      });
    });
  }

  const form = pageBody.querySelector('#display-name-form');
  if (form) {
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      const nameInput = pageBody.querySelector('#display-name');
      const initialInput = pageBody.querySelector('#avatar-initial');
      const colorInput = pageBody.querySelector('#avatar-color');
      const textColorInput = pageBody.querySelector('#avatar-text-color');
      if (!nameInput || !initialInput || !colorInput || !textColorInput) {
        return;
      }

      const updatedName = (nameInput.value || '').trim() || (currentUserEmail || 'Entry');
      const duplicateName = loadStandingsUsers().some((user) => {
        const sameEntry = getEntryId(user) === getEntryId(activeEntry);
        const sameOwner = isOwnedByCurrentUser(user);
        return sameOwner && !sameEntry && normalizeEntryName(user.name || '') === normalizeEntryName(updatedName);
      });
      if (duplicateName) {
        showPopupMessage('That entry name is already being used by another entry on this email. Choose a unique name and try again.');
        return;
      }

      const avatar = {
        initial: initialInput.value,
        color: colorInput.value,
        textColor: textColorInput.value
      };

      const standingsUsers = loadStandingsUsers();
      const activeIndex = standingsUsers.findIndex((user) => getEntryId(user) === getEntryId(activeEntry));
      if (activeIndex >= 0) {
        standingsUsers[activeIndex] = {
          ...standingsUsers[activeIndex],
          name: updatedName,
          avatarInitial: normalizeAvatarInitial(avatar.initial),
          avatarColor: avatar.color,
          avatarTextColor: avatar.textColor
        };
        saveStandingsUsers(standingsUsers);
      }

      if (getEntryId(activeEntry) === normalizeEntryId(activeEntryId)) {
        saveDisplayName(updatedName, currentUserEmail);
      }

      try {
        const response = await fetch('/api/standings-me', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            entryId: getServerEntryId(getEntryId(activeEntry)),
            displayName: updatedName,
            picks: Array.isArray(activeEntry.picks) ? activeEntry.picks : myPicks,
            superLocks: activeEntry.superLocks || superLocks,
            joinedContests: Array.isArray(activeEntry.joinedContests) ? activeEntry.joinedContests : joinedContests,
            avatarInitial: normalizeAvatarInitial(avatar.initial),
            avatarColor: avatar.color,
            avatarTextColor: avatar.textColor
          })
        });
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.error || 'Unable to save profile.');
        }

        await refreshStandingsUsersFromServer();
        const syncedEntry = getEntryById(getEntryId(activeEntry));
        if (syncedEntry && getEntryId(syncedEntry) === normalizeEntryId(activeEntryId)) {
          hydrateLocalStateFromEntry(syncedEntry);
        }
        updateLoggedInUserDisplay();
        showMessage('Profile updated.');
        renderMyInfoPage();
      } catch (error) {
        if ((error.message || '').toLowerCase().includes('already exists')) {
          showPopupMessage('That entry name is already being used by another entry on this email. Choose a unique name and try again.');
        } else {
          showMessage(error.message);
        }
      }
    });
  }
}

function renderSuper7Contest() {
  const contest = contests.super7;
  const currentWeek = getCurrentContestWeek();
  const currentUserLabel = getCurrentUserDisplayLabel();
  const players = (() => {
    const standingsUsers = loadStandingsUsers();
    const ownedEntries = standingsUsers
      .filter((user) => isOwnedByCurrentUser(user))
      .map((user) => {
        const entryId = getEntryId(user);
        const isActiveEntry = entryId === normalizeEntryId(activeEntryId);
        return {
          id: entryId,
          label: user.name || currentUserLabel || 'You',
          picks: isActiveEntry ? myPicks : (Array.isArray(user.picks) ? user.picks : []),
          superLocks: isActiveEntry ? superLocks : (user.superLocks || {}),
          ownerEmail: getOwnerEmail(user)
        };
      });

    const fallbackEntryId = normalizeEntryId(activeEntryId) || 'local-primary';
    const ownList = ownedEntries.length
      ? ownedEntries
      : [{ id: fallbackEntryId, label: currentUserLabel || 'You', picks: myPicks, superLocks, ownerEmail: (currentUserEmail || '').trim().toLowerCase() }];

    if (!isCurrentUserCommissioner()) {
      return ownList;
    }

    const otherEntries = standingsUsers
      .filter((user) => !isOwnedByCurrentUser(user))
      .map((user) => ({
        id: getEntryId(user),
        label: user.name,
        picks: Array.isArray(user.picks) ? user.picks : [],
        superLocks: user.superLocks || {},
        ownerEmail: getOwnerEmail(user)
      }));

    return ownList.concat(otherEntries);
  })();

  const allAvailableWeeks = Array.from({ length: 19 }, (_, index) => index);
  if (!Number.isFinite(selectedWeek) || selectedWeek < 0 || selectedWeek > 18) {
    selectedWeek = currentWeek;
  }
  const activePlayer = players.find((player) => player.id === currentEditingPlayerName || player.label === currentEditingPlayerName) || players[0];
  const activeWeek = allAvailableWeeks.includes(Number(selectedWeek)) ? Number(selectedWeek) : currentWeek;
  selectedWeek = activeWeek;
  const selectedPlayerId = activePlayer.id;

  const weekData = getWeekData(activeWeek);
  const isWeekZeroMode = isWeekZero(activeWeek);
  const isEditableWeek = canEditPicksForWeek(activeWeek, currentUserEmail, activePlayer.id);
  pageTitle.textContent = contest.name;
  pageText.textContent = contest.description;
  const sortedMatchups = [...(weekData?.matchups || [])].sort((a, b) => {
    const left = getMatchupSortValue(a);
    const right = getMatchupSortValue(b);
    return left[0] - right[0] || left[1] - right[1] || left[2].localeCompare(right[2]);
  });

  pageBody.innerHTML = `
    <div class="contest-card picks-filter-card">
      <div class="picks-filter-bar">
        <div class="picks-filter-field">
          <label for="super7-week-select">Week</label>
          <select id="super7-week-select">
            ${allAvailableWeeks.map((week) => `
              <option value="${week}" ${week === activeWeek ? 'selected' : ''}>Week ${week}</option>
            `).join('')}
          </select>
        </div>
        <div class="picks-filter-field">
          <label for="super7-player-select">Player</label>
          <select id="super7-player-select">
            ${players.map((player) => `
              <option value="${player.id}" ${player.id === selectedPlayerId ? 'selected' : ''}>${player.label}</option>
            `).join('')}
          </select>
        </div>
      </div>
    </div>

    <div class="contest-card">
      <div class="contest-card-header">
        <h2>${contest.name}</h2>
      </div>
      ${weekData ? `
        <div class="contest-summary">
          <p>${isEditableWeek ? `Select games for week ${activeWeek}.` : `Week ${activeWeek} is locked for editing.`}</p>
          <p>${selectedTeams.length} game${selectedTeams.length === 1 ? '' : 's'} selected${selectedLock ? `, super lock: ${formatLockLabel(activeWeek, selectedLock)}` : ', 0 super locks selected'}</p>
        </div>
        ${isWeekZeroMode ? `
          <div class="week-zero-grid">
            ${(weekData?.winTotals || []).map((entry) => {
              const normalizedTeam = normalizeTeamName(entry.team);
              const underKey = getWeekZeroSelectionKey(normalizedTeam, 'under');
              const overKey = getWeekZeroSelectionKey(normalizedTeam, 'over');
              const selectedChoice = getWeekZeroChoiceForTeam(normalizedTeam);
              const underSelected = selectedChoice === 'under';
              const overSelected = selectedChoice === 'over';
              const selectedKey = underSelected ? underKey : overSelected ? overKey : null;
              const teamLocked = !canUserPickWeekZeroTeam(normalizedTeam, currentUserEmail);
              const lockLabel = teamLocked ? `First game has started for ${entry.team}` : '';
              return `
                <div class="week-zero-row">
                  <div class="week-zero-side week-zero-side-under">
                    <button type="button" class="select-team-button week-zero-under${underSelected ? ' selected' : ''}" data-team="${normalizedTeam}" data-choice="under" ${teamLocked ? `disabled title="${lockLabel}"` : ''}>Under</button>
                    ${underSelected ? `<button type="button" class="super-lock-toggle week-zero-lock-toggle${selectedLock === underKey ? ' active' : ''}" data-selection-key="${underKey}" aria-label="${selectedLock === underKey ? 'Remove Super Lock from' : 'Set Super Lock on'} ${entry.team} under">${selectedLock === underKey ? '🔒' : '🔓'}</button>` : ''}
                  </div>
                  <div class="week-zero-team-line">
                    <strong>${entry.team}</strong>
                    <span>${entry.winTotal} wins</span>
                  </div>
                  <div class="week-zero-side week-zero-side-over">
                    <button type="button" class="select-team-button week-zero-over${overSelected ? ' selected' : ''}" data-team="${normalizedTeam}" data-choice="over" ${teamLocked ? `disabled title="${lockLabel}"` : ''}>Over</button>
                    ${overSelected ? `<button type="button" class="super-lock-toggle week-zero-lock-toggle${selectedLock === overKey ? ' active' : ''}" data-selection-key="${overKey}" aria-label="${selectedLock === overKey ? 'Remove Super Lock from' : 'Set Super Lock on'} ${entry.team} over">${selectedLock === overKey ? '🔒' : '🔓'}</button>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="matchup-grid">
            ${sortedMatchups.map((matchup) => {
              const awayLine = invertLine(matchup.homeLine);
              const isOffLine = matchup.homeLine === 'OFF';
              const awaySelected = selectedTeams.includes(normalizeTeamName(matchup.away));
              const homeSelected = selectedTeams.includes(normalizeTeamName(matchup.home));
              const matchupKey = getMatchupKey(matchup);
              const matchupKickoffLabel = getLocalKickoffLabel(matchup, activeWeek);
              const matchupNotes = matchup.notes || '';
              return `
                <div class="matchup-row">
                  <div class="matchup-pick-row">
                    <button type="button" class="select-team-button${awaySelected ? ' selected' : ''}" data-matchup-key="${matchupKey}" data-team="${normalizeTeamName(matchup.away)}" data-away="${normalizeTeamName(matchup.away)}" data-home="${normalizeTeamName(matchup.home)}" data-home-line="${matchup.homeLine}" ${isOffLine ? 'disabled' : ''}>${matchup.away} ${awayLine}</button>
                    ${awaySelected && !isOffLine ? `<button type="button" class="super-lock-toggle${selectedLock === normalizeTeamName(matchup.away) ? ' active' : ''}" data-team="${normalizeTeamName(matchup.away)}" aria-label="${selectedLock === normalizeTeamName(matchup.away) ? 'Remove Super Lock from' : 'Set'} ${matchup.away}">${selectedLock === normalizeTeamName(matchup.away) ? '🔒' : '🔓'}</button>` : ''}
                  </div>
                  <span class="matchup-vs">@</span>
                  <div class="matchup-pick-row">
                    <button type="button" class="select-team-button home${homeSelected ? ' selected' : ''}" data-matchup-key="${matchupKey}" data-team="${normalizeTeamName(matchup.home)}" data-away="${normalizeTeamName(matchup.away)}" data-home="${normalizeTeamName(matchup.home)}" data-home-line="${matchup.homeLine}" ${isOffLine ? 'disabled' : ''}>${matchup.home} ${matchup.homeLine}</button>
                    ${homeSelected && !isOffLine ? `<button type="button" class="super-lock-toggle${selectedLock === normalizeTeamName(matchup.home) ? ' active' : ''}" data-team="${normalizeTeamName(matchup.home)}" aria-label="${selectedLock === normalizeTeamName(matchup.home) ? 'Remove Super Lock from' : 'Set'} ${matchup.home}">${selectedLock === normalizeTeamName(matchup.home) ? '🔒' : '🔓'}</button>` : ''}
                  </div>
                  <div class="matchup-time">${matchupKickoffLabel}</div>
                  ${matchupNotes ? `<div class="matchup-note">${matchupNotes}</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
          ${Array.isArray(weekData?.byes) && weekData.byes.length ? `
            <div class="byes-section">
              <div class="contest-card-header byes-header">
                <h3>Byes</h3>
              </div>
              <div class="week-zero-grid">
                ${weekData.byes.map((team) => `
                  <div class="week-zero-row week-bye-row">
                    <div class="week-zero-side" aria-hidden="true"></div>
                    <div class="week-zero-team-line">
                      <strong>${team}</strong>
                      <span>Bye</span>
                    </div>
                    <div class="week-zero-side week-zero-side-over" aria-hidden="true"></div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        `}
        ${isEditableWeek ? `
          <div class="selection-summary">
            ${selectedTeams.length ? `<p class="help-text">${selectedLock ? `Super Lock: ${formatLockLabel(activeWeek, selectedLock)}` : 'Tap the padlock next to a selected pick to mark it as your Super Lock.'}</p>` : '<p class="help-text">No teams selected yet.</p>'}
          </div>
          <div class="button-row">
            <button type="button" class="secondary-button" id="save-week-picks">Save picks</button>
            <button type="button" class="secondary-button" id="clear-week-picks">Clear selections</button>
          </div>
        ` : '<p class="help-text">This week is locked and cannot be edited.</p>'}
      ` : '<p class="help-text">Choose a week to view the matchup board and build your 7-game card.</p>'}
      <button type="button" class="secondary-button" id="back-to-picks">Back to My Picks</button>
    </div>
  `;

  const weekFilter = pageBody.querySelector('#super7-week-select');
  if (weekFilter) {
    weekFilter.addEventListener('change', function () {
      selectedWeek = Number(weekFilter.value);
      const player = players.find((entry) => entry.id === currentEditingPlayerName) || activePlayer || players[0];
      currentEditingPlayerName = player.id;
      selectedTeams = normalizeSelectedTeamsForWeek(selectedWeek, (player.picks || []).filter((pick) => pick.week === selectedWeek).map((pick) => getPickSelectionKey(pick)));
      selectedLock = normalizeSelectedLockForWeek(selectedWeek, player.superLocks?.[selectedWeek] || null, selectedTeams);
      renderSuper7Contest();
    });
  }

  const playerFilter = pageBody.querySelector('#super7-player-select');
  if (playerFilter) {
    playerFilter.addEventListener('change', function () {
      const chosenPlayerId = playerFilter.value;
      const player = players.find((entry) => entry.id === chosenPlayerId) || players[0];
      currentEditingPlayerName = player.id;
      selectedWeek = Number(weekFilter?.value || selectedWeek || currentWeek);
      selectedTeams = normalizeSelectedTeamsForWeek(selectedWeek, (player.picks || []).filter((pick) => pick.week === selectedWeek).map((pick) => getPickSelectionKey(pick)));
      selectedLock = normalizeSelectedLockForWeek(selectedWeek, player.superLocks?.[selectedWeek] || null, selectedTeams);
      renderSuper7Contest();
    });
  }

  updateSiteStatusBar();

  pageBody.querySelectorAll('.select-team-button').forEach((button) => {
    button.addEventListener('click', function () {
      if (!isEditableWeek) {
        showPopupMessage(`Week ${selectedWeek} is locked and can't be edited.`);
        return;
      }
      const team = button.dataset.team;
      const choice = button.dataset.choice;
      if (isWeekZeroMode && choice) {
        updateWeekZeroPickedTeam(selectedWeek, team, choice);
      } else {
        const matchupKey = button.dataset.matchupKey;
        updatePickedTeam(selectedWeek, matchupKey, team);
      }
      renderSuper7Contest();
    });
  });

  const saveButton = pageBody.querySelector('#save-week-picks');
  if (saveButton) {
    saveButton.addEventListener('click', async function () {
      if (!isEditableWeek) {
        showPopupMessage(`Week ${selectedWeek} is locked and can't be edited.`);
        return;
      }
      const savedWeek = selectedWeek;
      const savedPickCount = selectedTeams.length;
      const result = await saveWeekPicks(currentEditingPlayerName || activePlayer.id);
      if (result === false) {
        showPopupMessage('Your picks are not valid yet. You must select exactly 7 games and choose one Super Lock before saving.');
        return;
      }
      if (result?.serverSaved === false) {
        showPopupMessage(`Your picks were saved only on this device. ${result.error}`);
        return;
      }
      selectPage('mypicks');
      showPopupMessage(`Saved ${savedPickCount} picks for Week ${savedWeek}.`);
    });
  }

  pageBody.querySelectorAll('.super-lock-toggle').forEach((button) => {
    button.addEventListener('click', function () {
      if (!isEditableWeek) {
        showPopupMessage(`Week ${selectedWeek} is locked and can't be edited.`);
        return;
      }
      const lockValue = button.dataset.selectionKey || button.dataset.team;
      selectedLock = selectedLock === lockValue ? null : lockValue;
      renderSuper7Contest();
    });
  });

  const clearButton = pageBody.querySelector('#clear-week-picks');
  if (clearButton) {
    clearButton.addEventListener('click', function () {
      if (!isEditableWeek) {
        showPopupMessage(`Week ${selectedWeek} is locked and can't be edited.`);
        return;
      }
      selectedTeams = [];
      selectedLock = null;
      if (currentEditingPlayerName) {
        const player = players.find((entry) => entry.id === currentEditingPlayerName || entry.label === currentEditingPlayerName) || players[0];
        if (player && player.superLocks) {
          delete player.superLocks[selectedWeek];
        }
      }
      showMessage('Cleared selections and Super Lock for this week.');
      renderSuper7Contest();
    });
  }

  const backButton = pageBody.querySelector('#back-to-picks');
  if (backButton) {
    backButton.addEventListener('click', function () {
      selectedContest = null;
      selectPage('mypicks');
    });
  }
}

function selectPage(page) {
  if (page === 'commish' && !isCurrentUserCommissioner()) {
    page = 'home';
  }

  currentPage = page;
  navLinks.forEach(function (link) {
    link.classList.toggle('active', link.dataset.page === page);
  });

  const lastEditedPlayerName = currentEditingPlayerName;
  selectedContest = null;
  selectedWeek = 1;
  selectedTeam = null;
  currentEditingPlayerName = null;

  if (page === 'home') {
    renderHomePage();
  } else if (page === 'smacktalk') {
    renderSmackTalkPage();
  } else if (page === 'commish') {
    renderCommishPage();
  } else if (page === 'news') {
    renderNewsPage();
  } else if (page === 'myinfo' || page === 'about') {
    renderMyInfoPage();
  } else if (page === 'mypicks') {
    renderMyPicksPage(isCurrentUserCommissioner() && lastEditedPlayerName ? lastEditedPlayerName : 'me');
  } else {
    renderHomePage();
  }
}

function formatSmackPostTime(timestamp) {
  if (!timestamp) {
    return '';
  }

  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(date);
}

function normalizeSmackTalkMessage(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeSmackTalkGifUrl(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isValidSmackTalkGifUrl(value) {
  const gifUrl = normalizeSmackTalkGifUrl(value);
  if (!gifUrl) {
    return true;
  }

  if (gifUrl.length > SMACK_TALK_MAX_GIF_URL_CHARS) {
    return false;
  }

  try {
    const parsed = new URL(gifUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }

    const looksLikeGifAsset = /\.gif($|\?)/i.test(parsed.pathname) || /giphy|tenor/i.test(parsed.hostname);
    return looksLikeGifAsset;
  } catch {
    return false;
  }
}

function insertTextAtCursor(textarea, textToInsert) {
  if (!textarea || typeof textarea.value !== 'string') {
    return;
  }

  const start = typeof textarea.selectionStart === 'number' ? textarea.selectionStart : textarea.value.length;
  const end = typeof textarea.selectionEnd === 'number' ? textarea.selectionEnd : textarea.value.length;
  const prefix = textarea.value.slice(0, start);
  const suffix = textarea.value.slice(end);
  textarea.value = `${prefix}${textToInsert}${suffix}`;
  const nextCaret = start + textToInsert.length;
  textarea.setSelectionRange(nextCaret, nextCaret);
}

async function fetchSmackTalkGifSuggestions(query = '', cursor = '') {
  const params = new URLSearchParams();
  if (query && query.trim()) {
    params.set('q', query.trim());
  }
  if (cursor && cursor.trim()) {
    params.set('pos', cursor.trim());
  }
  params.set('limit', String(SMACK_TALK_GIF_SEARCH_LIMIT));

  const response = await fetch(`/api/gif-suggestions?${params.toString()}`, { credentials: 'same-origin' });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'Unable to load GIF suggestions.');
  }

  return {
    items: Array.isArray(payload.items) ? payload.items : [],
    next: typeof payload.next === 'string' ? payload.next : ''
  };
}

async function fetchSmackTalkPosts() {
  const response = await fetch('/api/smack-posts', { credentials: 'same-origin' });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'Unable to load Smack Talk posts.');
  }
  return Array.isArray(payload.posts) ? payload.posts : [];
}

async function createSmackTalkPost(message, entryId = null, gifUrl = '') {
  const response = await fetch('/api/smack-posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({
      message,
      entryId: entryId || undefined,
      gifUrl: gifUrl || undefined,
      parentPostId: null
    })
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'Unable to post to Smack Talk.');
  }
  return payload.post;
}

async function createSmackTalkReply(message, parentPostId, entryId = null, gifUrl = '') {
  const response = await fetch('/api/smack-posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({
      message,
      entryId: entryId || undefined,
      gifUrl: gifUrl || undefined,
      parentPostId: parentPostId || undefined
    })
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'Unable to post reply.');
  }
  return payload.post;
}

async function updateSmackTalkPost(postId, message, gifUrl = '') {
  const response = await fetch(`/api/smack-posts/${encodeURIComponent(postId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({
      message,
      gifUrl: gifUrl || undefined
    })
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'Unable to update Smack Talk post.');
  }
  return payload.post;
}

async function deleteSmackTalkPost(postId) {
  const response = await fetch(`/api/smack-posts/${encodeURIComponent(postId)}`, {
    method: 'DELETE',
    credentials: 'same-origin'
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'Unable to delete Smack Talk post.');
  }
  return true;
}

async function toggleSmackTalkReaction(postId, emoji) {
  const response = await fetch(`/api/smack-posts/${encodeURIComponent(postId)}/reactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ emoji })
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'Unable to update reaction.');
  }
  return payload;
}

function isLikelyEmojiReaction(value) {
  const candidate = String(value || '').trim();
  if (!candidate || candidate.length > 16 || /\s/.test(candidate)) {
    return false;
  }

  return /[\p{Extended_Pictographic}\uFE0F]/u.test(candidate);
}

function getSmackTalkReactionSearchResults(query = '') {
  const normalizedQuery = String(query || '').trim().toLowerCase();
  const seen = new Set();
  const results = [];

  for (const item of SMACK_TALK_EMOJI_LIBRARY) {
    const emoji = String(item?.emoji || '').trim();
    if (!emoji || seen.has(emoji)) {
      continue;
    }

    const keywords = String(item?.keywords || '').toLowerCase();
    const matched = !normalizedQuery || keywords.includes(normalizedQuery) || emoji.includes(normalizedQuery);
    if (!matched) {
      continue;
    }

    seen.add(emoji);
    results.push({ emoji, keywords: item.keywords || '' });
    if (results.length >= SMACK_TALK_REACTION_SEARCH_LIMIT) {
      break;
    }
  }

  return results;
}

async function renderSmackTalkPage() {
  pageTitle.textContent = 'Smack Talk';
  pageText.textContent = 'Post, edit, and reply to short messages for the full group.';
  updateSiteStatusBar();

  let posts = [];
  try {
    posts = await fetchSmackTalkPosts();
  } catch (error) {
    showMessage(error.message || 'Unable to load Smack Talk posts.');
  }

  const postsById = new Map(posts.map((post) => [post.id, post]));
  const topLevelPosts = posts.filter((post) => !post.parentPostId);
  const repliesByParent = new Map();
  posts.forEach((post) => {
    if (!post.parentPostId) {
      return;
    }

    const parentId = post.parentPostId;
    if (!repliesByParent.has(parentId)) {
      repliesByParent.set(parentId, []);
    }
    repliesByParent.get(parentId).push(post);
  });
  repliesByParent.forEach((replies) => {
    replies.sort((left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime());
  });

  const currentEmailNormalized = String(currentUserEmail || '').trim().toLowerCase();
  const isCommissioner = isCurrentUserCommissioner();
  const renderPostMarkup = function (post, options = {}) {
    const { isReply = false } = options;
    const safeMessage = escapeHtml(post.message || '').replace(/\n/g, '<br />');
    const postAuthorEmail = String(post.authorEmail || '').trim().toLowerCase();
    const canManagePost = isCommissioner || postAuthorEmail === currentEmailNormalized;
    const editedLabel = post.editedAt ? '<span class="smack-post-edited">Edited</span>' : '';
    const replyTargetId = post.parentPostId || post.id;
    const rawReactions = Array.isArray(post.reactions) ? post.reactions : [];
    const reactionMap = new Map(rawReactions.map((reaction) => [
      String(reaction.emoji || ''),
      {
        count: Number(reaction.count) || 0,
        reactedByCurrentUser: Boolean(reaction.reactedByCurrentUser),
        reactors: Array.isArray(reaction.reactors) ? reaction.reactors : []
      }
    ]));
    const knownReactionSet = new Set(SMACK_TALK_REACTION_CHOICES);
    const displayReactions = [
      ...SMACK_TALK_REACTION_CHOICES.map((emoji) => {
        const details = reactionMap.get(emoji) || { count: 0, reactedByCurrentUser: false, reactors: [] };
        return {
          emoji,
          count: details.count,
          reactedByCurrentUser: details.reactedByCurrentUser,
          reactors: Array.isArray(details.reactors) ? details.reactors : []
        };
      }),
      ...rawReactions
        .filter((reaction) => reaction?.emoji && !knownReactionSet.has(reaction.emoji))
        .map((reaction) => ({
          emoji: reaction.emoji,
          count: Number(reaction.count) || 0,
          reactedByCurrentUser: Boolean(reaction.reactedByCurrentUser),
          reactors: Array.isArray(reaction.reactors) ? reaction.reactors : []
        }))
    ];
    return `
      <article class="smack-post${isReply ? ' smack-post-reply' : ''}">
        <div class="smack-post-header">
          <strong class="smack-post-author">${escapeHtml(post.displayName || post.authorEmail || 'Player')}</strong>
          <div class="smack-post-meta">
            <span class="smack-post-time">${escapeHtml(formatSmackPostTime(post.createdAt))}</span>
            ${editedLabel}
          </div>
        </div>
        <p class="smack-post-message">${safeMessage}</p>
        ${post.gifUrl ? `<div class="smack-post-gif-wrap"><img class="smack-post-gif" src="${escapeHtml(post.gifUrl)}" alt="GIF shared by ${escapeHtml(post.displayName || post.authorEmail || 'player')}" loading="lazy" /></div>` : ''}
        <div class="smack-post-reactions">
          ${displayReactions.map((reaction) => {
            const reactedBy = Array.isArray(reaction.reactors) ? reaction.reactors.filter(Boolean) : [];
            const hoverText = reactedBy.length
              ? `Reacted by: ${reactedBy.join(', ')}`
              : `React with ${reaction.emoji || 'emoji'}`;
            return `
            <button
              type="button"
              class="smack-reaction-button${reaction.reactedByCurrentUser ? ' is-active' : ''}"
              data-post-id="${escapeHtml(post.id || '')}"
              data-emoji="${escapeHtml(reaction.emoji || '')}"
              aria-label="${escapeHtml(hoverText)}"
              title="${escapeHtml(hoverText)}"
            >
              <span class="smack-reaction-emoji">${escapeHtml(reaction.emoji || '')}</span>
              ${reaction.count > 0 ? `<span class="smack-reaction-count">${reaction.count}</span>` : ''}
            </button>
          `;
          }).join('')}
          <div class="smack-reaction-more-wrap">
            <button
              type="button"
              class="smack-reaction-more-toggle"
              data-post-id="${escapeHtml(post.id || '')}"
              aria-label="Search more reactions"
            >
              +
            </button>
            <div class="smack-reaction-picker hidden" data-post-id="${escapeHtml(post.id || '')}">
              <div class="smack-reaction-picker-header">
                <input type="search" class="smack-reaction-search" placeholder="Search emoji reactions" data-post-id="${escapeHtml(post.id || '')}" />
              </div>
              <div class="smack-reaction-search-grid" data-post-id="${escapeHtml(post.id || '')}"></div>
            </div>
          </div>
        </div>
        <div class="smack-post-actions">
          <button type="button" class="smack-post-reply-button" data-post-id="${escapeHtml(replyTargetId)}" data-author="${escapeHtml(post.displayName || post.authorEmail || 'Player')}">Reply</button>
          ${canManagePost ? `<button type="button" class="smack-post-edit-button" data-post-id="${escapeHtml(post.id || '')}" data-author="${escapeHtml(post.displayName || post.authorEmail || 'Player')}">Edit</button>` : ''}
          ${canManagePost ? `<button type="button" class="smack-post-delete" data-post-id="${escapeHtml(post.id || '')}" data-author="${escapeHtml(post.displayName || post.authorEmail || 'Player')}">Delete</button>` : ''}
        </div>
      </article>
    `;
  };

  pageBody.innerHTML = `
    <div class="contest-card">
      <div class="contest-card-header">
        <h2>Post to the wall</h2>
        <p>Keep it short: up to ${SMACK_TALK_MAX_CHARS} characters.</p>
      </div>
      <form id="smack-talk-form" class="smack-talk-form">
        <p class="smack-compose-mode" id="smack-compose-mode">New post</p>
        <label for="smack-talk-message">Message</label>
        <textarea id="smack-talk-message" name="smack-talk-message" maxlength="${SMACK_TALK_MAX_CHARS}" rows="4" required placeholder="What do you have to say?"></textarea>
        <div class="smack-compose-tools">
          <button type="button" class="secondary-button smack-tool-button" id="smack-emoji-toggle">Emoji</button>
          <button type="button" class="secondary-button smack-tool-button" id="smack-gif-toggle">GIF</button>
        </div>
        <div class="smack-emoji-picker hidden" id="smack-emoji-picker">
          <div class="smack-picker-header">
            <input type="search" id="smack-emoji-search" placeholder="Search emoji" />
          </div>
          <div class="smack-emoji-grid" id="smack-emoji-grid"></div>
        </div>
        <div class="smack-gif-picker hidden" id="smack-gif-picker">
          <div class="smack-picker-header smack-gif-search-row">
            <input type="search" id="smack-gif-search" placeholder="Search GIFs" />
            <button type="button" class="secondary-button smack-gif-search-button" id="smack-gif-search-button">Search</button>
          </div>
          <p class="smack-gif-status" id="smack-gif-status">Trending GIF suggestions</p>
          <div class="smack-gif-grid" id="smack-gif-grid"></div>
          <div class="button-row">
            <button type="button" class="secondary-button smack-gif-more hidden" id="smack-gif-more">Load more</button>
          </div>
        </div>
        <input type="hidden" id="smack-talk-gif-url" name="smack-talk-gif-url" value="" />
        <div class="smack-selected-gif hidden" id="smack-selected-gif">
          <img id="smack-selected-gif-preview" class="smack-selected-gif-preview" alt="Selected GIF preview" loading="lazy" />
          <button type="button" class="secondary-button smack-selected-gif-clear" id="smack-selected-gif-clear">Clear GIF</button>
        </div>
        <input type="hidden" id="smack-compose-mode-value" value="new" />
        <input type="hidden" id="smack-compose-target-post-id" value="" />
        <div class="smack-talk-form-footer">
          <p class="smack-talk-char-count" id="smack-talk-char-count">0 / ${SMACK_TALK_MAX_CHARS}</p>
          <div class="smack-compose-buttons">
            <button type="button" class="secondary-button smack-talk-cancel hidden" id="smack-talk-cancel">Cancel</button>
            <button type="submit" class="secondary-button smack-talk-submit" id="smack-talk-submit">Post</button>
          </div>
        </div>
      </form>
    </div>

    <div class="contest-card">
      <div class="contest-card-header">
        <h2>Wall</h2>
        <p>Newest posts first.</p>
      </div>
      <div class="smack-talk-list">
        ${topLevelPosts.length
          ? topLevelPosts.map((post) => {
            const replies = repliesByParent.get(post.id) || [];
            return `
              <div class="smack-post-thread">
                ${renderPostMarkup(post, { isReply: false })}
                ${replies.length
                  ? `<div class="smack-reply-list">${replies.map((replyPost) => renderPostMarkup(replyPost, { isReply: true })).join('')}</div>`
                  : ''}
              </div>
            `;
          }).join('')
          : '<p class="help-text">No posts yet. Start the conversation.</p>'}
      </div>
    </div>
  `;

  const smackForm = pageBody.querySelector('#smack-talk-form');
  const smackInput = pageBody.querySelector('#smack-talk-message');
  const gifUrlInput = pageBody.querySelector('#smack-talk-gif-url');
  const smackCount = pageBody.querySelector('#smack-talk-char-count');
  const smackSubmit = pageBody.querySelector('#smack-talk-submit');
  const smackCancel = pageBody.querySelector('#smack-talk-cancel');
  const composeModeValue = pageBody.querySelector('#smack-compose-mode-value');
  const composeTargetPostId = pageBody.querySelector('#smack-compose-target-post-id');
  const composeModeLabel = pageBody.querySelector('#smack-compose-mode');
  const emojiToggleButton = pageBody.querySelector('#smack-emoji-toggle');
  const gifToggleButton = pageBody.querySelector('#smack-gif-toggle');
  const emojiPicker = pageBody.querySelector('#smack-emoji-picker');
  const gifPicker = pageBody.querySelector('#smack-gif-picker');
  const emojiSearchInput = pageBody.querySelector('#smack-emoji-search');
  const emojiGrid = pageBody.querySelector('#smack-emoji-grid');
  const gifSearchInput = pageBody.querySelector('#smack-gif-search');
  const gifSearchButton = pageBody.querySelector('#smack-gif-search-button');
  const gifStatus = pageBody.querySelector('#smack-gif-status');
  const gifGrid = pageBody.querySelector('#smack-gif-grid');
  const gifMoreButton = pageBody.querySelector('#smack-gif-more');
  const selectedGifWrap = pageBody.querySelector('#smack-selected-gif');
  const selectedGifPreview = pageBody.querySelector('#smack-selected-gif-preview');
  const clearSelectedGifButton = pageBody.querySelector('#smack-selected-gif-clear');

  let gifNextCursor = '';
  let gifActiveQuery = '';

  const syncSelectedGifPreview = function () {
    const gifUrl = normalizeSmackTalkGifUrl(gifUrlInput?.value || '');
    const valid = isValidSmackTalkGifUrl(gifUrl);
    if (!selectedGifWrap || !selectedGifPreview) {
      return;
    }

    if (!gifUrl || !valid) {
      selectedGifWrap.classList.add('hidden');
      selectedGifPreview.removeAttribute('src');
      return;
    }

    selectedGifWrap.classList.remove('hidden');
    selectedGifPreview.src = gifUrl;
  };

  const renderEmojiGrid = function (query = '') {
    if (!emojiGrid) {
      return;
    }

    const normalizedQuery = query.trim().toLowerCase();
    const items = SMACK_TALK_EMOJI_LIBRARY.filter((item) => {
      if (!normalizedQuery) {
        return true;
      }
      return item.keywords.includes(normalizedQuery) || item.emoji.includes(normalizedQuery);
    });

    emojiGrid.innerHTML = items.length
      ? items.map((item) => `<button type="button" class="smack-emoji-item" data-emoji="${escapeHtml(item.emoji)}" title="${escapeHtml(item.keywords)}">${item.emoji}</button>`).join('')
      : '<p class="help-text">No emoji found.</p>';

    emojiGrid.querySelectorAll('.smack-emoji-item').forEach((button) => {
      button.addEventListener('click', function () {
        const emoji = button.dataset.emoji || '';
        if (!emoji || !smackInput) {
          return;
        }
        const spacer = smackInput.value && !smackInput.value.endsWith(' ') ? ' ' : '';
        insertTextAtCursor(smackInput, `${spacer}${emoji}`);
        updateCount();
        smackInput.focus();
      });
    });
  };

  const renderGifGrid = function (items) {
    if (!gifGrid) {
      return;
    }

    gifGrid.innerHTML = Array.isArray(items) && items.length
      ? items.map((item) => `
          <button type="button" class="smack-gif-item" data-gif-url="${escapeHtml(item.url || '')}" title="${escapeHtml(item.title || 'GIF')}" >
            <img src="${escapeHtml(item.previewUrl || item.url || '')}" alt="${escapeHtml(item.title || 'GIF suggestion')}" loading="lazy" />
          </button>
        `).join('')
      : '<p class="help-text">No GIF results.</p>';
  };

  const loadGifResults = async function ({ query = '', append = false } = {}) {
    if (!gifStatus || !gifMoreButton) {
      return;
    }

    const requestedQuery = query.trim();
    const cursor = append ? gifNextCursor : '';
    gifStatus.textContent = append ? 'Loading more GIFs...' : 'Loading GIF suggestions...';
    gifMoreButton.disabled = true;

    try {
      const result = await fetchSmackTalkGifSuggestions(requestedQuery, cursor);
      gifActiveQuery = requestedQuery;
      gifNextCursor = result.next || '';
      gifStatus.textContent = requestedQuery ? `Results for "${requestedQuery}"` : 'Trending GIF suggestions';
      if (append && gifGrid) {
        const existing = gifGrid.innerHTML;
        const nextItemsMarkup = result.items.map((item) => `
          <button type="button" class="smack-gif-item" data-gif-url="${escapeHtml(item.url || '')}" title="${escapeHtml(item.title || 'GIF')}" >
            <img src="${escapeHtml(item.previewUrl || item.url || '')}" alt="${escapeHtml(item.title || 'GIF suggestion')}" loading="lazy" />
          </button>
        `).join('');
        gifGrid.innerHTML = nextItemsMarkup ? `${existing}${nextItemsMarkup}` : existing;
      } else {
        renderGifGrid(result.items);
      }

      gifMoreButton.classList.toggle('hidden', !gifNextCursor);
      gifMoreButton.disabled = false;
    } catch (error) {
      gifStatus.textContent = error.message || 'Unable to load GIF suggestions.';
      if (!append) {
        renderGifGrid([]);
      }
      gifMoreButton.classList.add('hidden');
      gifMoreButton.disabled = false;
    }
  };

  const setComposeMode = function (mode = 'new', postId = '') {
    if (!composeModeValue || !composeTargetPostId || !composeModeLabel || !smackSubmit) {
      return;
    }

    composeModeValue.value = mode;
    composeTargetPostId.value = postId || '';

    if (mode === 'reply') {
      const targetPost = postsById.get(postId);
      const author = targetPost?.displayName || targetPost?.authorEmail || 'player';
      composeModeLabel.textContent = `Replying to ${author}`;
      smackSubmit.textContent = 'Reply';
      smackCancel?.classList.remove('hidden');
      if (smackInput) {
        smackInput.value = '';
      }
      if (gifUrlInput) {
        gifUrlInput.value = '';
      }
    } else if (mode === 'edit') {
      const targetPost = postsById.get(postId);
      const author = targetPost?.displayName || targetPost?.authorEmail || 'player';
      composeModeLabel.textContent = `Editing post from ${author}`;
      smackSubmit.textContent = 'Save Edit';
      smackCancel?.classList.remove('hidden');
      if (smackInput) {
        smackInput.value = targetPost?.message || '';
      }
      if (gifUrlInput) {
        gifUrlInput.value = targetPost?.gifUrl || '';
      }
    } else {
      composeModeLabel.textContent = 'New post';
      smackSubmit.textContent = 'Post';
      smackCancel?.classList.add('hidden');
      composeTargetPostId.value = '';
      if (smackInput) {
        smackInput.value = '';
      }
      if (gifUrlInput) {
        gifUrlInput.value = '';
      }
    }

    syncSelectedGifPreview();
    updateCount();
    smackInput?.focus();
  };

  const updateCount = function () {
    if (!smackInput || !smackCount) {
      return;
    }
    const count = smackInput.value.length;
    smackCount.textContent = `${count} / ${SMACK_TALK_MAX_CHARS}`;
    smackCount.classList.toggle('warn', count > SMACK_TALK_MAX_CHARS - 40);
  };

  updateCount();
  renderEmojiGrid();
  syncSelectedGifPreview();
  smackInput?.addEventListener('input', updateCount);
  gifUrlInput?.addEventListener('input', syncSelectedGifPreview);

  emojiToggleButton?.addEventListener('click', function () {
    emojiPicker?.classList.toggle('hidden');
    gifPicker?.classList.add('hidden');
    if (!emojiPicker?.classList.contains('hidden')) {
      emojiSearchInput?.focus();
    }
  });

  gifToggleButton?.addEventListener('click', async function () {
    const opening = gifPicker?.classList.contains('hidden');
    gifPicker?.classList.toggle('hidden');
    emojiPicker?.classList.add('hidden');
    if (opening) {
      await loadGifResults({ query: gifSearchInput?.value || '', append: false });
      gifSearchInput?.focus();
    }
  });

  emojiSearchInput?.addEventListener('input', function () {
    renderEmojiGrid(emojiSearchInput.value || '');
  });

  const runGifSearch = async function () {
    await loadGifResults({ query: gifSearchInput?.value || '', append: false });
  };

  gifSearchButton?.addEventListener('click', runGifSearch);
  gifSearchInput?.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      runGifSearch();
    }
  });

  gifMoreButton?.addEventListener('click', function () {
    if (!gifNextCursor) {
      return;
    }
    loadGifResults({ query: gifActiveQuery, append: true });
  });

  clearSelectedGifButton?.addEventListener('click', function () {
    if (gifUrlInput) {
      gifUrlInput.value = '';
    }
    syncSelectedGifPreview();
  });

  gifGrid?.addEventListener('click', function (event) {
    const target = event.target instanceof Element ? event.target.closest('.smack-gif-item') : null;
    if (!target || !gifUrlInput) {
      return;
    }

    const selectedUrl = target.getAttribute('data-gif-url') || '';
    if (!selectedUrl) {
      return;
    }

    gifUrlInput.value = normalizeSmackTalkGifUrl(selectedUrl);
    syncSelectedGifPreview();
  });

  smackForm?.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!smackInput || !smackSubmit || !composeModeValue || !composeTargetPostId) {
      return;
    }

    const composeMode = composeModeValue.value || 'new';
    const targetPostId = composeTargetPostId.value || '';
    const message = normalizeSmackTalkMessage(smackInput.value);
    const gifUrl = normalizeSmackTalkGifUrl(gifUrlInput?.value || '');
    if (!message || message.length > SMACK_TALK_MAX_CHARS) {
      showMessage(`Message must be 1 to ${SMACK_TALK_MAX_CHARS} characters.`);
      return;
    }

    if (!isValidSmackTalkGifUrl(gifUrl)) {
      showMessage('Enter a valid GIF URL (https://...gif, Giphy, or direct GIF host).');
      return;
    }

    const activeEntry = ensureActiveEntryId();
    const entryId = getServerEntryId(getEntryId(activeEntry));

    smackSubmit.disabled = true;
    const originalButtonText = smackSubmit.textContent;
    smackSubmit.textContent = 'Posting...';
    try {
      if (composeMode === 'reply' && targetPostId) {
        await createSmackTalkReply(message, targetPostId, entryId, gifUrl);
        showMessage('Reply posted.');
      } else if (composeMode === 'edit' && targetPostId) {
        await updateSmackTalkPost(targetPostId, message, gifUrl);
        showMessage('Post updated.');
      } else {
        await createSmackTalkPost(message, entryId, gifUrl);
        showMessage('Posted to Smack Talk.');
      }

      await renderSmackTalkPage();
    } catch (error) {
      const fallback = composeMode === 'edit'
        ? 'Unable to update Smack Talk post.'
        : (composeMode === 'reply' ? 'Unable to post reply.' : 'Unable to post to Smack Talk.');
      showMessage(error.message || fallback);
    } finally {
      smackSubmit.disabled = false;
      smackSubmit.textContent = originalButtonText;
    }
  });

  smackCancel?.addEventListener('click', function () {
    setComposeMode('new');
  });

  pageBody.querySelectorAll('.smack-post-reply-button').forEach((button) => {
    button.addEventListener('click', function () {
      const postId = button.dataset.postId || '';
      if (!postId) {
        return;
      }
      setComposeMode('reply', postId);
    });
  });

  pageBody.querySelectorAll('.smack-post-edit-button').forEach((button) => {
    button.addEventListener('click', function () {
      const postId = button.dataset.postId || '';
      if (!postId) {
        return;
      }
      setComposeMode('edit', postId);
    });
  });

  pageBody.querySelectorAll('.smack-post-delete').forEach((button) => {
    button.addEventListener('click', function () {
      const postId = button.dataset.postId || '';
      const authorLabel = button.dataset.author || 'this user';
      if (!postId) {
        return;
      }

      showConfirmPopup({
        title: 'Delete Smack Talk Post',
        message: `Remove this post from ${authorLabel}?`,
        confirmText: 'Delete',
        onConfirm: async function () {
          button.disabled = true;
          try {
            await deleteSmackTalkPost(postId);
            showMessage('Smack Talk post deleted.');
            await renderSmackTalkPage();
          } catch (error) {
            showMessage(error.message || 'Unable to delete Smack Talk post.');
          } finally {
            button.disabled = false;
          }
        }
      });
    });
  });

  pageBody.querySelectorAll('.smack-reaction-button').forEach((button) => {
    button.addEventListener('click', async function () {
      const postId = button.dataset.postId || '';
      const emoji = button.dataset.emoji || '';
      if (!postId || !emoji) {
        return;
      }

      button.disabled = true;
      try {
        await toggleSmackTalkReaction(postId, emoji);
        await renderSmackTalkPage();
      } catch (error) {
        showMessage(error.message || 'Unable to update reaction.');
      } finally {
        button.disabled = false;
      }
    });
  });

  const closeOtherReactionPickers = function (keepPostId = '') {
    pageBody.querySelectorAll('.smack-reaction-picker').forEach((picker) => {
      const pickerPostId = picker.getAttribute('data-post-id') || '';
      if (pickerPostId !== keepPostId) {
        picker.classList.add('hidden');
      }
    });
  };

  const renderReactionSearchGrid = function (postId, query = '') {
    const targetPostId = String(postId || '').trim();
    if (!targetPostId) {
      return;
    }

    const grid = pageBody.querySelector(`.smack-reaction-search-grid[data-post-id="${CSS.escape(targetPostId)}"]`);
    if (!grid) {
      return;
    }

    const results = getSmackTalkReactionSearchResults(query);
    const normalizedQuery = String(query || '').trim();
    const hasCustomEmoji = isLikelyEmojiReaction(normalizedQuery) && !results.some((item) => item.emoji === normalizedQuery);

    const resultButtons = results.map((item) => `
      <button type="button" class="smack-reaction-search-item" data-post-id="${escapeHtml(targetPostId)}" data-emoji="${escapeHtml(item.emoji)}" title="${escapeHtml(item.keywords || 'emoji reaction')}">
        ${escapeHtml(item.emoji)}
      </button>
    `).join('');

    const customButton = hasCustomEmoji
      ? `
        <button type="button" class="smack-reaction-search-item smack-reaction-search-item-custom" data-post-id="${escapeHtml(targetPostId)}" data-emoji="${escapeHtml(normalizedQuery)}" title="Use ${escapeHtml(normalizedQuery)} as a reaction">
          ${escapeHtml(normalizedQuery)}
        </button>
      `
      : '';

    grid.innerHTML = resultButtons || customButton
      ? `${resultButtons}${customButton}`
      : '<p class="help-text">No emoji matches.</p>';
  };

  pageBody.querySelectorAll('.smack-reaction-more-toggle').forEach((button) => {
    button.addEventListener('click', function () {
      const postId = button.dataset.postId || '';
      if (!postId) {
        return;
      }

      const picker = pageBody.querySelector(`.smack-reaction-picker[data-post-id="${CSS.escape(postId)}"]`);
      const input = pageBody.querySelector(`.smack-reaction-search[data-post-id="${CSS.escape(postId)}"]`);
      if (!picker) {
        return;
      }

      const opening = picker.classList.contains('hidden');
      closeOtherReactionPickers(postId);
      picker.classList.toggle('hidden');
      if (opening) {
        renderReactionSearchGrid(postId, input?.value || '');
        input?.focus();
      }
    });
  });

  pageBody.querySelectorAll('.smack-reaction-search').forEach((input) => {
    input.addEventListener('input', function () {
      const postId = input.dataset.postId || '';
      renderReactionSearchGrid(postId, input.value || '');
    });
  });

  pageBody.querySelectorAll('.smack-reaction-search-grid').forEach((grid) => {
    const postId = grid.getAttribute('data-post-id') || '';
    renderReactionSearchGrid(postId, '');

    grid.addEventListener('click', async function (event) {
      const target = event.target instanceof Element ? event.target.closest('.smack-reaction-search-item') : null;
      if (!target) {
        return;
      }

      const reactionPostId = target.getAttribute('data-post-id') || '';
      const emoji = target.getAttribute('data-emoji') || '';
      if (!reactionPostId || !emoji) {
        return;
      }

      target.setAttribute('disabled', 'disabled');
      try {
        await toggleSmackTalkReaction(reactionPostId, emoji);
        await renderSmackTalkPage();
      } catch (error) {
        showMessage(error.message || 'Unable to update reaction.');
      } finally {
        target.removeAttribute('disabled');
      }
    });
  });
}

async function renderNewsPage() {
  pageTitle.textContent = 'Standings';
  pageText.textContent = 'Current contest standings for all players.';
  await refreshStandingsUsersFromServer();

  const standings = getStandingsRows();
  const perfectWeekBonusRows = getPerfectWeekBonusRows();
  const isCommissioner = isCurrentUserCommissioner();
  const prizeByPlace = { 0: '$250', 1: '$100', 2: '$25' };
  pageBody.innerHTML = `
    <div class="contest-card perfect-week-bonus-card">
      <div class="contest-card-header">
        <h2>Perfect Week Bonus Pot</h2>
        <p>$200 split by each entrant's share of all completed 7-0 weeks against the spread.</p>
      </div>
      ${perfectWeekBonusRows.length
        ? `<ul class="perfect-week-bonus-list">
            ${perfectWeekBonusRows.map((entry) => `
              <li>
                <strong>${escapeHtml(entry.name)}</strong>
                <span>${entry.perfectWeekCount} perfect week${entry.perfectWeekCount === 1 ? '' : 's'} · ${entry.bonusPercentage.toFixed(1).replace('.0', '')}% · $${entry.bonusAmount.toFixed(2)}</span>
              </li>
            `).join('')}
          </ul>`
        : '<p class="help-text">No perfect weeks yet.</p>'}
    </div>
    <div class="contest-card">
      <div class="contest-card-header">
        <h2>Contest Standings</h2>
        <p>Players earn 1 point for a correct pick, 0.5 for a push, and 0 for an incorrect pick. Super locks are worth double.</p>
      </div>
      <table class="mypicks-table">
        <thead>
          <tr>
            <th>Player</th>
            <th>Points</th>
            <th>Pick Record</th>
            <th>Super Lock Record</th>
            <th>Paid</th>
            <th>Weekly Picks Made</th>
          </tr>
        </thead>
        <tbody>
          ${standings.map((row, index) => `
            <tr>
              <td title="${escapeHtml(row.email || row.name)}">${prizeByPlace[index] ? `<span class="standings-prize">${prizeByPlace[index]}</span> ` : ''}${escapeHtml(row.name)}</td>
              <td>${row.points}</td>
              <td>${row.pickRecord}</td>
              <td>${row.superLockRecord}</td>
              <td>
                ${isCommissioner
                  ? `<button type="button" class="paid-toggle-button result-mark ${row.isPaid ? 'correct' : 'incorrect'}" data-entry-id="${escapeHtml(row.id || '')}" aria-label="Toggle paid status for ${row.name}">${row.isPaid ? '✅' : '❌'}</button>`
                  : row.paidStatus}
              </td>
              <td>${row.weeklyPicksMade}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;

  if (isCommissioner) {
    pageBody.querySelectorAll('.paid-toggle-button').forEach((button) => {
      button.addEventListener('click', async function () {
        const entryId = button.dataset.entryId;
        const standingsUsers = loadStandingsUsers();
        const user = standingsUsers.find((entry) => getEntryId(entry) === normalizeEntryId(entryId));
        if (!user) {
          return;
        }

        await setPaidStatusForStandingsUser(user.id || user.entryId, !user.paid);
        renderNewsPage();
      });
    });
  }
}

function canRevealPickForViewer(pick, { isCurrentPlayerView, isCommissioner, now = new Date() }) {
  if (isCurrentPlayerView || isCommissioner) {
    return true;
  }

  const pickWeek = Number(pick?.week);
  if (!Number.isFinite(pickWeek)) {
    return false;
  }

  if (isWeekZero(pickWeek)) {
    return true;
  }

  const currentWeek = Number(getCurrentContestWeek(now));
  if (pickWeek < currentWeek) {
    return true;
  }
  if (pickWeek > currentWeek) {
    return false;
  }

  const matchup = getMatchupForPick(pick);
  if (!matchup) {
    return false;
  }

  const kickoff = getMatchupKickoffDate(matchup, pickWeek);
  return now >= kickoff;
}

async function renderMyPicksPage(selectedPlayerId = 'me', selectedWeekValue = null) {
  pageTitle.textContent = 'My Picks';
  pageText.textContent = 'Your saved Super 7 selections.';
  updateSiteStatusBar();
  await refreshStandingsUsersFromServer();

  const currentWeek = getCurrentContestWeek();
  const visibleWeeks = Array.from({ length: 19 }, (_, index) => index);
  const currentUserLabel = getCurrentUserDisplayLabel();
  const players = (() => {
    const standingsUsers = loadStandingsUsers();
    const ownEntries = standingsUsers
      .filter((user) => isOwnedByCurrentUser(user))
      .map((user) => {
        const entryId = getEntryId(user);
        const isActiveEntry = entryId === normalizeEntryId(activeEntryId);
        return {
          id: entryId,
          label: user.name || currentUserLabel || 'You',
          picks: isActiveEntry ? myPicks : (Array.isArray(user.picks) ? user.picks : []),
          superLocks: isActiveEntry ? superLocks : (user.superLocks || {}),
          ownerEmail: getOwnerEmail(user)
        };
      });

    const otherEntries = standingsUsers
      .filter((user) => !isOwnedByCurrentUser(user))
      .map((user) => ({
        id: getEntryId(user),
        label: user.name,
        picks: Array.isArray(user.picks) ? user.picks : [],
        superLocks: user.superLocks || {},
        ownerEmail: getOwnerEmail(user)
      }));

    const fallbackId = normalizeEntryId(activeEntryId) || 'local-primary';
    const ownList = ownEntries.length
      ? ownEntries
      : [{ id: fallbackId, label: currentUserLabel || 'You', picks: myPicks, superLocks, ownerEmail: (currentUserEmail || '').trim().toLowerCase() }];

    return ownList.concat(otherEntries);
  })();

  const preferredPlayerId = selectedPlayerId === 'me' ? (normalizeEntryId(activeEntryId) || players[0]?.id) : selectedPlayerId;
  const activePlayer = players.find((player) => player.id === preferredPlayerId) || players[0];
  const requestedWeek = selectedWeekValue === null ? currentWeek : Number(selectedWeekValue);
  const activeWeek = visibleWeeks.includes(requestedWeek) ? requestedWeek : currentWeek;
  const playerPicks = (activePlayer.picks || []).sort((a, b) => a.week - b.week);
  const picksByWeek = playerPicks.reduce((groups, pick) => {
    if (!groups[pick.week]) groups[pick.week] = [];
    groups[pick.week].push(pick);
    return groups;
  }, {});
  const weekPicks = picksByWeek[activeWeek] || [];
  const lock = activePlayer.superLocks?.[activeWeek];
  const isCurrentPlayerView = activePlayer.ownerEmail === (currentUserEmail || '').trim().toLowerCase();
  const isCommissionerViewer = isCurrentUserCommissioner();
  const canEditSelectedWeek = canEditPicksForWeek(activeWeek, currentUserEmail, activePlayer.id) && (isCurrentPlayerView || isCommissionerViewer);
  const visibilityNow = new Date();

  if (!visibleWeeks.length) {
    pageBody.innerHTML = '<p>You have not saved any picks yet. Sign up for the Super 7 contest and start adding selections.</p>';
  }

  pageBody.innerHTML = `
    <div class="contest-card picks-filter-card">
      <div class="picks-filter-bar">
        <div class="picks-filter-field">
          <label for="picks-week-select">Week</label>
          <select id="picks-week-select">
            ${visibleWeeks.map((week) => `
              <option value="${week}" ${week === activeWeek ? 'selected' : ''}>Week ${week}</option>
            `).join('')}
          </select>
        </div>
        <div class="picks-filter-field">
          <label for="picks-player-select">Player</label>
          <select id="picks-player-select">
            ${players.map((player) => `
              <option value="${player.id}" ${player.id === activePlayer.id ? 'selected' : ''}>${player.label}</option>
            `).join('')}
          </select>
        </div>
      </div>
    </div>

    <div class="contest-card picks-results-card">
      ${canEditSelectedWeek ? `<button type="button" class="secondary-button edit-week-picks-button" data-week="${activeWeek}">Edit Picks</button>` : ''}
      ${weekPicks.length
        ? `<table class="mypicks-table">
            <thead>
              <tr>
                <th>Pick</th>
                <th>Score</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              ${weekPicks
                .map((pick) => {
                  const canViewPick = canRevealPickForViewer(pick, {
                    isCurrentPlayerView,
                    isCommissioner: isCommissionerViewer,
                    now: visibilityNow
                  });

                  if (!canViewPick) {
                    return `
                      <tr>
                        <td><span class="help-text">Pick hidden until kickoff.</span></td>
                        <td class="stacked-score"><div>-</div><div>-</div></td>
                        <td>-</td>
                      </tr>
                    `;
                  }

                  const matchup = getMatchupForPick(pick);
                  const outcome = getPickOutcome(pick, matchup);
                  const opponent = pick.team === pick.home ? pick.away : pick.home;
                  const isWeekZeroPick = isWeekZero(pick.week);
                  const selectionKey = getPickSelectionKey(pick);
                  const isLockedPick = lock === selectionKey || (isWeekZeroPick && lock === normalizeTeamName(pick.team));
                  const pickText = isWeekZeroPick
                    ? `<strong class="pick-choice">${pick.team}</strong> ${pick.choice === 'under' ? 'UNDER' : 'OVER'} ${pick.line}`
                    : (pick.team === pick.home
                      ? `${opponent} @ <strong class="pick-choice">${pick.team} ${pick.line}</strong>`
                      : `<strong class="pick-choice">${pick.team} ${pick.line}</strong> @ ${opponent}`);
                  const lockText = isLockedPick ? ' <span class="pick-lock-label">(Super Lock)</span>' : '';
                  let resultMark = '';
                  if (outcome.hasResult && !isWeekZeroPick) {
                    if (outcome.push) {
                      resultMark = isLockedPick
                        ? '<span class="result-mark push">=</span><span class="result-mark push">=</span>'
                        : '<span class="result-mark push">=</span>';
                    } else if (isLockedPick) {
                      resultMark = outcome.correct
                        ? '<span class="result-mark correct">✅</span><span class="result-mark correct">✅</span>'
                        : '<span class="result-mark incorrect">❌</span><span class="result-mark incorrect">❌</span>';
                    } else {
                      resultMark = outcome.correct
                        ? '<span class="result-mark correct">✅</span>'
                        : '<span class="result-mark incorrect">❌</span>';
                    }
                  }
                  const pickedAbbrev = teamAbbreviations[pick.team] || pick.team;
                  const opponentAbbrev = teamAbbreviations[opponent] || opponent;
                  const spreadDisplay = `(${pick.line})`;
                  const firstLine = outcome.hasResult && !isWeekZeroPick
                    ? (pick.team === pick.home
                        ? `${pickedAbbrev} ${spreadDisplay} ${outcome.homeScore}`
                        : `${pickedAbbrev} ${spreadDisplay} ${outcome.awayScore}`)
                    : '—';
                  const secondLine = outcome.hasResult && !isWeekZeroPick
                    ? (pick.team === pick.home
                        ? `${opponentAbbrev} ${outcome.awayScore}`
                        : `${opponentAbbrev} ${outcome.homeScore}`)
                    : '—';
                  return `
                    <tr>
                      <td>${pickText}${lockText}</td>
                      <td class="stacked-score"><div>${firstLine}</div><div>${secondLine}</div></td>
                      <td>${resultMark}</td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>`
        : '<p class="help-text">No picks saved for this week yet.</p>'}
    </div>
  `;

  const weekFilter = pageBody.querySelector('#picks-week-select');
  if (weekFilter) {
    weekFilter.addEventListener('change', function () {
      renderMyPicksPage(activePlayer.id, Number(weekFilter.value));
    });
  }

  const playerFilter = pageBody.querySelector('#picks-player-select');
  if (playerFilter) {
    playerFilter.addEventListener('change', function () {
      currentEditingPlayerName = null;
      renderMyPicksPage(playerFilter.value, activeWeek);
    });
  }

  const editButton = pageBody.querySelector('.edit-week-picks-button');
  if (editButton) {
    editButton.addEventListener('click', function () {
      const week = Number(editButton.dataset.week);
      if (!canEditPicksForWeek(week, currentUserEmail, activePlayer.id)) {
        showMessage('You do not have permission to edit these picks.');
        return;
      }

      selectedWeek = week;
      selectedTeams = normalizeSelectedTeamsForWeek(week, (activePlayer.picks || []).filter((pick) => pick.week === week).map((pick) => getPickSelectionKey(pick)));
      selectedLock = normalizeSelectedLockForWeek(week, activePlayer.superLocks?.[week] || null, selectedTeams);
      currentEditingPlayerName = activePlayer.id;
      if (isCurrentPlayerView) {
        activeEntryId = activePlayer.id;
        hydrateLocalStateFromEntry({
          id: activePlayer.id,
          entryId: activePlayer.id,
          ownerEmail: activePlayer.ownerEmail,
          email: activePlayer.ownerEmail,
          name: activePlayer.label,
          picks: activePlayer.picks,
          superLocks: activePlayer.superLocks,
          joinedContests
        });
      }
      selectedContest = contests.super7.id;
      renderSuper7Contest();
    });
  }
}

function showMessage(message) {
  formMessage.textContent = message;
}

popupCloseButton.addEventListener('click', async function () {
  if (popupConfirmHandler) {
    const handler = popupConfirmHandler;
    popupConfirmHandler = null;
    popupBusy = true;
    popupCloseButton.disabled = true;
    if (popupCancelButton) {
      popupCancelButton.disabled = true;
    }
    popupCloseButton.textContent = 'Removing...';
    try {
      const shouldClose = await handler();
      if (shouldClose !== false) {
        hidePopupMessage();
      }
      return;
    } catch (error) {
      popupBusy = false;
      popupCloseButton.disabled = false;
      if (popupCancelButton) {
        popupCancelButton.disabled = false;
      }
      showPopupMessage(error?.message || 'Unable to complete the action.');
      return;
    } finally {
      popupBusy = false;
      popupCloseButton.disabled = false;
      if (popupCancelButton) {
        popupCancelButton.disabled = false;
      }
    }
  }

  hidePopupMessage();
});

if (popupCancelButton) {
  popupCancelButton.addEventListener('click', function () {
    if (popupBusy) {
      return;
    }
    popupConfirmHandler = null;
    hidePopupMessage();
  });
}
popupOverlay.addEventListener('click', function (event) {
  if (event.target === popupOverlay && !popupBusy) {
    popupConfirmHandler = null;
    hidePopupMessage();
  }
});

function showPopupMessage(message) {
  if (!popupOverlay || !popupMessage) {
    return;
  }

  popupBusy = false;
  popupConfirmHandler = null;
  if (popupCancelButton) {
    popupCancelButton.classList.add('hidden');
    popupCancelButton.disabled = false;
  }
  popupCloseButton.textContent = 'OK';
  popupCloseButton.disabled = false;
  popupMessage.textContent = message;
  popupOverlay.classList.remove('hidden');
}

function showConfirmPopup({ title = 'Notice', message, confirmText = 'OK', onConfirm }) {
  if (!popupOverlay || !popupMessage || !popupCloseButton) {
    return;
  }

  popupBusy = false;
  const popupTitle = document.getElementById('popup-title');
  if (popupTitle) {
    popupTitle.textContent = title;
  }
  popupMessage.textContent = message;
  popupConfirmHandler = typeof onConfirm === 'function' ? onConfirm : null;
  if (popupCancelButton) {
    popupCancelButton.classList.remove('hidden');
    popupCancelButton.disabled = false;
  }
  popupCloseButton.textContent = confirmText;
  popupCloseButton.disabled = false;
  popupOverlay.classList.remove('hidden');
}

function hidePopupMessage() {
  if (!popupOverlay) {
    return;
  }

  const popupTitle = document.getElementById('popup-title');
  if (popupTitle) {
    popupTitle.textContent = 'Notice';
  }
  popupConfirmHandler = null;
  popupBusy = false;
  if (popupCancelButton) {
    popupCancelButton.classList.add('hidden');
    popupCancelButton.disabled = false;
  }
  popupCloseButton.textContent = 'OK';
  popupCloseButton.disabled = false;

  popupOverlay.classList.add('hidden');
}

async function showProtectedPage() {
  loginCard.classList.add('hidden');
  protectedCard.classList.remove('hidden');
  updateLoggedInUserDisplay();
  await hydrateCurrentUserStateFromServer();
  await refreshStandingsUsersFromServer();
  const activeEntry = ensureActiveEntryId();
  if (activeEntry) {
    hydrateLocalStateFromEntry(activeEntry);
  }

  currentPage = 'home';
  selectPage(currentPage);
}
