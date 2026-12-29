"use client";

import * as React from "react";
import { ArrowRight, FileText, Search } from "lucide-react";

type OfficialDocument = {
  municipality: string;
  title: string;
  website: string;
  text: string;
  documentCount: number;
  status: "verified" | "partial";
  note?: string;
};

type Requirement = { requirement: string; whereToSecure: string };
type Step = { number: number; client: string; agency: string; fee: string; time: string; person: string };
type Service = {
  key: string;
  name: string;
  office: string;
  classification: string;
  who: string;
  requirements: Requirement[];
  steps: Step[];
  searchableText: string;
  page: number;
};

const clean = (value: string) => value.replace(/\s+/g, " ").trim();
const pageMarkerPattern = /--\s*\d+\s+of\s+\d+\s*--/gi;
const metadataPattern = /^(?:(?:Office\s+(?:or|of)\s+Division)\s*:?|Office\s*:)\s*/gim;

function field(content: string, label: string, next: string[]) {
  const stop = next.join("|");
  return clean(
    content.match(
      new RegExp(`${label}\\s*:?\\s*([\\s\\S]*?)(?=\\n(?:${stop})\\s*:?|$)`, "i")
    )?.[1] || "Not stated"
  );
}

function officeFrom(content: string) {
  const value = content.match(
    /(?:^|\n)\s*Office\s*(?:(?:or|of)\s*Division)?\s*:\s*([\s\S]*?)(?=\s+(?:Classification|Type\s*of\s*Transaction|Who\s*may\s*avail|CHECKLIST\s+OF\s+REQUIREMENTS)\s*:?|$)/i
  )?.[1];
  return clean(value || "Not stated");
}

// Document titles that name an office, bureau, or the handbook itself rather
// than a single service — never usable as a service name.
const genericDocTitle = /citizen|charter|handbook|collection|volume|service[\s-]?pages?|\bpages?\b|office|department|bureau|division|council|facility|secretariat/i;

function serviceHeading(
  text: string,
  metadataIndex: number,
  prevMarkerIndex: number,
  docMarkers: { index: number; title: string }[]
) {
  // Some LGUs publish one document per service (Burgos). The official document
  // title between the previous service marker and this one is the authoritative
  // service name — prefer it over guessing from surrounding text.
  const doc = [...docMarkers]
    .reverse()
    .find(
      (marker) =>
        marker.index < metadataIndex &&
        marker.index > prevMarkerIndex &&
        marker.title &&
        !genericDocTitle.test(marker.title)
    );
  if (doc) {
    return { start: doc.index, name: doc.title };
  }

  // Some handbooks place several paragraphs of explanatory text between the
  // service heading and its metadata table (Bacnotan is a notable example).
  const windowStart = Math.max(0, metadataIndex - 12000);
  const fragment = text.slice(windowStart, metadataIndex);
  const lines = [...fragment.matchAll(/^.*$/gm)]
    .map((match) => ({ value: clean(match[0]), index: match.index || 0 }))
    .filter(({ value }) => value && !/^\d+$/.test(value) && !/^--/.test(value));

  // Citizen's Charter PDFs commonly continue a table on the following page.
  // Page-local title detection then mistakes "1. Submit required..." or a
  // checklist item for the next service title. A real service heading occurs
  // before its Office/Division metadata and normally uses a numbered or office
  // service code. Reject the vocabulary used by client steps and requirements.
  const headingPattern = /^(?:(?:(?:\d+(?:\.\d+)*|[A-Za-z][A-Za-z-]*\d+)[.:]|[a-z][.)])\s+\S)/;
  // ALL-CAPS titles must be genuinely uppercase — testing this alternative
  // case-insensitively made every prose line a "heading" and produced
  // mid-sentence service names (Bacnotan).
  const capsHeadingPattern = /^[A-Z0-9][A-Z0-9 ,/&'’()\-–—]{8,}$/;
  // All-caps office/group headers ("OFFICE OF THE MUNICIPAL MAYOR",
  // "TOURISM, CULTURE AND ARTS OFFICE") look like titles to the caps pattern
  // but name a department, not a service. Reject them unless the line also
  // carries service vocabulary (ISSUANCE, REQUEST, ...).
  const officeHeadingLine = (value: string) => {
    if (!capsHeadingPattern.test(value)) return false;
    const hasOrgWord = /\b(?:OFFICE|DEPARTMENT|BUREAU|COUNCIL|DIVISION|SECRETARIAT|COMMITTEE|COMMISSION|BOARD|TASK\s+FORCE|PESO|HRMO|BPLO|MSWDO|MDRRMO|MENRO|RHU|MAO|MHO|MBO|BLGO|LGU)\b/.test(value);
    const hasServiceWord = /\b(?:ISSUANCE|APPLICATION|REQUEST|PROVISION|REGISTRATION|CERTIFICATION|PERMIT|CLEARANCE|ASSISTANCE|RENTAL|ACCREDITATION|REVIEW|COLLECTION|PAYMENT|PROCESSING|PREPARATION|TECHNICAL|GARBAGE|INTERVENTION|TRAINING|PURCHASE|ACCOMMODATION|GRANTING|FILING|RETIRING|CONDUCT|INSPECTION|CONSULTATION|IMPLEMENTATION|COORDINATION|MAINTENANCE|EVALUATION|MONITORING|SUPPORT|ENDORSEMENT|IDENTIFICATION|DISTRIBUTION|CERTIFICATE|ATTESTATION|TRANSLATION|LEGALIZATION|APPRAISAL|VERIFICATION|VALIDATION|RENEWAL|SEPARATION|EMERGENCY|RELIEF|SCHOLARSHIP|LOAN|INSURANCE|RECEIPT|VOUCHER|INVOICE|REPORT|STATEMENT|AFFIDAVIT|PETITION|MOTION|RESOLUTION|ORDINANCE)\b/.test(value);
    return hasOrgWord && !hasServiceWord;
  };
  // Table-header lines ("CLIENT STEPS", "CHECKLIST OF REQUIREMENTS WHERE TO
  // SECURE", ...) consist only of these words — never service titles.
  const headerLine = /^(?:(?:CLIENTS?|AGENC(?:Y|IES)|FEES?|PROCESSING|TIME|PERSON|RESPONSIBLE|CHECKLIST|REQUIREMENTS?|WHERE|TO|SECURE|OFFICE|OR|DIVISION|CLASSIFICATION|TYPE|TRANSACTION|WHO|MAY|AVAIL|NOT|STATED|TOTAL|STEPS?|ACTIONS?|BE|PAID|OF|THE|AND|FOR|IN|ON|AT|BY|IS|ARE|WITH|FROM|AS|AN?|ABOUT|SERVICE|SERVICES|CITIZENS?|CHARTERS?|HANDBOOK|LOCAL|GOVERNMENT|UNIT|MUNICIPAL|BARANGAY|PROVINCE|NATIONAL|G2C|G2G|C2C|C2G)[\s.,:&'’()\/\-–—]*)+$/i;
  // Lettered headings (a., b., c.) are genuine sub-services in several LGU
  // handbooks, so action-word rejection applies only to numbered table rows.
  const nonTitlePattern = /^(?:\d+(?:\.\d+)*|[A-Za-z][A-Za-z-]*\d+)[.:]\s*(?:\d+(?:\.\d+)*[.:]\s*)*(?:submit|pay|present|proceed|receive|receives|received|secure|claim|accomplish|provide|attach|schedule|enter|get|go\s+to|goes?|choose|chooses|listen|listens|participate|assist|fill\s+out|sign|report|instruct|inform|informs|conduct|release|administer|prepare|verify|check|record|issue|forward|warehouse|advise[sd]?|give[sn]?|gave|wait(?:s|ing)?|approach(?:es|ed)?|evaluat(?:e|es|ed|ing)|accept(?:s|ed|ing)?|endors(?:e|es|ed|ing)|refer(?:s|red|ring)?|recommend(?:s|ed|ing)?|attend(?:s|ed|ing)?|bring(?:s|ing)?|brought|undergo(?:es|ing)?|interpret(?:s|ed|ing)?|explain(?:s|ed|ing)?|discuss(?:es|ed|ing)?|notif(?:y|ies|ied|ying)|deliver(?:s|ed|ing)?|transact(?:s|ed|ing)?|encode[sd]?|ask(?:s|ed|ing)?|assign(?:s|ed|ing)?|return(?:s|ed|ing)?|affix(?:es|ed|ing)?|file[sd]?|check(?:s|ed|ing)?|prepar(?:e|es|ed|ing)|accomplish(?:es|ed|ing)?|furnish(?:es|ed|ing)?|death certificate|birth certificate|marriage certificate|original copy|photocopy|xerox copy|copy of|filled[- ]?up|clearance form|official receipt)\b/i;
  const nonTitleAnyPrefix = /^(?:(?:\d+(?:\.\d+)*|[A-Za-z][A-Za-z-]*\d+)[.:]|[a-z][.)])\s*(?:\d+(?:\.\d+)*[.:]\s*)*(?:submit|register|pay|present|receive|receives|received|enter|get|go\s+to|listen|listens|choose|chooses|assist|fill\s+out|sign|warehouse|advise[sd]?|give[sn]?|wait(?:s|ing)?|approach(?:es|ed)?|evaluat(?:e|es|ed|ing)|accept(?:s|ed|ing)?|bring(?:s|ing)?|undergo(?:es|ing)?|interpret(?:s|ed|ing)?|explain(?:s|ed|ing)?|attend(?:s|ed|ing)?|deliver(?:s|ed|ing)?|return(?:s|ed|ing)?)\b/i;
  // Prefer numbered/office-coded or ALL-CAPS titles. Single-letter prefixes
  // (a., b), c)) also match clause letters inside prose ("b) embarrass the
  // government...") — Bacnotan's descriptions are full of them — so they are
  // only used when nothing stronger is found.
  const strongHeading = (value: string) =>
    /^(?:\d+(?:\.\d+)*|[A-Za-z][A-Za-z-]*\d+)[.:]\s+\S/.test(value) || capsHeadingPattern.test(value);
  const weakHeading = (value: string) => /^[a-z][.)]\s+\S/.test(value);
  const passesTitleFilters = ({ value }: { value: string }) =>
    !officeHeadingLine(value) &&
    !nonTitlePattern.test(value) &&
    !nonTitleAnyPrefix.test(value) &&
    !headerLine.test(value) &&
    !/^(?:None|N\/A)\b/i.test(value) &&
    !/^Client\s+(?:will|proceeds?|goes?|submit|pay|present|return|wait|proceed|report|secure|claim|accomplish|provide|attach|schedule|enter|get|go\s+to|choose|listen|participate|assist|fill|sign|instruct|inform|conduct|release|administer|prepare|verify|check|record|issue|forward|warehouse|advise|give|approach|evaluate|accept|endorse|refer|recommend|attend|bring|undergo|interpret|explain|discuss|notify|deliver|transact|encode|ask|assign)\b/i.test(value) &&
    !/^(?:Municipality|City|Province|Municipal|Barangay)\s+of\s+[A-Z]/i.test(value) &&
    !/ABOUT\s+THE\s+SERVICE/i.test(value);

  // Some handbooks (Naguilian) put the bare service title on the line right
  // before the Office/Division metadata — no number, no caps. Recognize a
  // plain title only in the last couple of lines so distant prose can't win.
  const descriptionLead = /^(?:The|A|An|This|These|Those|It|Its|They|We|You|He|She|In|On|At|For|With|Without|Under|Over|After|Before|During|Between|Among|Within|Upon|Per|Via|Each|Every|Any|All|Some|No|Not|But|Or|And|Nor|So|As|Because|Since|Although|Though|While|Whether|Unless|Until|Once|However|Therefore|Thus|Hence|When|Where|Which|Who|What|How|Why|If)\b/i;
  const proseVerbLead = /^(?:Fills?|Submits?|Comes?|Goes?|Pays?|Presents?|Returns?|Waits?|Proceeds?|Receives?|Secures?|Claims?|Accomplishes?|Provides?|Attaches?|Schedules?|Enters?|Gets?|Chooses?|Listens?|Participates?|Assists?|Signs?|Reports?|Instructs?|Informs?|Conducts?|Releases?|Administers?|Prepares?|Verifies?|Checks?|Records?|Issues?|Forwards?|Warehouses?|Advises?|Gives?|Approaches?|Evaluates?|Accepts?|Endorses?|Refers?|Recommends?|Attends?|Brings?|Undergoes?|Interprets?|Explains?|Discusses?|Notifies?|Delivers?|Transacts?|Encodes?|Asks?|Assigns?|Downloads?|Uploads?|Scans?|Photocopies?|Certifies?|Approves?|Disapproves?|Acknowledges?|Initials?|Thumbmarks?)\b/i;
  const plainTitle = (value: string) =>
    /^[A-Z0-9"“'(]/.test(value) &&
    value.length >= 8 &&
    value.length <= 120 &&
    !/[.!?,;:]$/.test(value) &&
    !/\b(?:and|or|of|the|a|an|to|for|with|in|on|by|as|at|from|vs\.?|its|his|her|their|our|your|my|such|when|that|which|who|whom|whose|than|then|so|if|because|since|although|though|while|whether|unless|until|once|however|therefore|thus|hence|also|too|very|just|only|even|still|yet|already|always|never|often|sometimes|usually|really|quite|rather|enough|indeed|perhaps|maybe|probably|possibly|certainly|surely|clearly|obviously|apparently|seemingly|presumably)$/i.test(value) &&
    !descriptionLead.test(value) &&
    !proseVerbLead.test(value) &&
    passesTitleFilters({ value });
  const nearTitle = [...lines].slice(-2).reverse().find(({ value }) => plainTitle(value));
  const titleLine =
    nearTitle ||
    [...lines].reverse().find(({ value }) => strongHeading(value) && passesTitleFilters({ value })) ||
    [...lines].reverse().find(({ value }) => (strongHeading(value) || weakHeading(value)) && passesTitleFilters({ value }));

  if (!titleLine) {
    // No heading-shaped line in the window — prefer the last line that at
    // least starts like a title (capital/digit, not dangling on a connector)
    // over blindly taking the final prose fragment.
    const fallback =
      [...lines].reverse().find(({ value }) =>
        passesTitleFilters({ value }) &&
        !headerLine.test(value) &&
        /^[A-Z0-9"“'(]/.test(value) &&
        value.length <= 140 &&
        !/[,;:]$|\b(?:and|or|of|the|a|an|to|for|with|in|on|by|as|at|from|vs\.?)$/i.test(value)
      ) || lines.at(-1);
    return {
      start: fallback ? windowStart + fallback.index : metadataIndex,
      name: fallback?.value || "Published Citizen’s Charter service",
    };
  }

  const titleIndex = lines.indexOf(titleLine);
  const titleParts = [titleLine.value];
  const nextLine = lines[titleIndex + 1]?.value || "";
  const followingLine = lines[titleIndex + 2]?.value || "";
  const descriptionStart = /^(?:A |An |The |This |These |Issued|Permit|Provides?|Requests?|Processing|Compliance|Qualified|Any |Every |Individuals?|Clients?|Residents?|Applicants?|Barangays?|Local Government Unit|Chronic|Vaccination|Diarrhea|Sexually|Acute|Maternal)\b/i;
  if (
    nextLine &&
    !(headingPattern.test(nextLine) || capsHeadingPattern.test(nextLine)) &&
    !descriptionStart.test(nextLine) &&
    // Join only an unmistakably wrapped heading. Without this guard, the first
    // sentence of the service description becomes part of the sidebar label.
    (/(?:\b(?:and|or|of|for|to|with|from|Monthly|Locational)|[&/–—-])$/i.test(titleLine.value) ||
      (nextLine.length <= 110 && !/[.!?]$/.test(nextLine) && descriptionStart.test(followingLine)))
  ) {
    titleParts.push(nextLine);
  }

  return {
    start: windowStart + titleLine.index,
    name: clean(titleParts.join(" ")).replace(/^(?:(?:\d+(?:\.\d+)*|[A-Za-z][A-Za-z-]*\d+)[.:]|[a-z][.)])\s*/i, ""),
  };
}

function looksLikeSource(value: string) {
  return value.length < 190 && /\b(?:office|barangay|applicant|client|owner|agency|hospital|school|station|BPLO|BIR|BFP|DTI|SEC|CDA|PSA|PGLU|MHO|RHU)\b/i.test(value);
}

function requirementsFrom(content: string): Requirement[] {
  const section = content.match(
    /CHECKLIST OF\s*(?:\n\s*)?REQUIREMENTS\s*(?:WHERE TO SECURE)?([\s\S]*?)(?=\n\s*CLIENTS?\s*(?:\n\s*)?STEPS|$)/i
  )?.[1];
  if (!section) return [];

  const lines = section
    .replace(pageMarkerPattern, "\n")
    .replace(/([A-Za-z])-\s*\n\s*([A-Za-z])/g, "$1$2")
    .split("\n")
    .map(clean)
    .filter((line) =>
      line &&
      !/^\d+$/.test(line) &&
      !/^WHERE TO SECURE$/i.test(line) &&
      !/^Local Government Unit/i.test(line) &&
      !/^OFFICIAL DOCUMENT:/i.test(line)
    );

  const groups: string[][] = [];
  const hasNumberedRequirements = lines.some((line) =>
    /^(?:\d+(?:\.\d+)*[.)]?|[a-z][.)])\s+\S/i.test(line)
  );
  if (!hasNumberedRequirements) {
    const inlineRows = lines
      .map((line) => line.match(/^(.+?)\s+[-–—]\s+(.+)$/))
      .filter((match): match is RegExpMatchArray => Boolean(match))
      .map((match) => ({ requirement: clean(match[1]), whereToSecure: clean(match[2]) }));
    if (inlineRows.length >= Math.ceil(lines.length / 2)) return inlineRows.slice(0, 80);

    const tableRows: Requirement[] = [];
    for (let index = 0; index < lines.length; index += 2) {
      tableRows.push({
        requirement: lines[index],
        whereToSecure: lines[index + 1] || "Not separately stated",
      });
    }
    return tableRows.slice(0, 80);
  }
  for (const line of lines) {
    if (/^(?:\d+(?:\.\d+)*[.)]?|[a-z][.)])\s+\S/i.test(line) || groups.length === 0) {
      groups.push([line]);
    } else {
      groups.at(-1)?.push(line);
    }
  }

  return groups
    .map((group) => {
      const values = [...group];
      let whereToSecure = "Not separately stated";
      if (values.length > 1 && looksLikeSource(values.at(-1) || "")) {
        whereToSecure = values.pop() || whereToSecure;
      }
      let requirement = clean(values.join(" ")).replace(
        /^(?:\d+(?:\.\d+)*[.)]?|[a-z][.)])\s*/i,
        ""
      );
      if (whereToSecure === "Not separately stated") {
        const inlineSource = requirement.match(
          /^(.{12,}?)\s+((?:Municipal|Barangay|Local Police|Applicant|Client|Owner|Sponsoring|Issuing|BPLO|BIR|BFP|DTI|SEC|CDA|PSA|PGLU|MHO|RHU)\b.{0,160})$/i
        );
        if (inlineSource) {
          requirement = clean(inlineSource[1]);
          whereToSecure = clean(inlineSource[2]);
        }
      }
      return { requirement, whereToSecure };
    })
    .filter(({ requirement }) => requirement.length > 1)
    .slice(0, 80);
}

const timePattern = /\b\d+(?:\.\d+)?\s*(?:working\s+)?(?:day|hour|minute|second)s?(?:\s*(?:and|,)\s*\d+(?:\.\d+)?\s*(?:hour|minute|second)s?)?/i;
const feePattern = /(?:\bNONE\b|\bN\/A\b|\bAs per\s+(?:assessment|ordinance|revenue code)\b|(?:PHP|Php|PhP|P)\s*[\d,.]+(?:\.\d{2})?)/i;

function processColumns(value: string) {
  const normalized = clean(
    value.replace(/AGENCY\s+ACTIONS?/gi, "").replace(/FEES?\s+TO\s+BE\s+PAID/gi, "")
  );
  const timeMatch = normalized.match(timePattern);
  const feeMatch = normalized.match(feePattern);
  const firstColumnEnd = Math.min(
    timeMatch?.index ?? normalized.length,
    feeMatch?.index ?? normalized.length
  );
  const personStart = timeMatch ? (timeMatch.index || 0) + timeMatch[0].length : normalized.length;

  return {
    agency: clean(normalized.slice(0, firstColumnEnd)) || "Not separately stated",
    fee: clean(feeMatch?.[0] || "Not separately stated"),
    time: clean(timeMatch?.[0] || "Not separately stated"),
    person: clean(normalized.slice(personStart)) || "Not separately stated",
  };
}

function stepsFrom(content: string): Step[] {
  const process = (content.split(/CLIENTS?\s*(?:\n\s*)?STEPS/i)[1] || "")
    .split(/\n\s*TOTAL\s*:?/i)[0]
    .replace(pageMarkerPattern, "\n")
    .replace(/^\s*(?:AGENCY\s+ACTIONS?|FEES?\s+TO\s+BE\s+PAID|PROCESSING\s+TIME|PERSON\s+RESPONSIBLE)\s*$/gim, "")
    // Some official PDFs extract both numbered table cells onto one line.
    // Start the agency cell on its own line without mistaking unnumbered fee/time values for steps.
    .replace(/(\S)\s+(\d+\.|\d+\.\d+)\s+(?=[A-Z])/g, "$1\n$2 ");
  const chunks = [...process.matchAll(/(?:^|\n)(\d+)(?:\.\d+\s+|\.\s+)([\s\S]*?)(?=\n\d+(?:\.\d+\s+|\.\s+)|$)/g)];
  const groups = new Map<number, string[]>();

  for (const match of chunks) {
    const number = Number(match[1]);
    // Currency values such as 30.00 can begin an extracted table line; they are not process steps.
    if (number > 20) continue;
    const values = groups.get(number) || [];
    values.push(clean(match[2]));
    groups.set(number, values);
  }

  return [...groups]
    .slice(0, 20)
    .map(([number, values]) => ({
      number,
      client: values[0] || "Not separately stated",
      ...processColumns(values.slice(1).join(" ")),
    }));
}

function servicesFrom(text: string): Service[] {
  const pageMarkerIndexes = [...text.matchAll(pageMarkerPattern)].map((match) => match.index || 0);
  const markerMatches = [...text.matchAll(metadataPattern)];
  const docMarkers = [...text.matchAll(/OFFICIAL DOCUMENT:[ \t]*([^\n]+)/g)].map((match) => ({
    index: match.index || 0,
    title: clean(match[1] || ""),
  }));
  const metadata = markerMatches.map((match, markerIndex) => {
    const index = match.index || 0;
    return {
      index,
      ...serviceHeading(text, index, markerMatches[markerIndex - 1]?.index ?? -1, docMarkers),
    };
  });
  let pageMarkerCursor = 0;

  return metadata.map((entry, index) => {
    const next = metadata[index + 1]?.start ?? text.length;
    const fullText = text.slice(entry.start, next);
    while (
      pageMarkerCursor < pageMarkerIndexes.length &&
      pageMarkerIndexes[pageMarkerCursor] < entry.start
    ) {
      pageMarkerCursor += 1;
    }
    const page = Math.max(1, pageMarkerCursor);

    return {
      // A source page can contain several services with the same extracted heading/start.
      // The metadata position is unique within the document and remains stable across filtering.
      key: `${entry.index}-${index}-${entry.name}`,
      name: entry.name,
      page,
      office: officeFrom(fullText),
      classification: field(fullText, "Classification", ["Type of\\s*(?:\\n\\s*)?Transaction", "Who may avail", "CHECKLIST"]),
      who: field(fullText, "Who may avail", ["CHECKLIST", "CLIENT\\s*(?:\\n\\s*)?STEPS"]),
      requirements: requirementsFrom(fullText),
      steps: stepsFrom(fullText),
      searchableText: clean(fullText),
    };
  });
}

function displayOffice(value: string) {
  const office = clean(value)
    .replace(/\s+(?:Classification|Type of Transaction|Who may avail)\s*:.*$/i, "");
  return !office || /^Not stated$/i.test(office)
    ? "Office not separately identified"
    : office;
}

export function OfficialLguDocument({ slug }: { slug: string }) {
  const [document, setDocument] = React.useState<OfficialDocument | null>(null);
  const [error, setError] = React.useState("");
  const [query, setQuery] = React.useState("");
  const [selectedKey, setSelectedKey] = React.useState("");

  React.useEffect(() => {
    let active = true;
    setDocument(null);
    setError("");
    setSelectedKey("");
    fetch(`/api/citizen-charter/${slug}`)
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error);
        return body;
      })
      .then((body) => active && setDocument(body))
      .catch((reason) => active && setError(reason.message));
    return () => {
      active = false;
    };
  }, [slug]);

  const services = React.useMemo(() => (document ? servicesFrom(document.text) : []), [document]);
  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return services;
    return services.filter((service) =>
      `${service.name} ${service.office} ${service.searchableText}`.toLowerCase().includes(needle)
    );
  }, [services, query]);
  const officeGroups = React.useMemo(() => {
    const groups = new Map<string, Service[]>();
    for (const service of filtered) {
      const office = displayOffice(service.office);
      const group = groups.get(office) || [];
      group.push(service);
      groups.set(office, group);
    }
    return [...groups.entries()];
  }, [filtered]);
  const selected = services.find((service) => service.key === selectedKey) || filtered[0] || services[0];

  const browserRef = React.useRef<HTMLDivElement>(null);
  const navRef = React.useRef<HTMLElement>(null);
  const footerRef = React.useRef<HTMLElement>(null);

  // Box the services list between the search field and the Source footer:
  // its bottom edge lands at the end of the step cards and never extends
  // below the source line, no matter how tall the requirements table is.
  React.useLayoutEffect(() => {
    const nav = navRef.current;
    const footer = footerRef.current;
    if (!nav || !footer) return;
    const update = () => {
      const navTop = nav.getBoundingClientRect().top;
      const footerBottom = footer.getBoundingClientRect().bottom;
      // On mobile the list sits above the document, so align-to-source is
      // impossible — keep a viewport-relative cap there only.
      const cap = window.innerWidth <= 900 ? window.innerHeight * 0.52 : Number.POSITIVE_INFINITY;
      const avail = footerBottom - navTop - 2;
      nav.style.maxHeight = `${Math.max(140, Math.min(avail, cap))}px`;
    };
    update();
    const observer = new ResizeObserver(update);
    if (browserRef.current) observer.observe(browserRef.current);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [selected, query, services.length]);

  if (error) {
    return (
      <div className="official-lgu-document-state">
        <FileText />
        <strong>Official Citizen’s Charter unavailable</strong>
        <p>{error}</p>
      </div>
    );
  }
  if (!document) {
    return (
      <div className="official-lgu-document-state">
        <FileText />
        <strong>Structuring the official Citizen’s Charter services…</strong>
      </div>
    );
  }
  if (!services.length) {
    return (
      <div className="official-lgu-document-state">
        <FileText />
        <strong>No service tables could be identified</strong>
        <p>The official document was extracted, but it does not use a machine-readable Citizen’s Charter table structure.</p>
      </div>
    );
  }

  return (
    <div className="official-charter-browser municipal-official-charter" ref={browserRef}>
      <aside className="official-charter-sidebar">
        <div className="official-department-search">
          <Search />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a service or office" />
        </div>
        <p className="official-department-sidebar-label">{services.length} extracted services</p>
        <nav ref={navRef}>
          {officeGroups.map(([office, officeServices]) => (
            <section className="official-charter-office-group" key={office}>
              <h3><span>{office}</span><small>{officeServices.length}</small></h3>
              {officeServices.map((service) => {
                const serviceNumber = services.indexOf(service) + 1;
                return (
                  <button
                    type="button"
                    className={selected?.key === service.key ? "active" : ""}
                    key={service.key}
                    onClick={() => setSelectedKey(service.key)}
                  >
                    <b>{String(serviceNumber).padStart(2, "0")}</b>
                    <span>{service.name}</span>
                    <ArrowRight />
                  </button>
                );
              })}
            </section>
          ))}
          {!officeGroups.length && <p className="official-department-empty">No services match your search.</p>}
        </nav>
      </aside>

      {selected && (
        <article className="official-charter-document">
          <header>
            <span><FileText /> Official Citizen’s Charter service</span>
            <h2>{selected.name}</h2>
            <p>{selected.office} · Requirements, client steps, agency actions, fees, processing time, and responsible personnel.</p>
          </header>

          {document.status === "partial" && document.note && (
            <p className="municipal-charter-partial"><strong>Partial official publication:</strong> {document.note}</p>
          )}

          <div className="how-it-works-charter">
            <div className="how-it-works-heading">
              <span>How it works</span>
              <h3>Official step-by-step process</h3>
              <p>The cards preserve the published client and agency wording from the extracted Citizen’s Charter table.</p>
            </div>

            <details className="charter-supporting-disclosure" open>
              <summary>Requirements and service information <span>+</span></summary>
              <div className="municipal-charter-support">
                <dl>
                  <div><dt>Classification</dt><dd>{selected.classification}</dd></div>
                  <div><dt>Who may avail</dt><dd>{selected.who}</dd></div>
                </dl>
                <h4>Checklist of requirements</h4>
                {selected.requirements.length ? (
                  <div className="municipal-requirements-grid">
                    {selected.requirements.map((item, index) => (
                      <article className="municipal-requirement-card" key={`${item.requirement}-${index}`}>
                        <span className="municipal-requirement-num">{String(index + 1).padStart(2, "0")}</span>
                        <div>
                          <strong>{item.requirement}</strong>
                          <small>{item.whereToSecure}</small>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : <p>No documentary requirement is listed for this service.</p>}
              </div>
            </details>

            {selected.steps.length ? (
              <>
                <p className="charter-scroll-hint">Scroll sideways to view all {selected.steps.length} steps →</p>
                <div className="charter-step-card-grid">
                  {selected.steps.map((step) => (
                    <article className="charter-step-card" key={step.number}>
                      <div className="charter-step-icon">{step.number}</div>
                      <small>Client action</small>
                      <h4>{step.client}</h4>
                      <p>{step.agency}</p>
                      <dl className="charter-step-meta">
                        <div><dt>Fee</dt><dd>{step.fee}</dd></div>
                        <div><dt>Time</dt><dd>{step.time}</dd></div>
                        <div><dt>Person</dt><dd>{step.person}</dd></div>
                      </dl>
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <p className="municipal-charter-no-steps">This official entry contains service information but no extractable client-step table.</p>
            )}
          </div>
          <footer ref={footerRef}>Source: {document.website}</footer>
        </article>
      )}
    </div>
  );
}
