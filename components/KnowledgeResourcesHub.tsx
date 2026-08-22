"use client";

import { useMemo, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon, File01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { knowledgeResourceCollections, knowledgeResourceCount } from "@/data/knowledge-resources";

export function KnowledgeResourcesHub() {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const collections = useMemo(() => knowledgeResourceCollections.map((collection) => ({
    ...collection,
    groups: collection.groups.map((group) => ({
      ...group,
      items: group.items.filter((resource) =>
        !normalizedQuery || `${resource.title} ${resource.summary} ${collection.title}`.toLowerCase().includes(normalizedQuery)
      )
    })).filter((group) => group.items.length)
  })).filter((collection) => collection.groups.length), [normalizedQuery]);

  const visibleCount = collections.reduce(
    (total, collection) => total + collection.groups.reduce((count, group) => count + group.items.length, 0),
    0
  );

  return <section className="knowledge-hub" id="knowledge-resources">
    <header className="knowledge-hub-intro">
      <div>
        <span>Legislative Information System Search (LISearch)</span>
        <h2>Search official provincial records</h2>
        <p>The Legislative Information Search provides free public access to Sangguniang Panlalawigan legislative information. This directory also brings together disclosure, procurement, planning, profile, and library resources published by the Province of La Union.</p>
      </div>
      <div className="knowledge-hub-count"><b>{knowledgeResourceCount}</b><small>official resources indexed</small></div>
    </header>

    <label className="knowledge-search">
      <HugeiconsIcon icon={Search01Icon}/>
      <input aria-label="Search official provincial resources" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search budgets, plans, directories, reports…" />
      <b>{visibleCount} results</b>
    </label>

    <div className="knowledge-collection-list">
      {collections.map((collection, collectionIndex) => <details className="knowledge-collection" key={collection.slug} open={Boolean(normalizedQuery) || collectionIndex === 0}>
        <summary>
          <span>{String(collectionIndex + 1).padStart(2, "0")}</span>
          <div><h3>{collection.title}</h3><p>{collection.description}</p></div>
          <b>{collection.groups.reduce((count, group) => count + group.items.length, 0)} documents <i>+</i></b>
        </summary>
        <div className="knowledge-collection-body">
          {collection.groups.map((group, groupIndex) => <section key={group.label || groupIndex}>
            {group.label && <h4>{group.label}</h4>}
            <div className="knowledge-resource-grid">
              {group.items.map((resource) => <article key={resource.title}>
                <HugeiconsIcon icon={File01Icon}/>
                <div><h5>{resource.title}</h5><p>{resource.summary}</p></div>
                <a href={resource.url} target="_blank" rel="noreferrer">Open official record <HugeiconsIcon icon={ArrowUpRight01Icon}/></a>
              </article>)}
            </div>
          </section>)}
        </div>
      </details>)}
      {!collections.length && <div className="knowledge-empty"><b>No matching official record</b><p>Try a broader term such as budget, schools, tourism, health, or procurement.</p></div>}
    </div>
  </section>;
}
