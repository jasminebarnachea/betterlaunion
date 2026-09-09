"use client";

import { useMemo, useState } from "react";

type Milestone = { year: string; title: string; text: string };

const sentenceList = (text: string) =>
  text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map((item) => item.trim()).filter(Boolean) || [];

const compactText = (text: string, limit = 330) =>
  text.length <= limit ? text : `${text.slice(0, limit).replace(/\s+\S*$/, "").trim()}…`;

const milestoneTitle = (sentence: string) => {
  const value = sentence.toLowerCase();
  if (value.includes("founded") || value.includes("established") || value.includes("became a municipality"))
    return "Municipal foundation";
  if (value.includes("joined la union") || value.includes("province was created"))
    return "Becoming part of La Union";
  if (value.includes("renamed") || value.includes("name came") || value.includes("name is believed"))
    return "The name and local identity";
  if (value.includes("world war") || value.includes("occupation") || value.includes("resistance"))
    return "War, resistance, and resilience";
  if (value.includes("cityhood") || value.includes("became a city"))
    return "A new civic chapter";
  if (value.includes("church") || value.includes("shrine") || value.includes("mission"))
    return "Faith and built heritage";
  return "A defining local milestone";
};

function buildMilestones(name: string, history: string, today: string): Milestone[] {
  const sentences = sentenceList(history);
  const dated: Milestone[] = [];
  const usedYears = new Set<string>();
  const usedSentences = new Set<string>();

  sentences.forEach((sentence) => {
    const years = sentence.match(/\b(?:15|16|17|18|19|20)\d{2}(?:[–-]\d{2,4})?\b/g) || [];
    const uniqueYears = years.filter((year) => !usedYears.has(year));
    const sentenceKey = sentence.toLowerCase();

    if (uniqueYears.length && !usedSentences.has(sentenceKey)) {
      uniqueYears.forEach((year) => usedYears.add(year));
      usedSentences.add(sentenceKey);
      dated.push({
        year: uniqueYears.join(" · "),
        title: milestoneTitle(sentence),
        text: compactText(sentence, 190),
      });
    }
  });

  const milestones: Milestone[] = [];
  const originText =
    sentences.find((sentence) => !/(?:15|16|17|18|19|20)\d{2}/.test(sentence)) || sentences[0] || history;
  milestones.push({ year: "Origins", title: `The beginnings of ${name}`, text: compactText(originText, 190) });
  milestones.push(...dated.slice(0, 4));

  if (milestones.length < 3 && sentences[1]) {
    milestones.push({
      year: "Heritage",
      title: "Community identity takes shape",
      text: compactText(sentences[1], 190),
    });
  }

  const presentText =
    name.toLowerCase() === "bacnotan"
      ? "Bacnotan is a northern La Union transit, education, and research center, home to DMMMSU, NARTDI, coastal communities, and the historic Centennial Tree."
      : compactText(today, 175);

  milestones.push({ year: "Today", title: `${name} in the present`, text: presentText });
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
  const [active, setActive] = useState(0);

  return (
    <div className="brylim-timeline-container">
      <header className="brylim-timeline-header">
        <span className="brylim-eyebrow">Heritage &amp; History</span>
        <span className="brylim-meta-count">{milestones.length} chapters</span>
      </header>

      <div className="brylim-timeline-track">
        {milestones.map((item, index) => (
          <article
            key={`${item.year}-${index}`}
            className={`brylim-timeline-entry ${active === index ? "active" : ""}`}
            onClick={() => setActive(index)}
            onMouseEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setActive(index);
              }
            }}
          >
            <div className="brylim-line-col">
              <span className="brylim-node-dot" />
              {index < milestones.length - 1 ? <span className="brylim-vertical-stem" aria-hidden /> : null}
            </div>

            <div className="brylim-content-row">
              <div className="brylim-title-side">
                <h3 className="brylim-entry-title">{item.title}</h3>
                <p className="brylim-entry-desc">{item.text}</p>
              </div>
              <div className="brylim-meta-side">
                <span className="brylim-meta-location">{name}, La Union</span>
                <span className="brylim-meta-year">{item.year}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default MunicipalHistoryTimeline;
