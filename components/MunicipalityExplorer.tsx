"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import Image from "next/image";
import { motion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Search01Icon,
  Call02Icon,
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Building03Icon,
  File01Icon,
  GlobalIcon,
  Hospital01Icon,
} from "@hugeicons/core-free-icons";

import { municipalities, type Municipality } from "@/data/municipalities";
import { latestProvincialNews, provincialOfficials, representatives } from "@/data/provincial-content";
import { BrandMark } from "./BrandMark";
import { MegaNav } from "./MegaNav";
import { ModernSearchBar } from "./ModernSearchBar";
import {CurrencySwapCard} from "./CurrencySwapCard";
import {ScrollIsland} from "./ui/scroll-island";
import {Contact5} from "./ui/contact-5";

const Province3DMap = dynamic(
  () => import("./Province3DMap").then((module) => module.Province3DMap),
  {
    loading: () => <div className="map-loading-placeholder" aria-label="Loading provincial map" />,
  }
);

export function MunicipalityExplorer() {
  const [selectedTown, setSelectedTown] = useState<string | null>(null);
  const [directoryFilter, setDirectoryFilter] = useState<string>("all");
  const [hoveredStat, setHoveredStat] = useState<number | null>(null);

  const filteredMunicipalities = useMemo(() => {
    if (directoryFilter === "1st-district") {
      return municipalities.filter((m) => m.district === "1st District");
    }
    if (directoryFilter === "2nd-district") {
      return municipalities.filter((m) => m.district === "2nd District");
    }
    if (directoryFilter === "coastal") {
      return municipalities.filter((m) => m.geography === "coastal");
    }
    if (directoryFilter === "highland") {
      return municipalities.filter((m) => m.geography === "highland" || m.geography === "inland");
    }
    return municipalities;
  }, [directoryFilter]);

  const governor = provincialOfficials.find((person) => person.slug === "mario-eduardo-ortega") || provincialOfficials[0];
  const viceGovernor = provincialOfficials.find((person) => person.slug === "eric-sibuma") || provincialOfficials[1];
  const boardMembers = provincialOfficials.filter((person) => person.group !== "Executive");

  return (
    <main
      className="elyu-portal-home"
      onPointerDown={(event) => {
        if (selectedTown && !(event.target as HTMLElement).closest(".province-3d-map-container")) {
          setSelectedTown(null);
        }
      }}
    >
      {/* 1. Header & Navigation */}
      <header className="elyu-main-header">
        <div className="header-container">
          <BrandMark href="/" />
          <MegaNav />
        </div>
      </header>

      <ScrollIsland topics={[
        {id:"overview",title:"Province overview"},
        {id:"municipalities",title:"City and municipalities"},
        {id:"services",title:"Provincial frontline services"},
        {id:"statistics",title:"La Union at a glance"},
        {id:"leadership",title:"Provincial leadership"},
        {id:"budget",title:"Public information"},
        {id:"hotlines",title:"Emergency hotlines"},
      ]}/>

      {/* 2. Hero Section with 3D Map on Right Side */}
      <section id="overview" className="elyu-hero-section-2col">
        <div className="hero-2col-container">
          {/* Left Column: Hero Content & Search Bar */}
          <div className="hero-left-column">
            <div className="hero-eyebrow">
              <span className="hero-tag-pulse" />
              <span>Province of La Union · Open Civic Portal</span>
            </div>

            <h1 className="hero-headline">
              La Union,<br />
              open to everyone.
            </h1>

            <p className="hero-subheadline">
              Find verified provincial information, public services, local budgets, government offices, and community records from all 20 local government units and 576 barangays.
            </p>

            {/* 21st.dev Style Search Bar */}
            <div className="hero-search-area">
              <ModernSearchBar onSelectTown={(slug) => setSelectedTown(slug)} />
            </div>

            {/* Key Metrics Chips */}
            <div className="hero-stats-row">
              <div className="hero-stat-item">
                <strong>825,072</strong>
                <span>Official Residents (2024)</span>
              </div>
              <div className="hero-stat-divider" />
              <div className="hero-stat-item">
                <strong>20 LGUs</strong>
                <span>1 City + 19 Municipalities</span>
              </div>
              <div className="hero-stat-divider" />
              <div className="hero-stat-item">
                <strong>576</strong>
                <span>Mapped Barangays</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive 3D Map of La Union */}
          <div className="hero-right-column">
            <div className="hero-map-wrapper">
              <Province3DMap
                selectedSlug={selectedTown}
                onSelectTown={(slug) => setSelectedTown(slug)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. 20 LGUs Municipality Directory Grid */}
      <section id="municipalities" className="elyu-directory-section">
        <div className="directory-header-row">
          <div className="section-title-wrap">
            <span className="section-badge">Municipal Directory</span>
            <h2 className="section-title">20 Component LGUs of La Union</h2>
            <p className="section-description">
              Select any municipality to explore official leadership, 3D GIS boundaries, local services, and tourist attractions.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="directory-filter-tabs">
            <button
              className={`tab-btn ${directoryFilter === "all" ? "active" : ""}`}
              onClick={() => setDirectoryFilter("all")}
            >
              All 20 LGUs
            </button>
            <button
              className={`tab-btn ${directoryFilter === "1st-district" ? "active" : ""}`}
              onClick={() => setDirectoryFilter("1st-district")}
            >
              1st District (9)
            </button>
            <button
              className={`tab-btn ${directoryFilter === "2nd-district" ? "active" : ""}`}
              onClick={() => setDirectoryFilter("2nd-district")}
            >
              2nd District (11)
            </button>
            <button
              className={`tab-btn ${directoryFilter === "coastal" ? "active" : ""}`}
              onClick={() => setDirectoryFilter("coastal")}
            >
              Coastal (12)
            </button>
            <button
              className={`tab-btn ${directoryFilter === "highland" ? "active" : ""}`}
              onClick={() => setDirectoryFilter("highland")}
            >
              Highland &amp; Inland (8)
            </button>
          </div>
        </div>

        {/* 20 Cards Grid (NO CIRCLES / CLEAN RECTANGLES) */}
        <div className="municipalities-cards-grid">
          {filteredMunicipalities.map((town) => (
            <article
              key={town.slug}
              className={`town-card-minimal ${selectedTown === town.slug ? "hovered" : ""}`}
              onMouseEnter={() => setSelectedTown(town.slug)}
            >
              <Link href={`/map?municipality=${town.slug}`} className="town-card-link-wrapper">
                <div className="town-card-media">
                  <Image
                    src={town.image || "/images/la-union-coast.png"}
                    alt={town.name}
                    width={720}
                    height={480}
                    sizes="(max-width: 640px) 92vw, (max-width: 1100px) 45vw, 24vw"
                    unoptimized
                  />
                  <div className="town-media-overlay" />
                  <div className="town-badge-row">
                    <span className="town-district-badge">{town.district}</span>
                    <span className="town-class-badge">{town.incomeClass} Class</span>
                  </div>
                </div>

                <div className="town-card-body">
                  <div className="town-header">
                    <h3 className="town-name">{town.name}</h3>
                    <span className="town-population">{town.population.toLocaleString()} pop</span>
                  </div>
                  <p className="town-tagline">{town.tagline}</p>
                  <div className="town-card-footer">
                    <span className="town-cta-link">
                      See Municipality <HugeiconsIcon icon={ArrowRight01Icon} />
                    </span>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Public Services Hub */}
      <section id="services" className="elyu-services-section">
        <div className="section-header-block">
          <span className="section-badge">Citizen Services</span>
          <h2 className="section-title">Provincial Frontline Services</h2>
          <p className="section-description">
            Direct access to official provincial citizen charters, healthcare facilities, business clearances, and social assistance programs.
          </p>
        </div>

        <div className="services-feature-grid">
          {[
            {eyebrow:"Citizen services",title:"Services",description:"Provincial frontline services, requirements, fees, processing times, and Citizen’s Charter steps.",facts:[],route:"/official-directory/services",icon:File01Icon},
            {eyebrow:"Official directory",title:"Provincial Departments",description:"Provincial offices organized under the government’s published operating structure.",facts:[],route:"/official-directory/departments",icon:Building03Icon},
            {eyebrow:"Health network",title:"Provincial Hospitals",description:"Official provincial hospital directory and telephone contacts.",facts:[],route:"/official-directory/hospitals",icon:Hospital01Icon},
            {eyebrow:"Local government",title:"City & Municipalities",description:"Official local-government coverage confirmed by the PSA PSGC.",facts:[],route:"/official-directory/local-governments",icon:GlobalIcon},
            {eyebrow:"Public records",title:"Knowledge Resources Hub",description:"Published provincial documents grouped by the official resource hub.",facts:[],route:"/official-directory/resources",icon:File01Icon},
            {eyebrow:"Public contact",title:"Provincial Contact Directory",description:"Official Provincial Capitol and emergency contact information.",facts:[],route:"/official-directory/contacts",icon:Call02Icon},
            {eyebrow:"Fiscal transparency",title:"Provincial Budget Records",description:"Annual Budget, Local Expenditure Program, and Special Education Fund records published by the Province of La Union.",facts:[],route:"/transparency?resource=annual-budget-local-expenditure-program",icon:File01Icon},
          ].map((source,index)=><Link href={source.route} className={`service-feature-card service-source-link service-bento-card service-bento-${index + 1}`} key={source.title}>
            <div className="service-source-trigger">
              <div className="service-card-icon-slot"><HugeiconsIcon icon={source.icon}/></div>
              <div className="service-card-content">
                <span className="service-eyebrow">{source.eyebrow}</span>
                <h3 className="service-title">{source.title}</h3>
                <p className="service-desc">{source.description}</p>
              </div>
            </div>
          </Link>)}
        </div>
      </section>

      {/* 5. Facts & Demographics Grid */}
      <section id="statistics" className="elyu-numbers-section">
        <div className="section-header-block">
          <span className="section-badge">Demographics</span>
          <h2 className="section-title">La Union at a Glance</h2>
          <p className="section-description">
            Key geographical and socioeconomic indicators officially recorded by the PSA and the Provincial Government.
          </p>
        </div>

        <div className="facts-data-grid province-stats-bento">
          {[
            {value:"825,072",label:"Total Population",note:"2024 POPCEN Census"},
            {value:"1,493.09 km²",label:"Land Area",note:"DENR Cadastral Survey"},
            {value:"576",label:"Barangays",note:"Across 20 LGUs"},
            {value:"2",label:"Legislative Districts",note:"PSA PSGC"},
            {value:"6",label:"Provincial Hospitals",note:"LUMC + 5 District Hospitals"},
          ].map((stat,index)=><motion.article
            className={`fact-data-card province-stat-card province-stat-${index + 1}`}
            key={stat.label}
            onMouseEnter={()=>setHoveredStat(index)}
            onMouseLeave={()=>setHoveredStat(null)}
          >
            {index===0&&<div className="province-stat-bars" aria-hidden="true">{[40,70,45,90,65,85,35,60,50,80,55,75].map((height,bar)=><motion.i key={bar} initial={{height:`${height}%`}} animate={hoveredStat===0?{height:[`${height}%`,`${Math.max(15,height-30)}%`,`${height}%`]}:{height:`${height}%`}} transition={{duration:2,repeat:hoveredStat===0?Infinity:0,delay:bar*.05,ease:"easeInOut"}}/>)}</div>}
            <div className="province-stat-copy">
              <strong className="fact-value">{stat.value}</strong>
              <span className="fact-label">{stat.label}</span>
              <small className="fact-note">{stat.note}</small>
            </div>
          </motion.article>)}
          <CurrencySwapCard />
        </div>
      </section>

      {/* 6. Provincial Leadership Hierarchy (Org Chart with Connecting Lines: Picture on Top, Name Below) */}
      <section id="leadership" className="elyu-leadership-section">
        <div className="section-header-block">
          <span className="section-badge">Executive &amp; Legislative Leadership</span>
          <h2 className="section-title">Provincial Government of La Union</h2>
          <p className="section-description">
            Executive leadership and congressional representatives serving the Province of La Union.
          </p>
        </div>

        <div className="org-chart-tree-container">
          {/* Level 1: GOVERNOR (TOP NODE - PORTRAIT ON TOP, NAME & TITLE BELOW) */}
          <div className="org-tree-node-level node-gov-level">
            <div className="official-portrait-card-3d governor-card animate-fade-in">
              <div className="official-photo-frame">
                <Image src={governor.image} alt={governor.name} className="official-photo-img" width={380} height={470} sizes="190px" />
              </div>
              <div className="official-info-below">
                <span className="official-level-tag">Chief Provincial Executive</span>
                <h3 className="official-full-name">{governor.name}</h3>
                <strong className="official-role-title">{governor.role} · Province of La Union</strong>
                <p className="official-quote-brief">&ldquo;Basic service before anything; unity; responsive public governance.&rdquo;</p>
                <div className="official-meta-pills-row">
                  <span className="official-tenure-pill">
                    Current provincial administration
                  </span>
                  <Link href={`/government/${governor.slug}`} className="official-profile-link">
                    Executive Profile <HugeiconsIcon icon={ArrowRight01Icon} />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Org Line: Vertical Stem from Governor to Vice Governor */}
          <div className="org-tree-stem-vertical">
            <span className="org-connector-dot top" />
            <span className="org-connector-line" />
            <span className="org-connector-dot bottom" />
          </div>

          {/* Level 2: VICE GOVERNOR (SECOND NODE - PORTRAIT ON TOP, NAME & TITLE BELOW) */}
          <div className="org-tree-node-level node-vgov-level">
            <div className="official-portrait-card-3d vgov-card animate-fade-in">
              <div className="official-photo-frame sm">
                <Image src={viceGovernor.image} alt={viceGovernor.name} className="official-photo-img" width={310} height={380} sizes="155px" />
              </div>
              <div className="official-info-below">
                <span className="official-level-tag tag-legis">Presiding Officer</span>
                <h4 className="official-full-name">{viceGovernor.name}</h4>
                <strong className="official-role-title">{viceGovernor.role} · Sangguniang Panlalawigan</strong>
                <div className="official-meta-pills-row">
                  <span className="official-tenure-pill">
                    Current provincial administration
                  </span>
                  <Link href={`/government/${viceGovernor.slug}`} className="official-profile-link">
                    Official Profile <HugeiconsIcon icon={ArrowRight01Icon} />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Org Line: Vertical Stem & Fork Bar to 2 Congressmen */}
          <div className="org-tree-stem-vertical">
            <span className="org-connector-dot top" />
            <span className="org-connector-line" />
            <span className="org-connector-dot bottom" />
          </div>
          
          <div className="org-tree-fork-bar-wrap">
            <div className="org-tree-fork-horizontal-line" />
          </div>

          {/* Level 3: TWO CONGRESSMEN (BRANCHED NODES - PORTRAITS ON TOP, NAMES BELOW) */}
          <div className="org-tree-node-level node-congress-level">
            <div className="congressmen-portraits-grid">
              {representatives.map((rep) => (
                <div key={rep.name} className="congressman-portrait-card-3d animate-fade-in">
                  <div className="congressman-photo-frame">
                    <Image src={rep.image} alt={rep.name} className="congressman-photo-img" width={250} height={310} sizes="125px" />
                  </div>
                  <div className="congressman-info-below">
                    <span className="cong-district-pill">{rep.role}</span>
                    <h4 className="cong-full-name">{rep.name}</h4>
                    <p className="cong-detail-text">{rep.detail}</p>
                    <div className="cong-card-footer">
                      <span className="cong-vote-text">20th Congress</span>
                      <Link href={`/government/${rep.slug}`} className="cong-link-action">
                        Profile →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="sp-roster-section">
          <div className="sp-roster-heading">
            <span>Sangguniang Panlalawigan</span>
            <h3>Provincial Board Members</h3>
            <p>Members of the provincial legislative body, grouped by district and sectoral representation.</p>
          </div>
          <div className="sp-roster-grid">
            {boardMembers.map((member) => (
              <article className="sp-member" key={member.name}>
                <Image src={member.image} alt={member.name} width={168} height={216} sizes="84px" />
                <h4>{member.name}</h4>
                <span>{member.role}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Transparency & Budget Library */}
      <section id="budget" className="elyu-budget-section">
        <aside className="home-latest-news" aria-labelledby="latest-news-heading">
          <header>
            <div><span>Latest public information</span><h3 id="latest-news-heading">News from the province</h3></div>
            <a href="https://launion.gov.ph/current-news/" target="_blank" rel="noreferrer">View all news <HugeiconsIcon icon={ArrowUpRight01Icon}/></a>
          </header>
          <div className="home-latest-news-grid">
            {latestProvincialNews.map((story,index)=><a href={story.url} target="_blank" rel="noreferrer" key={story.title}>
              <span>{String(index+1).padStart(2,"0")}</span>
              <time>{story.date}</time>
              <h4>{story.title}</h4>
              <p>{story.excerpt}</p>
              <b>Read official update ↗</b>
            </a>)}
          </div>
        </aside>
      </section>

      {/* 9. Emergency Hotlines */}
      <Contact5
        id="hotlines"
        badge="Emergency Directory"
        heading="24/7 Provincial Assistance"
        description="Immediate dispatch lines to police, medical rescue, disaster management, and provincial operations."
        contactMethods={[
          {
            id: "national-emergency",
            icon: <HugeiconsIcon icon={Call02Icon} />,
            title: "National Emergency Line",
            description: "Police, fire, and ambulance dispatch anywhere in the province.",
            details: "911",
            href: "tel:911",
          },
          {
            id: "pdrrmo",
            icon: <HugeiconsIcon icon={Call02Icon} />,
            title: "La Union PDRRMO",
            description: "Provincial disaster operations center for rescue and calamity response.",
            details: "0998 561 1519",
            href: "tel:09985611519",
          },
          {
            id: "capitol",
            icon: <HugeiconsIcon icon={Building03Icon} />,
            title: "Provincial Capitol Trunkline",
            description: "Provincial Government contact desk for offices and public services.",
            details: "(072) 242-5550",
            href: "tel:0722425550",
          },
          {
            id: "lumc",
            icon: <HugeiconsIcon icon={Hospital01Icon} />,
            title: "La Union Medical Center",
            description: "Emergency trauma and admissions at the provincial medical center.",
            details: "(072) 607-5541",
            href: "tel:0726075541",
          },
        ]}
        footerText="Hotlines are published by the Provincial Government of La Union. For life-threatening emergencies, call 911 first, then notify the local disaster office."
      />

      {/* 10. Minimalist Footer */}
      <footer className="elyu-minimal-footer">
        <div className="footer-container">
          <div className="footer-top-row">
            <BrandMark href="/" />
            <div className="footer-links-group">
              <Link href="/services">Public Services</Link>
              <Link href="/transparency">Budget &amp; Transparency</Link>
              <Link href="/statistics">Data Hub</Link>
              <Link href="/government">Leadership</Link>
              <Link href="/map">Province Map</Link>
              <Link href="/history">History</Link>
            </div>
          </div>
          <div className="footer-bottom-row">
            <p>
              Better La Union is an independent civic portal providing open data, 3D geographic visualizers, and public service information for the Province of La Union, Philippines.
            </p>
            <span className="footer-copyright">© 2026 Better La Union · Open Civic Initiative</span>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default MunicipalityExplorer;
