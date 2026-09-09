"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  ArrowLeft01Icon,
  ArrowUpRight01Icon,
  Download01Icon,
  ChartBarLineIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { BrandMark } from "./BrandMark";
import { MegaNav } from "./MegaNav";
import { ModernSidebar } from "./ModernSidebar";
import { SuggestionModal } from "./SuggestionModal";
import { portalResourceSlug, serviceCategories, type PortalSection, type PortalLink } from "@/data/public-portal";
import { provincialOfficials, provincialSeal, representatives, spIdentity } from "@/data/provincial-content";
import { municipalityFeatures } from "@/data/municipalities";
import { KnowledgeResourcesHub } from "./KnowledgeResourcesHub";
import {ProcurementTransparencyLedger} from "./ProcurementTransparencyLedger";
import {BudgetDataProvenance} from "./BudgetDataProvenance";
import {InfrastructureFiscalDashboard} from "./InfrastructureFiscalDashboard";
import {ProvincialBudgetDashboard} from "./ProvincialBudgetDashboard";

const Province3DMap = dynamic(
  () => import("./Province3DMap").then((module) => module.Province3DMap),
  {
    loading: () => <div className="map-loading-placeholder" aria-label="Loading provincial map" />,
  }
);

export function PublicPortalPage({
  section,
  category,
  resource,
  office,
}: {
  section: PortalSection;
  category?: string;
  resource?: string;
  office?: string;
}) {
  const router = useRouter();
  const [selectedResource, setSelectedResource] = useState<PortalLink | null>(null);
  const [isSuggestionOpen, setIsSuggestionOpen] = useState(false);

  const sourceName = (href: string) => {
    if (href.startsWith("/")) return "Better La Union municipal directory";
    if (href.startsWith("tel:")) return "Provincial Government emergency and contact directory";
    if (href.includes("psa.gov.ph")) return "Philippine Statistics Authority";
    if (href.includes("invest.launion.gov.ph")) return "Invest La Union";
    if (href.includes("launion.gov.ph")) return "Provincial Government of La Union";
    return "Linked government source";
  };

  const selectedCategory = serviceCategories.find((item) => item.slug === category);
  // Only source-identifying fields are exposed. Locally synthesized facts,
  // metrics, and tables are intentionally excluded from the public view.
  const links = useMemo(() => {
    const sourceLinks =
      section.slug === "services" && selectedCategory
        ? section.links.filter((item) => item.category === selectedCategory.slug)
        : section.links;
    return sourceLinks.map<PortalLink>(({ facts: _facts, metrics: _metrics, table: _table, ...item }) => {
      if (section.slug === "transparency" && item.title === "Full Disclosure Board (FDP)") {
        return {
          ...item,
          table: {
            title: "Full Disclosure Policy Records",
            columns: [{ key: "document", label: "Disclosure category" }, { key: "download", label: "Official record" }],
            rows: [
              ["Annual Appropriation Budget", "https://launion.gov.ph/annual-appropriation-budget/"],
              ["Annual Budget", "https://launion.gov.ph/annual-budget/"],
              ["Annual Audit Report", "https://launion.gov.ph/annual-audit-report/"],
              ["Annual Procurement Plan", "https://launion.gov.ph/annual-procurement-plan/"],
              ["Fund Utilization", "https://launion.gov.ph/fund-utilization/"],
              ["Human Resource Complement", "https://launion.gov.ph/manpower-complement/"],
              ["Procurement Monitoring Report (PMR)", "https://launion.gov.ph/knowledge-resources-hub/procurement-monitoring-report-pmr/"],
              ["Statement of Indebtedness, Payments & Balances", "https://launion.gov.ph/statement-of-debt-service/"],
              ["Statement of Receipts and Expenditures", "https://launion.gov.ph/statement-of-receipts-and-expenditure/"],
              ["Supplemental Procurement Plan", "https://launion.gov.ph/supplemental-procurement-plan/"],
              ["Statement of Cash Flows", "https://launion.gov.ph/quarterly-statement-of-cash-flows/"],
              ["Bid Results on CWGSCS", "https://launion.gov.ph/knowledge-resources-hub/bid-results/"],
              ["Unliquidated Cash Advances", "https://launion.gov.ph/knowledge-resources-hub/unliquidated-cash-advances/"],
            ].map(([document, download]) => ({ document, download })),
            sourceNote: "Provincial Government of La Union Full Disclosure Board.",
          },
          downloadUrl: "https://launion.gov.ph/knowledge-resources-hub/",
          downloadLabel: "Open Official Full Disclosure Board",
        };
      }
      if (section.slug === "transparency" && item.title === "Annual procurement plan (APP)") {
        const rows = [
          ["Updated Annual Procurement Plan – 1st Semester FY 2026", "2026", "See PDF", "https://launion.gov.ph/wp-content/uploads/2026/07/PGLU-Updated-Annual-Procurement-Plan-1st-Sem-FY-2026.pdf"],
          ["Updated APP FY 2025 – as of December 31, 2025", "May 14, 2026", "683 KB", "https://launion.gov.ph/wp-content/uploads/2026/05/Province-of-La-Union-Updated-Annual-Procurement-Plan-No.-1-FY-2025-2nd-Sem.pdf"],
          ["Final Annual Procurement Plan FY 2026", "January 30, 2026", "1,525 KB", "https://launion.gov.ph/wp-content/uploads/2026/01/FINAL-APP-FOR-FY-2026.pdf"],
          ["Updated APP FY 2025 – as of June 30, 2025", "July 30, 2025", "2,584 KB", "https://launion.gov.ph/wp-content/uploads/2025/07/Updated-APP-for-FY-2025.pdf"],
          ["Indicative Annual Procurement Plan FY 2025", "January 31, 2025", "141 KB", "https://launion.gov.ph/wp-content/uploads/2025/01/PROVINCIAL-GOVERNMENT-OF-LA-UNION-GPPB-INDICATIVE-ANNUAL-PROCUREMENT-PLAN-FY-2025.pdf"],
          ["Updated APP FY 2024 – as of December 31, 2024", "January 31, 2025", "4,128 KB", "https://launion.gov.ph/wp-content/uploads/2025/01/Updated-Annual-Procurement-Plan-FY-2024.pdf"],
          ["Updated APP FY 2024 – as of July 31, 2024", "July 31, 2024", "639 KB", "https://launion.gov.ph/wp-content/uploads/2024/07/PROVINCIAL-GOVERNMENT-OF-LA-UNION-GPPB-UPDATED-ANNUAL-PROCUREMENT-PLAN-FY-2024-as-of-July-31-2024.pdf"],
          ["Updated APP FY 2023 – as of December 31, 2023", "January 2, 2024", "256 KB", "https://launion.gov.ph/wp-content/uploads/2024/01/PGLU_Updated-APP-CY-2023-as-of-December-31-2023.pdf"],
          ["Annual Procurement Plan FY 2024", "January 2, 2024", "556 KB", "https://launion.gov.ph/wp-content/uploads/2024/01/PROVINCIAL-GOVERNMENT-OF-LA-UNION-ANNUAL-PROCUREMENT-PLAN-FY-2024.pdf"],
          ["Annual Procurement Plan FY 2023", "January 31, 2023", "601 KB", "https://launion.gov.ph/wp-content/uploads/2023/01/OTH-PGLU-APP-for-FY-2023-FS-01-23-579-pages-1-3.pdf"],
          ["Annual Procurement Plan CY 2022", "January 6, 2022", "200 KB", "https://launion.gov.ph/wp-content/uploads/2022/09/SIGNED-PGLU_APP-CY2022_GPPB-FORMAT.pdf"],
          ["Annual Procurement Plan CY 2021", "January 14, 2021", "5.30 MB", "https://launion.gov.ph/wp-content/uploads/2022/09/Province-of-La-Union-APP-CY-2021.pdf"],
          ["Annual Procurement Plan 2020", "January 10, 2020", "167 KB", "https://launion.gov.ph/wp-content/uploads/2022/09/Province-of-La-Union-APP-FY-2020.pdf"],
          ["Annual Procurement Plan 2019", "29 Mar · 02:55", "64 KB", "https://launion.gov.ph/wp-content/uploads/2022/09/ANNUAL-PROCUREMENT-PLAN-2019.pdf"],
        ];
        return {...item, table:{title:"Published Annual Procurement Plans",columns:[{key:"document",label:"Official document"},{key:"listed",label:"Date posted"},{key:"size",label:"File size",align:"right"},{key:"download",label:"PDF"}],rows:rows.map(([document,listed,size,download])=>({document,listed,size,download})),sourceNote:"Provincial Government of La Union Annual Procurement Plan index."},downloadUrl:item.href,downloadLabel:"Open APP record page"};
      }
      if (section.slug === "transparency" && item.title === "Annual investment program (AIP)") {
        const rows = [
          ["Annual Investment Plan CY 2026 – Vol. 2","23 Mar 2026","40.9 MB","https://launion.gov.ph/wp-content/uploads/2026/03/AIP%202026%20Volume%202.pdf"],
          ["Annual Investment Plan CY 2026 – Vol. 1","23 Mar 2026","36.7 MB","https://launion.gov.ph/wp-content/uploads/2026/03/AIP%202026%20Volume%201.pdf"],
          ["Annual Investment Plan CY 2025 – Vol. 1","21 Apr 2025","33.1 MB","https://launion.gov.ph/wp-content/uploads/2025/04/AIP-2025-Signed-Volume%201.pdf"],
          ["Annual Investment Plan CY 2025 – Vol. 2","21 Apr 2025","26.6 MB","https://launion.gov.ph/wp-content/uploads/2025/04/AIP-2025-Signed-Volume%202.pdf"],
          ["Annual Investment Plan CY 2024 – Vol. 2","01 Feb 2024","16.3 MB","https://launion.gov.ph/wp-content/uploads/2024/05/AIP-2024-Signed-Vol-2.pdf"],
          ["Annual Investment Plan CY 2024 – Vol. 1","01 Feb 2024","16.3 MB","https://launion.gov.ph/wp-content/uploads/2024/05/AIP-2024-Signed-Vol-1.pdf"],
          ["Annual Investment Plan CY 2023 (Amended)","10 Mar 2023","143 MB","https://launion.gov.ph/wp-content/uploads/2023/03/AMENDED%20AIP%202023.pdf"],
          ["Annual Investment Plan CY 2023","19 Sept 2022","214.4 MB","https://launion.gov.ph/knowledge-resources-hub/annual-investment-program/"],
          ["Annual Investment Plan CY 2022","08 Nov 2021","214.4 MB","https://launion.gov.ph/wp-content/uploads/2022/02/AIP%202022.pdf"],
          ["Annual Investment Plan CY 2021","08 Nov 2021","49.4 MB","https://launion.gov.ph/wp-content/uploads/2022/02/AIP%202021.pdf"],
        ];
        return {...item, table:{title:"Published Annual Investment Plans",columns:[{key:"document",label:"Official document"},{key:"listed",label:"Date posted"},{key:"size",label:"File size",align:"right"},{key:"download",label:"PDF"}],rows:rows.map(([document,listed,size,download])=>({document,listed,size,download})),sourceNote:"Provincial Government of La Union Annual Investment Program index."},downloadUrl:item.href,downloadLabel:"Open AIP record page"};
      }
      if (section.slug === "transparency" && item.title === "La Union flood-control projects") {
        return {
          ...item,
          table:{
            title:"DPWH Region I four-project package reported 04 March 2025",
            columns:[
              {key:"project",label:"Project"},
              {key:"location",label:"Barangay and municipality"},
              {key:"scope",label:"Reported scope"},
              {key:"amount",label:"Reported amount",align:"right"},
            ],
            rows:[
              {project:"Baroro River slope protection",location:"Brgys. Bugbugcao and Pacpacac, San Gabriel",scope:"648.40 m concrete dike, dredging, revetment, riprap, and steel sheet piles",amount:"₱138.7M"},
              {project:"Flood-control structure dike",location:"Brgy. Caarusipan, San Juan",scope:"Dredging, steel sheet piles, and capping beam",amount:"₱49.5M"},
              {project:"Baroro River Control rehabilitation",location:"Brgy. Sta. Rosa, San Juan",scope:"321 m slope protection along the San Juan–San Gabriel road section",amount:"₱23.6M"},
              {project:"Nagsabaran CIS slope protection",location:"Brgy. Nagsabaran, San Juan",scope:"120 m gabion revetment for erosion and flood control",amount:"₱15M"},
            ],
            sourceNote:"DPWH Region I project information reported by the Philippine News Agency on March 4, 2025. The ₱226.8 million combined value covers only these four projects; it is not an all-time total for La Union.",
          },
          downloadUrl:"https://www.pna.gov.ph/articles/1245345",
          downloadLabel:"Open source report",
        };
      }
      if (section.slug === "transparency" && item.title === "Legislative Information Search (OpenLGU)") {
        return {...item,table:{title:"Official Legislative Information Search",columns:[{key:"record",label:"Public database"},{key:"download",label:"Action"}],rows:[{record:"Sangguniang Panlalawigan Legislative Information Search (LISearch)",download:"https://launion.gov.ph/knowledge-resources-hub/"}],sourceNote:"The official Knowledge Resources Hub provides a live keyword search for legislative documents."},downloadUrl:"https://launion.gov.ph/knowledge-resources-hub/",downloadLabel:"Open legislative search"};
      }
      if (section.slug === "transparency" && item.title === "Annual budget (Local Expenditure Program)") {
        return {
          ...item,
          table: {
            title: "Published Provincial Annual Budget Files",
            columns: [
              { key: "document", label: "Official document" },
              { key: "listed", label: "Website listing" },
              { key: "size", label: "File size", align: "right" },
              { key: "download", label: "PDF" },
            ],
            rows: [
              { document: "2026 LEP – Local Economic Enterprise", listed: "23 Mar · 11:42", size: "39.1 MB", download: "https://launion.gov.ph/wp-content/uploads/2026/03/LEP%202026%20ECONOMIC%20ENTERPRISE.pdf" },
              { document: "2026 LEP – General Fund", listed: "23 Mar · 11:42", size: "45.6 MB", download: "https://launion.gov.ph/wp-content/uploads/2026/03/LEP%202026%20GENERAL%20FUND.pdf" },
              { document: "2025 LEP – Local Economic Enterprise", listed: "23 Mar · 11:42", size: "39.1 MB", download: "https://launion.gov.ph/wp-content/uploads/2026/03/LEP%202025%20ECONOMIC%20ENTERPRISE.pdf" },
              { document: "2025 LEP – General Fund", listed: "23 Mar · 11:42", size: "45.6 MB", download: "https://launion.gov.ph/wp-content/uploads/2026/03/LEP%202025%20GENERAL%20FUND.pdf" },
              { document: "Annual Budget 2024", listed: "25 Jan · 13:32", size: "154 MB", download: "https://launion.gov.ph/wp-content/uploads/2024/01/CY%202024%20Annual%20Budget.opt.pdf" },
              { document: "Annual Budget 2023", listed: "20 Jan · 03:05", size: "19.48 MB", download: "https://launion.gov.ph/wp-content/uploads/2023/01/2023%20ANNUAL%20BUDGET.pdf" },
              { document: "Annual Budget 2022", listed: "07 Feb · 03:00", size: "16.48 MB", download: "https://launion.gov.ph/wp-content/uploads/2022/02/CY%202022%20ANNUAL%20BUDGET.PDF" },
              { document: "Annual Budget 2021", listed: "08 Jan · 03:00", size: "16.18 MB", download: "https://launion.gov.ph/wp-content/uploads/2021/01/CY-2021-Annual-Budget-Report.pdf" },
              { document: "Annual Budget 2020", listed: "20 Jan · 03:27", size: "16.18 MB", download: "https://launion.gov.ph/wp-content/uploads/2020/01/ANNUAL-BUDGET-CY-2020.pdf" },
              { document: "Annual Budget 2019", listed: "29 Jan · 15:57", size: "16.18 MB", download: "https://launion.gov.ph/wp-content/uploads/2019/01/ANNUAL-BUDGET-CY-2019.pdf" },
              { document: "Annual Budget 2017", listed: "12 Jan · 15:57", size: "487 KB", download: "https://launion.gov.ph/wp-content/uploads/2018/04/Annual-Budget-2017.pdf" },
              { document: "Annual Budget 2015", listed: "12 Mar · 10:11", size: "825 KB", download: "https://launion.gov.ph/wp-content/uploads/2018/04/2015-ANNUAL-BUDGET.pdf" },
              { document: "Annual Budget Report for CY 2011", listed: "29 Apr · 04:07", size: "5.96 MB", download: "https://launion.gov.ph/wp-content/uploads/2017/11/ANNUAL-BUDGET-REPORT-FOR-CY-2011.pdf" },
              { document: "SEF Income and Expenditure Estimates for CY 2011", listed: "29 Apr · 04:08", size: "212 KB", download: "https://launion.gov.ph/wp-content/uploads/2017/11/SPECIAL-EDUCATION-FUND-INCOME-AND-EXPENDITURE-ESTIMATES_CY-2011.pdf" },
              { document: "2012 Annual Budget Local Economic Enterprise", listed: "13 Jan · 16:32", size: "640 KB", download: "https://launion.gov.ph/wp-content/uploads/2017/11/2012-Annual-Budget-Local-Economic-Enterprise.pdf" },
              { document: "2012 Annual Budget", listed: "13 Jan · 16:35", size: "1003 KB", download: "https://launion.gov.ph/wp-content/uploads/2017/11/2012-Annual-Budget.pdf" },
              { document: "SEF Annual Budget 2012", listed: "22 Feb · 16:38", size: "150 KB", download: "https://launion.gov.ph/wp-content/uploads/2017/11/sef_annual_budget_2012.pdf" },
              { document: "Annual Budget Report for CY 2013", listed: "15 Jan · 15:40", size: "105.12 MB", download: "https://launion.gov.ph/wp-content/uploads/2017/11/Annual-Budget-Report-for-CY-2013.pdf" },
              { document: "SEF Income and Expenditure Estimates for CY 2013", listed: "05 Apr · 14:42", size: "132.24 KB", download: "https://launion.gov.ph/wp-content/uploads/2017/11/SEF-Annual-Budget-for-CY-2013.pdf" },
              { document: "Local Expenditure Program January 1 to December 2014", listed: "15 Jan · 16:37", size: "15.73 MB", download: "https://launion.gov.ph/wp-content/uploads/2017/11/LocalExpenditureJantoDec2014.pdf" },
              { document: "SEF Income and Expenditure Estimates for CY 2014", listed: "20 Feb · 16:03", size: "459 KB", download: "https://launion.gov.ph/wp-content/uploads/2017/11/annualbudget2014.pdf" },
              { document: "Local Expenditure Program January 1 to December 2015", listed: "26 Jan · 10:03", size: "11.63 MB", download: "https://launion.gov.ph/wp-content/uploads/2017/11/2015_01_LOCAL-EXPENDITURE-PROGRAM-2015.pdf" },
            ],
            sourceNote: "Provincial Government of La Union Annual Budget index. Use the official download link below for the government-hosted files. The index does not publish a summarized peso total.",
          },
          downloadUrl: "https://launion.gov.ph/knowledge-resources-hub/annual-budget/",
          downloadLabel: "Open Official Annual Budget Files",
        };
      }
      return item;
    });
  }, [section, selectedCategory]);

  useEffect(() => {
    setSelectedResource(
      resource
        ? links.find((item) => portalResourceSlug(item.title) === resource) || null
        : null
    );
  }, [resource, section, links]);

  const resourceRoute = (item?: PortalLink) => {
    const search = new URLSearchParams();
    if (category) search.set("category", category);
    if (item) search.set("resource", portalResourceSlug(item.title));
    const query = search.toString();
    return `/${section.slug}${query ? `?${query}` : ""}`;
  };

  const openResource = (item: PortalLink) => {
    const wasViewingResource = Boolean(selectedResource);
    const verifiedItem = links.find((link) => link.title === item.title) || item;
    setSelectedResource(verifiedItem);
    if (section.slug === "transparency") {
      const nextUrl = resourceRoute(verifiedItem);
      if (wasViewingResource) window.history.replaceState(window.history.state, "", nextUrl);
      else window.history.pushState(window.history.state, "", nextUrl);
      return;
    }
    // Only the first list -> resource click pushes a history entry. Switching
    // between resources while already viewing one replaces it, so the browser
    // Back button always returns to the section's top-level directory in a
    // single step instead of stepping back through each previously opened item.
    if (wasViewingResource) {
      router.replace(resourceRoute(verifiedItem), { scroll: false });
    } else {
      router.push(resourceRoute(verifiedItem), { scroll: false });
    }
  };

  const closeResource = () => {
    setSelectedResource(null);
    if (section.slug === "transparency") {
      window.history.replaceState(window.history.state, "", resourceRoute());
      return;
    }
    router.replace(resourceRoute(), { scroll: false });
  };

  const selectedItem = selectedResource || (
    resource ? links.find((item) => portalResourceSlug(item.title) === resource) : undefined
  ) || (
    section.slug === "services" && selectedCategory && links.length === 1
      ? links[0]
      : undefined
  );

  return (
    <main className="public-portal-app">
      <header className="portal-main-header">
        <div className="portal-header-container">
          <BrandMark href="/" />
          <MegaNav />
          <span className="portal-header-balance" aria-hidden="true" />
        </div>
      </header>

      {section.slug === "government" ? (
        <GovernmentOrgChart
          initialOfficeKey={office}
          onSelectOffice={(key) => {
            const search = new URLSearchParams({ office: key });
            router.push(`/government?${search.toString()}`, { scroll: false });
          }}
        />
      ) : !selectedItem ? (
        <>
          <section className="portal-hero-minimal">
            <div className="portal-hero-inner">
              <div className="portal-breadcrumb">
                <Link href="/">Overview</Link>
                <span>/</span>
                <span className="current-crumb">{section.eyebrow}</span>
              </div>
              <h1 className="portal-title">{selectedCategory?.name || section.title}</h1>
              <p className="portal-desc">{section.description}</p>
            </div>
          </section>

          {section.slug === "tourism" && <TourismPlacesGallery />}

          {section.slug !== "tourism" && section.slug !== "transparency" && section.slug !== "statistics" && <section className="portal-directory-container">
            <div className="portal-directory-toolbar">
              <span className="directory-count">
                <b>{String(links.length).padStart(2, "0")}</b>
                <span>Verified Public Documents &amp; Datasets</span>
              </span>
              <div className="toolbar-actions-cluster">
                <button
                  type="button"
                  className="btn-open-suggestion"
                  onClick={() => setIsSuggestionOpen(true)}
                >
                  + Submit Suggestion
                </button>
                <span className="directory-hint">{section.slug === "services" ? "Choose a service to open its responsible government source" : "Choose a record to inspect its official documents and source links"}</span>
              </div>
            </div>

            <div className="portal-resources-grid">
              {links.map((item, index) => (
                <button
                  className="portal-resource-card-minimal"
                  type="button"
                  key={item.title}
                  onClick={() => openResource(item)}
                >
                  <div className="resource-card-head">
                    <span className="resource-number">{String(index + 1).padStart(2, "0")}</span>
                    {item.tag && <span className="resource-tag">{item.tag}</span>}
                  </div>
                  <h3 className="resource-title">{item.title}</h3>
                  <p className="resource-description">{item.description}</p>

                  {/* Summary Metric Preview if available */}
                  {item.metrics && item.metrics.length > 0 && (
                    <div className="card-quick-metrics-preview">
                      {item.metrics.slice(0, 2).map((m) => (
                        <div key={m.label} className="preview-metric-chip">
                          <small>{m.label}</small>
                          <strong>{m.value}</strong>
                        </div>
                      ))}
                    </div>
                  )}

                  <span className="resource-action-link">
                    {section.slug === "services" ? "Open service record" : "View official records"} <HugeiconsIcon icon={ArrowRight01Icon} />
                  </span>
                </button>
              ))}
            </div>
          </section>}
          {section.slug === "transparency" && links[0] && (
            <PortalResourceView
              section={section}
              item={links[0]}
              sourceName={sourceName}
              onBack={() => undefined}
              onSelectResource={openResource}
              embedded
            />
          )}
          {section.slug === "transparency" && <KnowledgeResourcesHub />}
        </>
      ) : (
        <>
          <PortalResourceView section={section} item={selectedItem} sourceName={sourceName} onBack={closeResource} onSelectResource={openResource}/>
        </>
      )}

      {/* Citizen Suggestion Dialog Modal */}
      <SuggestionModal
        isOpen={isSuggestionOpen}
        onClose={() => setIsSuggestionOpen(false)}
        defaultDepartment={section.title}
        defaultService={selectedCategory?.name || section.eyebrow}
      />

      <footer className="portal-minimal-footer">
        <div className="footer-inner">
          <Link href="/" className="footer-home-link">
            ← Return to Provincial Home
          </Link>
          <span>Better La Union · Open Civic Portal · 2026</span>
        </div>
      </footer>
    </main>
  );
}

function TourismPlacesGallery(){
  const [focusedPlace,setFocusedPlace]=useState("san-juan");
  const featured=[
    {slug:"san-juan",place:"Urbiztondo Surfing Coast"},
    {slug:"san-gabriel",place:"Tangadan Falls"},
    {slug:"luna",place:"Baluarte Watch Tower & Pebble Beach"},
    {slug:"agoo",place:"Basilica Minore of Our Lady of Charity"},
    {slug:"aringay",place:"Centennial Tunnel"},
    {slug:"san-fernando-city",place:"Poro Point & Ma-Cho Temple"},
  ].map(item=>({...item,town:municipalityFeatures.find(town=>town.slug===item.slug)})).filter(item=>item.town);
  const focusedDestination=featured.find((item)=>item.slug===focusedPlace);

  return <section className="tourism-destination-map">
    <header><div><span>Interactive Destination Map</span><h2>Famous places across La Union</h2></div><p>Choose a destination to focus its municipality on the map. Open the municipality profile for local history, services, weather, and nearby attractions.</p></header>
    <div className="tourism-map-directory">
      <div className="tourism-map-shell"><Province3DMap className="tourism-map-free" selectedSlug={focusedPlace} focusLabel={focusedDestination?.place} focusScale={1.1} onSelectTown={setFocusedPlace} onSelect={setFocusedPlace}/></div>
      <aside className="tourism-place-sidebar" aria-label="Famous places across La Union">
        <span>Featured destinations</span>
        <div>{featured.map(({slug,place,town},index)=><article className={focusedPlace===slug?"active":""} key={slug}>
          <button type="button" onClick={()=>setFocusedPlace(slug)} aria-pressed={focusedPlace===slug}>
            <b>{String(index+1).padStart(2,"0")}</b><span><small>{town!.name}</small><strong>{place}</strong></span><HugeiconsIcon icon={ArrowRight01Icon}/>
          </button>
          {focusedPlace===slug&&<div className="tourism-place-expanded"><p>{town!.description}</p><Link href={`/map?municipality=${slug}`}>Open municipality profile <HugeiconsIcon icon={ArrowRight01Icon}/></Link></div>}
        </article>)}</div>
      </aside>
    </div>
  </section>;
}

function GovernmentOrgChart({initialOfficeKey,onSelectOffice}:{initialOfficeKey?:string;onSelectOffice?:(key:string)=>void}) {
  const governor = provincialOfficials.find((person) => person.slug === "mario-eduardo-ortega") || provincialOfficials[0];
  const viceGovernor = provincialOfficials.find((person) => person.slug === "eric-sibuma") || provincialOfficials[1];
  const legislators = provincialOfficials.filter((person) => person.group !== "Executive");

  return (
    <section className="government-org-chart-minimal">
      <div className="governance-directory-hero">
        <span>Official governance directory</span>
        <h1>Leadership &amp; Operating Structure</h1>
        <p>Current provincial executive administration, congressional representatives, Sangguniang Panlalawigan membership, and operating sectors.</p>
      </div>

      {/* 1. GOVERNOR (MAKE IT BIG - RECTANGULAR PORTRAIT) */}
      <div className="org-section-title">
        <span>Head of the Executive Department</span>
      </div>

      <div className="governor-hero-card-container">
        <Link href={`/government/${governor.slug}`} className="governor-hero-card">
          <div className="governor-hero-photo">
            <Image src={governor.image} alt={governor.name} width={380} height={470} sizes="190px" />
          </div>
          <div className="governor-hero-content">
            <div className="governor-badge-row">
              <span className="executive-badge">Executive Leadership</span>
              <span className="tenure-badge">2025–2028 Term</span>
            </div>
            <h3 className="governor-hero-name">{governor.name}</h3>
            <span className="governor-hero-role">{governor.role} · Province of La Union</span>
            <div className="governor-card-footer">
              <span className="view-profile-btn">
                View Official Executive Profile <HugeiconsIcon icon={ArrowRight01Icon} />
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* 2. VICE GOVERNOR (MAKE IT LITTLE BIG - RECTANGULAR PORTRAIT) */}
      <div className="org-section-title">
        <span>Presiding Officer &amp; Legislative Executive</span>
      </div>

      <div className="vice-governor-card-container">
        <Link href={`/government/${viceGovernor.slug}`} className="vice-governor-card">
          <div className="vice-gov-photo">
            <Image src={viceGovernor.image} alt={viceGovernor.name} width={310} height={380} sizes="155px" />
          </div>
          <div className="vice-gov-content">
            <div className="governor-badge-row">
              <span className="executive-badge">Legislative Head</span>
              <span className="tenure-badge">2025–2028 Term</span>
            </div>
            <h3 className="vice-gov-name">{viceGovernor.name}</h3>
            <span className="vice-gov-role">{viceGovernor.role} · Presiding Officer, Sangguniang Panlalawigan</span>
            <div className="governor-card-footer">
              <span className="view-profile-btn">
                View Official Profile <HugeiconsIcon icon={ArrowRight01Icon} />
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* 3. 2 CONGRESSIONAL REPRESENTATIVES (RECTANGULAR PORTRAITS) */}
      <div className="org-section-title">
        <span>House of Representatives (20th Philippine Congress)</span>
      </div>
      <div className="org-reps-grid">
        {representatives.map((person) => (
          <Link href={`/government/${person.slug}`} key={person.name} className="org-rep-card">
            <div className="person-avatar-rect">
              <Image src={person.image} alt={person.name} width={250} height={310} sizes="125px" />
            </div>
            <div className="person-info">
              <span className="person-role">{person.role}</span>
              <h3 className="person-name">{person.name}</h3>
              <div className="rep-verification-row">
                <span className="view-profile-btn">Profile <HugeiconsIcon icon={ArrowRight01Icon} /></span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* 4. SANGGUNIANG PANLALAWIGAN BOARD MEMBERS (RECTANGULAR) */}
      <div className="org-section-title">
        <span>Sangguniang Panlalawigan (Board Members)</span>
      </div>
      <div className="org-legislators-grid">
        {legislators.map((person) => (
          <article key={person.name} className="org-member-card">
            <div className="member-avatar-rect">
              <Image src={person.image} alt={person.name} width={168} height={216} sizes="84px" />
            </div>
            <div className="member-info">
              <h4 className="member-name">{person.name}</h4>
              <span className="member-role">{person.role}</span>
            </div>
          </article>
        ))}
      </div>

      <section className="sp-identity-panel">
        <Image src={provincialSeal} alt="Official seal of the Province of La Union" width={180} height={180} sizes="90px" />
        <div className="sp-identity-copy">
          <span>Legislative Identity</span>
          <h3>Sangguniang Panlalawigan Mission, Vision &amp; Pledge</h3>
          <div className="sp-vm-grid">
            <article><small>Vision</small><p>{spIdentity.vision}</p></article>
            <article><small>Mission</small><p>{spIdentity.mission}</p></article>
          </div>
          <div className="sp-pledge-grid">
            {spIdentity.pledge.map((item)=><article key={item.code}><b>{item.code}</b><strong>{item.label}</strong><p>{item.detail}</p></article>)}
          </div>
          <address>{spIdentity.address} · {spIdentity.phone}</address>
          <a href={spIdentity.source} target="_blank" rel="noreferrer">Official SP page <HugeiconsIcon icon={ArrowUpRight01Icon}/></a>
        </div>
      </section>

    </section>
  );
}

function ResizablePortalTable({table}:{table:NonNullable<PortalLink["table"]>}){
  const [query,setQuery]=useState("");
  const compactDocuments=table.columns.map((column)=>column.key).join(",")==="document,listed,size,download";
  const initialWidths=useMemo(()=>Object.fromEntries(table.columns.map((column)=>[column.key,
    column.key==="document"?360:
    column.key==="listed"?126:
    column.key==="size"?88:
    column.key==="download"?116:
    column.align==="right"?130:220
  ])),[table.columns]);
  const [widths,setWidths]=useState<Record<string,number>>(initialWidths);
  const resizeRef=useRef<{key:string;startX:number;startWidth:number}|null>(null);

  useEffect(()=>setWidths(initialWidths),[initialWidths]);
  useEffect(()=>{
    const move=(event:MouseEvent)=>{
      const active=resizeRef.current;
      if(!active)return;
      const minimum=active.key==="document"?220:active.key==="listed"?105:active.key==="size"?72:active.key==="download"?104:120;
      setWidths((current)=>({...current,[active.key]:Math.max(minimum,active.startWidth+event.clientX-active.startX)}));
    };
    const up=()=>{resizeRef.current=null;};
    window.addEventListener("mousemove",move);
    window.addEventListener("mouseup",up);
    return()=>{window.removeEventListener("mousemove",move);window.removeEventListener("mouseup",up);};
  },[]);

  const startResize=(key:string,event:ReactMouseEvent<HTMLButtonElement>)=>{
    event.preventDefault();
    resizeRef.current={key,startX:event.clientX,startWidth:widths[key]};
  };
  const totalWidth=table.columns.reduce((sum,column)=>sum+(widths[column.key]||160),0);
  const filteredRows=useMemo(()=>{
    const term=query.trim().toLowerCase();
    if(!term)return table.rows;
    return table.rows.filter((row)=>table.columns.some((column)=>String(row[column.key]??"").toLowerCase().includes(term)));
  },[query,table]);

  return <div className="government-table-browser">
    <label className="government-table-search"><HugeiconsIcon icon={Search01Icon}/><input value={query} onChange={(event)=>setQuery(event.target.value)} aria-label={`Search ${table.title}`} placeholder="Search documents, years, dates, or file sizes"/><b>{filteredRows.length} records</b></label>
    <div className={`data-table-scroll-wrap ${compactDocuments?"compact-document-table":""}`}><table className="real-dataset-table resizable-government-table" style={{width:totalWidth}}><thead><tr>{table.columns.map((column)=><th key={column.key} className={column.align==="right"?"text-right":column.align==="center"?"text-center":"text-left"} style={{width:widths[column.key]}}><span>{column.label}</span><button type="button" className="table-column-resizer" aria-label={`Resize ${column.label} column`} onMouseDown={(event)=>startResize(column.key,event)} onDoubleClick={()=>setWidths((current)=>({...current,[column.key]:initialWidths[column.key]}))}/></th>)}</tr></thead><tbody>{filteredRows.map((row,rowIndex)=><tr key={rowIndex}>{table.columns.map((column)=>{const value=row[column.key];const isLink=column.key==="download"&&String(value||"").startsWith("http");return <td key={column.key} className={column.align==="right"?"text-right font-mono":column.align==="center"?"text-center":"text-left"} style={{width:widths[column.key]}}>{isLink?<a className="table-record-action" href={String(value)} target="_blank" rel="noreferrer">{String(value).toLowerCase().includes(".pdf")?"Download":"Open record"}<HugeiconsIcon icon={String(value).toLowerCase().includes(".pdf")?Download01Icon:ArrowUpRight01Icon}/></a>:value}</td>})}</tr>)}</tbody></table>{filteredRows.length===0&&<p className="government-table-empty">No published record matches “{query}”.</p>}</div>
  </div>;
}

function TransparencyResourceBrowser({
  section,
  item,
  onSelectResource,
}:{
  section:PortalSection;
  item:PortalLink;
  onSelectResource:(item:PortalLink)=>void;
}){
  const [query,setQuery]=useState("");
  const isFloodControl=item.title==="La Union flood-control projects";
  const isPhilGEPS=item.title==="PhilGEPS national notices";
  const isInfrastructure=item.title==="La Union DPWH projects and budgets";
  const isVerification=item.title==="Open-government data verification";
  const isProvincialBudget=item.title==="Provincial Budget Explorer";
  const filteredRecords=section.links.filter((record)=>`${record.title} ${record.tag} ${record.description}`.toLowerCase().includes(query.trim().toLowerCase()));

  return <div className="official-department-browser transparency-official-browser">
    <aside className="official-department-sidebar" aria-label="Full disclosure and budget records">
      <div className="transparency-sidebar-heading">
        <span>Full disclosure &amp; budgets</span>
        <b>{section.links.length} public records</b>
        <p>Official budgets, procurement plans, investment programs, audits, and legislative records.</p>
      </div>
      <div className="official-department-search">
        <HugeiconsIcon icon={Search01Icon}/>
        <input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Find a public record" aria-label="Find a disclosure or budget record"/>
      </div>
      <p className="official-department-sidebar-label">Public record groups</p>
      <nav className="transparency-record-nav">
        {filteredRecords.map((record,index)=>{
          const active=record.title===item.title;
          return <button type="button" className={active?"active":""} onClick={()=>onSelectResource(record)} aria-current={active?"page":undefined} key={record.title}>
            <b>{String(section.links.findIndex((entry)=>entry.title===record.title)+1).padStart(2,"0")}</b>
            <span><strong>{record.title}</strong><small>{record.tag}</small></span>
            <HugeiconsIcon icon={ArrowRight01Icon}/>
          </button>;
        })}
      </nav>
      {!filteredRecords.length&&<p className="official-department-empty">No public record matches “{query}”.</p>}
    </aside>

    <article className="official-department-detail transparency-record-detail">
      <header>
        <span><HugeiconsIcon icon={ChartBarLineIcon}/> Official government dataset</span>
        <p>{item.tag}</p>
        <h2>{isFloodControl?"Verified La Union flood-control package":item.title}</h2>
        <div className="transparency-record-description">{item.description}</div>
      </header>

      {item.table&&<section className="transparency-table-section">
        {isFloodControl&&<div className="transparency-flood-total"><span>DPWH Region I · reported 04 March 2025</span><strong>₱226.8M</strong><p>Combined reported value of the four projects listed below. This is not every historical or province-wide flood-control appropriation.</p></div>}
        <div className="transparency-table-title">
          <div><small>Published records</small><h3>{item.table.title}</h3></div>
          {item.downloadUrl&&<a href={item.downloadUrl} target="_blank" rel="noreferrer"><HugeiconsIcon icon={Download01Icon}/>{item.downloadLabel||"Open official record"}</a>}
        </div>
        <ResizablePortalTable table={item.table}/>
        {item.table.sourceNote&&<footer>Source: {item.table.sourceNote}</footer>}
      </section>}
      {isPhilGEPS&&<div className="transparency-inline-ledger"><ProcurementTransparencyLedger/></div>}
      {isInfrastructure&&<div className="transparency-inline-ledger"><InfrastructureFiscalDashboard/></div>}
      {isVerification&&<div className="transparency-inline-ledger"><BudgetDataProvenance/></div>}
      {isProvincialBudget&&<div className="transparency-inline-ledger"><ProvincialBudgetDashboard/></div>}
    </article>
  </div>;
}

function PortalResourceView({
  section,
  item,
  sourceName,
  onBack,
  onSelectResource,
  embedded = false,
}: {
  section: PortalSection;
  item: PortalLink;
  sourceName: (href: string) => string;
  onBack: () => void;
  onSelectResource: (item: PortalLink) => void;
  embedded?: boolean;
}) {
  const [isSuggestionOpen, setIsSuggestionOpen] = useState(false);
  const steps = item.facts || [];
  const showCitizenRequirements = section.slug === "services" && steps.length > 0;

  if(section.slug==="transparency"){
    return <TransparencyResourceBrowser section={section} item={item} onSelectResource={onSelectResource}/>;
  }

  return (
    <section className={`portal-resource-view-minimal ${section.slug === "transparency" ? "transparency-resource-browser" : ""}${embedded ? " embedded-document-browser" : ""}`}>
      {/* 21st.dev Style Sidebar Component */}
      <ModernSidebar
        section={section}
        selectedItem={item}
        onSelectResource={onSelectResource}
        onBackToOverview={onBack}
      />

      <div className="resource-main-content">
        {section.slug !== "transparency" && <nav className="resource-breadcrumbs">
          <button type="button" onClick={onBack}>
            {section.eyebrow}
          </button>
          <span>/</span>
          <strong>{item.title}</strong>
        </nav>}

        {/* Header Summary Card */}
        <article className="resource-header-card">
          <div className="resource-badges-line">
            <span className="badge-category">{section.eyebrow}</span>
            {item.tag && <span className="badge-item-tag">{item.tag}</span>}
          </div>
          <h2>{item.title}</h2>
          <p>{item.description}</p>
        </article>

        {/* Real Data Metrics Chips Row (if provided) */}
        {item.metrics && item.metrics.length > 0 && (
          <div className="resource-metrics-showcase-grid">
            {item.metrics.map((metric) => (
              <div key={metric.label} className="metric-showcase-card">
                <small>{metric.label}</small>
                <strong>{metric.value}</strong>
                {metric.sub && <span>{metric.sub}</span>}
              </div>
            ))}
          </div>
        )}

        {/* Real Government Data Table (if provided) */}
        {item.table ? (
          <article className="resource-real-data-card">
            <header className="data-table-header-row">
              <div>
                <span className="table-badge">
                  <HugeiconsIcon icon={ChartBarLineIcon} /> Official Government Dataset
                </span>
                <h3>{item.table.title}</h3>
              </div>
              {item.downloadUrl && (
                <a
                  href={item.downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="table-download-btn"
                >
                  <HugeiconsIcon icon={Download01Icon} />
                  <span>{item.downloadLabel || "Download Official PDF"}</span>
                </a>
              )}
            </header>

            <ResizablePortalTable table={item.table}/>

            {item.table.sourceNote && (
              <footer className="data-table-foot">
                <small>Source: {item.table.sourceNote}</small>
              </footer>
            )}
          </article>
        ) : null}

        {/* Process & Details Split Grid */}
        <div className={`resource-details-split ${showCitizenRequirements ? "" : "no-guidelines"}`}>
          {showCitizenRequirements && <article className="resource-guidelines-card">
            <div className="guidelines-card-header">
              <h3>Key Information &amp; Citizen Requirements</h3>
              <button
                type="button"
                className="btn-suggestion-pill"
                onClick={() => setIsSuggestionOpen(true)}
              >
                + Submit Suggestion
              </button>
            </div>

            <div className="steps-list">
              {steps.map((step, index) => (
                <div key={step} className="step-row">
                  <span className="step-badge">{String(index + 1).padStart(2, "0")}</span>
                  <div className="step-body">
                    <small className="point-label">Point {String(index + 1).padStart(2, "0")}</small>
                    <p className="point-text">{step}</p>
                  </div>
                </div>
              ))}
            </div>
          </article>}

          {section.slug !== "transparency" && <aside className="resource-meta-sidebar">
            <div className="meta-card">
              <small>Data Verification</small>
              <h4>Official source record</h4>
              <p>Use the linked government source to confirm current requirements, fees, processing times, eligibility, and service availability before applying.</p>
            </div>

            <div className="meta-card">
              <small>Responsible Department</small>
              <h4>{sourceName(item.href)}</h4>
              <a
                href={item.href}
                target={item.href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="btn-open-official"
              >
                Open official source <HugeiconsIcon icon={ArrowUpRight01Icon} />
              </a>
            </div>

          </aside>}
        </div>
      </div>

      <SuggestionModal
        isOpen={isSuggestionOpen}
        onClose={() => setIsSuggestionOpen(false)}
        defaultDepartment={sourceName(item.href)}
        defaultService={item.title}
      />
    </section>
  );
}

export default PublicPortalPage;
