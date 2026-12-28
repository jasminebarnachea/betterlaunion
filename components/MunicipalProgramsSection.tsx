import Link from "next/link";
import type { CSSProperties } from "react";
import {
  ArrowUpRight,
  Building2,
  FileText,
  HandCoins,
  Landmark,
  Vote,
} from "lucide-react";
import enrichment from "@/data/la-union-enrichment.json";

type Bloc = { surname: string; members: number; via: string; topPosition: string };
type ElectionOfficial = {
  name: string;
  ballotName: string;
  party: string;
  votes: number;
  personId: string;
  blocs: Bloc[];
};
type DistrictInfo = {
  label: string;
  representative: string;
  memberCode: string;
  billsUrl: string;
  billCount: number;
  pageUrl: string;
  offices: string[];
  headline: { fy2026_gaa_php: number; fy2027_nep_php: number; fy2027_hgab3_php: number };
};
type AssistanceProgram = { key: string; title: string; detail: string; source: string };
type ProvincialProgram = { key: string; title: string; office: string; detail: string; source: string };
type Bill = { ref: string; title: string; author: string; congress: number };
type BudgetProject = {
  title: string;
  department: string;
  amountPhp: number;
  fiscalYear: number;
  lineCount: number;
};
type MunicipalityEnrichment = {
  name: string;
  district: string | null;
  districtInfo: DistrictInfo | null;
  election2025: {
    mayor: ElectionOfficial | null;
    viceMayor: ElectionOfficial | null;
    councilors: ElectionOfficial[];
  } | null;
  assistancePrograms: AssistanceProgram[];
  provincialPrograms: ProvincialProgram[];
  congressionalBills: Bill[];
  budgetProjects2026: BudgetProject[];
};

const data = enrichment as unknown as {
  generatedAt: string;
  sources: Record<string, string>;
  repBillStats: Record<string, { authored: number; sponsored: number }>;
  municipalities: Record<string, MunicipalityEnrichment>;
};

const peso = (n: number) =>
  n >= 1_000_000_000
    ? `₱${(n / 1_000_000_000).toFixed(2)}B`
    : n >= 1_000_000
      ? `₱${(n / 1_000_000).toFixed(1)}M`
      : `₱${n.toLocaleString()}`;

const titleCase = (s: string) =>
  s
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.replace(/(^|[-'’])([a-zñ])/, (_, p, c) => p + c.toUpperCase()))
    .join(" ");

const deptShort = (d: string) =>
  d
    .replace(/^Department of /, "Dep. of ")
    .replace(/^State Universities and Colleges/, "SUCs")
    .replace(/ \(.*?\)$/, "");

/* Inline styles: this project ships no Tailwind, so utilities are expressed directly. */
const mono: CSSProperties = { fontFamily: "var(--font-mono,'Allo',monospace)", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em" };
const labelRow: CSSProperties = { display: "flex", alignItems: "center", gap: 8, ...mono, fontSize: 11, color: "var(--cb-muted)", margin: "0 0 12px" };
const gridCards: CSSProperties = { display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))" };
const card: CSSProperties = { borderRadius: 16, border: "1px solid var(--cb-line)", background: "var(--cb-glass-2)", padding: 16 };
const chip: CSSProperties = { borderRadius: 8, border: "1px solid var(--cb-line-2)", padding: "2px 6px" };

function OfficialBadge({ official }: { official: ElectionOfficial }) {
  const bloc = official.blocs?.[0];
  return (
    <div style={card}>
      <p style={{ margin: 0, fontSize: 14, fontWeight: 600, lineHeight: 1.35, color: "var(--cb-text)" }}>
        {titleCase(official.name)}
      </p>
      <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, ...mono, fontSize: 10, color: "var(--cb-muted)" }}>
        <span style={chip}>{official.party}</span>
        <span>{official.votes.toLocaleString()} votes</span>
        {bloc && (
          <span style={chip} title={`${bloc.surname} bloc · ${bloc.members} elected members province-wide`}>
            {bloc.surname} bloc
          </span>
        )}
      </div>
    </div>
  );
}

export function MunicipalProgramsSection({ slug }: { slug: string }) {
  const m = data.municipalities[slug];
  if (!m) return null;
  const district = m.districtInfo;
  const election = m.election2025;

  return (
    <section id="programs" className="profile-section municipality-pane">
      <div className="section-title-line">
        <span className="badge-tag">06 — Programs &amp; Assistance</span>
        <h2>Assistance, Budgets &amp; Congressional Records</h2>
        <p>
          Verified 2025 election officials, Citizen&apos;s Charter assistance programs,
          provincial aid, congressional bills, and national budget projects for{" "}
          {m.name} — sourced from BetterGov Dynasties, the BetterGov Budget API, and
          Open Congress records.
        </p>
      </div>

      {/* District representative + DPWH district budget */}
      {district && (
        <div style={{ ...card, display: "grid", gap: 16, marginBottom: 24, gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))" }}>
          <div>
            <div style={labelRow}>
              <Landmark size={14} aria-hidden="true" />
              {district.label} · Congressional Representative
            </div>
            <p style={{ margin: "4px 0 0", fontSize: 18, fontWeight: 700, color: "var(--cb-text)" }}>
              {titleCase(district.representative)}
            </p>
            <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--cb-muted)" }}>
              Member code {district.memberCode} · {district.offices.join(", ")} ·{" "}
              {data.repBillStats[district.memberCode]?.sponsored ?? district.billCount} bills
              sponsored or co-authored (19th–20th Congress)
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16, ...mono, fontSize: 12, color: "var(--cb-text)" }}>
              <span>
                <span style={{ ...mono, display: "block", fontSize: 10, color: "var(--cb-muted)" }}>GAA FY2026</span>
                <strong>{peso(district.headline.fy2026_gaa_php)}</strong>
              </span>
              <span>
                <span style={{ ...mono, display: "block", fontSize: 10, color: "var(--cb-muted)" }}>NEP 2027</span>
                <strong>{peso(district.headline.fy2027_nep_php)}</strong>
              </span>
              <span>
                <span style={{ ...mono, display: "block", fontSize: 10, color: "var(--cb-muted)" }}>House bill</span>
                <strong>{peso(district.headline.fy2027_hgab3_php)}</strong>
              </span>
            </div>
            <a
              href={district.pageUrl}
              target="_blank"
              rel="noreferrer"
              style={{ display: "inline-flex", alignItems: "center", gap: 4, ...mono, fontSize: 11, fontWeight: 600, color: "var(--cb-text)", textDecoration: "underline", textUnderlineOffset: 4 }}
            >
              BetterGov district budget <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {/* Election-verified officials */}
      {election && (
        <div style={{ marginBottom: 24 }}>
          <div style={labelRow}>
            <Vote size={14} aria-hidden="true" />
            2025 Election Winners — BetterGov Dynasties / Open Halalan
          </div>
          <div style={gridCards}>
            {election.mayor && <OfficialBadge official={election.mayor} />}
            {election.viceMayor && <OfficialBadge official={election.viceMayor} />}
            {election.councilors.map((c) => (
              <OfficialBadge key={c.personId} official={c} />
            ))}
          </div>
        </div>
      )}

      {/* Assistance programs */}
      <div style={{ marginBottom: 24 }}>
        <div style={labelRow}>
          <HandCoins size={14} aria-hidden="true" />
          Assistance Programs
        </div>
        {m.assistancePrograms.length > 0 ? (
          <div style={gridCards}>
            {m.assistancePrograms.map((p) => (
              <div key={p.key} style={card}>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "var(--cb-text)" }}>{p.title}</p>
                <p style={{ margin: "4px 0 0", fontSize: 12, lineHeight: 1.55, color: "var(--cb-muted)" }}>{p.detail}</p>
                <p style={{ margin: "8px 0 0", ...mono, fontSize: 10, color: "var(--cb-muted)" }}>
                  {p.source}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ ...card, margin: 0, borderStyle: "dashed", fontSize: 12, color: "var(--cb-muted)" }}>
            No municipality-specific Citizen&apos;s Charter assistance table was published for{" "}
            {m.name}; the provincial programs below still apply.
          </p>
        )}
        <div style={{ ...gridCards, marginTop: 12 }}>
          {m.provincialPrograms.map((p) => (
            <div key={p.key} style={{ ...card, background: "var(--cb-well)" }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "var(--cb-text)" }}>{p.title}</p>
              <p style={{ margin: "2px 0 0", ...mono, fontSize: 10, color: "var(--cb-muted)" }}>
                {p.office}
              </p>
              <p style={{ margin: "4px 0 0", fontSize: 12, lineHeight: 1.55, color: "var(--cb-muted)" }}>{p.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Congressional bills */}
      {m.congressionalBills.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div style={labelRow}>
            <FileText size={14} aria-hidden="true" />
            Congressional Bills Naming {m.name} (20th Congress)
          </div>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
            {m.congressionalBills.map((b) => (
              <li key={b.ref} style={{ ...card, display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 16px" }}>
                <span style={{ ...chip, marginTop: 2, flex: "none", fontFamily: "var(--font-mono,'Allo',monospace)", fontSize: 11, fontWeight: 600, color: "var(--cb-text)" }}>
                  {b.ref}
                </span>
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 500, lineHeight: 1.4, color: "var(--cb-text)" }}>{b.title}</p>
                  <p style={{ margin: "2px 0 0", ...mono, fontSize: 10, color: "var(--cb-muted)" }}>
                    {b.author} · Congress {b.congress}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* National budget projects */}
      {m.budgetProjects2026.length > 0 && (
        <div>
          <div style={labelRow}>
            <Building2 size={14} aria-hidden="true" />
            National Budget Projects in {m.name} (GAA)
          </div>
          <div style={{ ...card, padding: 0, overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--cb-line)", background: "var(--cb-well)", ...mono, fontSize: 10 }}>
                  <th style={{ padding: "10px 16px", fontWeight: 600, color: "var(--cb-muted)" }}>Project</th>
                  <th style={{ padding: "10px 16px", fontWeight: 600, color: "var(--cb-muted)" }}>Agency</th>
                  <th style={{ padding: "10px 16px", fontWeight: 600, color: "var(--cb-muted)", textAlign: "right" }}>FY{m.budgetProjects2026[0]?.fiscalYear}</th>
                </tr>
              </thead>
              <tbody>
                {m.budgetProjects2026.map((p, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid var(--cb-line)" }}>
                    <td style={{ padding: "10px 16px", fontWeight: 500, color: "var(--cb-text)" }}>{p.title}</td>
                    <td style={{ padding: "10px 16px", color: "var(--cb-muted)" }}>{deptShort(p.department)}</td>
                    <td style={{ padding: "10px 16px", textAlign: "right", fontFamily: "var(--font-mono,'Allo',monospace)", fontWeight: 600, color: "var(--cb-text)" }}>
                      {peso(p.amountPhp)}
                      <span style={{ marginLeft: 4, fontSize: 10, fontWeight: 400, color: "var(--cb-muted)" }}>
                        FY{p.fiscalYear}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ margin: "8px 0 0", ...mono, fontSize: 10, color: "var(--cb-muted)", textTransform: "none", letterSpacing: 0 }}>
            Source: BetterGov Budget API (budget.bettergov.ph) GAA program records naming{" "}
            {m.name}, La Union. Amounts are enacted national appropriations, not LGU budgets.{" "}
            <Link href="https://budget.bettergov.ph/" style={{ textDecoration: "underline" }} target="_blank" rel="noreferrer">
              budget.bettergov.ph
            </Link>
          </p>
        </div>
      )}
    </section>
  );
}

export default MunicipalProgramsSection;
