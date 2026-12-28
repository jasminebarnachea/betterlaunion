"use client";

import { useMemo } from "react";
import { Timeline, type TimelineEvent } from "@/components/ui/motion-timeline";

const sentenceList = (text: string) =>
  text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map((item) => item.trim()).filter(Boolean) || [];

const compactText = (text: string, limit = 240) =>
  text.length <= limit ? text : `${text.slice(0, limit).replace(/\s+\S*$/, "").trim()}…`;

const milestoneTitle = (sentence: string) => {
  const value = sentence.toLowerCase();
  if (value.includes("founded") || value.includes("established") || value.includes("became a municipality"))
    return "Municipal foundation";
  if (value.includes("joined la union") || value.includes("founding towns") || value.includes("province was created") || value.includes("part of la union"))
    return "Becoming part of La Union";
  if (value.includes("renamed") || value.includes("name came") || value.includes("name is believed") || value.includes("name originated") || value.includes("name \""))
    return "The name and local identity";
  if (value.includes("world war") || value.includes("occupation") || value.includes("resistance"))
    return "War, resistance, and resilience";
  if (value.includes("cityhood") || value.includes("became a city"))
    return "A new civic chapter";
  if (value.includes("church") || value.includes("shrine") || value.includes("mission") || value.includes("patron saint"))
    return "Faith and built heritage";
  if (value.includes("barangay") || value.includes("sitio") || value.includes("settlement") || value.includes("pueblo") || value.includes("township"))
    return "From settlement to town";
  if (value.includes("world war") || value.includes("japanese") || value.includes("occupation") || value.includes("resistance"))
    return "War, resistance, and resilience";
  if (value.includes("martial law") || value.includes("people power") || value.includes("edsa"))
    return "A turbulent national era";
  if (value.includes("agriculture") || value.includes("farm") || value.includes("rice") || value.includes("fishing") || value.includes("aquaculture") || value.includes("livelihood"))
    return "Livelihood and landscape";
  if (value.includes("festival") || value.includes("fiesta") || value.includes("celebration") || value.includes("tradition"))
    return "Festivals and identity";
  if (value.includes("beach") || value.includes("falls") || value.includes("river") || value.includes("mountain") || value.includes("island") || value.includes("tourism") || value.includes("surf"))
    return "Land, sea, and attractions";
  if (value.includes("school") || value.includes("education") || value.includes("university") || value.includes("college"))
    return "Education and institutions";
  if (value.includes("road") || value.includes("highway") || value.includes("infrastructure") || value.includes("trade"))
    return "Routes, trade, and connection";
  return "A defining local milestone";
};

const YEAR_RE = /\b(?:15|16|17|18|19|20)\d{2}\b|\b(?:17|18|19|20)\d0s\b/g;

const matchYear = (raw: string) =>
  /s$/i.test(raw) ? parseInt(raw.slice(0, 4), 10) + 5 : parseInt(raw, 10);

// Sentences that name an era without a four-digit year still get a card;
// the year shown is the era's conventional midpoint. Order matters: the
// first matching hint wins, so specific wars precede generic regimes.
const ERA_HINTS: [RegExp, number][] = [
  [/world war ii|wwii|japanese occupation/i, 1945],
  [/world war i|first world war/i, 1918],
  [/spanish.?american war/i, 1898],
  [/post-?war|postwar|liberation/i, 1946],
  [/martial law/i, 1975],
  [/people power|edsa/i, 1986],
  [/american (?:colonial|era|period|rule|occupation|regime)/i, 1900],
  [/spanish (?:colonial|era|period|rule|regime)/i, 1800],
  [/priest|friar|missionar|church|parish|religious order|evangeliz|augustinian|franciscan/i, 1800],
  [/pre-?spanish|precolonial|pre-colonial|lore|legend|chieftain|datu|oral tradition/i, 1600],
];

// "19th century" → 1850, "20th century" → 1950, etc.
const centuryYear = (raw: string) => {
  const n = parseInt(raw, 10);
  return n >= 15 && n <= 21 ? (n - 1) * 100 + 50 : null;
};

const TRAILING_STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "been", "being", "before", "being",
  "by", "for", "from", "in", "including", "into", "is", "of", "on", "that",
  "the", "to", "under", "was", "were", "which", "who", "with",
]);

const cleanClause = (text: string) => {
  const words = text.trim().split(/\s+/);
  while (words.length > 4) {
    const last = words[words.length - 1].toLowerCase().replace(/[^a-z]/g, "");
    if (!TRAILING_STOPWORDS.has(last)) break;
    words.pop();
  }
  const joined = words.join(" ").replace(/[\s,;:.\-–—]+$/g, "").trim();
  return joined.replace(/^[a-z]/, (c) => c.toUpperCase());
};

/**
 * Split a sentence into one clause per year it mentions, so a card dated
 * 1850 only carries the text that actually belongs to 1850.
 */
function yearClauses(sentence: string): { year: number; clause: string; inferred: boolean }[] {
  const matches = [...sentence.matchAll(YEAR_RE)];
  const result = matches
    .map((match, index) => {
      const year = matchYear(match[0]);
      const start = index === 0 ? 0 : matches[index - 1].index! + matches[index - 1][0].length;
      // The clause runs up to the next year's position (or the sentence end),
      // so it never swallows another year's digits; trailing stopwords like
      // "in" left dangling before the next year are trimmed by cleanClause.
      const end = index + 1 < matches.length ? matches[index + 1].index! : sentence.length;
      const clause = cleanClause(sentence.slice(start, end));
      return { year, clause, inferred: false };
    })
    .filter((item) => item.clause.length > 12);
  if (result.length) return result;
  const century = sentence.match(/(\d{1,2})(?:st|nd|rd|th) century/i);
  const centuryHit = century ? centuryYear(century[1]) : null;
  if (centuryHit !== null) {
    const clause = cleanClause(sentence);
    return clause.length > 12 ? [{ year: centuryHit, clause, inferred: true }] : [];
  }
  const era = ERA_HINTS.find(([pattern]) => pattern.test(sentence));
  if (!era) return [];
  const clause = cleanClause(sentence);
  return clause.length > 12 ? [{ year: era[1], clause, inferred: true }] : [];
}

type Milestone = { year: number; title: string; text: string; inferred?: boolean; undated?: boolean };

const MAX_HISTORY_CARDS = 6;

// First whole sentences of a text, up to `limit` chars — never cuts mid-sentence.
const sentenceBounded = (text: string, limit: number) => {
  const sentences = sentenceList(text);
  let out = "";
  for (const sentence of sentences) {
    const next = out ? `${out} ${sentence}` : sentence;
    if (out && next.length > limit) break;
    out = next;
  }
  return out || text;
};

function buildMilestones(name: string, history: string, today: string): Milestone[] {
  const sentences = sentenceList(history);
  const entries: Milestone[] = [];
  const seen = new Set<string>();

  sentences.forEach((sentence) => {
    const clauses = yearClauses(sentence);
    if (!clauses.length) {
      const text = compactText(sentence);
      const key = `u|${text.toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        entries.push({ year: 0, title: milestoneTitle(sentence), text, inferred: true, undated: true });
      }
      return;
    }
    clauses.forEach(({ year, clause, inferred }) => {
      const key = `${year}|${clause.toLowerCase()}`;
      if (seen.has(key)) return;
      seen.add(key);
      entries.push({ year, title: milestoneTitle(clause), text: compactText(clause), inferred });
    });
  });

  // Place undated sentences at the nearest dated year — preferring the next
  // one in reading order, since the text builds toward it.
  const dated = entries.filter((entry) => !entry.undated);
  const position = new Map(entries.map((entry, index) => [entry, index]));
  const fallbackYear = dated[0]?.year ?? new Date().getUTCFullYear();
  entries.forEach((entry) => {
    if (!entry.undated) return;
    const at = position.get(entry)!;
    const next = dated.find((d) => position.get(d)! > at);
    const prev = [...dated].reverse().find((d) => position.get(d)! < at);
    entry.year = next?.year ?? prev?.year ?? fallbackYear;
  });

  const ordered = entries
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => a.entry.year - b.entry.year || a.index - b.index)
    .map(({ entry }) => entry);
  if (ordered[0]?.undated) ordered[0].title = `The beginnings of ${name}`;

  // Cap at MAX_HISTORY_CARDS with strictly unique years — when two entries
  // resolve to the same year, the first in reading order wins so no two
  // cards ever share a year.
  const picked: Milestone[] = [];
  const usedYears = new Set<number>();
  for (const entry of ordered) {
    if (picked.length >= MAX_HISTORY_CARDS) break;
    if (usedYears.has(entry.year)) continue;
    usedYears.add(entry.year);
    picked.push(entry);
  }

  const milestones = picked.map(({ year, title, text }) => ({
    year,
    title,
    text,
  }));

  const presentText =
    name.toLowerCase() === "bacnotan"
      ? "Bacnotan is a northern La Union transit, education, and research center, home to DMMMSU, NARTDI, coastal communities, and the historic Centennial Tree."
      : sentenceBounded(today, 300);

  milestones.push({
    year: new Date().getUTCFullYear(),
    title: `${name} in the present`,
    text: presentText,
  });
  return milestones;
}

export function MunicipalHistoryTimeline({
  name,
  history,
  today,
}: {
  name: string;
  history: string;
  today: string;
}) {
  const milestones = useMemo(() => buildMilestones(name, history, today), [name, history, today]);
  // Long profiles can't fit inside one card without dwarfing the stage, so
  // the card carries a sentence-bounded summary and the complete text is
  // shown in full underneath the timeline.
  const showFullToday = today.trim().length > 400;

  const events = useMemo<TimelineEvent[]>(
    () =>
      milestones.map((item, index) => ({
        id: `heritage-${index}-${item.year}`,
        // Origins share the earliest year but sit in January so they order
        // before the dated events of that same year (placed in July).
        date: new Date(Date.UTC(item.year, index === 0 && item.title.startsWith("The beginnings") ? 0 : 6, 1)),
        title: item.title,
        mediaClassName: "tl-media-text",
        media: (
          <div className="mht-media">
            <p className="mht-text">
              {item.text}
            </p>
          </div>
        ),
        meta: <span>{name}, La Union</span>,
      })),
    [milestones, name]
  );

  if (events.length < 2) {
    return (
      <div className="mht-fallback">
        {compactText(`${history} ${today}`, 600)}
      </div>
    );
  }

  return (
    <div className="mht-wrap">
      <Timeline
        events={events}
        height={560}
        itemWidth={380}
        formatYear={(date) => String(date.getUTCFullYear())}
        formatDate={(date) => String(date.getUTCFullYear())}
        aria-label={`${name} heritage timeline`}
        labels={{ label: "Heritage timeline", hint: "Drag or use the arrow keys to move through the years." }}
      />
      {showFullToday && (
        <div className="mht-present">
          <span className="mht-present-label">{name} today</span>
          <p className="mht-present-text">{today}</p>
        </div>
      )}
    </div>
  );
}

export default MunicipalHistoryTimeline;
