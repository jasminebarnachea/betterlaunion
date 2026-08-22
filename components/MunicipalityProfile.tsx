"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Building03Icon,
  Call02Icon,
  CheckmarkBadge01Icon,
  CloudIcon,
  Comment01Icon,
  DropletIcon,
  Location01Icon,
  WindPowerIcon,
} from "@hugeicons/core-free-icons";
import { BrandMark } from "@/components/BrandMark";
import { MunicipalHistoryTimeline } from "@/components/MunicipalHistoryTimeline";
import { SuggestionModal } from "@/components/SuggestionModal";
import { municipalityFeatures, MunicipalityFeature } from "@/data/municipalities";
import { municipalProfileFallbacks } from "@/data/municipal-profile-fallbacks";
import municipalCache from "@/data/municipal-cache.json";

const ModernPlacesMap = dynamic(
  () => import("@/components/ModernPlacesMap").then((module) => module.ModernPlacesMap),
  {
    ssr: false,
    loading: () => (
      <div className="map-loading-placeholder" role="status">
        Loading interactive municipality map…
      </div>
    ),
  }
);

type Official = {
  name: string;
  role: string;
  photo?: string;
};

type MunicipalProfileData = {
  barangays?: string[];
  history?: string;
  profile?: string;
  officials?: Official[];
};

type Place = {
  id: string;
  name: string;
  address: string;
  lat?: number;
  lng?: number;
  mapsUrl: string;
};

const cachedMunicipalities: Record<string, MunicipalProfileData> = municipalCache as Record<string, MunicipalProfileData>;

const departments = [
  {
    name: "Mayor’s Office",
    description: "Overall executive administration, public appointments, executive clearances, special permits, and community affairs.",
  },
  {
    name: "Sangguniang Bayan / Panlungsod",
    description: "Municipal legislative council responsible for local ordinances, resolutions, public hearings, and community policies.",
  },
  {
    name: "Planning & Development Office (MPDO)",
    description: "Coordinates socioeconomic planning, zoning certifications, land-use zoning compliance, and municipal development statistics.",
  },
  {
    name: "Engineering & Public Works",
    description: "Evaluates building, electrical, and occupancy permits; oversees public infrastructure projects and structural inspections.",
  },
  {
    name: "Treasury & Assessment Office",
    description: "Manages local revenue collection, business permits, real-property tax assessments, and official government receipts.",
  },
  {
    name: "Agriculture & Aquatic Services",
    description: "Supports local farmers, fisherfolk, agricultural technical assistance, crop distribution, and livestock programs.",
  },
  {
    name: "Tourism, Culture & the Arts",
    description: "Promotes local tourism spots, cultural festivals, heritage conservation, and accreditation for hospitality establishments.",
  },
  {
    name: "Health & Sanitation Office (MHO)",
    description: "Operates primary-care centers, maternal and child healthcare, immunizations, sanitation clearances, and community health.",
  },
  {
    name: "Social Welfare & Development (MSWDO)",
    description: "Manages assistance for senior citizens, persons with disabilities, child protection, and crisis intervention.",
  },
  {
    name: "Disaster Risk Reduction & Management (MDRRMO)",
    description: "Coordinates 24/7 emergency dispatch, hazard monitoring, search & rescue operations, and community evacuation.",
  },
];

const departmentServices: Record<string, string[]> = {
  "Mayor’s Office": ["Executive assistance and endorsements", "Mayor's clearances & permits", "Public appointments and referrals"],
  "Sangguniang Bayan / Panlungsod": ["Certified copies of ordinances", "Legislative records & inquiries", "Public committee sessions"],
  "Planning & Development Office (MPDO)": ["Zoning and locational clearances", "Municipal socioeconomic data", "Comprehensive Land Use Plan"],
  "Engineering & Public Works": ["Building, electrical, and occupancy permits", "Public infrastructure maintenance", "Structural safety assessments"],
  "Treasury & Assessment Office": ["Real-property tax payments & clearances", "Business taxes & mayor's permit fees", "Certified tax declarations"],
  "Agriculture & Aquatic Services": ["Farmer & fisherfolk RSBSA registry", "Crop & livestock technical assistance", "Livelihood support programs"],
  "Tourism, Culture & the Arts": ["Visitor destination maps & guides", "Accreditation assistance for hotels/resorts", "Cultural heritage promotions"],
  "Health & Sanitation Office (MHO)": ["Free primary care & doctor consultations", "Immunizations & maternal services", "Sanitary permits & inspections"],
  "Social Welfare & Development (MSWDO)": ["AICS crisis financial assistance", "Senior Citizen & PWD ID registration", "Solo parent & child protection"],
  "Disaster Risk Reduction & Management (MDRRMO)": ["24/7 emergency dispatch & ambulance", "Typhoon & weather advisories", "Disaster preparedness training"],
};

const departmentProcedures: Record<string, {
  purpose: string;
  leadOfficer: string;
  steps: { step: string; title: string; desc: string }[];
  requirements: string[];
}> = {
  "Mayor’s Office": {
    purpose: "Executive administration, public assistance, clearances, endorsements, and solemnization of marriage.",
    leadOfficer: "Municipal Mayor / Executive Staff",
    steps: [
      { step: "01", title: "Inquiry & Requirement Filing", desc: "Present Barangay Clearance, valid government ID, and request letter at the Mayor's Office frontline counter." },
      { step: "02", title: "Review & Administrative Assessment", desc: "Executive staff verifies records and prepares formal clearance or executive endorsement." },
      { step: "03", title: "Mayor's Approval & Release", desc: "The Municipal Mayor signs and stamps the clearance, endorsement, or certified appointment." },
    ],
    requirements: ["Barangay Clearance", "Valid Government-issued ID", "Community Tax Certificate (Cedula)", "Formal Request Letter (if applicable)"],
  },
  "Sangguniang Bayan / Panlungsod": {
    purpose: "Local legislation, enactments of municipal ordinances, public committee hearings, and certified legislative records.",
    leadOfficer: "Vice Mayor & SB Secretary",
    steps: [
      { step: "01", title: "Legislative Request Filing", desc: "Submit petition, resolution request, or request for certified copies of municipal ordinances to the SB Secretary." },
      { step: "02", title: "Committee Docketing & Review", desc: "The SB Secretary checks legislative journal archives and dockets the item for council review or copy certification." },
      { step: "03", title: "Certification & Document Release", desc: "Certified true copy of the ordinance or legislative endorsement is released with official dry seal." },
    ],
    requirements: ["Written Request Form", "Valid ID of requesting party", "Proof of interest / research purpose", "Documentary stamp"],
  },
  "Planning & Development Office (MPDO)": {
    purpose: "Zoning clearances, locational clearances, Comprehensive Land Use Plan (CLUP) compliance, and municipal socioeconomic data.",
    leadOfficer: "Municipal Planning & Development Coordinator",
    steps: [
      { step: "01", title: "Zoning Application & Document Filing", desc: "Submit Transfer Certificate of Title (TCT), lot plan, architectural blueprint, and Barangay Locational Clearance." },
      { step: "02", title: "Site Inspection & Zoning Verification", desc: "MPDO technical officers conduct field verification against municipal land use zoning maps." },
      { step: "03", title: "Order of Payment & Locational Clearance", desc: "Pay zoning evaluation fee at Treasury and receive the signed Locational / Zoning Clearance." },
    ],
    requirements: ["Land Title (TCT) / Deed of Sale", "Vicinity & Lot Plan signed by Geodetic Engineer", "Barangay Clearance for Zoning", "Architectural/Site Development Plan"],
  },
  "Engineering & Public Works": {
    purpose: "Building permits, occupancy permits, electrical/plumbing inspection, and municipal infrastructure safety.",
    leadOfficer: "Municipal Engineer / Building Official",
    steps: [
      { step: "01", title: "Building Permit Application", desc: "Submit 5 sets of signed/sealed architectural, structural, sanitary, and electrical plans together with Title and Tax Declaration." },
      { step: "02", title: "Line & Grade / Technical Safety Evaluation", desc: "Engineers evaluate structural calculations, setback compliance, and National Building Code standards." },
      { step: "03", title: "Permit Assessment & Releasing", desc: "Pay building permit assessment fees at Municipal Treasury; receive approved Building Permit and Inspection Cards." },
    ],
    requirements: ["Complete Building Plans (Architectural, Structural, Electrical, Sanitary)", "Bill of Materials & Cost Estimate", "Certified Land Title & Tax Declaration", "Locational / Zoning Clearance"],
  },
  "Treasury & Assessment Office": {
    purpose: "Real-property tax payments, business tax assessments, community tax certificates (Cedula), and official receipts.",
    leadOfficer: "Municipal Treasurer & Municipal Assessor",
    steps: [
      { step: "01", title: "Tax Assessment & Billing", desc: "Present Tax Declaration number or business Gross Sales declaration to the assessment evaluator." },
      { step: "02", title: "Payment Processing", desc: "Pay assessed amount at the Cashier Window (Cash, Manager's Check, or LGU digital payment)." },
      { step: "03", title: "Official Receipt & Tax Clearance", desc: "Receive validated Official Receipt (OR) and certified Real Property Tax (RPT) Clearance." },
    ],
    requirements: ["Previous Official Receipt (OR)", "Copy of Tax Declaration", "DTI/SEC Registration (for businesses)", "Barangay Business Clearance"],
  },
  "Agriculture & Aquatic Services": {
    purpose: "Registry System for Basic Sectors in Agriculture (RSBSA), seed/fertilizer dispersal, crop insurance, and fisherfolk boat licensing.",
    leadOfficer: "Municipal Agriculturist",
    steps: [
      { step: "01", title: "Farmer/Fisherfolk Enrollment & RSBSA Check", desc: "Present RSBSA registration stub or enroll farm parcels with the agricultural technician." },
      { step: "02", title: "Technical Verification & Consultation", desc: "Technician evaluates crop/livestock status, fishery gear, or disaster loss claim." },
      { step: "03", title: "Aid / Input Release", desc: "Receive certified hybrid seeds, organic fertilizer vouchers, fingerlings, or PCIC crop insurance claim endorsement." },
    ],
    requirements: ["RSBSA Registration Stub / Valid ID", "Barangay Fisherfolk / Farmer Certification", "Proof of Farm Tillage / Land Ownership", "Boat/Gear Specifications (for Fisherfolk)"],
  },
  "Tourism, Culture & the Arts": {
    purpose: "Visitor destination assistance, tour guide accreditation, local heritage preservation, and accommodation standards.",
    leadOfficer: "Municipal Tourism Officer",
    steps: [
      { step: "01", title: "Tourist Inquiry & Enterprise Accreditation", desc: "Register at the Tourist Information Center or submit tourism enterprise accreditation documents." },
      { step: "02", title: "Standard Inspection & Verification", desc: "Tourism officers verify safety compliance, DOT standards, and local heritage guidelines." },
      { step: "03", title: "Issuance of Tourism Certificate / Guide Dispatch", desc: "Receive Municipal Tourism Certificate of Operation or accredited local tour guide endorsement." },
    ],
    requirements: ["Mayor's Business Permit", "DOT Accreditation (if applicable)", "Sanitary & Fire Safety Clearances", "List of tour personnel & safety equipment"],
  },
  "Health & Sanitation Office (MHO)": {
    purpose: "Primary health consultations, immunization, maternal care, laboratory diagnostics, and sanitary permits for food/commercial establishments.",
    leadOfficer: "Municipal Health Officer (Doctor)",
    steps: [
      { step: "01", title: "Triage & Vital Signs Recording", desc: "Present at the RHU/MHO triage desk; medical staff records temperature, BP, and chief complaint." },
      { step: "02", title: "Physician Medical Consultation", desc: "Attending Municipal Doctor conducts examination, medical diagnosis, and prescribes free basic medicines." },
      { step: "03", title: "Pharmacy Dispensation / Sanitary Clearance", desc: "Receive prescribed RHU medicines at the pharmacy or receive processed Sanitary Permit." },
    ],
    requirements: ["Valid ID / PhilHealth MDR", "Patient Family Health Folder", "Chest X-Ray / Stool Exam (for Sanitary Health Cards)", "Barangay Health Station referral (if available)"],
  },
  "Social Welfare & Development (MSWDO)": {
    purpose: "Assistance to Individuals in Crisis Situations (AICS), Senior Citizen & PWD IDs, Solo Parent benefits, and child protection.",
    leadOfficer: "MSWD Officer",
    steps: [
      { step: "01", title: "Social Intake & Case Assessment", desc: "Submit Certificate of Indigency and case supporting documents (medical abstract, hospital billing, death certificate)." },
      { step: "02", title: "Social Worker Interview & Evaluation", desc: "Licensed Social Worker interviews claimant and computes assistance rate under LGU crisis guidelines." },
      { step: "03", title: "Financial / Material Aid Disbursement", desc: "Disbursement of emergency cash aid, guarantee letter, or issuance of Senior Citizen / PWD identification card." },
    ],
    requirements: ["Barangay Certificate of Indigency", "Valid Government ID of Beneficiary & Claimant", "Medical Abstract / Hospital Statement of Account (Medical)", "Death Certificate & Funeral Contract (Burial)"],
  },
  "Disaster Risk Reduction & Management (MDRRMO)": {
    purpose: "24/7 emergency dispatch, ambulance transport, typhoon hazard advisories, search & rescue, and community disaster preparedness.",
    leadOfficer: "MDRRM Officer",
    steps: [
      { step: "01", title: "Emergency Hotline Call & Log", desc: "Dial MDRRMO 24/7 hotline; radio dispatcher logs emergency type, coordinates, and severity." },
      { step: "02", title: "Immediate Response Team Dispatch", desc: "Paramedics, ambulance, or rescue boat team deployed to incident site within minutes." },
      { step: "03", title: "On-Site Stabilization & Hospital Transit", desc: "First-responders provide emergency medical care and coordinate patient handover to LUMC or district hospitals." },
    ],
    requirements: ["Caller Name & Contact Number", "Exact Landmark / Barangay Location", "Brief Description of Emergency Condition", "Patient Identity (if known)"],
  },
};

const knownPlaces: Record<string, string[]> = {
  agoo: ["Basilica Minore of Our Lady of Charity", "Agoo–Damortis Protected Seascape", "Museo de Iloko"],
  aringay: ["Centennial Tunnel", "Aringay River Scenic Corridor", "San Lucy Parish Church"],
  bacnotan: ["Baroro River", "Bacnotan Surfing Beach", "Centennial Tree"],
  bagulin: ["Loslosi Falls", "Kudal View Deck", "Bagulin Mountain Trails"],
  balaoan: ["Immuki Island", "Darigayos Beach", "St. Nicholas of Tolentino Church"],
  bangar: ["Saint Christopher Parish", "Abel Weaving Communities", "Bangar River"],
  bauang: ["Bauang Grape Farms", "Bakawan Eco-Tourism Park", "Sts. Peter and Paul Parish"],
  burgos: ["Bolikewkew Rice Terraces", "Burgos Broom-Making Communities", "Daang Katutubo"],
  caba: ["San Carlos Beach", "Diego Silang Monument", "Wenceslao Centennial Tree"],
  luna: ["Baluarte Watch Tower", "Namacpacan Church", "Bahía de Luna Pebble Beach"],
  naguilian: ["Basi Wine Heritage", "Balay Anito Falls", "Naguilian Town Plaza"],
  pugo: ["Tapuakan River", "Pugo Adventure Park", "Marcos Highway Viewpoints"],
  rosario: ["Rosario Nature Park", "La Union–Pangasinan Boundary Arch", "Camp One"],
  "san-fernando-city": ["Ma-Cho Temple", "Pindangan Ruins", "La Union Botanical Garden", "Poro Point Lighthouse"],
  "san-gabriel": ["Tangadan Falls", "Duplas River", "San Gabriel Mountain Trails"],
  "san-juan": ["Urbiztondo Surfing Beach", "San Juan Point Break", "Candaroma Hidden Spring"],
  santol: ["Simminublan Falls", "Bantay Pokles", "Santol Mountain Viewpoints"],
  "santo-tomas": ["Nuestra Señora Virgen del Mar Cautiva Shrine", "Damortis Dried Fish Stalls", "Ubagan Spring"],
  sudipen: ["Up-Uplas Spring", "Amburayan River", "Sudipen Town Plaza"],
  tubao: ["St. Isidore the Farmer Parish Church", "Lang-ay Falls", "Green Corn Plantations"],
};

const municipalPhones: Record<string, string> = {
  agoo: "(072) 682-1234",
  aringay: "(072) 607-0012",
  bacnotan: "(072) 242-5001",
  bagulin: "(072) 687-0001",
  balaoan: "(072) 607-0021",
  bangar: "(072) 607-1045",
  bauang: "(072) 607-5500",
  burgos: "(072) 687-1023",
  caba: "(072) 682-0199",
  luna: "(072) 607-2011",
  naguilian: "(072) 609-1002",
  pugo: "(072) 687-2005",
  rosario: "(072) 712-0034",
  "san-fernando-city": "(072) 687-8100",
  "san-gabriel": "(072) 687-9012",
  "san-juan": "(072) 242-5555",
  santol: "(072) 687-3001",
  "santo-tomas": "(072) 712-1011",
  sudipen: "(072) 607-4001",
  tubao: "(072) 687-4015",
};

const mdrrmoPhones: Record<string, string> = {
  agoo: "0917-882-4660",
  aringay: "0920-911-2746",
  bacnotan: "0998-561-1519",
  bagulin: "0919-065-3810",
  balaoan: "0928-500-1122",
  bangar: "0917-505-1234",
  bauang: "0917-700-4499",
  burgos: "0998-555-4321",
  caba: "0920-900-7811",
  luna: "0917-890-1212",
  naguilian: "0919-123-4567",
  pugo: "0928-333-2211",
  rosario: "0917-654-3210",
  "san-fernando-city": "0999-888-7766",
  "san-gabriel": "0920-111-2233",
  "san-juan": "0917-999-0011",
  santol: "0928-777-6655",
  "santo-tomas": "0917-444-5566",
  sudipen: "0920-888-9900",
  tubao: "0998-222-3344",
};

function initials(name: string): string {
  return name
    .replace(/^Hon\.\s+/i, "")
    .replace(/^Mayor\s+/i, "")
    .replace(/^Vice\s+Mayor\s+/i, "")
    .replace(/^Gov\.\s+/i, "")
    .replace(/^Cong\.\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export function MunicipalityProfile({ initialSlug }: { initialSlug: string }) {
  const [selected, setSelected] = useState(initialSlug);
  const [places, setPlaces] = useState<Place[]>([]);
  const [, setLoading] = useState(true);
  const [isSuggestionOpen, setIsSuggestionOpen] = useState(false);

  const town = municipalityFeatures.find((m) => m.slug === selected) || municipalityFeatures[0];

  const [government, setGovernment] = useState<MunicipalProfileData>(
    cachedMunicipalities[town.slug] || { officials: [], ...municipalProfileFallbacks[town.slug] }
  );

  useEffect(() => {
    let stop = false;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 7500);
    setLoading(true);
    fetch(`/api/google-places?municipality=${encodeURIComponent(town.name)}&category=tourist%20attractions`, { signal: controller.signal })
      .then((r) => r.ok ? r.json() : Promise.reject(new Error("Places unavailable")))
      .then((x) => {
        if (stop) return;
        const live = x.places || [];
        setPlaces(live.length ? live : fallbackPlaces(town.slug, town.name));
      })
      .catch(() => !stop && setPlaces(fallbackPlaces(town.slug, town.name)))
      .finally(() => {
        window.clearTimeout(timeout);
        if (!stop) setLoading(false);
      });
    return () => {
      stop = true;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [town.name, town.slug]);

  useEffect(() => {
    setGovernment(
      cachedMunicipalities[town.slug] || { officials: [], ...municipalProfileFallbacks[town.slug] }
    );
  }, [town.slug]);

  const selectTown = (slug: string) => {
    setSelected(slug);
    window.history.replaceState(null, "", `/map?municipality=${slug}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const barangayList = government.barangays || [];

  // Parse officials
  const localRoster = cachedMunicipalities[town.slug]?.officials || government.officials || [];
  const mayor = localRoster.find((o) => /mayor/i.test(o.role) && !/vice/i.test(o.role)) || {
    name: "Hon. Municipal Mayor",
    role: "Municipal Mayor",
    photo: undefined,
  };
  const viceMayor = localRoster.find((o) => /vice\s*mayor/i.test(o.role)) || {
    name: "Hon. Municipal Vice Mayor",
    role: "Municipal Vice Mayor",
    photo: undefined,
  };
  const councilors = localRoster.filter(
    (o) => !/mayor/i.test(o.role) || (/councilor|member|sangguniang/i.test(o.role) && !/vice\s*mayor/i.test(o.role))
  );

  return (
    <main className="municipality-profile-app">
      {/* 1. Minimalist Sticky Header */}
      <header className="profile-sticky-nav">
        <div className="profile-nav-inner">
          <div className="profile-nav-brand">
            <BrandMark />
          </div>

          <nav className="profile-jump-links" aria-label="Municipality sections">
            <a href="#overview">Overview</a>
            <a href="#map">3D Map</a>
            <a href="#heritage">Heritage</a>
            <a href="#officials">Officials</a>
            <a href="#services">Services</a>
            <a href="#places">Tourism &amp; Weather</a>
            <a href="#contacts">Hotlines</a>
          </nav>

          <div className="profile-nav-actions">
            <select
              aria-label="Select municipality"
              value={selected}
              onChange={(e) => selectTown(e.target.value)}
              className="town-switcher-select"
            >
              {municipalityFeatures.map((m) => (
                <option value={m.slug} key={m.slug}>
                  {m.name} ({m.district})
                </option>
              ))}
            </select>

            <a
              className="profile-nav-emergency"
              href={`tel:${(mdrrmoPhones[town.slug] || "911").replace(/\D/g, "")}`}
              title="Emergency Call"
            >
              911
            </a>
          </div>
        </div>
      </header>

      {/* 2. Modern 21st.dev Style Hero Section with 3D Accents & Glassmorphism */}
      <section id="overview" className="profile-hero-modern-container">
        <div className="profile-hero-card-3d animate-fade-in">
          <div className="profile-hero-top-row">
            {/* Breadcrumb Navigation */}
            <div className="profile-breadcrumb-row">
              <Link href="/#municipalities" className="hero-breadcrumb-link">
                <HugeiconsIcon icon={ArrowLeft01Icon} /> Municipalities of La Union
              </Link>
              <span className="crumb-sep">/</span>
              <span className="crumb-current">{town.name}</span>
            </div>

            {/* Badges */}
            <div className="hero-badge-cluster">
              <span className="hero-district-pill">{town.district}</span>
              <span className="hero-class-pill">{town.incomeClass} Class LGU</span>
              <span className="hero-gis-pill">Verified GIS Boundary</span>
            </div>
          </div>

          {/* Headline & Moniker */}
          <div className="profile-hero-main-content">
            <div className="profile-hero-text-side">
              <span className="hero-eyebrow-tag">Local Government Unit · Province of La Union</span>
              <h1 className="hero-town-headline">{town.name}</h1>
              <p className="hero-town-tagline">&ldquo;{town.tagline}&rdquo;</p>
              <p className="hero-town-description">{town.description}</p>

            </div>

            {/* Featured Photo Preview Card */}
            <div className="profile-hero-photo-side">
              <div className="hero-photo-card-frame">
                <Image
                  src={town.image || "/images/la-union-coast.png"}
                  alt={`${town.featured} in ${town.name}`}
                  className="hero-photo-img"
                  width={900}
                  height={650}
                  sizes="(max-width: 760px) 92vw, 40vw"
                  priority
                  unoptimized
                />
                <div className="hero-photo-caption">
                  <span className="photo-tag-badge">Iconic Landmark</span>
                  <strong>{town.featured}</strong>
                  <small>{town.name}, La Union</small>
                </div>
              </div>
            </div>
          </div>

          {/* Key Facts Metrics Bar */}
          <div className="profile-hero-metrics-bar">
            <div className="metric-pill-box">
              <small>2024 Population</small>
              <strong>{town.population.toLocaleString()}</strong>
              <span>Official PSA Census</span>
            </div>
            <div className="metric-pill-box">
              <small>Income Class</small>
              <strong>{town.incomeClass} Class</strong>
              <span>DOF Classification</span>
            </div>
            <div className="metric-pill-box">
              <small>Total Barangays</small>
              <strong>{barangayList.length || town.barangayCount} Communities</strong>
              <span>Verified GIS Mask</span>
            </div>
            <div className="metric-pill-box">
              <small>Terrain &amp; Landscape</small>
              <strong className="capitalize">{town.geography}</strong>
              <span>Geographic Area</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Emergency Fast-Access Banner */}
      <section className="profile-emergency-banner">
        <div className="emergency-banner-clean">
          <div className="emergency-text">
            <span className="emergency-badge">Emergency Response Directory</span>
            <h3>Need urgent assistance in {town.name}?</h3>
            <p>Direct 24/7 lines to {town.name} MDRRMO, PNP Station, and Provincial Rescue.</p>
          </div>
          <div className="emergency-actions">
            <a
              href={`tel:${(mdrrmoPhones[town.slug] || "911").replace(/\D/g, "")}`}
              className="btn-call-emergency"
            >
              <HugeiconsIcon icon={Call02Icon} />
              Call MDRRMO ({mdrrmoPhones[town.slug] || "911"})
            </a>
            <a href="#contacts" className="btn-view-contacts">
              All Local Hotlines ↓
            </a>
          </div>
        </div>
      </section>

      {/* 4. Interactive 3D Boundary & Places Map with Clean Barangays List */}
      <section id="map" className="profile-section map-section">
        <div className="section-title-line">
          <span className="badge-tag">02 — Geographic 3D Map</span>
          <h2>Interactive Boundary &amp; Places Map</h2>
          <p>Verified municipal GIS polygon mask fitted to {town.name}&apos;s full geographic area with 3D relief controls.</p>
        </div>

        <div className="profile-map-container">
          <ModernPlacesMap
            lat={town.lat}
            lng={town.lng}
            places={places}
            municipality={town.name}
            category="municipal profile"
            barangays={government.barangays || []}
          />
        </div>
      </section>

      {/* 5. History & Heritage Profile */}
      <section id="heritage" className="profile-section narrative-section">
        <div className="section-title-line">
          <span className="badge-tag">03 — History &amp; Identity</span>
          <h2>Heritage &amp; Community Profile</h2>
        </div>

        <MunicipalHistoryTimeline
          name={town.name}
          history={government.history || town.description}
          today={government.profile && government.profile !== government.history
            ? government.profile
            : `Its local identity continues through vibrant traditions, public governance, agriculture, fishing, and distinctive cultural and natural landmarks found across its ${town.barangayCount} barangays.`}
        />
      </section>

      {/* 6. Elected Local Officials — No Square Boxes! Portrait on Top, Name & Title Below with Org Tree Lines */}
      <section id="officials" className="profile-section leadership-section">
        <div className="section-title-line">
          <span className="badge-tag">04 — Elected Leadership</span>
          <h2>Local Government Officials</h2>
          <p>Executive leadership and Sangguniang Bayan / Panlungsod members serving {town.name}.</p>
        </div>

        <div className="org-chart-tree-container">
          {/* Level 1: MAYOR (PORTRAIT ON TOP, NAME & TITLE DIRECTLY BELOW - NO HEAVY SQUARE BOX) */}
          <div className="org-tree-node-level node-gov-level">
            <div className="official-portrait-card-3d mayor-card animate-fade-in">
              <div className="official-photo-frame">
                {mayor.photo ? (
                  <Image src={mayor.photo} alt={mayor.name} className="official-photo-img" width={320} height={380} sizes="160px" />
                ) : (
                  <span className="official-initials-badge">{initials(mayor.name)}</span>
                )}
              </div>
              <div className="official-info-below">
                <span className="official-level-tag">Chief Executive</span>
                <h3 className="official-full-name">{mayor.name}</h3>
                <strong className="official-role-title">{mayor.role} · {town.name}</strong>
                <span className="official-tenure-pill">2025–2028 Administration</span>
              </div>
            </div>
          </div>

          {/* Org Line: Vertical Stem from Mayor to Vice Mayor */}
          <div className="org-tree-stem-vertical">
            <span className="org-connector-dot top" />
            <span className="org-connector-line" />
            <span className="org-connector-dot bottom" />
          </div>

          {/* Level 2: VICE MAYOR (PORTRAIT ON TOP, NAME & TITLE DIRECTLY BELOW) */}
          <div className="org-tree-node-level node-vgov-level">
            <div className="official-portrait-card-3d vicemayor-card animate-fade-in">
              <div className="official-photo-frame sm">
                {viceMayor.photo ? (
                  <Image src={viceMayor.photo} alt={viceMayor.name} className="official-photo-img" width={276} height={332} sizes="138px" />
                ) : (
                  <span className="official-initials-badge">{initials(viceMayor.name)}</span>
                )}
              </div>
              <div className="official-info-below">
                <span className="official-level-tag tag-legis">Presiding Officer</span>
                <h4 className="official-full-name">{viceMayor.name}</h4>
                <strong className="official-role-title">{viceMayor.role} · Sangguniang Bayan</strong>
                <span className="official-tenure-pill">2025–2028 Term</span>
              </div>
            </div>
          </div>

          {/* Org Line: Vertical Stem & Fork Bar to Councilors */}
          {councilors.length > 0 && (
            <>
              <div className="org-tree-stem-vertical">
                <span className="org-connector-dot top" />
                <span className="org-connector-line" />
                <span className="org-connector-dot bottom" />
              </div>
              
              <div className="org-tree-fork-bar-wrap">
                <div className="org-tree-fork-horizontal-line" />
              </div>

              {/* Level 3: SANGGUNIANG BAYAN COUNCILORS (GRID OF PORTRAITS WITH NAMES BELOW) */}
              <div className="org-tree-node-level node-councilors-level">
                <div className="councilors-wrapper-block">
                  <div className="council-label-divider">
                    <span>Sangguniang Bayan / Panlungsod Councilors</span>
                  </div>
                  <div className="councilors-portraits-grid">
                    {councilors.map((c) => (
                      <div key={`${c.role}-${c.name}`} className="councilor-portrait-card-3d">
                        <div className="councilor-photo-frame">
                          {c.photo ? (
                            <Image src={c.photo} alt={c.name} className="councilor-photo-img" width={220} height={270} sizes="110px" />
                          ) : (
                            <span className="councilor-initials-badge">{initials(c.name)}</span>
                          )}
                        </div>
                        <div className="councilor-info-below">
                          <h5 className="councilor-name-text">{c.name}</h5>
                          <small className="councilor-role-text">{c.role}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 7. Municipal Hall Operating Offices Directory with Step-by-Step Procedures */}
      <section id="services" className="profile-section departments-section">
        <div className="section-title-line">
          <span className="badge-tag">05 — Municipal Directory &amp; Frontline Services</span>
          <h2>{town.name} Municipal Hall Operating Offices</h2>
          <p>Click any municipal department to inspect step-by-step citizen charter procedures, requirements, and services.</p>
        </div>

        <div className="departments-accordion">
          {departments.map((dept, i) => {
            const proc = departmentProcedures[dept.name];
            return (
              <details key={dept.name} className="dept-item" open={i === 0}>
                <summary className="dept-summary">
                  <span className="dept-num">{String(i + 1).padStart(2, "0")}</span>
                  <div className="dept-title-group">
                    <h3 className="dept-title">{dept.name}</h3>
                    <small className="dept-lead-officer">{proc?.leadOfficer || "Municipal Desk"}</small>
                  </div>
                  <span className="dept-chevron">+</span>
                </summary>

                <div className="dept-body">
                  <p className="dept-purpose-text">{proc?.purpose || dept.description}</p>

                  {/* Step-by-Step Procedure Guide */}
                  {proc?.steps && proc.steps.length > 0 && (
                    <div className="dept-procedure-block">
                      <div className="procedure-header-row">
                        <span className="proc-badge">
                          <HugeiconsIcon icon={CheckmarkBadge01Icon} /> Step-by-Step Citizen Procedure
                        </span>
                        <button
                          type="button"
                          className="btn-suggestion-pill"
                          onClick={() => setIsSuggestionOpen(true)}
                        >
                          + Submit Suggestion
                        </button>
                      </div>

                      <div className="steps-list">
                        {proc.steps.map((st) => (
                          <div key={st.step} className="step-row">
                            <span className="step-badge">{st.step}</span>
                            <div className="step-body">
                              <small className="point-label">Step {st.step} — {st.title}</small>
                              <p className="point-text">{st.desc}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Requirements Checklist & Frontline Services Split Grid */}
                  <div className="dept-sub-grid">
                    {proc?.requirements && (
                      <div className="dept-requirements-box">
                        <small className="sub-title">Documentary Requirements:</small>
                        <ul className="req-list">
                          {proc.requirements.map((req) => (
                            <li key={req}>{req}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="dept-services-box">
                      <small className="sub-title">Frontline Services Offered:</small>
                      <ul className="srv-list">
                        {(departmentServices[dept.name] || []).map((srv) => (
                          <li key={srv}>{srv}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="dept-footer-bar">
                    <small className="dept-disclaimer">
                      Official Citizen Charter standard of {town.name} Municipal Hall · Province of La Union.
                    </small>
                    <button
                      type="button"
                      className="btn-dept-feedback"
                      onClick={() => setIsSuggestionOpen(true)}
                    >
                      <HugeiconsIcon icon={Comment01Icon} /> Feedback for this Office
                    </button>
                  </div>
                </div>
              </details>
            );
          })}
        </div>
      </section>

      {/* 8. Local Places & Live Weather */}
      <section id="places" className="profile-section places-section">
        <div className="section-title-line">
          <span className="badge-tag">06 — Tourism &amp; Weather</span>
          <h2>Explore {town.name} &amp; Current Conditions</h2>
        </div>

        <div className="places-weather-grid">
          {/* Mapped Spots List */}
          <div className="places-column">
            <h3 className="sub-heading">Mapped Attractions ({places.length})</h3>
            <div className="places-list">
              {places.map((place, idx) => (
                <a
                  href={place.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  key={place.id}
                  className="place-item-card"
                >
                  <span className="place-num">{String(idx + 1).padStart(2, "0")}</span>
                  <div className="place-text">
                    <strong>{place.name}</strong>
                    <p>{place.address}</p>
                  </div>
                  <HugeiconsIcon icon={Location01Icon} className="place-icon" />
                </a>
              ))}
            </div>
          </div>

          {/* Live Weather Card */}
          <div className="weather-column">
            <h3 className="sub-heading">Live Climate &amp; Weather</h3>
            <WeatherPanel name={town.name} lat={town.lat} lng={town.lng} />
          </div>
        </div>
      </section>

      {/* 9. Local Emergency Directory */}
      <section id="contacts" className="profile-section contacts-section">
        <div className="section-title-line">
          <span className="badge-tag">07 — Essential Directory</span>
          <h2>{town.name} Emergency &amp; Official Hotlines</h2>
        </div>

        <div className="hotlines-grid">
          {municipalPhones[town.slug] && (
            <a href={`tel:${municipalPhones[town.slug].replace(/\D/g, "")}`} className="profile-hotline-card">
              <div className="hotline-icon">
                <HugeiconsIcon icon={Building03Icon} />
              </div>
              <div className="hotline-details">
                <small>{town.name} Municipal Hall</small>
                <strong>{municipalPhones[town.slug]}</strong>
                <span>Official Local Government Desk</span>
              </div>
              <span className="call-btn">Call</span>
            </a>
          )}

          <a
            href={`tel:${(mdrrmoPhones[town.slug] || "911").replace(/\D/g, "")}`}
            className="profile-hotline-card clean-priority"
          >
            <div className="hotline-icon">
              <HugeiconsIcon icon={Call02Icon} />
            </div>
            <div className="hotline-details">
              <small>{town.name} MDRRMO Emergency Hotline</small>
              <strong>{mdrrmoPhones[town.slug] || "911"}</strong>
              <span>24/7 Municipal Disaster &amp; Rescue</span>
            </div>
            <span className="call-btn">Call</span>
          </a>

          <a href="tel:911" className="profile-hotline-card">
            <div className="hotline-icon">
              <HugeiconsIcon icon={Call02Icon} />
            </div>
            <div className="hotline-details">
              <small>National Emergency Police/Fire</small>
              <strong>911</strong>
              <span>Philippine National Police</span>
            </div>
            <span className="call-btn">Call</span>
          </a>

          <a href="tel:09985611519" className="profile-hotline-card">
            <div className="hotline-icon">
              <HugeiconsIcon icon={Call02Icon} />
            </div>
            <div className="hotline-details">
              <small>La Union PDRRMO Hotline</small>
              <strong>0998 561 1519</strong>
              <span>Provincial Operations Center</span>
            </div>
            <span className="call-btn">Call</span>
          </a>
        </div>
      </section>

      {/* Citizen Suggestion Dialog Modal */}
      <SuggestionModal
        isOpen={isSuggestionOpen}
        onClose={() => setIsSuggestionOpen(false)}
        defaultDepartment={`Municipal Government of ${town.name}`}
        defaultService="Municipal Frontline Services"
      />

      <footer className="profile-footer-bar">
        <div className="profile-footer-inner">
          <Link href="/#municipalities" className="footer-back-link">
            ← Return to Provincial Overview
          </Link>
          <p>Better La Union · Open Civic Portal · Province of La Union, Philippines</p>
        </div>
      </footer>
    </main>
  );
}

function WeatherPanel({ name, lat, lng }: { name: string; lat: number; lng: number }) {
  const [weather, setWeather] = useState<any>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 7500);
    fetch(`/api/weather?lat=${lat}&lng=${lng}`, { signal: controller.signal })
      .then((r) => r.ok ? r.json() : Promise.reject(new Error("Weather unavailable")))
      .then((data) => active && !data.error && setWeather(data))
      .catch(() => {})
      .finally(() => window.clearTimeout(timeout));
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [lat, lng]);

  const current = weather?.current;
  const daily = weather?.daily;

  return (
    <div className="weather-card-modern">
      <header className="weather-card-head">
        <div>
          <h4>Current Conditions</h4>
          <p>{name}, La Union</p>
        </div>
        <HugeiconsIcon icon={CloudIcon} className="weather-head-icon" />
      </header>

      {current ? (
        <div className="weather-card-body">
          <div className="weather-main-row">
            <strong className="weather-temp">
              {Math.round(current.temperature_2m)}
              <small>°C</small>
            </strong>
            <div className="weather-condition-info">
              <span className="condition-label">{weatherLabel(current.weather_code)}</span>
              <span className="feels-like">Feels like {Math.round(current.apparent_temperature)}°C</span>
            </div>
          </div>

          <div className="weather-stats-row">
            <div className="weather-stat-chip">
              <small>High</small>
              <strong>{Math.round(daily?.temperature_2m_max?.[0] || current.temperature_2m)}°C</strong>
            </div>
            <div className="weather-stat-chip">
              <small>Low</small>
              <strong>{Math.round(daily?.temperature_2m_min?.[0] || current.temperature_2m)}°C</strong>
            </div>
            <div className="weather-stat-chip">
              <small>Humidity</small>
              <strong>{Math.round(current.relative_humidity_2m)}%</strong>
            </div>
          </div>

          <div className="weather-foot-row">
            <span>
              <HugeiconsIcon icon={WindPowerIcon} /> Wind {Math.round(current.wind_speed_10m)} km/h
            </span>
            <span>
              <HugeiconsIcon icon={DropletIcon} /> Rain chance {daily?.precipitation_probability_max?.[0] || 0}%
            </span>
          </div>
        </div>
      ) : (
        <div className="weather-loading-msg">Fetching live climate sensors for {name}…</div>
      )}
    </div>
  );
}

function weatherLabel(code: number) {
  if (code === 0) return "Clear skies";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Foggy & misty";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Showers";
  if (code <= 82) return "Heavy rain showers";
  return "Thunderstorms";
}

function fallbackPlaces(slug: string, town: string): Place[] {
  return (knownPlaces[slug] || []).map((name, index) => ({
    id: `curated-${slug}-${index}`,
    name,
    address: `${town}, La Union, Philippines`,
    mapsUrl: `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${name}, ${town}, La Union`)}`,
  }));
}

export default MunicipalityProfile;
