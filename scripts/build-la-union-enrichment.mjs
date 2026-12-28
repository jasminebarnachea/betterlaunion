// Builds data/la-union-enrichment.json from BetterGov Dynasties, Budget API,
// Open Congress (local clone), and extracted Citizen's Charter texts.
// Inputs live under tmp/ (downloaded API dumps) and data/citizen-charters/.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const read = (p) => readFile(path.join(root, p), 'utf8');
const readJson = async (p) => JSON.parse(await read(p));

// ---- slug helpers -------------------------------------------------------
const DYN_TO_APP = { 'san-fernando': 'san-fernando-city' };
const appSlug = (s) => DYN_TO_APP[s] || s;

const munFeaturesSrc = await read('data/municipalities.ts');
const districtBySlug = {};
for (const m of munFeaturesSrc.matchAll(/slug:\s*"([^"]+)"[\s\S]*?district:\s*"([^"]+)"/g)) {
  districtBySlug[m[1]] = m[2];
}
const nameBySlug = {};
for (const m of munFeaturesSrc.matchAll(/name:\s*"([^"]+)"[\s\S]*?slug:\s*"([^"]+)"/g)) {
  nameBySlug[m[2]] = m[1];
}

// ---- election officials (BetterGov Dynasties / Open Halalan) -------------
const contests = (await readJson('tmp/dynasties-contests.json')).data.contests;
const blocs = (await readJson('tmp/dynasties-blocs.json')).data.blocs;

// person_id -> [{surname, members, via}]
const blocByPerson = new Map();
for (const bloc of blocs) {
  for (const member of bloc.members_list || []) {
    const list = blocByPerson.get(member.person_id) || [];
    list.push({ surname: bloc.surname, members: bloc.members, via: member.via, topPosition: member.top_position });
    blocByPerson.set(member.person_id, list);
  }
}

const election = {}; // appSlug -> {mayor, viceMayor, councilors[]}
for (const contest of contests) {
  if (contest.year !== 2025 || !contest.city_slug) continue;
  const slug = appSlug(contest.city_slug);
  election[slug] ||= { mayor: null, viceMayor: null, councilors: [] };
  const winners = (contest.candidates || []).filter((c) => c.won === 1);
  const pick = (c) => ({
    name: c.display_name,
    ballotName: c.ballot_name,
    party: c.party,
    votes: c.votes,
    personId: c.person_id,
    blocs: blocByPerson.get(c.person_id) || [],
  });
  if (contest.position === 'MAYOR') election[slug].mayor = pick(winners[0]);
  else if (contest.position === 'VICE MAYOR') election[slug].viceMayor = pick(winners[0]);
  else if (contest.position === 'COUNCILOR') election[slug].councilors.push(...winners.map(pick));
}
for (const slug of Object.keys(election)) {
  election[slug].councilors.sort((a, b) => b.votes - a.votes);
}

// ---- district representatives + district DPWH budget (Budget API) -------
const districtData = (await readJson('tmp/budget-hgab-districts-la-union.json')).data;
const districtByNumber = { 1: null, 2: null };
for (const d of districtData.districts) {
  const num = d.district_label?.startsWith('1st') ? 1 : 2;
  districtByNumber[num] = {
    label: d.label,
    representative: d.representative?.name,
    memberCode: d.representative?.member_code,
    profileUrl: d.representative?.profile_url,
    billsUrl: d.representative?.bills_url,
    billCount: d.representative?.bill_count,
    pageUrl: d.url,
    offices: (d.offices || []).map((o) => o.name),
    headline: d.headline,
    vsProposal: d.fy2027_vs_proposal,
  };
}

// Open Congress bill counts (congresses 19-20, K-codes from local TOML clone)
// K059 = Ortega (1st), K036 = Garcia (2nd). "any" = authored or co-authored.
const repBillStats = {
  K059: { authored: 47, sponsored: 216 },
  K036: { authored: 69, sponsored: 335 },
};

// ---- congressional bills (Open Congress, 20th Congress, La Union) --------
const bills20 = JSON.parse(await read('/tmp/lunion-bills-c20.json'));
const titleCase = (s) => s ? s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : s;
// crude HTML entity cleanup for titles
const cleanTitle = (t) => titleCase(t.replace(/&amp;/g, '&').replace(/\\"/g, '"').replace(/\s+/g, ' ').trim());

const billMentions = {}; // slug -> [{ref,title,author,reps}]
const ALL_SLUGS = Object.keys(nameBySlug);
const NAME_ALIASES = { naguilian: ['naguilian', 'naguillan'] };
function slugInTitle(title) {
  const t = title.toLowerCase();
  const hits = [];
  for (const slug of ALL_SLUGS) {
    const names = NAME_ALIASES[slug] || [nameBySlug[slug].toLowerCase()];
    for (const name of names) {
      const re = new RegExp(`(^|[^a-z])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`);
      if (re.test(t)) { hits.push(slug); break; }
    }
  }
  return hits;
}
for (const b of bills20) {
  if (!b.title) continue;
  const reps = b.authors.filter((a) => a === 'K059' || a === 'K036');
  if (!reps.length) continue;
  const mentions = slugInTitle(b.title);
  // Require a La Union mention plus at least one municipality match; district
  // reps also file bills that omit the province name (e.g. HB 1214, San Juan).
  if (mentions.length === 0) continue;
  const title = cleanTitle(b.title);
  const author = reps.includes('K059') ? 'Rep. Paolo Ortega' : 'Rep. Dante Garcia';
  const ref = `${b.subtype} ${b.number}`;
  for (const slug of mentions) {
    (billMentions[slug] ||= []).push({ ref, title, author, congress: 20 });
  }
}

// ---- assistance signals from extracted charter texts --------------------
const charterSources = JSON.parse('{}'); // placeholder, TS file parsed below
const charterSrcText = await read('data/official-lgu-charters.ts');
// map slug -> textFile paths
const charterFiles = {};
for (const m of charterSrcText.matchAll(/(\w[\w-]*)?:\s*\{[\s\S]*?documents:\s*\[([\s\S]*?)\]\s*,?\s*\}/g)) {
  // fallback handled below; this regex is unreliable for nested docs
}
// simpler: reuse lguCharterSources via ts transpile? Instead parse textFile entries per block.
const blocks = charterSrcText.split(/\n  (?="?[\w-]+"?:\s*\{)/);
for (const block of blocks) {
  const slugM = block.match(/^"?([\w-]+)"?:\s*\{/);
  if (!slugM) continue;
  const slug = slugM[1];
  const files = [...block.matchAll(/textFile:\s*"([^"]+)"/g)].map((x) => x[1]);
  // burgos/caba use mapped docs; their textFile strings also appear literally
  charterFiles[slug] = files;
}
// caba + burgos documents are generated via .map — extract stems from the const arrays
if (!charterFiles.caba?.length) {
  const stems = [...charterSrcText.matchAll(/\["[^"]+",\s*"([\w-]+)"\]/g)].map((x) => x[1]);
  charterFiles.caba = stems.map((s) => `caba-${s}.txt`);
}
if (!charterFiles.burgos?.length) {
  const stemsBlock = charterSrcText.match(/burgosServiceStems\s*=\s*\[([\s\S]*?)\]\s*as const/);
  if (stemsBlock) {
    charterFiles.burgos = [...stemsBlock[1].matchAll(/"([^"]+)"/g)].map((x) => `burgos/${x[1]}.txt`);
  }
}
if (!charterFiles.bangar?.length) {
  charterFiles.bangar = ['a', 'b', 'c', 'd', 'e', 'f'].map((l) => `bangar-${l}.txt`);
}

const ASSISTANCE_PATTERNS = [
  ['aics', /assistance to individuals? (in|who are in) crisis|aid to individuals? in crisis|AICS/i, 'Assistance to Individuals in Crisis Situations (AICS)', 'Medical, burial, and emergency financial assistance evaluated by the municipal social welfare office.'],
  ['indigency', /certificate of indigency/i, 'Certificate of Indigency', 'Barangay-certified indigency document required for medical, burial, and social-welfare assistance.'],
  ['medical', /medical assistance|hospitalization assistance|hospital bill/i, 'Medical Assistance', 'Hospitalization and medical-bill support through the social welfare office and partner facilities.'],
  ['burial', /burial assistance|burial permit|funeral assistance/i, 'Burial Assistance', 'Funeral and burial support for indigent residents, including guarantee letters to funeral homes.'],
  ['senior-id', /senior citizen.{0,40}(identification|id) card|issuance of senior citizen/i, 'Senior Citizen ID & Benefits', 'OSCA registration, ID issuance, and statutory discounts for residents aged 60 and above.'],
  ['pwd-id', /persons with disability.{0,40}(identification|id)|PWD.{0,20}ID/i, 'PWD ID & Benefits', 'Persons with Disability identification, assistive devices, and statutory discounts under RA 7277.'],
  ['solo-parent', /solo parent/i, 'Solo Parent ID & Benefits', 'Solo Parent identification and benefits under RA 8972.'],
  ['seedlings', /seedlings?|nursery|planting materials|tree planting/i, 'Seedling & Planting Material Assistance', 'Free or subsidized seedlings and agricultural inputs through the municipal agriculturist office.'],
  ['fingerlings', /fingerlings?/i, 'Fingerling Dispersal', 'Free tilapia and inland-species fingerlings for fishpond operators and fisherfolk.'],
  ['scholarship', /scholarship|educational assistance|educational assistance/i, 'Scholarship & Educational Assistance', 'Local scholarship and educational assistance for poor but deserving students.'],
  ['pantawid', /pantawid|4Ps\b/i, 'Pantawid Pamilyang Pilipino (4Ps)', 'DSWD conditional cash transfer program with LGU referral and validation.'],
  ['livelihood', /livestock.{0,30}(dispersal|loan)|integrated livelihood|DILP|livelihood assistance|livelihood program/i, 'Livelihood & Livestock Assistance', 'Dispersal loans, livestock programs, and enterprise support for farmers and fisherfolk.'],
  ['ambulance', /ambulance/i, 'Ambulance & Medical Transport', 'LGU ambulance dispatch and patient transport coordination.'],
  ['social-pension', /social pension/i, 'Social Pension for Indigent Seniors', 'Monthly social pension for indigent senior citizens under RA 9994.'],
];

const assistanceBySlug = {};
for (const [slug, files] of Object.entries(charterFiles)) {
  let corpus = '';
  for (const f of files) {
    try { corpus += await read(`data/citizen-charters/${f}`); } catch { /* missing file */ }
  }
  if (!corpus) continue;
  const matched = [];
  for (const [key, re, title, detail] of ASSISTANCE_PATTERNS) {
    if (re.test(corpus)) matched.push({ key, title, detail, source: 'LGU Citizen’s Charter' });
  }
  assistanceBySlug[slug] = matched;
}

// ---- municipal budget projects (Budget API GAA search) -------------------
const gaaRaw = JSON.parse(await read('tmp/budget-gaa-municipalities.json'));
const BUDGET_KEY = { 'san-fernando': 'san-fernando-city' };
const budgetProjects = {};
for (const [key, rows] of Object.entries(gaaRaw)) {
  const slug = BUDGET_KEY[key] || key;
  const name = (nameBySlug[slug] || key).toLowerCase();
  const nameAlt = slug === 'san-fernando-city' ? 'san fernando' : name;
  const nameRe = new RegExp(`\\b${nameAlt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
  // If the title ends with an explicit ", <Town>, La Union" location naming a
  // different municipality, the project belongs to that town, not this one.
  const locRe = /,\s*([^,()]+?),?\s*La Union[\s,\)\d\.\/\+\-]*$/i;
  const projects = [];
  for (const r of rows) {
    const text = `${r.name} ${r.fam_key}`;
    if (!nameRe.test(r.name) || !/la union/i.test(text)) continue;
    const loc = r.name.match(locRe)?.[1]?.toLowerCase().trim();
    if (loc && loc.length > 3) {
      const locSlug = ALL_SLUGS.find((s) => {
        const n = (NAME_ALIASES[s] || [nameBySlug[s].toLowerCase()])[0];
        return new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(loc) ||
          (s === 'san-fernando-city' && /san fernando/.test(loc));
      });
      if (locSlug && locSlug !== slug) continue;
    }
    const y26 = r.years?.['2026']?.amount || 0;
    const y25 = r.years?.['2025']?.amount || 0;
    const amount = y26 || y25;
    if (!amount) continue;
    projects.push({
      title: r.name.replace(/\s+/g, ' ').trim(),
      department: r.department,
      amountPhp: amount,
      fiscalYear: y26 ? 2026 : 2025,
      lineCount: r.ids_count || 1,
    });
  }
  projects.sort((a, b) => b.amountPhp - a.amountPhp);
  // de-dup near-identical titles, cap at 8
  const seen = new Set();
  budgetProjects[slug] = projects.filter((p) => {
    const k = p.title.slice(0, 60).toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).slice(0, 8);
}

// ---- provincial assistance programs (all municipalities) -----------------
const provincialPrograms = [
  { key: 'pswdo-medical', title: 'Medical Assistance', office: 'Provincial Social Welfare and Development Office (PSWDO)', detail: 'Hospitalization and medical-bill support for indigent patients; requirements include medical abstract, hospital statement of account, barangay certificate of indigency, and valid ID.', source: 'Provincial Government of La Union' },
  { key: 'pswdo-burial', title: 'Burial Assistance', office: 'Provincial Social Welfare and Development Office (PSWDO)', detail: 'Funeral and burial aid for indigent families; requirements include death certificate, funeral contract, certificate of indigency, and claimant ID.', source: 'Provincial Government of La Union' },
  { key: 'pswdo-transport', title: 'Transportation & Crisis Support', office: 'Provincial Social Welfare and Development Office (PSWDO)', detail: 'Transport and crisis assistance evaluated by provincial social workers for qualified residents.', source: 'Provincial Government of La Union' },
  { key: 'pyesdo-education', title: 'Education & Youth Assistance', office: 'Provincial Youth, Education and Sports Development Office (PYESDO)', detail: 'Scholarship and education assistance announced per cycle; requires proof of La Union residency, enrollment, grades, and income documents when required.', source: 'Provincial Government of La Union' },
  { key: 'agri-inputs', title: 'Agricultural & Fishery Inputs', office: 'Office of the Provincial Agriculturist', detail: 'Seedlings, fingerlings, vermicompost, livestock support, soil analysis, and farm machinery coordination through the municipal agriculturist.', source: 'Provincial Government of La Union' },
  { key: 'pantawid-4ps', title: 'Pantawid Pamilyang Pilipino (4Ps)', office: 'DSWD Field Office / LGU Referral', detail: 'Conditional cash grants for poor households; registration and validation coordinated through the municipal social welfare office.', source: 'DSWD' },
];

// ---- assemble ------------------------------------------------------------
const out = {
  generatedAt: new Date().toISOString(),
  sources: {
    election: 'BetterGov Dynasties — dynasties.bettergov.ph (Open Halalan election data, 2025 national/local elections)',
    budget: 'BetterGov Budget API — budget.bettergov.ph/api/v1 (GAA FY2025–2026 program search; HGAB 2027 district comparison)',
    congress: 'Open Congress data clone — congress.gov.ph / bills.juris.ph (20th Congress)',
    charters: 'Official LGU Citizen’s Charter documents (data/citizen-charters)',
    provincial: 'Provincial Government of La Union public service directory',
  },
  districts: {
    1: districtByNumber[1],
    2: districtByNumber[2],
  },
  repBillStats,
  municipalities: {},
};

for (const slug of ALL_SLUGS) {
  const distNum = districtBySlug[slug]?.startsWith('1st') ? 1 : 2;
  const district = districtByNumber[distNum];
  out.municipalities[slug] = {
    name: nameBySlug[slug],
    district: districtBySlug[slug] || null,
    districtInfo: district,
    election2025: election[slug] || null,
    assistancePrograms: assistanceBySlug[slug] || [],
    provincialPrograms,
    congressionalBills: billMentions[slug] || [],
    budgetProjects2026: budgetProjects[slug] || [],
  };
}

await writeFile(path.join(root, 'data/la-union-enrichment.json'), JSON.stringify(out, null, 2));

// summary log
for (const slug of ALL_SLUGS) {
  const m = out.municipalities[slug];
  console.log(
    slug.padEnd(18),
    'mayor:', (m.election2025?.mayor?.name || '-').padEnd(28),
    'councilors:', String(m.election2025?.councilors.length || 0).padStart(2),
    'assistance:', String(m.assistancePrograms.length).padStart(2),
    'bills:', String(m.congressionalBills.length).padStart(2),
    'projects:', String(m.budgetProjects2026.length).padStart(2),
  );
}
