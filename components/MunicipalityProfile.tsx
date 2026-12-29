"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import Image from "next/image";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Call02Icon } from "@hugeicons/core-free-icons";
import { FileCheck2, Landmark, LayoutDashboard, Map, Phone, ScrollText, UserStar, Users } from "lucide-react";
import { CORBEL_STYLE, Logo, RiseTitle } from "@/components/corbel-ui";
import LiquidGlassContourNavigation, { type ContourItem } from "@/components/ui/liquid-glass-contour-navigation";
import { MunicipalityDialog } from "@/components/ui/municipality-dialog";
import { Contact5 } from "@/components/ui/contact-5";
import { MunicipalHistoryTimeline } from "@/components/MunicipalHistoryTimeline";
import { CitizenCharterSection } from "@/components/citizen-charter";
import { MunicipalProgramsSection } from "@/components/MunicipalProgramsSection";
import { Breadcrumb8 } from "@/components/ui/breadcrumb-08";
import { MiniMetricCard } from "@/components/ui/mini-metric-card";
import { WeatherWidget } from "@/components/ui/weather-widget";
import { municipalityFeatures, type MunicipalityFeature } from "@/data/municipalities";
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

const officialAttractionFallbacks: Record<string, Place[]> = {
  agoo: [
    {id:"agoo-basilica",name:"Basilica Minore of Our Lady of Charity",address:"Town Proper, Agoo, La Union",lat:16.3230020,lng:120.3677129,mapsUrl:"https://www.openstreetmap.org/search?query=Basilica%20Minore%20of%20Our%20Lady%20of%20Charity%2C%20Agoo%2C%20La%20Union"},
    {id:"agoo-eco-fun-world",name:"Agoo Eco-Fun World",address:"Barangay Sta. Rita, Agoo, La Union",mapsUrl:"https://www.openstreetmap.org/search?query=Agoo%20Eco-Fun%20World%2C%20Agoo%2C%20La%20Union"},
    {id:"agoo-museo-iloko",name:"Museo de Iloko",address:"Town Proper, MacArthur Highway, Agoo, La Union",lat:16.3233292,lng:120.3667954,mapsUrl:"https://www.openstreetmap.org/search?query=Museo%20de%20Iloko%2C%20Agoo%2C%20La%20Union"},
    {id:"agoo-lourdes-grotto",name:"Our Lady of Lourdes Grotto",address:"San Antonio, Agoo, La Union",mapsUrl:"https://www.openstreetmap.org/search?query=Our%20Lady%20of%20Lourdes%20Grotto%2C%20Agoo%2C%20La%20Union"},
    {id:"agoo-eagle-north",name:"Eagle of the North Park",address:"San Agustin East, Agoo, La Union",lat:16.3299547,lng:120.3680353,mapsUrl:"https://www.openstreetmap.org/search?query=Eagle%20of%20the%20North%20Park%2C%20Agoo%2C%20La%20Union"},
  ],
};

// Every municipality gets at least its flagship attraction plus the town
// proper as mapped spots; Agoo keeps its hand-verified coordinates.
function attractionFallbacks(town: MunicipalityFeature): Place[] {
  const curated = officialAttractionFallbacks[town.slug];
  if (curated) return curated;
  const osmt = (query: string) => `https://www.openstreetmap.org/search?query=${encodeURIComponent(query)}`;
  return [
    {
      id: `${town.slug}-featured`,
      name: town.featured,
      address: `${town.name}, La Union`,
      lat: town.lat,
      lng: town.lng,
      mapsUrl: osmt(`${town.featured}, ${town.name}, La Union`),
    },
    {
      id: `${town.slug}-poblacion`,
      name: `${town.name} Poblacion`,
      address: `Poblacion, ${town.name}, La Union`,
      lat: town.lat,
      lng: town.lng,
      mapsUrl: osmt(`Poblacion, ${town.name}, La Union`),
    },
  ];
}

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

// Bottom dock destinations in page order, with the overview as the landing section.
// Labels stay short: the liquid glass contour dome is roundest around brief labels.
const pageNavSections = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "map", label: "Map", icon: Map },
  { id: "heritage", label: "History", icon: ScrollText },
  { id: "officials", label: "Officials", icon: Users },
  { id: "services", label: "Charter", icon: FileCheck2 },
  { id: "programs", label: "Programs", icon: Landmark },
  { id: "contacts", label: "Contacts", icon: Phone },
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
  const [activeSection, setActiveSection] = useState(pageNavSections[0].id);
  const scrollRef = useRef<HTMLDivElement>(null);

  const resetPaneScroll = useCallback(() => {
    const pane = scrollRef.current;
    if (pane && pane.scrollHeight > pane.clientHeight + 4) {
      pane.scrollTo({ top: 0 });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, []);

  const town = municipalityFeatures.find((m) => m.slug === selected) || municipalityFeatures[0];
  // Official seals hosted on launion.gov.ph; San Fernando City is filed as "sfc".
  const sealFile = town.slug === "san-fernando-city" ? "sfc" : town.slug;

  const [government, setGovernment] = useState<MunicipalProfileData>(
    cachedMunicipalities[town.slug] || { officials: [], ...municipalProfileFallbacks[town.slug] }
  );

  useEffect(() => {
    setSelected(slug);
  }, [slug]);

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.slice(1);
      if (pageNavSections.some((section) => section.id === hash)) {
        setActiveSection(hash);
        resetPaneScroll();
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [resetPaneScroll]);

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
        const official = attractionFallbacks(town);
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
      .catch(() => !stop && setPlaces(attractionFallbacks(town)))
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

  const scrollToSection = useCallback((id: string) => {
    setActiveSection(id);
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${id}`);
    resetPaneScroll();
  }, [resetPaneScroll]);

  const scrollToTop = useCallback(() => {
    setActiveSection(pageNavSections[0].id);
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    resetPaneScroll();
  }, [resetPaneScroll]);

  const glassNavItems: ContourItem[] = pageNavSections.map((section) => {
    const Icon = section.icon;
    return { id: section.id, label: section.label, href: `#${section.id}`, icon: <Icon aria-hidden="true" /> };
  });

  const handleGlassNavigate = useCallback((item: ContourItem, event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToSection(item.id);
  }, [scrollToSection]);


  return (
    <MotionConfig reducedMotion="user">
    <main className="cb cb-shell municipality-profile-app municipality-bottom-nav-page">
      <style>{CORBEL_STYLE}</style>
      <div className="cb-mesh" aria-hidden="true"><i /><i /><i /></div>

      <div className="cb-col">
        {/* Corbel top bar: identity, primary pill tabs, town switcher. */}
        <motion.header
          className="cb-topbar"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <button type="button" onClick={scrollToTop} className="cb-brand" aria-label={`${town.name}: overview`}>
            <span className="cb-brand-mark cb-brand-mark-seal">
              <img src={`/images/municipality-logos/${sealFile}.png`} alt="" />
            </span>
            <span className="cb-brand-text">
              <b className="cb-brand-name">{town.name}</b>
              <small className="cb-brand-sub">La Union · {town.district}</small>
            </span>
          </button>
          <div className="cb-actions">
            <MunicipalityDialog
              className="corbel-town-switcher"
              title="Find municipality"
              value={town}
              municipalities={municipalityFeatures}
              onChange={(next) => selectTown(next.slug)}
            />
          </div>
        </motion.header>

        {/* Scrollable content pane (internal scroll on desktop, page scroll on mobile). */}
        <div ref={scrollRef} className="cb-pane-scroll cb-scroll">
          <div className="cb-content">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={activeSection}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
      {activeSection === "overview" && (<>
      {/* Overview is the first dock destination and the profile's landing view. */}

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
              <MunicipalityDialog
                className="profile-hero-town-switcher"
                title="Find municipality"
                value={town}
                municipalities={municipalityFeatures}
                onChange={(next) => selectTown(next.slug)}
              />
            </div>
          </div>

          <article className="municipality-feature-hero">
            <div className="municipality-feature-copy">
              <span className="hero-eyebrow-mono">{town.name === "San Fernando City" ? "City of San Fernando" : `Municipality of ${town.name}`}</span>
              <RiseTitle text={`${town.name}.`} />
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
      </>)}

      {activeSection === "map" && (
      <section id="map" className="profile-section map-section municipality-pane">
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
      )}

      {/* 5. History & Heritage Profile */}
      {activeSection === "heritage" && (
      <section id="heritage" className="profile-section narrative-section municipality-pane">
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
      )}

      {/* Elected local officials — monochrome, pause-on-hover marquee treatment. */}
      {activeSection === "officials" && (
      <section id="officials" className="profile-section leadership-section municipality-pane">
        <div className="municipal-officials-marquee-heading">
          <i><UserStar aria-hidden="true" /></i>
          <span className="badge-tag">04 — Elected Leadership</span>
          <h2>{town.name} Local Government Officials</h2>
          <p>Executive leadership and local council members serving {town.name}.</p>
          <p className="mt-1 font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
            2025 election-verified names, parties, and vote totals are listed under{" "}
            <a href="#programs" className="underline underline-offset-4">Programs &amp; Assistance</a>.
          </p>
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
      )}

      {/* 7. Official Citizen's Charter Directory */}
      {activeSection === "services" && (
      <div id="services" className="profile-section municipality-pane">
        <CitizenCharterSection
          municipalitySlug={town.slug}
          showMunicipalitySelector={false}
          className="municipality-charter-flush"
        />
      </div>
      )}

      {/* 6. Assistance programs, election records, and budget data */}
      {activeSection === "programs" && <MunicipalProgramsSection slug={town.slug} />}

      {/* Local Emergency Directory */}
      {activeSection === "contacts" && (
      <Contact5
        id="contacts"
        className="municipality-pane contact5-pane"
        badge="07 — Essential Directory"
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
      )}
        </motion.div>
      </AnimatePresence>

      {/* Sticky section nav: floats above content while scrolling, then settles
          directly on top of the footer instead of overlapping it. */}
      <div className="municipality-glass-dock">
        <LiquidGlassContourNavigation
          items={glassNavItems}
          activeId={activeSection}
          label="Municipality profile sections"
          accent="#171717"
          onNavigate={handleGlassNavigate}
        />
      </div>

      <footer className="profile-footer-bar">
        <div className="profile-footer-inner cbf">
          <div className="cbf-brand">
            <span className="cbf-mark" aria-hidden="true"><Logo size={15} /></span>
            <span className="cbf-id">
              <b>Better La Union</b>
              <small>Open Civic Portal</small>
            </span>
          </div>
          <nav className="cbf-links" aria-label="Civic portal links">
            <Link href="/#municipalities">Municipalities</Link>
            <Link href="/province">Provincial Government</Link>
            <Link href="/official-directory">Official Directory</Link>
          </nav>
          <Link href="/#municipalities" className="footer-back-link cbf-back">
            ← Provincial Overview
          </Link>
        </div>
        <p className="cbf-copy">
          Province of La Union, Philippines · © {new Date().getFullYear()} Better La Union. Civic information for residents.
        </p>
      </footer>

          </div>
        </div>
      </div>

    </main>
    </MotionConfig>
  );
}


export default MunicipalityProfile;
