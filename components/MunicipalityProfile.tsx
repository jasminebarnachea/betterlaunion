"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  Building03Icon,
  Call02Icon,
  Location01Icon,
} from "@hugeicons/core-free-icons";
import { Building2, FileCheck2, FileText, Landmark, LayoutDashboard, Map, MapPinned, Palmtree, PanelLeftClose, PanelLeftOpen, Phone, ScrollText, UserStar, Users } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { MunicipalityDialog } from "@/components/ui/municipality-dialog";
import { Contact5 } from "@/components/ui/contact-5";
import { MunicipalHistoryTimeline } from "@/components/MunicipalHistoryTimeline";
import { CitizenCharterSection } from "@/components/citizen-charter";
import { Breadcrumb8 } from "@/components/ui/breadcrumb-08";
import { NavBar } from "@/components/ui/tubelight-navbar";
import { MiniMetricCard } from "@/components/ui/mini-metric-card";
import { WeatherWidget } from "@/components/ui/weather-widget";
import { municipalityFeatures } from "@/data/municipalities";
import { municipalProfileFallbacks } from "@/data/municipal-profile-fallbacks";
import { governmentUrl } from "@/data/municipal-officials";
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

const officialAttractionFallbacks: Record<string, Place[]> = {
  agoo: [
    {id:"agoo-basilica",name:"Basilica Minore of Our Lady of Charity",address:"Town Proper, Agoo, La Union",mapsUrl:"https://www.openstreetmap.org/search?query=Basilica%20Minore%20of%20Our%20Lady%20of%20Charity%2C%20Agoo%2C%20La%20Union"},
    {id:"agoo-eco-fun-world",name:"Agoo Eco-Fun World",address:"Barangay Sta. Rita, Agoo, La Union",mapsUrl:"https://www.openstreetmap.org/search?query=Agoo%20Eco-Fun%20World%2C%20Agoo%2C%20La%20Union"},
    {id:"agoo-museo-iloko",name:"Museo de Iloko",address:"Town Proper, MacArthur Highway, Agoo, La Union",mapsUrl:"https://www.openstreetmap.org/search?query=Museo%20de%20Iloko%2C%20Agoo%2C%20La%20Union"},
    {id:"agoo-lourdes-grotto",name:"Our Lady of Lourdes Grotto",address:"San Antonio, Agoo, La Union",mapsUrl:"https://www.openstreetmap.org/search?query=Our%20Lady%20of%20Lourdes%20Grotto%2C%20Agoo%2C%20La%20Union"},
    {id:"agoo-eagle-north",name:"Eagle of the North Park",address:"San Agustin East, Agoo, La Union",mapsUrl:"https://www.openstreetmap.org/search?query=Eagle%20of%20the%20North%20Park%2C%20Agoo%2C%20La%20Union"},
  ],
};

const cachedMunicipalities: Record<string, MunicipalProfileData> = municipalCache as Record<string, MunicipalProfileData>;

function officialIncomeBand(name: string, incomeClass: string) {
  const municipalityBands: Record<string, string> = {
    "1st": "₱200M+",
    "2nd": "₱160M–₱200M",
    "3rd": "₱130M–₱160M",
    "4th": "₱90M–₱130M",
    "5th": "Below ₱90M",
  };
  const cityBands: Record<string, string> = {
    "1st": "₱1.3B+",
    "2nd": "₱1B–₱1.3B",
    "3rd": "₱800M–₱1B",
    "4th": "₱500M–₱800M",
    "5th": "Below ₱500M",
  };
  return (name === "San Fernando City" ? cityBands : municipalityBands)[incomeClass] || "BLGF pending";
}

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

const municipalPhones: Record<string, string> = {
  agoo: "(072) 607-2184 / 521-2093",
  aringay: "(072) 607-1986",
  bacnotan: "(072) 607-4261 / 607-3573",
  bagulin: "0917 720 4356 / 0945 822 2003",
  balaoan: "(072) 607-0069",
  bangar: "(072) 607-2008",
  bauang: "(072) 705-1102 / 607-1721",
  burgos: "0927 042 7277 / 0908 457 7156",
  caba: "(072) 607-0312",
  luna: "(072) 794-5020",
  naguilian: "(072) 609-1266 / 609-1135",
  pugo: "0920 541 0478",
  rosario: "(072) 712-0806",
  "san-fernando-city": "(072) 888-6906",
  "san-gabriel": "(072) 687-0125 / 687-0015",
  "san-juan": "(072) 242-5650 / 607-4804",
  santol: "(072) 603-0154",
  "santo-tomas": "(072) 603-0589",
  sudipen: "(072) 607-3088",
  tubao: "(072) 687-0083",
};

const provincialEmergencyPhone = "0998 561 1519";

// Sidebar width/gap used both to render it and to decide, from the real
// measured gutter, whether it can dock without covering page content.
const pageNavSections = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "map", label: "Map & Boundary", icon: Map },
  { id: "heritage", label: "History & Heritage", icon: ScrollText },
  { id: "officials", label: "Local Officials", icon: Users },
  { id: "services", label: "Citizen's Charter", icon: FileCheck2 },
  { id: "contacts", label: "Emergency Contacts", icon: Phone },
];

const phoneHref = (value: string) => `tel:${value.split("/")[0].replace(/\D/g, "")}`;

const readableMunicipalText = (value: string) => value
  .replace(/&#0*38;|&amp;/gi, "&")
  .replace(/&#8217;|&rsquo;/gi, "’")
  .replace(/&#8220;|&ldquo;/gi, "“")
  .replace(/&#8221;|&rdquo;/gi, "”");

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

export function MunicipalityProfile({ slug }: { slug: string }) {
  const [selected, setSelected] = useState(slug);
  const [places, setPlaces] = useState<Place[]>([]);
  const [, setLoading] = useState(true);
  // Municipality profiles open with their page directory visible. Visitors
  // can still collapse it to reclaim the full content width.
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState(pageNavSections[0].id);

  const town = municipalityFeatures.find((m) => m.slug === selected) || municipalityFeatures[0];

  const [government, setGovernment] = useState<MunicipalProfileData>(
    cachedMunicipalities[town.slug] || { officials: [], ...municipalProfileFallbacks[town.slug] }
  );

  useEffect(() => {
    setSelected(slug);
  }, [slug]);

  useEffect(() => {
    const targets = pageNavSections
      .map(({ id }) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: "-15% 0px -70% 0px", threshold: 0 }
    );
    targets.forEach((el) => observer.observe(el));

    // The last section can be shorter than the viewport, so the page hits
    // its scroll limit before that section ever enters the tracking band
    // above. Once we're at the bottom of the document, force it active.
    const onScroll = () => {
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom) setActiveSection(pageNavSections[pageNavSections.length - 1].id);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [town.slug]);

  useEffect(() => {
    let stop = false;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 7500);
    setLoading(true);
    fetch(`/api/google-places?municipality=${encodeURIComponent(town.name)}&category=tourist%20attractions`, { signal: controller.signal })
      .then((r) => r.ok ? r.json() : Promise.reject(new Error("Places unavailable")))
      .then((x) => {
        if (stop) return;
        const live: Place[] = x.places || [];
        const official = officialAttractionFallbacks[town.slug] || [];
        // Keep the curated official title/address while enriching it with the
        // coordinates returned by the map provider. Previously the official
        // item won the duplicate check and discarded the live coordinates,
        // so clicking a destination could not focus it on the map.
        const mergedOfficial = official.map((place) => {
          const match = live.find((item) => item.name.toLowerCase() === place.name.toLowerCase());
          return match
            ? { ...place, lat: match.lat, lng: match.lng, mapsUrl: match.mapsUrl || place.mapsUrl }
            : place;
        });
        const officialNames = new Set(official.map((place) => place.name.toLowerCase()));
        const merged = [...mergedOfficial, ...live.filter((place) => !officialNames.has(place.name.toLowerCase()))];
        setPlaces(merged);
      })
      .catch(() => !stop && setPlaces(officialAttractionFallbacks[town.slug] || []))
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
    setSidebarOpen(true);
    window.history.replaceState(null, "", `/map?municipality=${slug}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const barangayList = government.barangays || [];
  const overviewProfile = readableMunicipalText(
    `${town.description} ${municipalProfileFallbacks[town.slug]?.profile || government.profile || ""}`
  );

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
  const officialMarqueeRoster = localRoster.length ? localRoster : [mayor, viceMayor];

  return (
    <main className={`municipality-profile-app${sidebarOpen ? " municipality-sidebar-open" : ""}`}>
      {/* On-page navigation sidebar — mirrors the Citizen's Charter directory
          layout and fills the idle side space on wide screens; collapses to
          an off-canvas drawer with a sliding transition on narrower ones. */}
      <div
        className={`municipality-side-nav-backdrop${sidebarOpen ? " open" : ""}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <motion.aside
        id="municipality-page-nav"
        className={`municipality-side-nav macos-municipality-sidebar${sidebarOpen ? " open" : " collapsed"}`}
        animate={{ width: sidebarOpen ? 260 : 0 }}
        transition={{ duration: .3, ease: "easeInOut" }}
        aria-label="On this page"
      >
        <div className={`macos-sidebar-controls${sidebarOpen ? " open" : ""}`}>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span
                className="macos-sidebar-title"
                initial={{ opacity: 0, scale: .8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: .8 }}
                transition={{ duration: .2 }}
              >
                <b>{town.name.charAt(0)}</b>
                <span><strong>{town.name}</strong><small>Municipality profile</small></span>
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence initial={false}>
          {sidebarOpen && (
            <motion.nav
              id="municipality-sidebar-links"
              initial={{ opacity: 0, filter: "blur(4px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, filter: "blur(4px)" }}
              transition={{ duration: .2, ease: "easeOut" }}
            >
              <p className="municipality-side-nav-label">On this page</p>
              {pageNavSections.map((section) => {
                const active = activeSection === section.id;
                const SectionIcon = section.icon;
                return (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className={active ? "active" : ""}
                    onClick={() => setActiveSection(section.id)}
                  >
                    <SectionIcon className="municipality-sidebar-item-icon" strokeWidth={1.5} />
                    <span className="nav-label">{section.label}</span>
                  </a>
                );
              })}
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.aside>

      <button
        type="button"
        className={`municipality-header-sidebar-toggle${sidebarOpen ? " open" : ""}`}
        onClick={() => setSidebarOpen((open) => !open)}
        aria-expanded={sidebarOpen}
        aria-controls="municipality-sidebar-links"
        aria-label={sidebarOpen ? "Close page navigation" : "Open page navigation"}
      >
        {sidebarOpen ? <PanelLeftClose /> : <PanelLeftOpen />}
      </button>

      {/* 1. Minimalist Sticky Header */}
      <header className="profile-sticky-nav">
        <div className="profile-nav-inner">
          <div className="profile-nav-brand">
            <BrandMark />
          </div>

          <NavBar
            className="profile-tubelight-navbar"
            items={[
              { name: "Municipalities", url: "/#municipalities", icon: MapPinned },
              { name: "Services", url: "/#services", icon: FileText },
              { name: "Government", url: "/government", icon: Landmark },
              { name: "Tourism", url: "/tourism", icon: Palmtree },
              { name: "Transparency", url: "/transparency", icon: Building2 },
            ]}
          />

          <div className="profile-nav-actions">
            <MunicipalityDialog
              className="profile-town-find"
              title="Find municipality"
              value={town}
              municipalities={municipalityFeatures}
              onChange={(next) => selectTown(next.slug)}
            />
          </div>
        </div>
      </header>

      {/* 2. Clean hero — headline, tagline, and key facts */}
      <section id="overview" className="profile-hero-modern-container">
        <div className="profile-hero-content-clean">
          <div className="hero-top-meta-row">
            <Breadcrumb8
              className="profile-breadcrumb-row"
              segments={[
                { label: "Municipalities of La Union", href: "/#municipalities" },
                { label: town.name, current: true },
              ]}
            />
            <div className="hero-badge-cluster">
              <span className="hero-district-pill">{town.district}</span>
              <span className="hero-class-pill">ARI {officialIncomeBand(town.name, town.incomeClass)}</span>
            </div>
          </div>

          <article className="municipality-feature-hero">
            <div className="municipality-feature-copy">
              <span className="hero-eyebrow-mono">{town.name === "San Fernando City" ? "City of San Fernando" : `Municipality of ${town.name}`}</span>
              <h1 className={`municipality-appstore-headline municipality-name-display${town.name.length > 13 ? " municipality-name-long" : town.name.length > 8 ? " municipality-name-medium" : ""}`}>
                <strong>{town.name}.</strong>
              </h1>
            </div>
            <div className="municipality-feature-overview">
              <span>Municipality overview</span>
              <p>{overviewProfile}</p>
              <p className="municipality-overview-context">
                {town.name} comprises {barangayList.length || town.barangayCount} barangays in La Union&apos;s {town.district.toLowerCase()}.
                Its {town.geography} setting shapes local livelihoods, settlement patterns, public infrastructure, and municipal services.
              </p>
            </div>
          </article>

          <div className="profile-hero-metrics-strip" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 10, overflow: "visible", padding: 0, border: 0, background: "transparent" }}>
            <MiniMetricCard kind="population" label="2024 Population" value={town.population.toLocaleString()} note="Official PSA POPCEN" />
            <MiniMetricCard kind="barangays" label="Total Barangays" value={String(barangayList.length || town.barangayCount)} note="Official PSA PSGC" />
            <MiniMetricCard kind="income" label="Average Annual Income" value={officialIncomeBand(town.name, town.incomeClass)} note="Official BLGF / R.A. 11964 income band" />
            <WeatherWidget city={town.name} latitude={town.lat} longitude={town.lng} compact />
          </div>
        </div>
      </section>

      {/* 3. Emergency fast-access strip */}
      <section className="profile-emergency-strip" aria-labelledby="emergency-strip-heading">
        <div className="emergency-strip-inner">
          <div className="emergency-strip-icon" aria-hidden="true">
            <HugeiconsIcon icon={Call02Icon} />
          </div>
          <div className="emergency-strip-copy">
            <span className="emergency-strip-label">Emergency Response Directory</span>
            <h3 id="emergency-strip-heading">Need urgent assistance in {town.name}?</h3>
            <p>Official local-government contact for {town.name}, with additional emergency lines below.</p>
          </div>
          <div className="emergency-strip-actions">
            <a
              href={municipalPhones[town.slug] ? phoneHref(municipalPhones[town.slug]) : "tel:911"}
              className="btn-emergency-call"
            >
              {municipalPhones[town.slug]
                ? `Call ${town.name} LGU (${municipalPhones[town.slug]})`
                : "Call National Emergency (911)"}
            </a>
            <a href="#contacts" className="btn-emergency-more">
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
          <p>Interactive municipal boundary reference with mapped places and optional 3D relief controls.</p>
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

      {/* Elected local officials — supplied grayscale, pause-on-hover marquee treatment. */}
      <section id="officials" className="profile-section leadership-section">
        <div className="municipal-officials-marquee-heading">
          <i><UserStar aria-hidden="true" /></i>
          <span className="badge-tag">04 — Elected Leadership</span>
          <h2>{town.name} Local Government Officials</h2>
          <p>Executive leadership and local council members serving {town.name}.</p>
        </div>
        <div className="municipal-officials-marquee-window">
          <div className="municipal-officials-marquee-track">
            {[...officialMarqueeRoster, ...officialMarqueeRoster].map((official, index) => (
              <article className="municipal-official-marquee-card" key={`${index}-${official.role}-${official.name}`} aria-hidden={index >= officialMarqueeRoster.length}>
                <div className="municipal-official-marquee-photo">
                  {official.photo ? <Image src={official.photo} alt={official.name} fill sizes="256px" /> : <span>{initials(official.name)}</span>}
                  <div><h3>{official.name}</h3><p>{official.role}</p></div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Official Citizen's Charter Directory */}
      <div id="services" className="profile-section">
        <CitizenCharterSection
          municipalitySlug={town.slug}
          showMunicipalitySelector={false}
        />
      </div>

      {/* Local Emergency Directory */}
      <Contact5
        id="contacts"
        badge="06 — Essential Directory"
        heading={`${town.name} Emergency & Official Hotlines`}
        description={`Verified local and provincial lines serving ${town.name} and the rest of La Union.`}
        contactMethods={[
          ...(municipalPhones[town.slug]
            ? [
                {
                  id: "municipal-hall",
                  label: town.name,
                  title: `${town.name} Municipal Hall`,
                  description: "Official local government desk for permits, records, and assistance.",
                  details: municipalPhones[town.slug],
                  href: phoneHref(municipalPhones[town.slug]),
                },
              ]
            : []),
          {
            id: "national-emergency",
            icon: <HugeiconsIcon icon={Call02Icon} />,
            title: "National Emergency Line",
            description: "Philippine National Police, fire, and ambulance dispatch.",
            details: "911",
            href: "tel:911",
          },
          {
            id: "pdrrmo",
            icon: <HugeiconsIcon icon={Call02Icon} />,
            title: "La Union PDRRMO",
            description: "Provincial operations center for disaster and rescue response.",
            details: provincialEmergencyPhone,
            href: phoneHref(provincialEmergencyPhone),
          },
        ]}
        footerText="Contact numbers are published by the Provincial Government of La Union and the local government unit. Call 911 first for life-threatening emergencies."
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


export default MunicipalityProfile;
