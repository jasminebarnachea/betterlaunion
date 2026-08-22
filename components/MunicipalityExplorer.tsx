"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Search01Icon,
  Call02Icon,
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Layers01Icon,
  Building03Icon,
  File01Icon,
  Calendar01Icon,
  Shield01Icon,
  ChartBarLineIcon,
  GlobalIcon,
  Briefcase01Icon,
  Hospital01Icon,
  CheckmarkBadge01Icon,
} from "@hugeicons/core-free-icons";

import { municipalities, type Municipality } from "@/data/municipalities";
import { provincialOfficials, representatives } from "@/data/provincial-content";
import { BrandMark } from "./BrandMark";
import { MegaNav } from "./MegaNav";
import { ModernSearchBar } from "./ModernSearchBar";

const Province3DMap = dynamic(
  () => import("./Province3DMap").then((module) => module.Province3DMap),
  {
    loading: () => <div className="map-loading-placeholder" aria-label="Loading provincial map" />,
  }
);

export function MunicipalityExplorer() {
  const [selectedTown, setSelectedTown] = useState<string | null>(null);
  const [directoryFilter, setDirectoryFilter] = useState<string>("all");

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
          <div className="header-actions">
            <Link className="action-btn-map" href="/map">
              <HugeiconsIcon icon={Layers01Icon} />
              <span>3D Map</span>
            </Link>
            <a className="action-btn-emergency" href="tel:911" title="Emergency Call 911">
              911
            </a>
          </div>
        </div>
      </header>

      {/* 2. Hero Section with 3D Map on Right Side */}
      <section className="elyu-hero-section-2col">
        <div className="hero-2col-container">
          {/* Left Column: Hero Content & Search Bar */}
          <div className="hero-left-column">
            <div className="hero-eyebrow">
              <span className="hero-tag-pulse" />
              <span>Province of La Union · Open Civic Portal</span>
            </div>

            <h1 className="hero-headline">
              Welcome to<br />
              Better La Union.
            </h1>

            <p className="hero-subheadline">
              Explore open datasets, 3D interactive boundaries, public services, verified budgets, and civic leadership across all 20 local government units and 576 barangays.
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
              <div className="hero-stat-divider" />
              <div className="hero-stat-item">
                <strong>1,493 km²</strong>
                <span>Agri-Coastal Land</span>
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
          <Link href="/services?category=certificates-vital-records" className="service-feature-card">
            <div className="service-card-icon-slot">
              <HugeiconsIcon icon={File01Icon} />
            </div>
            <div className="service-card-content">
              <span className="service-eyebrow">Vital Records</span>
              <h3 className="service-title">Certificates &amp; Registries</h3>
              <p className="service-desc">
                Local civil registry copies, certified tax declarations, real-property ownership assessment records.
              </p>
            </div>
            <span className="service-card-action">
              Browse Service Guidelines <HugeiconsIcon icon={ArrowRight01Icon} />
            </span>
          </Link>

          <Link href="/services?category=business-trade-investment" className="service-feature-card">
            <div className="service-card-icon-slot">
              <HugeiconsIcon icon={Briefcase01Icon} />
            </div>
            <div className="service-card-content">
              <span className="service-eyebrow">Commerce</span>
              <h3 className="service-title">Business &amp; Investments</h3>
              <p className="service-desc">
                Business permit processing (BPLO), Invest La Union investor assistance, and tourism enterprise accreditation.
              </p>
            </div>
            <span className="service-card-action">
              Browse Service Guidelines <HugeiconsIcon icon={ArrowRight01Icon} />
            </span>
          </Link>

          <Link href="/services?category=health-wellness" className="service-feature-card">
            <div className="service-card-icon-slot">
              <HugeiconsIcon icon={Hospital01Icon} />
            </div>
            <div className="service-card-content">
              <span className="service-eyebrow">Healthcare</span>
              <h3 className="service-title">Hospitals &amp; Medical Network</h3>
              <p className="service-desc">
                La Union Medical Center (LUMC) &amp; 5 district hospitals admission, laboratory diagnostics, and universal health care.
              </p>
            </div>
            <span className="service-card-action">
              Browse Service Guidelines <HugeiconsIcon icon={ArrowRight01Icon} />
            </span>
          </Link>

          <Link href="/services?category=social-services-assistance" className="service-feature-card">
            <div className="service-card-icon-slot">
              <HugeiconsIcon icon={Shield01Icon} />
            </div>
            <div className="service-card-content">
              <span className="service-eyebrow">Social Welfare</span>
              <h3 className="service-title">Crisis Assistance &amp; AICS</h3>
              <p className="service-desc">
                Provincial financial aid for medical, burial, and crisis distress, plus senior citizen &amp; PWD welfare.
              </p>
            </div>
            <span className="service-card-action">
              Browse Service Guidelines <HugeiconsIcon icon={ArrowRight01Icon} />
            </span>
          </Link>

          <Link href="/services?category=agriculture-economic-development" className="service-feature-card">
            <div className="service-card-icon-slot">
              <HugeiconsIcon icon={GlobalIcon} />
            </div>
            <div className="service-card-content">
              <span className="service-eyebrow">Agriculture</span>
              <h3 className="service-title">Agri-Fishery Support</h3>
              <p className="service-desc">
                Farmer RSBSA registry, seed and fertilizer dispersal, machinery assistance, and veterinary livestock vaccination.
              </p>
            </div>
            <span className="service-card-action">
              Browse Service Guidelines <HugeiconsIcon icon={ArrowRight01Icon} />
            </span>
          </Link>

          <Link href="/transparency" className="service-feature-card">
            <div className="service-card-icon-slot">
              <HugeiconsIcon icon={ChartBarLineIcon} />
            </div>
            <div className="service-card-content">
              <span className="service-eyebrow">Transparency</span>
              <h3 className="service-title">Budgets &amp; Disclosures</h3>
              <p className="service-desc">
                Annual budgets, Local Expenditure Program, procurement plans (APP), and Sangguniang Panlalawigan ordinances.
              </p>
            </div>
            <span className="service-card-action">
              Browse Service Guidelines <HugeiconsIcon icon={ArrowRight01Icon} />
            </span>
          </Link>

          <Link href="/government" className="service-feature-card service-feature-leadership">
            <div className="service-card-icon-slot">
              <HugeiconsIcon icon={Building03Icon} />
            </div>
            <div className="service-card-content">
              <span className="service-eyebrow">Provincial Leadership</span>
              <h3 className="service-title">Leadership &amp; Operating Structure</h3>
              <p className="service-desc">
                Governor, Vice Governor, congressional representatives, Sangguniang Panlalawigan, and the five provincial operating sectors.
              </p>
            </div>
            <span className="service-card-action">
              Open Government Directory <HugeiconsIcon icon={ArrowRight01Icon} />
            </span>
          </Link>
        </div>
      </section>

      {/* 5. Facts & Demographics Grid */}
      <section className="elyu-numbers-section">
        <div className="section-header-block">
          <span className="section-badge">Demographics</span>
          <h2 className="section-title">La Union at a Glance</h2>
          <p className="section-description">
            Key geographical and socioeconomic indicators officially recorded by the PSA and the Provincial Government.
          </p>
        </div>

        <div className="facts-data-grid">
          <div className="fact-data-card">
            <strong className="fact-value">825,072</strong>
            <span className="fact-label">Total Population</span>
            <small className="fact-note">2024 POPCEN Census</small>
          </div>
          <div className="fact-data-card">
            <strong className="fact-value">1,493.09 km²</strong>
            <span className="fact-label">Land Area</span>
            <small className="fact-note">DENR Cadastral Survey</small>
          </div>
          <div className="fact-data-card">
            <strong className="fact-value">576</strong>
            <span className="fact-label">Barangays</span>
            <small className="fact-note">Across 20 LGUs</small>
          </div>
          <div className="fact-data-card">
            <strong className="fact-value">551 / km²</strong>
            <span className="fact-label">Population Density</span>
            <small className="fact-note">High Coastal Concentration</small>
          </div>
          <div className="fact-data-card">
            <strong className="fact-value">#7</strong>
            <span className="fact-label">CMCI Competitiveness</span>
            <small className="fact-note">#1 in Northern Luzon</small>
          </div>
          <div className="fact-data-card">
            <strong className="fact-value">₱4.604 B</strong>
            <span className="fact-label">Annual General Fund</span>
            <small className="fact-note">CY 2026 Appropriations</small>
          </div>
          <div className="fact-data-card">
            <strong className="fact-value">166 km</strong>
            <span className="fact-label">Coastline Length</span>
            <small className="fact-note">West Philippine Sea</small>
          </div>
          <div className="fact-data-card">
            <strong className="fact-value">6</strong>
            <span className="fact-label">Provincial Hospitals</span>
            <small className="fact-note">LUMC + 5 District Hospitals</small>
          </div>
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
                    <HugeiconsIcon icon={CheckmarkBadge01Icon} /> {governor.votes?.toLocaleString()} Votes (COMELEC)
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
                    <HugeiconsIcon icon={CheckmarkBadge01Icon} /> {viceGovernor.votes?.toLocaleString()} Votes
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
                      <span className="cong-vote-text"><HugeiconsIcon icon={CheckmarkBadge01Icon} /> {rep.votes?.toLocaleString()} Votes</span>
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

        {/* Operating Clusters */}
        <div className="operating-clusters-grid">
          <div className="cluster-item-card">
            <h4>Infrastructure &amp; Land</h4>
            <p>Provincial Engineering, Assessor, Planning &amp; Development, ICT Unit.</p>
          </div>
          <div className="cluster-item-card">
            <h4>Economic Development</h4>
            <p>Agriculture, Veterinary, Tourism, Investment &amp; Enterprise Promotions.</p>
          </div>
          <div className="cluster-item-card">
            <h4>Social Services &amp; Health</h4>
            <p>Provincial Health Office, LUMC, 5 District Hospitals, Social Welfare (PSWDO).</p>
          </div>
          <div className="cluster-item-card">
            <h4>Environment &amp; Resilience</h4>
            <p>Environment &amp; Natural Resources (PGENRO), Disaster Risk Reduction (PDRRMO).</p>
          </div>
        </div>
      </section>

      {/* 7. Transparency & Budget Library */}
      <section id="budget" className="elyu-budget-section">
        <div className="section-header-block">
          <span className="section-badge">Transparency</span>
          <h2 className="section-title">Open Budget &amp; Public Records</h2>
          <p className="section-description">
            Published General Fund, Local Expenditure Program, and Annual Investment Program documents for public auditing.
          </p>
        </div>

        <div className="budget-table-card">
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Public Document / Ordinance</th>
                  <th>Fiscal Year</th>
                  <th>Classification</th>
                  <th>Published Status</th>
                  <th className="align-right">Appropriated Outlay</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <Link href="/transparency" className="table-doc-link">
                      <HugeiconsIcon icon={File01Icon} /> Annual Budget / Appropriation Ordinance (General Fund)
                    </Link>
                  </td>
                  <td>CY 2026</td>
                  <td>General Fund</td>
                  <td>
                    <span className="data-table-badge data-table-badge-success">
                      <span className="data-table-badge-dot" /> Enacted
                    </span>
                  </td>
                  <td className="align-right cell-strong">₱4,604,812,000.00</td>
                </tr>
                <tr>
                  <td>
                    <Link href="/transparency" className="table-doc-link">
                      <HugeiconsIcon icon={File01Icon} /> Local Economic Enterprise (LUMC &amp; District Hospitals)
                    </Link>
                  </td>
                  <td>CY 2026</td>
                  <td>Special Account</td>
                  <td>
                    <span className="data-table-badge data-table-badge-success">
                      <span className="data-table-badge-dot" /> Enacted
                    </span>
                  </td>
                  <td className="align-right cell-strong">₱390,540,000.00</td>
                </tr>
                <tr>
                  <td>
                    <Link href="/transparency" className="table-doc-link">
                      <HugeiconsIcon icon={File01Icon} /> 20% Component LGU Development Fund
                    </Link>
                  </td>
                  <td>CY 2026</td>
                  <td>Capital Outlay</td>
                  <td>
                    <span className="data-table-badge data-table-badge-success">
                      <span className="data-table-badge-dot" /> Allocated
                    </span>
                  </td>
                  <td className="align-right cell-strong">₱920,962,400.00</td>
                </tr>
                <tr>
                  <td>
                    <Link href="/transparency" className="table-doc-link">
                      <HugeiconsIcon icon={File01Icon} /> Annual Procurement Plan (APP)
                    </Link>
                  </td>
                  <td>FY 2026</td>
                  <td>Civil &amp; Goods</td>
                  <td>
                    <span className="data-table-badge data-table-badge-success">
                      <span className="data-table-badge-dot" /> BAC Approved
                    </span>
                  </td>
                  <td className="align-right cell-strong">₱1,372,400,000.00</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 8. Culture & Events */}
      <section id="events" className="elyu-events-section">
        <div className="section-header-block">
          <span className="section-badge">Calendar</span>
          <h2 className="section-title">Festivals &amp; Provincial Events</h2>
          <p className="section-description">
            Key annual cultural gatherings, surfing championships, and municipal foundation celebrations across La Union.
          </p>
        </div>

        <div className="events-cards-grid">
          <article className="event-card-minimal">
            <div className="event-date-badge">
              <span className="event-month">MAR</span>
              <strong className="event-day">02</strong>
            </div>
            <div className="event-details">
              <span className="event-tag">Provincial Holiday</span>
              <h3 className="event-title">La Union Foundation Anniversary</h3>
              <p className="event-place">Provincial Capitol, San Fernando City</p>
            </div>
            <HugeiconsIcon icon={Calendar01Icon} className="event-arrow" />
          </article>

          <article className="event-card-minimal">
            <div className="event-date-badge">
              <span className="event-month">OCT</span>
              <strong className="event-day">28</strong>
            </div>
            <div className="event-details">
              <span className="event-tag">Sports &amp; Tourism</span>
              <h3 className="event-title">La Union Surfing Break</h3>
              <p className="event-place">Urbiztondo Beach, San Juan</p>
            </div>
            <HugeiconsIcon icon={Calendar01Icon} className="event-arrow" />
          </article>

          <article className="event-card-minimal">
            <div className="event-date-badge">
              <span className="event-month">JAN</span>
              <strong className="event-day">20</strong>
            </div>
            <div className="event-details">
              <span className="event-tag">World Surf League</span>
              <h3 className="event-title">WSL Qualifying Series &amp; Longboard</h3>
              <p className="event-place">San Juan Coastline</p>
            </div>
            <HugeiconsIcon icon={Calendar01Icon} className="event-arrow" />
          </article>

          <article className="event-card-minimal">
            <div className="event-date-badge">
              <span className="event-month">AUG</span>
              <strong className="event-day">19</strong>
            </div>
            <div className="event-details">
              <span className="event-tag">Heritage &amp; Faith</span>
              <h3 className="event-title">Sanglad Festival &amp; Fluvial</h3>
              <p className="event-place">Santo Tomas Coastal Shrine</p>
            </div>
            <HugeiconsIcon icon={Calendar01Icon} className="event-arrow" />
          </article>
        </div>
      </section>

      {/* 9. Emergency Hotlines (LIGHT/CLEAN - NO BLACK CARDS) */}
      <section id="hotlines" className="elyu-hotlines-section">
        <div className="section-header-block">
          <span className="section-badge">Emergency Directory</span>
          <h2 className="section-title">24/7 Provincial Assistance</h2>
          <p className="section-description">
            Immediate dispatch lines to police, medical rescue, disaster management, and provincial operations.
          </p>
        </div>

        <div className="hotlines-cards-grid">
          <a href="tel:911" className="hotline-card clean-priority">
            <div className="hotline-icon-slot">
              <HugeiconsIcon icon={Call02Icon} />
            </div>
            <div className="hotline-info">
              <small>National Emergency Line</small>
              <strong>911</strong>
              <span>Police, Fire, and Ambulance Dispatch</span>
            </div>
            <span className="hotline-call-btn">Emergency 24/7</span>
          </a>

          <a href="tel:09985611519" className="hotline-card">
            <div className="hotline-icon-slot">
              <HugeiconsIcon icon={Call02Icon} />
            </div>
            <div className="hotline-info">
              <small>La Union PDRRMO Hotline</small>
              <strong>0998 561 1519</strong>
              <span>Provincial Disaster Operations Center</span>
            </div>
            <span className="hotline-call-btn">Call Dispatch</span>
          </a>

          <a href="tel:0728886906" className="hotline-card">
            <div className="hotline-icon-slot">
              <HugeiconsIcon icon={Building03Icon} />
            </div>
            <div className="hotline-info">
              <small>Provincial Capitol Trunkline</small>
              <strong>(072) 888-6906</strong>
              <span>Public Assistance &amp; Governor's Office</span>
            </div>
            <span className="hotline-call-btn">Call Desk</span>
          </a>

          <a href="tel:0726075541" className="hotline-card">
            <div className="hotline-icon-slot">
              <HugeiconsIcon icon={Hospital01Icon} />
            </div>
            <div className="hotline-info">
              <small>La Union Medical Center (LUMC)</small>
              <strong>(072) 607-5541</strong>
              <span>Emergency Trauma &amp; Admissions</span>
            </div>
            <span className="hotline-call-btn">Call Hospital</span>
          </a>
        </div>
      </section>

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
              <Link href="/map">3D Map</Link>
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
