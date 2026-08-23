"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  ArrowLeft01Icon,
  Building03Icon,
  ArrowUpRight01Icon,
  Layers01Icon,
  Download01Icon,
  CheckmarkBadge01Icon,
  ChartBarLineIcon,
  Search01Icon,
  Folder01Icon,
  File01Icon,
} from "@hugeicons/core-free-icons";
import { BrandMark } from "./BrandMark";
import { MegaNav } from "./MegaNav";
import { ModernSidebar } from "./ModernSidebar";
import { SuggestionModal } from "./SuggestionModal";
import { portalResourceSlug, serviceCategories, type PortalSection, type PortalLink } from "@/data/public-portal";
import { latestProvincialNews, officialDepartmentSectors, provincialOfficials, provincialSeal, representatives, spIdentity } from "@/data/provincial-content";
import { municipalityFeatures } from "@/data/municipalities";
import { KnowledgeResourcesHub } from "./KnowledgeResourcesHub";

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

  const sourceName = (href: string) =>
    href.startsWith("/")
      ? "Better La Union Municipal Dataset"
      : href.startsWith("tel:")
      ? "Provincial Government Emergency & Contact Directory"
      : "Provincial Government of La Union Knowledge Resources Hub";

  const selectedCategory = serviceCategories.find((item) => item.slug === category);
  const links =
    section.slug === "services" && selectedCategory
      ? section.links.filter((item) => item.category === selectedCategory.slug)
      : section.links;

  useEffect(() => {
    setSelectedResource(
      resource
        ? section.links.find((item) => portalResourceSlug(item.title) === resource) || null
        : null
    );
  }, [resource, section]);

  const resourceRoute = (item?: PortalLink) => {
    const search = new URLSearchParams();
    if (category) search.set("category", category);
    if (item) search.set("resource", portalResourceSlug(item.title));
    const query = search.toString();
    return `/${section.slug}${query ? `?${query}` : ""}`;
  };

  const openResource = (item: PortalLink) => {
    setSelectedResource(item);
    router.push(resourceRoute(item), { scroll: false });
  };

  const closeResource = () => {
    setSelectedResource(null);
    router.push(resourceRoute(), { scroll: false });
  };

  const selectedItem = selectedResource || undefined;

  return (
    <main className="public-portal-app">
      <header className="portal-main-header">
        <div className="portal-header-container">
          <BrandMark href="/" />
          <MegaNav />
          <Link className="portal-map-link-btn" href="/map">
            <HugeiconsIcon icon={Layers01Icon} />
            <span>3D Map →</span>
          </Link>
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
          {section.slug === "transparency" && <KnowledgeResourcesHub />}

          <section className="portal-directory-container">
            <div className="portal-directory-toolbar">
              <span className="directory-count">
                <b>{String(links.length).padStart(2, "0")}</b> Verified Public Documents &amp; Datasets
              </span>
              <div className="toolbar-actions-cluster">
                <button
                  type="button"
                  className="btn-open-suggestion"
                  onClick={() => setIsSuggestionOpen(true)}
                >
                  + Submit Suggestion
                </button>
                <span className="directory-hint">Click any card to open complete official data, tables &amp; figures</span>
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
                    View Real Data &amp; Tables <HugeiconsIcon icon={ArrowRight01Icon} />
                  </span>
                </button>
              ))}
            </div>
          </section>
        </>
      ) : (
        <PortalResourceView
          section={section}
          item={selectedItem}
          sourceName={sourceName}
          onBack={closeResource}
          onSelectResource={openResource}
        />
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
  const router=useRouter();
  const featured=[
    {slug:"san-juan",place:"Urbiztondo Surfing Coast"},
    {slug:"san-gabriel",place:"Tangadan Falls"},
    {slug:"luna",place:"Baluarte Watch Tower & Pebble Beach"},
    {slug:"agoo",place:"Basilica Minore of Our Lady of Charity"},
    {slug:"aringay",place:"Centennial Tunnel"},
    {slug:"san-fernando-city",place:"Poro Point & Ma-Cho Temple"},
  ].map(item=>({...item,town:municipalityFeatures.find(town=>town.slug===item.slug)})).filter(item=>item.town);

  return <>
  <section className="tourism-destination-map">
    <header><div><span>Interactive Destination Map</span><h2>Find places across La Union</h2></div><p>Point to a municipality to identify it, then select the boundary to open its local destinations, history, services, and map.</p></header>
    <div className="tourism-map-shell"><Province3DMap className="tourism-map-free" onSelectTown={(slug)=>router.push(`/map?municipality=${slug}`)}/></div>
  </section>
  <section className="tourism-places-gallery">
    <header><div><span>Explore Places</span><h2>Famous places across La Union</h2></div><p>Choose a destination to open its municipality profile, local map, history, services, weather, and nearby attractions.</p></header>
    <div>{featured.map(({slug,place,town},index)=><Link href={`/map?municipality=${slug}`} className="tourism-place-card" key={slug}>
      <Image src={town!.image || "/images/la-union-coast.png"} alt={`${place}, ${town!.name}`} width={720} height={480} sizes="(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 31vw" unoptimized />
      <span>{String(index+1).padStart(2,"0")} · {town!.name}</span>
      <h3>{place}</h3>
      <p>{town!.description}</p>
      <b>Explore place <HugeiconsIcon icon={ArrowRight01Icon}/></b>
    </Link>)}</div>
  </section></>;
}

function GovernmentOrgChart({initialOfficeKey,onSelectOffice}:{initialOfficeKey?:string;onSelectOffice?:(key:string)=>void}) {
  const [departmentQuery,setDepartmentQuery]=useState("");
  const [activeDepartmentSector,setActiveDepartmentSector]=useState(officialDepartmentSectors[0]?.name||"all");
  const [selectedDepartmentKey,setSelectedDepartmentKey]=useState<string | null>(initialOfficeKey||null);
  const [departmentDetailTab,setDepartmentDetailTab]=useState<"overview"|"services"|"charter">("overview");
  const governor = provincialOfficials.find((person) => person.slug === "mario-eduardo-ortega") || provincialOfficials[0];
  const viceGovernor = provincialOfficials.find((person) => person.slug === "eric-sibuma") || provincialOfficials[1];
  const legislators = provincialOfficials.filter((person) => person.group !== "Executive");
  const normalizedDepartmentQuery=departmentQuery.trim().toLowerCase();
  const allDepartments=officialDepartmentSectors.flatMap((sector)=>sector.offices.map((office)=>({
    key:`${sector.name}::${office.name}`,
    sector:sector.name,
    office,
  })));
  const departmentFolders=[
    {id:"all",name:"All departments",entries:allDepartments},
    ...officialDepartmentSectors.map((sector)=>({
      id:sector.name,
      name:sector.name,
      entries:allDepartments.filter((entry)=>entry.sector===sector.name),
    })),
  ];
  const activeFolder=departmentFolders.find((folder)=>folder.id===activeDepartmentSector)||departmentFolders[0];
  const visibleDepartments=activeFolder.entries.filter((entry)=>!normalizedDepartmentQuery||`${entry.office.name} ${entry.office.mandate} ${entry.office.services?.join(" ")}`.toLowerCase().includes(normalizedDepartmentQuery));
  const selectedDepartment=visibleDepartments.find((entry)=>entry.key===selectedDepartmentKey)||visibleDepartments[0];
  const selectedOffice=selectedDepartment?.office;

  useEffect(()=>{
    setSelectedDepartmentKey(initialOfficeKey||null);
    setDepartmentDetailTab("overview");
    if(initialOfficeKey){
      const matchingDepartment=allDepartments.find((entry)=>entry.key===initialOfficeKey);
      if(matchingDepartment)setActiveDepartmentSector((current)=>current==="all"||current===matchingDepartment.sector?current:matchingDepartment.sector);
    }else setActiveDepartmentSector(officialDepartmentSectors[0]?.name||"all");
  },[initialOfficeKey]);

  const selectDepartment=(key:string)=>{
    setSelectedDepartmentKey(key);
    setDepartmentDetailTab("overview");
    onSelectOffice?.(key);
  };

  return (
    <section className="government-org-chart-minimal">
      <div className="org-header-block">
        <span className="badge-tag">Provincial Governance</span>
        <h2>Leadership &amp; Operating Structure</h2>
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
            <p className="governor-hero-vision">
              {governor.detail || "Basic service before anything; unity; peace and order; equality and fairness; empowered barangays; agricultural support; resilient communities and empowered sectors; investing in the future; and responsive public service."}
            </p>
            <div className="governor-card-footer">
              <span className="votes-verified">
                <HugeiconsIcon icon={CheckmarkBadge01Icon} /> {governor.votes?.toLocaleString()} Certified Votes (COMELEC)
              </span>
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
            <p className="vice-gov-vision">{viceGovernor.detail}</p>
            <div className="governor-card-footer">
              <span className="votes-verified">
                <HugeiconsIcon icon={CheckmarkBadge01Icon} /> {viceGovernor.votes?.toLocaleString()} Certified Votes (COMELEC)
              </span>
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
              <p className="person-detail-text">{person.detail}</p>
              <div className="rep-verification-row">
                <span className="votes-verified"><HugeiconsIcon icon={CheckmarkBadge01Icon} /> {person.votes?.toLocaleString()} Votes</span>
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

      {/* 5. PROVINCIAL DEPARTMENTS */}
      <div className="org-section-title">
        <span>Provincial Operating Sectors</span>
      </div>
      <div className="department-workspace" id="departments">
        <aside className="department-filter-sidebar">
          <div><span>Department finder</span><h3>Browse offices</h3><p>Filter the complete provincial operating structure by sector or office name.</p></div>
          <label><HugeiconsIcon icon={Search01Icon}/><input value={departmentQuery} onChange={(event)=>{setDepartmentQuery(event.target.value);setActiveDepartmentSector("all");setSelectedDepartmentKey(null);}} placeholder="Search departments…"/></label>
          <nav className="department-tree" aria-label="Provincial department folders and office files">
            {departmentFolders.map((folder)=>{
              const isOpen=activeDepartmentSector===folder.id;
              const folderEntries=isOpen?visibleDepartments:[];
              return <div className={`department-tree-folder${isOpen?" open":""}`} key={folder.id}>
                <button className="department-folder-row" type="button" aria-expanded={isOpen} onClick={()=>{setActiveDepartmentSector(folder.id);setSelectedDepartmentKey(null);setDepartmentDetailTab("overview");}}>
                  <span className="department-folder-chevron"><HugeiconsIcon icon={ArrowRight01Icon}/></span>
                  <HugeiconsIcon icon={Folder01Icon}/>
                  <span>{folder.name}</span>
                  <b>{folder.entries.length}</b>
                </button>
                {isOpen&&<div className="department-tree-files">
                  {folderEntries.map((entry,index)=><button
                    className={selectedDepartment?.key===entry.key?"active":""}
                    type="button"
                    onClick={()=>selectDepartment(entry.key)}
                    aria-current={selectedDepartment?.key===entry.key?"page":undefined}
                    key={entry.key}
                  >
                    <HugeiconsIcon icon={File01Icon}/>
                    <span>{entry.office.name}</span>
                    <b>{String(index+1).padStart(2,"0")}</b>
                  </button>)}
                  {!folderEntries.length&&<p className="department-tree-empty">No matching office</p>}
                </div>}
              </div>;
            })}
          </nav>
        </aside>
        <div className="department-directory-detailed">
        {selectedDepartment&&selectedOffice&&<>
          <header className="department-detail-header">
            <div><span>Official office file</span><p>{selectedDepartment.sector}</p></div>
            <b>{String(visibleDepartments.findIndex((entry)=>entry.key===selectedDepartment.key)+1).padStart(2,"0")} / {String(visibleDepartments.length).padStart(2,"0")}</b>
          </header>
          <article className="department-office-card department-office-detail" key={selectedDepartment.key}>
              <div className="department-office-icon"><HugeiconsIcon icon={Building03Icon}/></div>
              <h4>{selectedOffice.name}</h4>
              <div className="department-detail-tabs" role="tablist" aria-label={`${selectedOffice.name} information`}>
                {[
                  {id:"overview",label:"Office overview",icon:Building03Icon},
                  {id:"services",label:"Services & activities",icon:ChartBarLineIcon},
                  {id:"charter",label:"Citizen’s Charter",icon:File01Icon},
                ].map((tab)=><button
                  type="button"
                  role="tab"
                  aria-selected={departmentDetailTab===tab.id}
                  className={departmentDetailTab===tab.id?"active":""}
                  onClick={()=>setDepartmentDetailTab(tab.id as "overview"|"services"|"charter")}
                  key={tab.id}
                ><HugeiconsIcon icon={tab.icon}/><span>{tab.label}</span></button>)}
              </div>

              {departmentDetailTab==="overview"&&<section className="department-tab-panel" role="tabpanel">
                <header><span>Office profile</span><p>Official purpose, direction, mandate, and operating structure.</p></header>
                <dl className="department-information-table">
                  <div><dt><HugeiconsIcon icon={CheckmarkBadge01Icon}/><span>Vision</span></dt><dd>{selectedOffice.vision}</dd></div>
                  <div><dt><HugeiconsIcon icon={ArrowRight01Icon}/><span>Mission</span></dt><dd>{selectedOffice.mission}</dd></div>
                  <div><dt><HugeiconsIcon icon={Building03Icon}/><span>Mandate</span></dt><dd>{selectedOffice.mandate}</dd></div>
                  <div><dt><HugeiconsIcon icon={ChartBarLineIcon}/><span>Organizational structure</span></dt><dd>{selectedOffice.organization}</dd></div>
                </dl>
              </section>}

              {departmentDetailTab==="services"&&<section className="department-tab-panel" role="tabpanel">
                <header><span>Core services &amp; activities</span><p>Primary public-service functions delivered by this provincial office.</p></header>
                <div className="department-service-list"><ul>{selectedOffice.services?.map((service,index)=><li key={service}><b>{String(index+1).padStart(2,"0")}</b><span>{service}</span></li>)}</ul></div>
                <div className="department-charter-intro"><small>Citizen’s Charter</small><p>{selectedOffice.citizensCharter}</p></div>
              </section>}

              {departmentDetailTab==="charter"&&<section className="department-tab-panel department-charter-panel" role="tabpanel">
                <header><span>Citizen’s Charter</span><h5>{selectedOffice.charter.service}</h5><p>{selectedOffice.citizensCharter}</p></header>
                <div className="office-charter-body">
                  <dl>
                    <div><dt>Office or division</dt><dd>{selectedOffice.charter.office}</dd></div>
                    <div><dt>Classification</dt><dd>{selectedOffice.charter.classification}</dd></div>
                    <div><dt>Type of transaction</dt><dd>{selectedOffice.charter.transaction}</dd></div>
                    <div><dt>Who may avail</dt><dd>{selectedOffice.charter.eligible}</dd></div>
                  </dl>
                  <h5>Checklist of requirements</h5>
                  <div className="charter-requirements">{selectedOffice.charter.requirements.map((requirement)=><div key={requirement.item}><span>{requirement.item}</span><small>{requirement.source}</small></div>)}</div>
                  <h5>Client steps &amp; agency action</h5>
                  <div className="charter-table-wrap"><table><thead><tr><th>Client step</th><th>Agency action</th><th>Fees</th><th>Processing time</th><th>Person responsible</th></tr></thead><tbody>{selectedOffice.charter.steps.map((step,index)=><tr key={`${step.client}-${index}`}><td>{step.client}</td><td>{step.agency}</td><td>{step.fees}</td><td>{step.time}</td><td>{step.responsible}</td></tr>)}</tbody></table></div>
                  {selectedOffice.charter.note&&<p className="charter-note">{selectedOffice.charter.note}</p>}
                </div>
              </section>}
              <address>{selectedOffice.address}</address>
              <a className="department-office-source-note" href={selectedOffice.url} target="_blank" rel="noreferrer"><HugeiconsIcon icon={CheckmarkBadge01Icon}/><span>Verified by the official La Union government website</span><HugeiconsIcon icon={ArrowUpRight01Icon}/></a>
          </article>
        </>}
        {!visibleDepartments.length&&<div className="department-empty"><b>No matching department</b><p>Clear the search or choose another operating sector.</p></div>}
        </div>
      </div>

      <section className="provincial-news-section" id="latest-news">
        <header>
          <div><span>Official Provincial Updates</span><h3>Latest News from La Union</h3></div>
          <a href="https://launion.gov.ph/current-news/" target="_blank" rel="noreferrer">View all news <HugeiconsIcon icon={ArrowUpRight01Icon}/></a>
        </header>
        <div className="provincial-news-grid">
          {latestProvincialNews.map((story,index)=><a className="provincial-news-card" href={story.url} target="_blank" rel="noreferrer" key={story.title}>
            <div><span>{String(index+1).padStart(2,"0")}</span><time>{story.date}</time></div>
            <h4>{story.title}</h4>
            <p>{story.excerpt}</p>
            <b>Read official story <HugeiconsIcon icon={ArrowUpRight01Icon}/></b>
          </a>)}
        </div>
      </section>
    </section>
  );
}

function PortalResourceView({
  section,
  item,
  sourceName,
  onBack,
  onSelectResource,
}: {
  section: PortalSection;
  item: PortalLink;
  sourceName: (href: string) => string;
  onBack: () => void;
  onSelectResource: (item: PortalLink) => void;
}) {
  const [isSuggestionOpen, setIsSuggestionOpen] = useState(false);
  const steps = item.facts || [];
  const showCitizenRequirements = section.slug === "services" && steps.length > 0;

  return (
    <section className="portal-resource-view-minimal">
      {/* 21st.dev Style Sidebar Component */}
      <ModernSidebar
        section={section}
        selectedItem={item}
        onSelectResource={onSelectResource}
        onBackToOverview={onBack}
      />

      <div className="resource-main-content">
        <nav className="resource-breadcrumbs">
          <button type="button" onClick={onBack}>
            {section.eyebrow}
          </button>
          <span>/</span>
          <strong>{item.title}</strong>
        </nav>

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

            <div className="data-table-scroll-wrap">
              <table className="real-dataset-table">
                <thead>
                  <tr>
                    {item.table.columns.map((col) => (
                      <th
                        key={col.key}
                        className={col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"}
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {item.table.rows.map((row, rIdx) => {
                    const currentTable = item.table!;
                    return (
                      <tr key={rIdx}>
                        {currentTable.columns.map((col) => (
                          <td
                            key={col.key}
                            className={col.align === "right" ? "text-right font-mono" : col.align === "center" ? "text-center" : "text-left"}
                          >
                            {row[col.key]}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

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

          <aside className="resource-meta-sidebar">
            <div className="meta-card">
              <small>Data Verification</small>
              <h4>Public Citizen Charter</h4>
              <p>Confirmed from published Provincial Government Citizen Charters and official department mandates.</p>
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
                Official Department Link <HugeiconsIcon icon={ArrowUpRight01Icon} />
              </a>
            </div>

            <div className="meta-card suggestion-cta-card">
              <small>Have an Idea or Inquiry?</small>
              <h4>Citizen Suggestions</h4>
              <p>Help improve frontline services and civic transparency in La Union.</p>
              <button
                type="button"
                className="btn-open-suggestion w-full"
                onClick={() => setIsSuggestionOpen(true)}
              >
                + Submit Suggestion / Feedback
              </button>
            </div>
          </aside>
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
