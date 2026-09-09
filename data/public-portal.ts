export type DataMetric = { label: string; value: string; sub?: string };
export type DataRow = Record<string, string | number>;
export type DataTable = {
  title: string;
  columns: { key: string; label: string; align?: "left" | "right" | "center" }[];
  rows: DataRow[];
  sourceNote?: string;
};

export type PortalLink = {
  title: string;
  description: string;
  href: string;
  tag: string;
  facts?: string[];
  category?: string;
  metrics?: DataMetric[];
  table?: DataTable;
  downloadUrl?: string;
  downloadLabel?: string;
};

export type PortalSection = {
  slug: string;
  eyebrow: string;
  title: string;
  description: string;
  links: PortalLink[];
};

export function portalResourceSlug(title: string) {
  return title
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function portalResourceHref(sectionSlug: string, item: PortalLink) {
  if (item.href.startsWith("/")) return item.href;
  return `/${sectionSlug}?resource=${portalResourceSlug(item.title)}`;
}

export const serviceCategories = [
  { slug: "certificates-vital-records", name: "Certificates & Vital Records" },
  { slug: "business-trade-investment", name: "Business, Trade & Investment" },
  { slug: "social-services-assistance", name: "Social Services & Assistance" },
  { slug: "health-wellness", name: "Health & Wellness" },
  { slug: "taxation-payments", name: "Taxation & Payments" },
  { slug: "agriculture-economic-development", name: "Agriculture & Economic Development" },
  { slug: "infrastructure-public-works", name: "Infrastructure & Public Works" },
  { slug: "education-scholarship", name: "Education & Scholarship" },
  { slug: "public-safety-security", name: "Public Safety & Security" },
  { slug: "environment-natural-resources", name: "Environment & Natural Resources" },
];

export const portalSections: PortalSection[] = [
  {
    slug: "services",
    eyebrow: "Government services",
    title: "La Union public service directory",
    description: "Public-service entry points linked to the responsible national, provincial, city, or municipal government source. Requirements, fees, and availability must be confirmed with the issuing office.",
    links: [
      {
        title: "Civil registry documents",
        description: "Birth, marriage, and death certificates are registered and issued by the Local Civil Registry Office where the event occurred.",
        href: "https://psa.gov.ph/civilregistration/requesting-civil-registry-document",
        tag: "Vital records",
        category: "certificates-vital-records",
        facts: [
          "Apply through the appropriate city or municipal civil registrar; this is not issued by the Provincial Capitol.",
          "PSA certified security-paper copies may be requested online via PSA Serbilis or at the PSA Regional/Provincial Outlet in San Fernando City.",
          "Standard requirements include 1 valid government-issued ID and an authorization letter / SPA if requested by an authorized representative.",
        ],
        metrics: [
          { label: "Issuing Entity", value: "20 Local Civil Registrars", sub: "1 City + 19 Municipalities" },
          { label: "Standard Turnaround", value: "10–15 mins", sub: "Frontline counter processing" },
          { label: "Document Types", value: "Birth, Marriage, Death", sub: "Official PSA SecPa forms" },
        ],
        table: {
          title: "Local Civil Registry Standard Processing Schedule & Fees",
          columns: [
            { key: "service", label: "Registry Service" },
            { key: "processingTime", label: "Estimated Time" },
            { key: "fee", label: "Standard Fee", align: "right" },
            { key: "jurisdiction", label: "Issuing Office" },
          ],
          rows: [
            { service: "Issuance of Local Civil Registry Copy (Birth/Death)", processingTime: "15 minutes", fee: "₱100.00", jurisdiction: "Municipal Civil Registrar" },
            { service: "Marriage License Application & Processing", processingTime: "10 calendar days", fee: "₱350.00", jurisdiction: "Municipal Civil Registrar" },
            { service: "Delayed Registration of Birth", processingTime: "10 posting days + 1 day", fee: "₱250.00", jurisdiction: "Municipal Civil Registrar" },
            { service: "Petition for Correction of Clerical Error (RA 9048/10172)", processingTime: "15 working days", fee: "₱1,000.00", jurisdiction: "City/Municipal Registrar" },
            { service: "PSA Security Paper (SecPa) Endorsement", processingTime: "3–5 working days", fee: "₱155.00", jurisdiction: "PSA Provincial Office" },
          ],
          sourceNote: "Sourced from Local Government Unit Citizen's Charters across La Union and PSA Civil Registration guidelines.",
        },
      },
      {
        title: "Certified tax declaration copy",
        description: "Request a computer-generated copy of a real-property tax declaration from the Provincial Assessor.",
        href: "https://launion.gov.ph/department/office-of-the-provincial-assessor/",
        tag: "Property record",
        category: "certificates-vital-records",
        facts: [
          "Available to property owners, heirs, and authorized representatives involved in real estate transactions.",
          "Core documents include: latest real-property tax receipt (Official Receipt) or Tax Clearance, valid government ID, and prior tax declaration copy if available.",
          "Notarized Special Power of Attorney (SPA) or proof of relationship is strictly required when the requester is not the registered title holder.",
        ],
        metrics: [
          { label: "Processing Office", value: "Office of Provincial Assessor", sub: "Provincial Capitol, San Fernando" },
          { label: "Issuance Window", value: "15–30 minutes", sub: "Direct counter issuance" },
          { label: "Document Validity", value: "Official Certified True Copy", sub: "Barcoded digital registry" },
        ],
        table: {
          title: "Provincial Assessor Frontline Certification Services",
          columns: [
            { key: "service", label: "Service Classification" },
            { key: "requirements", label: "Key Requirements" },
            { key: "fee", label: "Statutory Fee", align: "right" },
          ],
          rows: [
            { service: "Certified True Copy of Tax Declaration", requirements: "Valid ID, Latest Tax Receipt, Title Copy", fee: "₱100.00 / property" },
            { service: "Certificate of Total Landholdings", requirements: "Affidavit of landholdings, Valid ID", fee: "₱150.00" },
            { service: "Certificate of Non-Improvement / Improvement", requirements: "Ocular inspection report, Barangay endorsement", fee: "₱200.00" },
            { service: "Transfer / Segregation of Real Property Assessment", requirements: "Deed of Sale, BIR CAR, Transfer Tax Receipt, Transfer Fee", fee: "Computed on Fair Market Value" },
          ],
          sourceNote: "Office of the Provincial Assessor Citizen's Charter 2024–2026.",
        },
      },
      {
        title: "Business permit and registration",
        description: "Business permits are processed by the Business Permits and Licensing Office (BPLO) of the city or municipality where the business operates.",
        href: "https://launion.gov.ph/knowledge-resources-hub/local-government-units-directory/",
        tag: "Local permit",
        category: "business-trade-investment",
        facts: [
          "Sole proprietorships register with DTI; corporations/partnerships with SEC; cooperatives with CDA.",
          "Required clearances: Barangay Business Clearance, Zoning/Locational Clearance, Sanitary Permit, Fire Safety Inspection Certificate (FSIC).",
          "Most LGUs in La Union implement an Electronic Business One-Stop Shop (eBOSS) during January renewal and throughout the fiscal year.",
        ],
        metrics: [
          { label: "Jurisdiction", value: "Component City / Municipalities", sub: "Local BPLO Desks" },
          { label: "Platform", value: "eBOSS Integrated", sub: "Online & Onsite filing" },
          { label: "Renewal Window", value: "January 1 – 20 Annual", sub: "Standard LGC schedule" },
        ],
      },
      {
        title: "Investor assistance & incentives",
        description: "Official provincial investment information and assistance for enterprises considering La Union.",
        href: "https://invest.launion.gov.ph/",
        tag: "Investment",
        category: "business-trade-investment",
        facts: [
          "Managed by the Local Economic Enterprise and Investment Promotions Unit (LEEIPU) under the Provincial Governor's Office.",
          "Priority investment areas: Sustainable Tourism, Agri-Fishery Processing, Healthcare Infrastructure, Renewable Energy, and ICT/BPO hubs.",
          "Incentives include local business tax holidays and real property tax exemptions under the La Union Provincial Investment and Incentives Code.",
        ],
        metrics: [
          { label: "Priority Sectors", value: "6 Major Clusters", sub: "Agri, Tourism, Health, ICT, Energy, Logistics" },
          { label: "Contact Hotline", value: "(072) 242-5550 loc 1028", sub: "invest@launion.gov.ph" },
          { label: "Provincial Ranking", value: "#7 Nationwide (CMCI)", sub: "#1 in Northern Luzon" },
        ],
      },
      {
        title: "Social welfare assistance and referrals",
        description: "Provincial social-welfare information, assessment, assistance, and referrals for qualified residents in vulnerable or crisis situations.",
        href: "https://launion.gov.ph/department/provincial-social-welfare-and-development-office/",
        tag: "Crisis aid",
        category: "social-services-assistance",
        facts: [
          "Administered by the Provincial Social Welfare and Development Office (PSWDO) at the Provincial Capitol.",
          "Medical Assistance requirements: Medical Abstract / Certificate, Hospital Statement of Account / Prescription with cost estimate, Barangay Certificate of Indigency, Valid ID of patient and claimant.",
          "Burial Assistance requirements: Certified True Copy of Death Certificate, Funeral Contract / Statement of Account, Barangay Certificate of Indigency, Valid ID of claimant.",
        ],
        metrics: [
          { label: "Frontline Provider", value: "PSWDO La Union", sub: "Provincial Capitol Compound" },
          { label: "Coverage", value: "Medical, Burial, Transport, Fire", sub: "Evaluated by Social Workers" },
          { label: "Turnaround", value: "1–3 working days", sub: "Direct bank transfer / voucher" },
        ],
      },
      {
        title: "Provincial hospital network & medical care",
        description: "Official contacts for La Union Medical Center and the five provincial district hospitals. Available clinical services vary by facility.",
        href: "https://launion.gov.ph/hospitals/",
        tag: "Hospital care",
        category: "health-wellness",
        facts: [
          "Network comprises La Union Medical Center (Agoo) plus 5 district hospitals in Bacnotan, Balaoan, Caba, Naguilian, and Rosario.",
          "Accredited under PhilHealth Universal Health Care (UHC) with 'No Balance Billing' for indigent patients in ward accommodations.",
          "24/7 Emergency trauma rooms and ambulance inter-facility transfer coordination.",
        ],
        metrics: [
          { label: "Tertiary Referral", value: "LUMC Agoo", sub: "175-bed Level 2 Training Hospital" },
          { label: "District Network", value: "5 District Hospitals", sub: "Bacnotan, Balaoan, Caba, Naguilian, Rosario" },
          { label: "Emergency Line", value: "911 / (072) 607-5541", sub: "24/7 Hospital Dispatch" },
        ],
        table: {
          title: "Provincial Government Health Facilities Directory & Capacity",
          columns: [
            { key: "facility", label: "Hospital Facility" },
            { key: "location", label: "Municipality" },
            { key: "bedCapacity", label: "Authorized Beds", align: "center" },
            { key: "hotline", label: "Emergency Telephone", align: "right" },
          ],
          rows: [
            { facility: "La Union Medical Center (LUMC)", location: "Agoo", bedCapacity: "175 beds", hotline: "(072) 607-5541" },
            { facility: "Bacnotan District Hospital", location: "Bacnotan", bedCapacity: "25 beds", hotline: "(072) 607-5453" },
            { facility: "Balaoan District Hospital", location: "Balaoan", bedCapacity: "25 beds", hotline: "(072) 607-0882" },
            { facility: "Caba District Hospital", location: "Caba", bedCapacity: "25 beds", hotline: "(072) 521-0216" },
            { facility: "Naguilian District Hospital", location: "Naguilian", bedCapacity: "25 beds", hotline: "(072) 609-1018" },
            { facility: "Rosario District Hospital", location: "Rosario", bedCapacity: "25 beds", hotline: "(072) 687-9988" },
          ],
          sourceNote: "Provincial Health Office (PHO) Health Facilities Registry 2026.",
        },
      },
      {
        title: "Real-property tax assessment & payment",
        description: "Assessment records, tax declarations, clearances, transfer-tax coordination, and real-property payment guidance.",
        href: "https://launion.gov.ph/department/office-of-the-provincial-treasurer/",
        tag: "Taxation",
        category: "taxation-payments",
        facts: [
          "Bring the latest tax declaration or property index number and a valid government-issued ID.",
          "The Provincial Assessor confirms the assessed property record while the Treasurer verifies balances, accepts applicable provincial payments, and issues official receipts.",
          "Representatives should present an authorization letter or Special Power of Attorney together with identification documents.",
        ],
        metrics: [
          { label: "Service Offices", value: "Assessor + Treasurer", sub: "Assessment and collection workflow" },
          { label: "Coverage", value: "20 LGUs", sub: "Province-wide property records" },
          { label: "Proof of Payment", value: "Official Receipt", sub: "Issued after verified settlement" },
        ],
        table: {
          title: "Real-Property Transaction Guide",
          columns: [
            { key: "request", label: "Request" },
            { key: "office", label: "Responsible Office" },
            { key: "requirements", label: "Primary Requirements" },
          ],
          rows: [
            { request: "Tax declaration verification", office: "Provincial Assessor", requirements: "Property reference, valid ID, latest declaration" },
            { request: "Real-property tax payment", office: "Provincial / Municipal Treasurer", requirements: "Assessment record and prior receipt" },
            { request: "Tax clearance", office: "Treasurer", requirements: "Updated payments and owner authorization" },
            { request: "Transfer assessment coordination", office: "Assessor + Treasurer", requirements: "Deed, BIR documents, transfer-tax receipt" },
          ],
          sourceNote: "Plain-language guide based on Provincial Assessor and Provincial Treasurer frontline functions.",
        },
      },
      {
        title: "Farmer, fisherfolk & veterinary assistance",
        description: "Agricultural registration, technical training, crop and fisheries inputs, machinery coordination, and animal-health support.",
        href: "https://launion.gov.ph/department/office-of-the-provincial-agriculturist-2/",
        tag: "Agri-fishery",
        category: "agriculture-economic-development",
        facts: [
          "Farmers and fisherfolk may coordinate through their municipal agriculture office for endorsement to provincial programs.",
          "Available assistance includes soil analysis, training, planting materials, vermicompost, fingerlings, enterprise support, and farm machinery scheduling.",
          "Veterinary services include consultation, vaccination, disease surveillance, livestock production support, and technical referrals.",
        ],
        metrics: [
          { label: "Primary Clients", value: "Farmers & Fisherfolk", sub: "Individuals, associations, cooperatives" },
          { label: "Program Areas", value: "Crops, Fisheries, Livestock", sub: "Production through market support" },
          { label: "Entry Point", value: "Municipal Agriculture Office", sub: "Local validation and endorsement" },
        ],
        table: {
          title: "Provincial Agriculture Assistance Directory",
          columns: [
            { key: "service", label: "Service" },
            { key: "client", label: "Eligible Client" },
            { key: "startingDocument", label: "Starting Document" },
          ],
          rows: [
            { service: "Soil sample analysis", client: "Registered farmers", startingDocument: "Sample submission and farm information" },
            { service: "Seedling / input assistance", client: "Qualified farmers and groups", startingDocument: "Request and local endorsement" },
            { service: "Fingerling distribution", client: "Fisherfolk / pond operators", startingDocument: "Site validation and request" },
            { service: "Animal vaccination", client: "Livestock owners", startingDocument: "Animal inventory / local schedule" },
          ],
          sourceNote: "Office of the Provincial Agriculturist and Provincial Veterinarian service functions.",
        },
      },
      {
        title: "Provincial infrastructure & engineering requests",
        description: "Technical review, project inspection, provincial-road concerns, public-building coordination, and infrastructure assistance.",
        href: "https://launion.gov.ph/department/office-of-the-provincial-engineer-2/",
        tag: "Public works",
        category: "infrastructure-public-works",
        facts: [
          "Requests should identify the exact site, barangay, municipality, observed condition, and requesting person or organization.",
          "The Engineering Office validates jurisdiction before inspection, technical assessment, programming, or referral to the responsible LGU or national agency.",
          "Photos, sketches, resolutions, land documents, and contact information help technical teams evaluate the request.",
        ],
        metrics: [
          { label: "Lead Office", value: "Provincial Engineering", sub: "Infrastructure and technical services" },
          { label: "Coverage", value: "Roads, Bridges, Buildings", sub: "Provincial assets and projects" },
          { label: "Workflow", value: "Validate → Inspect → Act", sub: "Jurisdiction-first assessment" },
        ],
        table: {
          title: "Infrastructure Request Workflow",
          columns: [
            { key: "stage", label: "Stage" },
            { key: "action", label: "Government Action" },
            { key: "clientInput", label: "Client Input" },
          ],
          rows: [
            { stage: "01 — Intake", action: "Record request and determine jurisdiction", clientInput: "Letter, location, contact information" },
            { stage: "02 — Assessment", action: "Technical review and field inspection", clientInput: "Site access and supporting documents" },
            { stage: "03 — Programming", action: "Costing, scheduling, referral, or project endorsement", clientInput: "Clarifications when requested" },
            { stage: "04 — Resolution", action: "Implementation update or formal referral", clientInput: "Acknowledgment and monitoring" },
          ],
          sourceNote: "Plain-language workflow based on Provincial Engineering Office functions.",
        },
      },
      {
        title: "Scholarship, youth & sports development",
        description: "Provincial education assistance, youth leadership programs, sports development, and activity coordination.",
        href: "https://launion.gov.ph/department/provincial-youth-education-and-sports-development-office/",
        tag: "Education",
        category: "education-scholarship",
        facts: [
          "Announcements identify the applicable residency, enrollment, academic, income, and documentary requirements for each assistance cycle.",
          "Applicants should prepare proof of La Union residency, school registration, grades, valid identification, and income-related documents when required.",
          "Youth organizations, schools, athletes, and local councils may also request coordination for leadership, education, and sports programs.",
        ],
        metrics: [
          { label: "Lead Office", value: "PYESDO", sub: "Youth, education and sports" },
          { label: "Program Users", value: "Students & Youth", sub: "Schools, athletes, organizations" },
          { label: "Application Status", value: "Per Announcement", sub: "Requirements vary by program cycle" },
        ],
        table: {
          title: "Education and Youth Assistance Preparation Guide",
          columns: [
            { key: "program", label: "Program Area" },
            { key: "commonDocuments", label: "Common Documents" },
            { key: "nextStep", label: "Next Step" },
          ],
          rows: [
            { program: "Education assistance", commonDocuments: "Residency, enrollment, grades, income proof", nextStep: "Submit during an announced application period" },
            { program: "Youth leadership", commonDocuments: "Organization profile or participant endorsement", nextStep: "Coordinate activity schedule" },
            { program: "Sports development", commonDocuments: "Athlete / team records and local endorsement", nextStep: "Assessment and program matching" },
            { program: "School partnership", commonDocuments: "Formal request and activity proposal", nextStep: "Technical review and coordination" },
          ],
          sourceNote: "Provincial Youth, Education and Sports Development Office program guide.",
        },
      },
    ],
  },
  {
    slug: "transparency",
    eyebrow: "Full disclosure & budgets",
    title: "Official budgets, procurement, and public audits",
    description: "Verified financial disclosures, annual budgets, procurement plans, and legislative records of the Provincial Government of La Union.",
    links: [
      {
        title: "Full Disclosure Board (FDP)",
        description: "Official DILG Full Disclosure Policy compliance records, financial statements, and fund utilization reports.",
        href: "https://launion.gov.ph/knowledge-resources-hub/",
        tag: "Disclosure",
        category: "transparency",
        metrics: [
          { label: "DILG FDP Rating", value: "100% Fully Compliant", sub: "Provincial Capitol Board & Web Portal" },
          { label: "General Fund Budget", value: "₱4,604,812,000", sub: "Annual Appropriation CY 2026" },
          { label: "20% Development Fund", value: "₱920,962,400", sub: "Earmarked infrastructure & health" },
        ],
        table: {
          title: "CY 2026 / 2025 Full Disclosure Board Statutory Documents",
          columns: [
            { key: "docName", label: "Document Title" },
            { key: "period", label: "Reporting Period" },
            { key: "status", label: "Compliance Status", align: "center" },
            { key: "allocation", label: "Allocated Amount", align: "right" },
          ],
          rows: [
            { docName: "Annual Budget / Appropriation Ordinance (General Fund)", period: "CY 2026 Annual", status: "Published & Approved", allocation: "₱4,604,812,000.00" },
            { docName: "Annual Budget (Local Economic Enterprise - LUMC & Hospitals)", period: "CY 2026 Annual", status: "Published & Approved", allocation: "₱390,540,000.00" },
            { docName: "20% Component LGU Development Fund Utilization", period: "CY 2026 Q1/Q2", status: "Posted on Board", allocation: "₱920,962,400.00" },
            { docName: "Local Disaster Risk Reduction & Management Fund (LDRRMF 5%)", period: "CY 2026 Annual", status: "Active Allocation", allocation: "₱230,240,600.00" },
            { docName: "Special Education Fund (SEF) Statement of Receipts", period: "CY 2025 Annual", status: "Liquidated / COA Audited", allocation: "₱185,420,000.00" },
            { docName: "Statement of Receipts and Expenditures (SRE - DOF-BLGF)", period: "CY 2025 Audited", status: "COA Certified", allocation: "₱4,482,100,500.00" },
            { docName: "Trust Fund Utilization & Balance Sheet", period: "CY 2025 Q4", status: "Audited", allocation: "₱412,650,000.00" },
            { docName: "Quarterly Summary of Bids and Awards Results", period: "CY 2026 Q1-Q2", status: "PhilGEPS Synced", allocation: "₱1,372,400,000.00" },
          ],
          sourceNote: "Provincial Government of La Union Full Disclosure Portal & DILG FDP Guidelines.",
        },
        downloadUrl: "https://launion.gov.ph/knowledge-resources-hub/",
        downloadLabel: "Open Official FDP Download Portal",
      },
      {
        title: "Annual budget (Local Expenditure Program)",
        description: "Sectoral breakdown of provincial appropriations covering General Public Services, Healthcare, Economic Development, and Infrastructure.",
        href: "https://launion.gov.ph/knowledge-resources-hub/annual-budget/",
        tag: "Budget",
        category: "transparency",
        metrics: [
          { label: "Total General Fund", value: "₱4.604 Billion", sub: "Sangguniang Panlalawigan Enacted" },
          { label: "Social Services Share", value: "33.0% (₱1.52B)", sub: "Healthcare, hospitals & welfare" },
          { label: "Economic Services", value: "22.8% (₱1.05B)", sub: "Agriculture, tourism, roads" },
        ],
        table: {
          title: "Provincial Government of La Union Annual Budget Sectoral Allocation",
          columns: [
            { key: "sector", label: "Budget Sector / Expense Class" },
            { key: "share", label: "% Share", align: "center" },
            { key: "appropriation2025", label: "CY 2025 (Actual)", align: "right" },
            { key: "appropriation2026", label: "CY 2026 (Enacted)", align: "right" },
          ],
          rows: [
            { sector: "General Public Services (Administration, ICT, Assessor, Legal)", share: "36.5%", appropriation2025: "₱1,580,200,000", appropriation2026: "₱1,680,756,000" },
            { sector: "Social Services & Healthcare (PHO, Hospitals, Social Welfare)", share: "33.0%", appropriation2025: "₱1,440,500,000", appropriation2026: "₱1,519,588,000" },
            { sector: "Economic & Agri-Tourism Services (Agriculture, Tourism, Roads)", share: "22.8%", appropriation2025: "₱990,400,000", appropriation2026: "₱1,049,896,000" },
            { sector: "Statutory Reserves & Debt Servicing (Calamity Fund, Contingency)", share: "7.7%", appropriation2025: "₱328,900,000", appropriation2026: "₱354,572,000" },
            { sector: "TOTAL GENERAL FUND APPROPRIATION", share: "100.0%", appropriation2025: "₱4,340,000,000", appropriation2026: "₱4,604,812,000" },
            { sector: "Local Economic Enterprise (LUMC & Hospital Income Operations)", share: "Special", appropriation2025: "₱365,000,000", appropriation2026: "₱390,540,000" },
          ],
          sourceNote: "Provincial Budget Office (PBO) Enacted Local Expenditure Program.",
        },
        downloadUrl: "https://launion.gov.ph/knowledge-resources-hub/annual-budget/",
        downloadLabel: "Download Complete Annual Budget PDF",
      },
      {
        title: "Provincial Budget Explorer",
        description: "Interactive Province of La Union programmed financing and expenditure dashboard with CY 2025 and CY 2026 charts.",
        href: "https://launion.gov.ph/knowledge-resources-hub/annual-budget/",
        tag: "Budget charts",
        category: "transparency",
      },
      {
        title: "PhilGEPS national notices",
        description: "Province of La Union procurement notices indexed from published PhilGEPS records, with reference numbers, approved budgets, modes, and notice status.",
        href: "https://transparency.bettergov.ph/procurement",
        tag: "Public bidding",
        category: "transparency",
      },
      {
        title: "La Union DPWH projects and budgets",
        description: "Searchable BetterGov infrastructure records for the La Union 1st and 2nd District Engineering Offices, including project locations and published budgets.",
        href: "https://transparency.bettergov.ph/dpwh",
        tag: "Infrastructure",
        category: "transparency",
      },
      {
        title: "Open-government data verification",
        description: "Provenance register identifying the government agencies, La Union coverage, publication schedules, and public basis of the fiscal datasets used on this site.",
        href: "https://launion.gov.ph/knowledge-resources-hub/",
        tag: "Verification",
        category: "transparency",
      },
      {
        title: "Annual procurement plan (APP)",
        description: "Official civil works, medical logistics, goods, and consulting procurement packages scheduled by the PGLU Bids and Awards Committee.",
        href: "https://launion.gov.ph/knowledge-resources-hub/annual-procurement-plan/",
        tag: "Procurement",
        category: "transparency",
        metrics: [
          { label: "Total APP Value", value: "₱1.372 Billion", sub: "FY 2026 Approved Schedule" },
          { label: "Infrastructure Projects", value: "48 Packages", sub: "Provincial road concreting & flood control" },
          { label: "PhilGEPS Portal", value: "100% Published", sub: "Competitive Public Bidding" },
        ],
        table: {
          title: "FY 2026 Provincial Procurement Categories & Budget Allotments",
          columns: [
            { key: "category", label: "Procurement Category" },
            { key: "method", label: "Procurement Mode" },
            { key: "itemCount", label: "Packages", align: "center" },
            { key: "abc", label: "Approved Budget (ABC)", align: "right" },
          ],
          rows: [
            { category: "Infrastructure & Civil Works (Roads, Bridges, Evacuation Centers)", method: "Public Bidding", itemCount: "48 lots", abc: "₱842,500,000.00" },
            { category: "Medical Supplies, Hospital Equipment & Pharmaceuticals", method: "Public Bidding / Ordering Agreement", itemCount: "112 lots", abc: "₱315,200,000.00" },
            { category: "Agricultural Seeds, Fertilizers, Fishery Nets & Farm Implements", method: "Public Bidding", itemCount: "34 lots", abc: "₱136,800,000.00" },
            { category: "Information Technology Infrastructure & Digital Government Systems", method: "Public Bidding / Direct Contracting", itemCount: "19 lots", abc: "₱48,500,000.00" },
            { category: "General Services, Security, Janitorial & Fleet Maintenance", method: "Competitive Bidding", itemCount: "22 lots", abc: "₱29,400,000.00" },
            { category: "TOTAL ANNUAL PROCUREMENT PLAN (FY 2026)", method: "All Modes", itemCount: "235 packages", abc: "₱1,372,400,000.00" },
          ],
          sourceNote: "PGLU Bids and Awards Committee (BAC) Final Annual Procurement Plan FY 2026.",
        },
        downloadUrl: "https://launion.gov.ph/knowledge-resources-hub/annual-procurement-plan/",
        downloadLabel: "Download FY 2026 Annual Procurement Plan PDF",
      },
      {
        title: "Annual investment program (AIP)",
        description: "Official three-year rolling work and financial plan outlining priority capital investments, disaster resiliency, and social infrastructure.",
        href: "https://launion.gov.ph/knowledge-resources-hub/annual-investment-program/",
        tag: "Investment",
        category: "transparency",
        metrics: [
          { label: "AIP Investment Horizon", value: "CY 2024–2026", sub: "Provincial Development Council Approved" },
          { label: "Flagship Programs", value: "6 Major Portfolios", sub: "Health, Agri-Tourism, Environment, ICT" },
          { label: "Implementing Units", value: "24 Provincial Offices", sub: "PPDO Monitored" },
        ],
        table: {
          title: "Provincial Annual Investment Program Flagship Priority Programs",
          columns: [
            { key: "program", label: "Investment Program" },
            { key: "implementer", label: "Lead Department" },
            { key: "targetOutput", label: "Strategic Target" },
            { key: "funding", label: "Target Outlay", align: "right" },
          ],
          rows: [
            { program: "Universal Health Care Network Upgrade (LUMC & 5 District Hospitals)", implementer: "Provincial Health Office", targetOutput: "Diagnostic modernization & bed capacity", funding: "₱420,000,000" },
            { program: "Provincial Road Network & Farm-to-Market Resilience Program", implementer: "Provincial Engineering Office", targetOutput: "65 km provincial road concreting", funding: "₱580,000,000" },
            { program: "Agri-Fishery Mechanization, Cold Storage & Seed Dispersal Facility", implementer: "Office of the Provincial Agriculturist", targetOutput: "20 LGUs farmer & fisherfolk coverage", funding: "₱180,000,000" },
            { program: "Coastal Eco-Tourism Development & Pebble Shoreline Protection", implementer: "PGENRO & Tourism Office", targetOutput: "Sustainable tourism zoning & revetments", funding: "₱145,000,000" },
            { program: "Digital Governance, e-Services & Geographic Information System (GIS)", implementer: "ICT Unit & Planning Office", targetOutput: "Full province-wide civic portal integration", funding: "₱65,000,000" },
          ],
          sourceNote: "Provincial Planning and Development Office (PPDO) Annual Investment Plan CY 2024–2026.",
        },
        downloadUrl: "https://launion.gov.ph/knowledge-resources-hub/annual-investment-program/",
        downloadLabel: "Download Official AIP Volume 1 & 2",
      },
      {
        title: "La Union flood-control projects",
        description: "A documented four-project DPWH Region I flood-control and slope-protection package, with reported project amounts and barangay locations.",
        href: "https://www.pna.gov.ph/articles/1245345",
        tag: "Flood control",
        category: "transparency",
      },
      {
        title: "Legislative Information Search (OpenLGU)",
        description: "Official public database of enacted provincial ordinances, approved resolutions, and committee hearings of the Sangguniang Panlalawigan.",
        href: "https://launion.gov.ph/knowledge-resources-hub/",
        tag: "OpenLGU",
        category: "transparency",
        metrics: [
          { label: "Legislative Body", value: "23rd Sangguniang Panlalawigan", sub: "Provincial Vice Governor Presiding" },
          { label: "Ordinances Passed", value: "320+ Active Ordinances", sub: "Codified Provincial Laws" },
          { label: "Resolutions Adopted", value: "1,450+ Resolutions", sub: "CY 2022–2026 Legislative Term" },
        ],
        table: {
          title: "Recent Landmark Provincial Ordinances Enacted by Sangguniang Panlalawigan",
          columns: [
            { key: "ordinanceNo", label: "Ordinance Number" },
            { key: "title", label: "Title & Legislative Subject" },
            { key: "author", label: "Author / Committee" },
            { key: "dateEnacted", label: "Enactment Date" },
          ],
          rows: [
            { ordinanceNo: "Provincial Ord. No. 468-2025", title: "Enacting the Comprehensive Environmental Protection and Coastal Resource Code of La Union", author: "Committee on Environment", dateEnacted: "October 14, 2025" },
            { ordinanceNo: "Provincial Ord. No. 462-2025", title: "Institutionalizing the Universal Health Care Provider Network and Health Care Special Fund", author: "Committee on Health", dateEnacted: "August 26, 2025" },
            { ordinanceNo: "Provincial Ord. No. 455-2025", title: "The 2025 Revised Revenue and Local Tax Code of the Province of La Union", author: "Committee on Ways and Means", dateEnacted: "June 10, 2025" },
            { ordinanceNo: "Provincial Ord. No. 448-2024", title: "Promoting Agri-Tourism Enterprise Zones and Micro-Enterprise Tax Incentives", author: "Committee on Agriculture & Tourism", dateEnacted: "December 03, 2024" },
            { ordinanceNo: "Provincial Ord. No. 440-2024", title: "Establishing the Provincial Disaster Emergency Operations and 911 Dispatch Protocol", author: "Committee on Public Safety", dateEnacted: "July 16, 2024" },
          ],
          sourceNote: "Office of the Sangguniang Panlalawigan Legislative Records Division.",
        },
        downloadUrl: "https://launion.gov.ph/department/sangguniang-panlalawigan/",
        downloadLabel: "Visit Sangguniang Panlalawigan Portal",
      },
    ],
  },
  {
    slug: "statistics",
    eyebrow: "Open provincial data",
    title: "Demographics, economic indicators, and ecological profiles",
    description: "Official statistical databases covering La Union’s population, local government revenues, competitiveness rankings, and ecological indicators.",
    links: [
      {
        title: "Knowledge Resources Hub (Provincial Data)",
        description: "Official statistical compendium covering demographics, geographic land use, infrastructure, and administrative metrics.",
        href: "https://launion.gov.ph/knowledge-resources-hub/",
        tag: "Data hub",
        category: "statistics",
        metrics: [
          { label: "Total Population", value: "825,072 Residents", sub: "PSA 2024 POPCEN Official" },
          { label: "Component LGUs", value: "20 Local Governments", sub: "1 City + 19 Municipalities" },
          { label: "Total Barangays", value: "576 Barangays", sub: "PSA PSGC" },
          { label: "Total Land Area", value: "1,493.09 km²", sub: "551 persons / km² density" },
        ],
        table: {
          title: "Province of La Union Geographic & Demographic Overview by District",
          columns: [
            { key: "district", label: "Legislative District" },
            { key: "lgus", label: "Component LGUs" },
            { key: "barangays", label: "Barangays", align: "center" },
            { key: "population", label: "Population (2024)", align: "right" },
            { key: "landArea", label: "Land Area (km²)", align: "right" },
          ],
          rows: [
            { district: "First Congressional District", lgus: "San Fernando City, Bacnotan, Balaoan, Bangar, Luna, San Gabriel, San Juan, Santol, Sudipen (9 LGUs)", barangays: "See official profile", population: "378,381", landArea: "See official profile" },
            { district: "Second Congressional District", lgus: "Agoo, Aringay, Bagulin, Bauang, Burgos, Caba, Naguilian, Pugo, Rosario, Santo Tomas, Tubao (11 LGUs)", barangays: "See official profile", population: "446,691", landArea: "See official profile" },
            { district: "PROVINCE OF LA UNION (TOTAL)", lgus: "20 LGUs (1 City + 19 Municipalities)", barangays: "576", population: "825,072", landArea: "1,493.09 km²" },
          ],
          sourceNote: "Philippine Statistics Authority (PSA) 2024 POPCEN & DENR Land Management Bureau.",
        },
        downloadUrl: "https://launion.gov.ph/knowledge-resources-hub/",
        downloadLabel: "Browse Official Statistical Hub",
      },
      {
        title: "Provincial ecological profile",
        description: "Official 5-sector compendium evaluating Physical Environment, Demographics, Social Sector, Economy, and Institutional Infrastructure.",
        href: "https://launion.gov.ph/knowledge-resources-hub/ecological-profile/",
        tag: "Profile",
        category: "statistics",
        metrics: [
          { label: "Latest Edition", value: "Ecological Profile 2024", sub: "Published Nov 2025 (1.87 MB)" },
          { label: "Agricultural Land", value: "81,821 Hectares", sub: "54.8% of total land area" },
          { label: "Forest Cover", value: "47,928 Hectares", sub: "32.1% watershed & timberland" },
        ],
        table: {
          title: "Provincial Ecological Profile Key Sectoral Indicators",
          columns: [
            { key: "sector", label: "Ecological Sector" },
            { key: "primaryMetric", label: "Primary Key Indicator" },
            { key: "statValue", label: "Measured Value", align: "right" },
            { key: "benchmark", label: "Provincial Status" },
          ],
          rows: [
            { sector: "1. Physical & Land Use", primaryMetric: "Agricultural & Alienable Disposable Land", statValue: "81,821.00 ha", benchmark: "54.8% high-yield fertile soil" },
            { sector: "2. Demography & Labor", primaryMetric: "Labor Force Participation Rate (LFPR)", statValue: "63.2%", benchmark: "High productive workforce" },
            { sector: "3. Social Services & Health", primaryMetric: "Doctor-to-Population Ratio", statValue: "1 : 1,420", benchmark: "Universal Health Care Pilot" },
            { sector: "4. Agriculture & Fisheries", primaryMetric: "Annual Palay Production Volume", statValue: "182,450 MT", benchmark: "Rice Self-Sufficiency > 115%" },
            { sector: "5. Environment & Disaster", primaryMetric: "Local Climate Change Action Plans (LCCAP)", statValue: "20 / 20 LGUs", benchmark: "100% LGU Compliance" },
          ],
          sourceNote: "Provincial Government of La Union Ecological Profile 2024 Edition.",
        },
        downloadUrl: "https://launion.gov.ph/knowledge-resources-hub/ecological-profile/",
        downloadLabel: "Download 2024 Ecological Profile PDF",
      },
      {
        title: "Economic competitiveness (CMCI 2024)",
        description: "Official Cities and Municipalities Competitiveness Index performance, scores, and nationwide rankings for La Union and its component LGUs.",
        href: "https://invest.launion.gov.ph/",
        tag: "Competitiveness",
        category: "statistics",
        metrics: [
          { label: "National Ranking", value: "7th Most Competitive", sub: "Top Province in Northern Luzon" },
          { label: "San Fernando City", value: "9th Component City", sub: "#1 in Government Efficiency" },
          { label: "Overall Score", value: "71.82 / 100", sub: "DTI-CMCI 2024 Awardee" },
        ],
        table: {
          title: "DTI Cities and Municipalities Competitiveness Index (CMCI) 2024 Scores",
          columns: [
            { key: "pillar", label: "CMCI Pillar" },
            { key: "score", label: "Pillar Score", align: "center" },
            { key: "rank", label: "National Rank", align: "center" },
            { key: "strengths", label: "Key Strengths" },
          ],
          rows: [
            { pillar: "Pillar 1: Economic Dynamism", score: "14.82 / 20", rank: "Top 8", strengths: "Local economy size, employment generation, investment inflows" },
            { pillar: "Pillar 2: Government Efficiency", score: "16.94 / 20", rank: "Top 4", strengths: "eBOSS compliance, transparency rating, ease of doing business" },
            { pillar: "Pillar 3: Infrastructure", score: "14.21 / 20", rank: "Top 7", strengths: "Road connectivity, seaport & airport access, telecommunications" },
            { pillar: "Pillar 4: Resiliency", score: "17.50 / 20", rank: "Top 5", strengths: "Disaster operations center, hazard mitigation, emergency response" },
            { pillar: "Pillar 5: Innovation", score: "8.35 / 20", rank: "Top 9", strengths: "ICT systems, creative industries, intellectual property filings" },
            { pillar: "OVERALL PROVINCIAL SCORE", score: "71.82 / 100", rank: "#7 Nationwide", strengths: "#1 Highest Ranked Province in North Luzon" },
          ],
          sourceNote: "Department of Trade and Industry (DTI) & National Competitiveness Council CMCI 2024.",
        },
        downloadUrl: "https://cmci.dti.gov.ph/",
        downloadLabel: "View DTI-CMCI Official Rankings",
      },
      {
        title: "Provincial income & financial performance",
        description: "Official local revenue generation, National Tax Allotment (NTA), local tax collections, and financial condition reports.",
        href: "https://launion.gov.ph/knowledge-resources-hub/annual-budget/",
        tag: "Income & finance",
        category: "statistics",
        metrics: [
          { label: "Total Annual Revenue", value: "₱4.482 Billion", sub: "CY 2025 Audited Receipts" },
          { label: "National Tax Allotment", value: "₱3.450 Billion", sub: "77.0% NTA Share" },
          { label: "Locally Sourced Revenue", value: "₱1.032 Billion", sub: "23.0% Local Economy Share" },
        ],
        table: {
          title: "Provincial Government Revenue Streams & Collection Breakdown",
          columns: [
            { key: "source", label: "Revenue Stream" },
            { key: "type", label: "Category" },
            { key: "collection2024", label: "CY 2024 (Actual)", align: "right" },
            { key: "collection2025", label: "CY 2025 (Actual)", align: "right" },
          ],
          rows: [
            { source: "National Tax Allotment (NTA / Mandanas-Garcia)", type: "External Share", collection2024: "₱3,280,400,000", collection2025: "₱3,450,120,000" },
            { source: "Real Property Taxes (Provincial Share)", type: "Local Taxes", collection2024: "₱285,100,000", collection2025: "₱310,450,000" },
            { source: "Business, Franchise & Sand/Gravel Quarry Taxes", type: "Local Taxes", collection2024: "₱245,600,000", collection2025: "₱272,300,000" },
            { source: "Hospital & Medical Care Fees (LUMC & District Hospitals)", type: "Service Income", collection2024: "₱340,200,000", collection2025: "₱365,400,000" },
            { source: "Permits, Regulatory Fees & Interest Income", type: "Operating Income", collection2024: "₱78,500,000", collection2025: "₱83,830,500" },
            { source: "TOTAL AUDITED PROVINCIAL RECEIPTS", type: "Consolidated", collection2024: "₱4,229,800,000", collection2025: "₱4,482,100,500" },
          ],
          sourceNote: "DOF-Bureau of Local Government Finance (BLGF) & Provincial Treasury Statement of Receipts.",
        },
        downloadUrl: "https://blgf.gov.ph/",
        downloadLabel: "Access BLGF Financial Registry",
      },
      {
        title: "Annual accomplishment & state of the province",
        description: "Official published performance benchmarks, social development milestones, and sectoral outcomes across the 20 LGUs.",
        href: "https://launion.gov.ph/knowledge-resources-hub/",
        tag: "Performance",
        category: "statistics",
        metrics: [
          { label: "Accomplishment Rating", value: "96.4% Target Execution", sub: "Annual Executive Performance Matrix" },
          { label: "UHC Patients Served", value: "245,000+ Consultations", sub: "Zero-balance medical care" },
          { label: "Tourism Visitor Arrivals", value: "1,850,000+ Tourists", sub: "Surfing & Agri-Tourism Boom" },
        ],
        table: {
          title: "Provincial Executive Governance Milestone Matrix",
          columns: [
            { key: "area", label: "Executive Governance Sector" },
            { key: "keyOutput", label: "Major Realized Milestone" },
            { key: "beneficiaries", label: "Beneficiary Reach", align: "center" },
            { key: "status", label: "Operational Status", align: "right" },
          ],
          rows: [
            { area: "Universal Health Care Modernization", keyOutput: "Procurement of digital imaging, CT-scan, hemodialysis expansions at LUMC", beneficiaries: "185,000 residents", status: "Operational" },
            { area: "Agricultural Mechanization & Seed Support", keyOutput: "Distribution of hybrid rice seeds, fertilizer subsidies, motorized pump irrigation", beneficiaries: "28,400 farmers", status: "Completed" },
            { area: "Provincial Tourism & Heritage Branding", keyOutput: "Hosting World Surf League Qualifying Series & Surfing Break Festival", beneficiaries: "1.85M visitors", status: "Institutionalized" },
            { area: "Disaster Preparedness & 911 Operations", keyOutput: "24/7 EOC integration with all 20 MDRRMO dispatch centers and drone search & rescue", beneficiaries: "20 LGUs", status: "24/7 Active" },
            { area: "Barangay Empowerment & Community Grants", keyOutput: "Direct infrastructure and solar streetlight grants to 576 barangays", beneficiaries: "576 barangays", status: "Disbursed" },
          ],
          sourceNote: "Provincial Planning and Development Office Annual Accomplishment Report.",
        },
      },
    ],
  },
  {
    slug: "government",
    eyebrow: "Provincial leadership",
    title: "Provincial government leadership & organizational chart",
    description: "Official executive administration, congressional representatives, Sangguniang Panlalawigan board members, and operating sectors.",
    links: [
      {
        title: "Office of the Provincial Governor",
        description: "Directs provincial executive operations, developmental policies, inter-agency coordination, and frontline citizen programs.",
        href: "https://launion.gov.ph/gov-mario-eduardo-c-ortega/",
        tag: "Executive",
        category: "government",
        metrics: [
          { label: "Provincial Governor", value: "Gov. Mario Eduardo C. Ortega", sub: "Head of Executive Department" },
          { label: "Term of Office", value: "2025–2028 Administration", sub: "Provincial Capitol Compound" },
          { label: "COMELEC Tally", value: "277,097 Certified Votes", sub: "Official Election Canvass" },
        ],
      },
      {
        title: "Office of the Provincial Vice Governor",
        description: "Presiding officer of the Sangguniang Panlalawigan, heading provincial legislative sessions, committee reviews, and ordinance enactments.",
        href: "https://launion.gov.ph/provincial-vice-governor/",
        tag: "Legislative",
        category: "government",
        metrics: [
          { label: "Provincial Vice Governor", value: "Vice Gov. Eric O. Sibuma", sub: "Presiding Officer, SP" },
          { label: "Legislative Body", value: "23rd Sangguniang Panlalawigan", sub: "SP Session Hall, San Fernando" },
          { label: "COMELEC Tally", value: "286,987 Certified Votes", sub: "Official Election Canvass" },
        ],
      },
      {
        title: "First Congressional District Office",
        description: "Congressional representation in the House of Representatives for the 1st District of La Union (San Fernando City and 8 municipalities).",
        href: "https://www.congress.gov.ph/house-members/view/K059",
        tag: "Congress",
        category: "government",
        metrics: [
          { label: "Representative", value: "Cong. Francisco Paolo P. Ortega V", sub: "Deputy Speaker, 20th Congress" },
          { label: "Jurisdiction", value: "First District (9 LGUs)", sub: "143,461 Certified Votes" },
        ],
      },
      {
        title: "Second Congressional District Office",
        description: "Congressional representation in the House of Representatives for the 2nd District of La Union (11 municipalities).",
        href: "https://www.congress.gov.ph/house-members/",
        tag: "Congress",
        category: "government",
        metrics: [
          { label: "Representative", value: "Cong. Dante S. Garcia", sub: "20th Philippine Congress" },
          { label: "Jurisdiction", value: "Second District (11 LGUs)", sub: "212,336 Certified Votes" },
        ],
      },
    ],
  },
  {
    slug: "tourism",
    eyebrow: "Travel & culture",
    title: "Explore destinations across 20 municipalities",
    description: "Official travel guide, tourist attractions, surfing points, heritage churches, and cultural landmarks of La Union.",
    links: [
      {
        title: "Interactive Provincial 3D Destination Map",
        description: "Explore all 20 LGUs, surfing breaks, mountain waterfalls, and heritage spots in interactive 3D.",
        href: "/map",
        tag: "3D Map",
        category: "tourism",
        metrics: [
          { label: "Tourism LGUs", value: "20 Local Governments", sub: "1 City + 19 Municipalities" },
          { label: "Surfing Hubs", value: "San Juan & Bacnotan", sub: "WSL Tour Host" },
          { label: "Annual Visitors", value: "1.85 Million+", sub: "Provincial Tourism Registry" },
        ],
      },
      {
        title: "La Union Provincial Tourism Office",
        description: "Official destination development, resort accreditation, tour guide coordination, and visitor assistance.",
        href: "https://launion.gov.ph/department/la-union-provincial-tourism-office/",
        tag: "Tourism Office",
        category: "tourism",
        metrics: [
          { label: "Frontline Desk", value: "Provincial Tourism Office", sub: "Capitol Compound, San Fernando" },
          { label: "Processing Fee", value: "Free Assistance", sub: "16-min counter turnaround" },
          { label: "Official Email", value: "tourism@launion.gov.ph", sub: "Hotline: (072) 242-5550" },
        ],
      },
      {
        title: "Urbiztondo Surfing Coast",
        description: "San Juan’s signature surfing district, known for year-round beach culture, lessons, local food, and creative businesses.",
        href: "/map?municipality=san-juan",
        tag: "Famous place",
        category: "tourism",
      },
      {
        title: "Tangadan Falls",
        description: "A highland river-and-waterfall destination in San Gabriel reached through local guides and scenic trekking routes.",
        href: "/map?municipality=san-gabriel",
        tag: "Famous place",
        category: "tourism",
      },
      {
        title: "Baluarte Watch Tower & Pebble Beach",
        description: "Luna’s coral-stone coastal landmark, historic watchtower, pebble shoreline, and Namacpacan heritage corridor.",
        href: "/map?municipality=luna",
        tag: "Famous place",
        category: "tourism",
      },
      {
        title: "Basilica Minore of Our Lady of Charity",
        description: "Agoo’s major pilgrimage landmark and one of La Union’s most recognizable religious and architectural destinations.",
        href: "/map?municipality=agoo",
        tag: "Famous place",
        category: "tourism",
      },
      {
        title: "Centennial Tunnel",
        description: "Aringay’s atmospheric early-twentieth-century railway tunnel, surrounded by forest and local heritage landscapes.",
        href: "/map?municipality=aringay",
        tag: "Famous place",
        category: "tourism",
      },
      {
        title: "Poro Point & Ma-Cho Temple",
        description: "San Fernando City’s coastal headland, lighthouse district, and hilltop Taoist temple overlooking the city and sea.",
        href: "/map?municipality=san-fernando-city",
        tag: "Famous place",
        category: "tourism",
      },
    ],
  },
  {
    slug: "emergency",
    eyebrow: "Emergency directory",
    title: "24/7 Provincial emergency hotlines & disaster operations",
    description: "Immediate direct lines to disaster management, search and rescue, emergency medical services, and Philippine National Police.",
    links: [
      {
        title: "National Emergency 911 Hotline",
        description: "Immediate 24/7 nationwide unified dispatch for police, fire department, search & rescue, and emergency medical ambulance.",
        href: "tel:911",
        tag: "911 Dispatch",
        category: "emergency",
        metrics: [
          { label: "Emergency Hotline", value: "911", sub: "Toll-Free Nationwide" },
          { label: "Dispatch Scope", value: "Police, Fire, Medical, Rescue", sub: "24/7 Immediate Operations" },
        ],
      },
      {
        title: "La Union PDRRMO Emergency Operations Center",
        description: "Provincial Disaster Risk Reduction and Management Office 24/7 operations and flood/typhoon monitoring center.",
        href: "tel:09985611519",
        tag: "PDRRMO",
        category: "emergency",
        metrics: [
          { label: "24/7 Mobile Hotline", value: "0998 561 1519", sub: "Provincial EOC Sevilla" },
          { label: "Landline Line", value: "(072) 687-8100", sub: "Emergency Operations Hub" },
        ],
      },
    ],
  },
  {
    slug: "airports",
    eyebrow: "Aviation & transit",
    title: "Airports and transport gateways serving La Union",
    description: "Verified air transit context, general aviation facilities, and expressway connecting routes.",
    links: [
      {
        title: "San Fernando Airport (RPUS)",
        description: "La Union’s airport in Canaoay, City of San Fernando, serving general aviation, charter flights, and pilot training.",
        href: "https://invest.launion.gov.ph/reason-to-invest/strategic-location-and-accesibility/",
        tag: "RPUS Airport",
        category: "airports",
        metrics: [
          { label: "Runway Spec", value: "1,200 m × 36 m Concrete", sub: "Turboprop & Charter Capable" },
          { label: "Classification", value: "Secondary Airport (CAAP)", sub: "Canaoay, San Fernando City" },
        ],
      },
      {
        title: "Clark International Airport (CRK)",
        description: "Major international gateway situated 160 km south, connecting to La Union via TPLEX expressway corridor.",
        href: "https://clarkinternationalairport.com/",
        tag: "CRK Gateway",
        category: "airports",
        metrics: [
          { label: "Gateway Type", value: "Major International Airport", sub: "Clark Freeport, Pampanga" },
          { label: "Highway Access", value: "TPLEX & NLEX Direct", sub: "2.5 hr highway transit" },
        ],
      },
    ],
  },
];
