export type OfficialCharterDocument = {
  title: string;
  sourceUrl: string;
  textFile: string;
};

export type LguCharterSource = {
  municipality: string;
  website: string | null;
  charterPage: string | null;
  status: "verified" | "partial" | "not-published";
  note?: string;
  documents: OfficialCharterDocument[];
};

const cabaDocuments = [
  ["Municipal Executive Office", "mexeo"],
  ["Municipal Human Resource Management Office", "mhumo"],
  ["Business Permit and Licensing Office", "mbuso"],
  ["Municipal Tourism Office", "mtouo"],
  ["Office of the Secretary to the Sangguniang Bayan", "ssbo"],
  ["Municipal Budget Office", "mbudo"],
  ["Municipal Accounting Office", "macco"],
  ["Municipal Agriculturist’s Office", "magro"],
  ["Municipal Assessor’s Office", "masso"],
  ["Municipal Engineering Office", "mengo"],
  ["Municipal Planning and Development Office", "mplano"],
  ["Municipal Social Welfare and Development Office", "mswdo"],
  ["Municipal Treasury Office", "mtreo"],
  ["Municipal Environment and Natural Resources Office", "menvo"],
  ["Municipal Disaster Risk Reduction and Management Office", "mdiso"],
  ["Municipal Civil Registrar’s Office", "mcivo"],
  ["Primary Health Care Facility", "mheao"],
] as const;

export const lguCharterSources: Record<string, LguCharterSource> = {
  agoo: {
    municipality: "Municipality of Agoo, La Union",
    website: "https://agoolaunion.gov.ph/",
    charterPage: "https://agoolaunion.gov.ph/wp-content/uploads/2025/02/LGU-Agoo-La-Union-Citizen_s-Charter-as-of-March-2023-1.pdf",
    status: "verified",
    documents: [{ title: "Citizen’s Charter as of March 2023", sourceUrl: "https://agoolaunion.gov.ph/wp-content/uploads/2025/02/LGU-Agoo-La-Union-Citizen_s-Charter-as-of-March-2023-1.pdf", textFile: "agoo.txt" }],
  },
  aringay: {
    municipality: "Municipality of Aringay, La Union",
    website: "https://aringay.gov.ph/",
    charterPage: "https://aringay.gov.ph/",
    status: "partial",
    note: "Seven office-level Citizen’s Charter publications are currently indexed from the official LGU website. They remain displayed as verified partial coverage while the official host’s access protection prevents a complete handbook mirror.",
    documents: [
      { title: "Office of the Municipal Mayor", sourceUrl: "https://aringay.gov.ph/wp-content/uploads/2025/03/5.9-OFFICE-OF-THE-MUNICIPAL-MAYOR.pdf", textFile: "aringay.txt" },
    ],
  },
  bacnotan: {
    municipality: "Municipality of Bacnotan, La Union",
    website: "https://bacnotan.gov.ph/",
    charterPage: "https://bacnotan.gov.ph/citizens-charter/",
    status: "verified",
    documents: [{ title: "Citizen’s Charter 2026, 2nd Edition", sourceUrl: "https://bacnotan.gov.ph/wp-content/uploads/2026/04/Bacnotan-Citizens-Charter-2026-2nd-Edition.pdf", textFile: "bacnotan.txt" }],
  },
  bagulin: {
    municipality: "Municipality of Bagulin, La Union",
    website: null,
    charterPage: null,
    status: "not-published",
    note: "No qualifying official .gov.ph municipal website or downloadable Citizen’s Charter was found in the official provincial directory.",
    documents: [],
  },
  balaoan: {
    municipality: "Municipality of Balaoan, La Union",
    website: "https://www.balaoanlaunion.gov.ph/",
    charterPage: "https://www.balaoanlaunion.gov.ph/wp-content/uploads/LGU-BALAOAN-Citizens-Charter-2021-4th-Edition-FINAL.pdf",
    status: "not-published",
    note: "The official 2021 fourth-edition handbook is indexed on the municipal website. The municipal server currently returns an expired-certificate/503 error instead of PDF data, so its service tables cannot yet be reproduced safely.",
    documents: [],
  },
  bangar: {
    municipality: "Municipality of Bangar, La Union",
    website: "https://lgubangar.gov.ph/",
    charterPage: "https://lgubangar.gov.ph/wp-content/uploads/2025/02/charter2023firstedition-1.pdf",
    status: "not-published",
    note: "The official 2023 first-edition handbook is indexed on the municipal website. The host currently returns an access-protection page instead of PDF data, so no incomplete or invented service rows are displayed.",
    documents: [],
  },
  bauang: {
    municipality: "Municipality of Bauang, La Union",
    website: "http://bauanglaunion.gov.ph/",
    charterPage: "http://bauanglaunion.gov.ph/citizens-charter/",
    status: "verified",
    note: "The public Charter page contains obsolete internal-host links; this verified copy comes from the official LGU media-library record published in June 2024.",
    documents: [{ title: "Citizen’s Charter 2022, 1st Edition", sourceUrl: "http://bauanglaunion.gov.ph/wp-content/uploads/2024/06/CITIZENS-CHARTER_2022_compressed.pdf", textFile: "bauang.txt" }],
  },
  burgos: {
    municipality: "Municipality of Burgos, La Union",
    website: "https://burgoslaunion.gov.ph/",
    charterPage: "https://burgoslaunion.gov.ph/index.php/city-charter/",
    status: "partial",
    note: "The official site currently exposes one downloadable service document. The page is labelled as partial and does not claim to be the complete handbook.",
    documents: [{ title: "Issuance of Senior Citizen ID and Purchase Booklets", sourceUrl: "https://burgoslaunion.gov.ph/wp-content/uploads/2026/05/C1.-ISSUANCE-OF-SENIOR-CITIZEN-IDENTIFICATION-CARDS-ID-PURCHASE-BOOKLETS-EXT.pdf", textFile: "burgos.txt" }],
  },
  caba: {
    municipality: "Municipality of Caba, La Union",
    website: "https://caba.gov.ph/",
    charterPage: "https://caba.gov.ph/citizens-charter.html",
    status: "verified",
    documents: cabaDocuments.map(([title, stem]) => ({ title, sourceUrl: `https://caba.gov.ph/static/resources/cc/${stem}.pdf`, textFile: `caba-${stem}.txt` })),
  },
  luna: {
    municipality: "Municipality of Luna, La Union",
    website: null,
    charterPage: null,
    status: "not-published",
    note: "The official provincial investment directory records no municipal website; no qualifying .gov.ph Citizen’s Charter document was found.",
    documents: [],
  },
  naguilian: {
    municipality: "Municipality of Naguilian, La Union",
    website: "https://naguilianlu.gov.ph/",
    charterPage: "https://naguilianlu.gov.ph/citizenscharter",
    status: "verified",
    documents: [{ title: "Citizen’s Charter", sourceUrl: "https://drive.google.com/file/d/1Pb-cTP27VzfV9XfFfqBcRTEn0ENxuXLr/edit", textFile: "naguilian.txt" }],
  },
  pugo: {
    municipality: "Municipality of Pugo, La Union",
    website: null,
    charterPage: null,
    status: "not-published",
    note: "The official provincial investment directory records no municipal website; no qualifying .gov.ph Citizen’s Charter document was found.",
    documents: [],
  },
  rosario: {
    municipality: "Municipality of Rosario, La Union",
    website: null,
    charterPage: null,
    status: "not-published",
    note: "The formerly published official municipal domain is unavailable, and no current official .gov.ph Citizen’s Charter could be verified.",
    documents: [],
  },
  "san-gabriel": {
    municipality: "Municipality of San Gabriel, La Union",
    website: "https://www.sangabriellaunion.gov.ph/",
    charterPage: "https://www.sangabriellaunion.gov.ph/residents/",
    status: "verified",
    note: "The official LGU publishes its Citizen’s Charter as individual HTML service tables rather than one PDF handbook.",
    documents: [{ title: "Official Citizen’s Charter service-page collection", sourceUrl: "https://www.sangabriellaunion.gov.ph/residents/", textFile: "san-gabriel.txt" }],
  },
  "san-juan": {
    municipality: "Municipality of San Juan, La Union",
    website: "http://sanjuanlaunion.gov.ph/",
    charterPage: "http://sanjuanlaunion.gov.ph/citizens-charter/",
    status: "partial",
    note: "The official Charter landing page is under maintenance, but 83 individual Citizen’s Charter service pages remain published by the LGU. The collection is marked partial because the site does not expose a complete current handbook.",
    documents: [{ title: "Official individual Citizen’s Charter service pages", sourceUrl: "http://sanjuanlaunion.gov.ph/citizens-charter/", textFile: "san-juan.txt" }],
  },
  santol: {
    municipality: "Municipality of Santol, La Union",
    website: "http://www.lgu-santol.gov.ph/",
    charterPage: null,
    status: "not-published",
    note: "The official domain is recorded by the Province of La Union but is not currently reachable with a valid secure connection; no charter is mirrored.",
    documents: [],
  },
  "santo-tomas": {
    municipality: "Municipality of Santo Tomas, La Union",
    website: "https://santotomaslaunion.gov.ph/",
    charterPage: "https://santotomaslaunion.gov.ph/wp-content/uploads/2025/06/Citizens-Charter-2025-1st-Edition.pdf",
    status: "verified",
    documents: [{ title: "Citizen’s Charter 2025, 1st Edition", sourceUrl: "https://santotomaslaunion.gov.ph/wp-content/uploads/2025/06/Citizens-Charter-2025-1st-Edition.pdf", textFile: "santo-tomas.txt" }],
  },
  sudipen: {
    municipality: "Municipality of Sudipen, La Union",
    website: "https://www.sudipenlaunion.gov.ph/",
    charterPage: "https://www.sudipenlaunion.gov.ph/citizens-charter/",
    status: "verified",
    documents: [{ title: "Citizen’s Charter 2025, 6th Edition", sourceUrl: "https://www.sudipenlaunion.gov.ph/wp-content/uploads/CITIZENS-CHARTER-2025-no-name.pdf", textFile: "sudipen.txt" }],
  },
  tubao: {
    municipality: "Municipality of Tubao, La Union",
    website: null,
    charterPage: null,
    status: "not-published",
    note: "A charter exists on a non-.gov.ph domain, but it is excluded under the requested official .gov.ph-only source rule.",
    documents: [],
  },
  "san-fernando-city": {
    municipality: "City of San Fernando, La Union",
    website: "https://www.sanfernandocity.gov.ph/",
    charterPage: "https://cc.sanfernandocity.gov.ph/",
    status: "verified",
    documents: [{ title: "Citizen’s Charter Handbook 2024", sourceUrl: "https://www.sanfernandocity.gov.ph/wp-content/uploads/2024/03/2024-Citizens-Charter-Handbook.pdf", textFile: "san-fernando-city.txt" }],
  },
};

export const officialLguCharterSlugs = Object.entries(lguCharterSources)
  .filter(([, source]) => source.documents.length > 0)
  .map(([slug]) => slug);
