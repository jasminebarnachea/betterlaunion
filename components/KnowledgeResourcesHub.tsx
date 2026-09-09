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
      {collections.map((collection, collectionIndex) => <details className="knowledge-collection" key={collection.slug} open={Boolean(normalizedQuery)}>
        <summary>
          <span>{String(collectionIndex + 1).padStart(2, "0")}</span>
          <div><h3>{collection.title}</h3><p>{collection.description}</p></div>
          <b>{collection.groups.reduce((count, group) => count + group.items.length, 0)} documents <i>+</i></b>
        </summary>
        <div className="knowledge-collection-body">
          {collection.groups.map((group, groupIndex) => <section key={group.label || groupIndex}>
            {group.label && <h4>{group.label}</h4>}
            <div className="knowledge-resource-list">
              {group.items.map((resource) => <article key={resource.title}>
                <div className="knowledge-resource-head">
                  <HugeiconsIcon icon={File01Icon}/>
                  <div><h5>{resource.title}</h5><p>{resource.summary}</p></div>
                </div>
                {resource.documents && resource.documents.length > 0 ? (
                  <div className="knowledge-doc-table-wrap">
                    <table className="real-dataset-table knowledge-doc-table">
                      <thead>
                        <tr><th>Document</th><th>Date</th><th className="text-right">Size</th><th></th></tr>
                      </thead>
                      <tbody>
                        {resource.documents.map((doc) => <tr key={doc.href}>
                          <td>{doc.name}</td>
                          <td>{doc.date}</td>
                          <td className="text-right font-mono">{doc.size}</td>
                          <td className="text-right"><a href={doc.href} target="_blank" rel="noreferrer" className="knowledge-doc-download">Download <HugeiconsIcon icon={ArrowUpRight01Icon}/></a></td>
                        </tr>)}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <a href={resource.url} target="_blank" rel="noreferrer" className="knowledge-resource-link">Open official record <HugeiconsIcon icon={ArrowUpRight01Icon}/></a>
                )}
              </article>)}
            </div>
          </section>)}
        </div>
      </details>)}
      {!normalizedQuery && (
        <details className="knowledge-collection flood-control-resource-card">
          <summary>
            <span>08</span>
            <div>
              <h3>La Union Flood-Control Projects</h3>
              <p>Four major DPWH Region I flood-control and slope-protection works reported in March 2025, with verified budgets and barangay locations.</p>
            </div>
            <b>4 projects <i>+</i></b>
          </summary>
          <div className="knowledge-collection-body flood-resource-body">
            <div className="flood-resource-total">
              <span>Verified combined project value</span>
              <strong>₱226.8 million</strong>
              <p>This figure covers the four-project package documented by DPWH Region I; it is not presented as an all-time total for the province.</p>
            </div>
            <div className="flood-resource-project-grid">
              <article><b>₱138.7M</b><h4>Baroro River slope protection</h4><p>Bugbugcao and Pacpacac, San Gabriel</p></article>
              <article><b>₱49.5M</b><h4>Flood-control structure dike</h4><p>Caarusipan, San Juan</p></article>
              <article><b>₱23.6M</b><h4>Baroro River Control rehabilitation</h4><p>Sta. Rosa, San Juan</p></article>
              <article><b>₱15M</b><h4>Nagsabaran CIS slope protection</h4><p>Nagsabaran, San Juan</p></article>
            </div>
            <a href="https://www.pna.gov.ph/articles/1245345" target="_blank" rel="noreferrer" className="knowledge-resource-link flood-resource-source">
              Open DPWH Region I source report <HugeiconsIcon icon={ArrowUpRight01Icon}/>
            </a>
          </div>
        </details>
      )}
      {!collections.length && <div className="knowledge-empty"><b>No matching official record</b><p>Try a broader term such as budget, schools, tourism, health, or procurement.</p></div>}
    </div>
  </section>;
}
