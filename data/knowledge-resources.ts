export type KnowledgeResourceItem = {
  title: string;
  url: string;
  summary: string;
};

export type KnowledgeResourceGroup = {
  label?: string;
  items: KnowledgeResourceItem[];
};

export type KnowledgeResourceCollection = {
  slug: string;
  title: string;
  description: string;
  groups: KnowledgeResourceGroup[];
};

const item = (title: string, url: string, summary: string): KnowledgeResourceItem => ({ title, url, summary });

export const knowledgeResourceCollections: KnowledgeResourceCollection[] = [
  {
    slug: "full-disclosure-board",
    title: "Full Disclosure Board",
    description: "The Full Disclosure Policy keeps constituents informed about how local-government funds are budgeted, disbursed, and used. These official disclosures support honest, transparent, and orderly public-fund management.",
    groups: [{ items: [
      item("Annual Appropriation Budget", "https://launion.gov.ph/annual-appropriation-budget/", "Approved appropriations and authorized provincial spending for the fiscal year."),
      item("Annual Budget", "https://launion.gov.ph/annual-budget/", "The province’s annual financial plan, including programmed income and expenditures."),
      item("Annual Audit Report", "https://launion.gov.ph/annual-audit-report/", "Published annual audit records covering the provincial government’s financial reporting."),
      item("Annual Procurement Plan", "https://launion.gov.ph/annual-procurement-plan/", "Planned procurement of goods, infrastructure, and consulting services for the year."),
      item("Fund Utilization", "https://launion.gov.ph/fund-utilization/", "Official reports describing the utilization of specified provincial and national funds."),
      item("Human Resource Complement", "https://launion.gov.ph/manpower-complement/", "Staffing and manpower information disclosed by the provincial government."),
      item("Procurement Monitoring Report (PMR)", "https://launion.gov.ph/knowledge-resources-hub/procurement-monitoring-report-pmr/", "Monitoring reports comparing planned procurement activities with actual implementation."),
      item("Statement of Indebtedness, Payments & Balances", "https://launion.gov.ph/statement-of-debt-service/", "Disclosure of provincial obligations, payments made, and outstanding balances."),
      item("Statement of Receipts and Expenditures", "https://launion.gov.ph/statement-of-receipts-and-expenditure/", "Periodic statements of government collections and spending."),
      item("Supplemental Procurement Plan", "https://launion.gov.ph/supplemental-procurement-plan/", "Official additions or revisions to the approved annual procurement plan."),
      item("Statement of Cash Flows", "https://launion.gov.ph/quarterly-statement-of-cash-flows/", "Quarterly reporting of cash received, used, and held by the provincial government."),
      item("Bid Results on CWGSCS", "https://launion.gov.ph/knowledge-resources-hub/bid-results/", "Published bid results for civil works, goods, services, and consulting services."),
      item("Unliquidated Cash Advances", "https://launion.gov.ph/knowledge-resources-hub/unliquidated-cash-advances/", "Official disclosure of outstanding cash advances awaiting liquidation.")
    ] }]
  },
  {
    slug: "bids-and-awards",
    title: "Bids and Awards",
    description: "Notices of bidding, requests for quotation, and procurement records published for public transparency.",
    groups: [{ items: [
      item("BAC Documents for Consultancy Services", "https://launion.gov.ph/consultancy-services/", "Procurement opportunities and BAC records for provincial consultancy requirements."),
      item("BAC Documents for Goods and Services", "https://launion.gov.ph/goods-and-services/", "Procurement opportunities and BAC records for provincial goods and general services."),
      item("BAC Documents for Infrastructure", "https://launion.gov.ph/infrastructure-3/", "Procurement opportunities and BAC records for provincial infrastructure projects.")
    ] }]
  },
  {
    slug: "provincial-plans",
    title: "Provincial Plans",
    description: "Development plans that serve as the Provincial Government’s blueprint for reliable, feasible programs, projects, and activities.",
    groups: [{ items: [
      item("Annual Investment Plan", "https://launion.gov.ph/knowledge-resources-hub/annual-investment-program/", "The annual schedule and financing framework for priority provincial investments."),
      item("Executive Legislative Agenda", "https://launion.gov.ph/executive-legislative-agenda/", "Shared executive and legislative priorities for provincial policy and programs."),
      item("Provincial Development and Physical Framework Plan", "https://launion.gov.ph/knowledge-resources-hub/provincial-development-and-physical-framework-plan/", "The province-wide framework connecting land use, infrastructure, environment, settlements, and development."),
      item("Provincial Monitoring Plan", "https://launion.gov.ph/knowledge-resources-hub/provincial-monitoring-plan/", "The monitoring framework for provincial programs, projects, outputs, and outcomes."),
      item("Annual Work and Financial Plan", "https://launion.gov.ph/knowledge-resources-hub/annual-work-and-financial-plan/", "Annual office work programs aligned with approved funding and implementation schedules."),
      item("La Union Road Network Development Plan", "https://launion.gov.ph/knowledge-resources-hub/la-union-road-network-development-plan/", "The long-range framework for improving and connecting the provincial road network."),
      item("Peace and Order Safety Plan", "https://launion.gov.ph/knowledge-resources-hub/peace-and-order-safety-plan/", "Coordinated priorities for public safety, peace and order, and community security."),
      item("Disaster Risk Reduction Management Plan", "https://launion.gov.ph/wp-content/uploads/2024/11/PDRRMP%202023-2025.pdf", "The province’s multi-hazard prevention, preparedness, response, recovery, and resilience plan."),
      item("Solid Waste Management Plan", "https://launion.gov.ph/knowledge-resources-hub/solid-waste-management-plan/", "Provincial strategies for waste reduction, collection, diversion, treatment, and disposal."),
      item("Provincial Tourism Plan", "https://launion.gov.ph/knowledge-resources-hub/provincial-tourism-plan/", "The development framework for destinations, tourism enterprises, culture, events, and visitor management."),
      item("Gender and Development (GAD) Plan and Budget", "https://launion.gov.ph/knowledge-resources-hub/gad-plan-and-budget/", "Programs, activities, and appropriations supporting gender-responsive provincial governance."),
      item("Provincial Statistical Development Plan", "https://launion.gov.ph/wp-content/uploads/2024/02/PrSDP_CY2022-2025.pdf", "The framework for producing and improving statistics required for evidence-based planning."),
      item("Provincial Development Investment Program", "https://launion.gov.ph/wp-content/uploads/2024/05/PDIP-2023-2025-Final.pdf", "A multi-year investment program translating development priorities into funded interventions."),
      item("Contingency Plans", "https://launion.gov.ph/knowledge-resources-hub/contingency-plans/", "Scenario-based operational plans for priority hazards and emergency conditions."),
      item("Social Development Plan", "https://launion.gov.ph/knowledge-resources-hub/#", "The provincial framework for coordinated human and social development interventions."),
      item("Local Investment Plan for Health", "https://launion.gov.ph/wp-content/uploads/2026/03/Annex-E.-LIPH-FORM-2026_2028.pdf", "The province’s programmed health investments and implementation priorities."),
      item("Disaster Risk Reduction and Management in Health (DRRM-H) Plan", "https://launion.gov.ph/wp-content/uploads/2026/03/SIGNED-DRRM-H-PLAN.pdf", "Health-sector preparedness, continuity, response, and recovery actions for disasters."),
      item("Local Youth Development Plan (LYDP)", "https://launion.gov.ph/knowledge-resources-hub/#", "The strategic framework for youth participation, welfare, learning, and development."),
      item("La Union Provincial Transport Route Plan (LUPTRP)", "https://launion.gov.ph/knowledge-resources-hub/#", "The province-wide plan for public transport routes and network coordination.")
    ] }]
  },
  {
    slug: "provincial-directory-masterlist",
    title: "Provincial Directory & Masterlist",
    description: "Verified provincial masterlists and public directories for schools, institutions, industries, organizations, agencies, LGUs, and attractions.",
    groups: [
      { label: "Masterlist", items: [
        item("Public Elementary Schools in La Union", "https://launion.gov.ph/wp-content/uploads/2026/02/Public-Elementary-Schools-in-La-Union-Updated-2026.pdf", "Official province-wide masterlist of public elementary schools."),
        item("Private Elementary Schools in La Union", "https://launion.gov.ph/wp-content/uploads/2026/02/Private-Elementary-Schools-in-La-Union-Updated-2026.pdf", "Official province-wide masterlist of private elementary schools."),
        item("Public Secondary Schools in La Union", "https://launion.gov.ph/wp-content/uploads/2026/02/Public-Secondary-Schools-in-La-Union-Updated-2026.pdf", "Official province-wide masterlist of public secondary schools."),
        item("Private Secondary Schools in La Union", "https://launion.gov.ph/wp-content/uploads/2026/02/Private-Secondary-Schools-in-La-Union-Updated-2026.pdf", "Official province-wide masterlist of private secondary schools."),
        item("Tertiary Schools in La Union", "https://launion.gov.ph/wp-content/uploads/2026/02/Tertiary-Schools-in-La-Union-Updated-2026.pdf", "Official province-wide masterlist of tertiary education institutions."),
        item("Multinational Industries", "https://launion.gov.ph/wp-content/uploads/2022/02/Multi-National-Companies-Iindustries.pdf", "Published list of multinational companies and industries operating in La Union."),
        item("Government and Private Hospitals in La Union", "https://launion.gov.ph/wp-content/uploads/2022/02/Government-and-Private-Hospital-in-La-Union.pdf", "Directory of government and privately operated hospitals in the province."),
        item("Civil Society Organizations", "https://launion.gov.ph/wp-content/uploads/2024/05/List-of-CSO-2022-2025.pdf", "Published masterlist of recognized civil-society organizations.")
      ] },
      { label: "Directory", items: [
        item("Rural Banks", "https://launion.gov.ph/wp-content/uploads/2022/02/List-of-Rural-Banks.pdf", "Directory of rural banking institutions serving La Union."),
        item("Private Banks", "https://launion.gov.ph/wp-content/uploads/2022/02/List-of-Private-Banks.pdf", "Directory of private banking institutions serving La Union."),
        item("Technical Vocational Education and Training", "https://launion.gov.ph/wp-content/uploads/2022/02/List-of-TVET-Schools.pdf", "Directory of technical-vocational education and training providers."),
        item("Regional Line Agencies", "https://launion.gov.ph/wp-content/uploads/2026/06/RLAs-PLAs-GOCCs-and-Private-Sector-Directory-as-of-06-10-26.pdf", "Directory of regional and provincial line agencies, GOCCs, and private-sector offices."),
        item("Local Government Units", "https://launion.gov.ph/wp-content/uploads/2025/11/Directory-LGU-Mayors-KRH-2025-Update.pdf", "Directory of La Union’s component LGUs and local chief executives."),
        item("La Union List of Tourism Attractions", "https://launion.gov.ph/wp-content/uploads/2024/02/2023_TAs.pdf", "Official list of tourism attractions across La Union’s component LGUs.")
      ] }
    ]
  },
  {
    slug: "provincial-profile",
    title: "Provincial Profile",
    description: "Profiles containing general, statistical, sectoral, LGU, and national-line-agency information about La Union.",
    groups: [{ items: [
      item("Ecological Profile", "https://launion.gov.ph/knowledge-resources-hub/ecological-profile/", "A consolidated description of La Union’s population, economy, land, environment, infrastructure, and services."),
      item("Gender and Development Profile", "https://launion.gov.ph/knowledge-resources-hub/gender-and-development-profile/", "Sex-disaggregated and gender-related information supporting responsive programs and budgets."),
      item("La Union Monthly Quick Stat by PSA-LU", "https://launion.gov.ph/knowledge-resources-hub/monthly-economic-quickstat/", "Monthly Philippine Statistics Authority indicators for La Union."),
      item("La Union Quick Facts", "https://launion.gov.ph/knowledge-resources-hub/lu-quick-facts/", "A concise provincial statistical reference covering essential facts and indicators."),
      item("Human Resource Complement", "https://launion.gov.ph/knowledge-resources-hub/human-resource-complement/", "Published information on the Provincial Government’s workforce complement."),
      item("Ammom Ba Data? Publications", "https://launion.gov.ph/knowledge-resources-hub/ammom-ba-data-publications/", "Public-facing provincial data publications designed to make local statistics easier to understand.")
    ] }]
  },
  {
    slug: "accomplishment-reports",
    title: "Accomplishment Reports",
    description: "Documentation and analysis of sector performance, including actual results against previous performance and approved targets.",
    groups: [{ label: "Provincial Accomplishment Report", items: [
      item("PGLU Annual Accomplishment Report", "https://launion.gov.ph/knowledge-resources-hub/pglu-annual-accomplishment-report/", "Annual consolidated results and outputs of Provincial Government offices and programs."),
      item("Gender and Development Accomplishment Report", "https://launion.gov.ph/knowledge-resources-hub/gad-accomplishment-report/", "Reported implementation and results of approved gender and development programs."),
      item("Actual Field Monitoring Report", "https://launion.gov.ph/knowledge-resources-hub/actual-field-monitoring-report/", "Field-monitoring observations and implementation status for provincial projects and activities.")
    ] }]
  },
  {
    slug: "provincial-library",
    title: "La Union Provincial Library",
    description: "An open public resource for researchers, with books, research papers, journals, dissertations, theses, and other reference materials.",
    groups: [{ items: [
      item("La Union Provincial Library Online Public Access Catalog", "https://library.launion.gov.ph/", "Search the Provincial Library’s catalog for available print and reference holdings."),
      item("La Union Provincial Library E-Book Resources", "https://3gsmartlibrary.com/Default.aspx", "Access the Provincial Library’s linked electronic-book collection."),
      item("National Library of the Philippines Portal", "https://eportal.nlp.gov.ph/user/login", "Open the National Library e-resources portal for additional research material.")
    ] }]
  }
];

export const knowledgeResourceCount = knowledgeResourceCollections.reduce(
  (total, collection) => total + collection.groups.reduce((count, group) => count + group.items.length, 0),
  0
);
