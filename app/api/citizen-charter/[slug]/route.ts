import { readFile } from "node:fs/promises";
import path from "node:path";

import { lguCharterSources } from "@/data/official-lgu-charters";

type CachedCharter = {
  text: string;
  pages: number;
  documentCount: number;
};

const documentCache = new Map<string, CachedCharter>();

export async function GET(_request: Request, context: RouteContext<"/api/citizen-charter/[slug]">) {
  const { slug } = await context.params;
  const source = lguCharterSources[slug];
  if (!source) return Response.json({ error: "Unknown La Union local government unit." }, { status: 404 });
  if (!source.documents.length) {
    return Response.json(
      { error: source.note || "No complete Citizen’s Charter from a qualifying official LGU source is available." },
      { status: 404 }
    );
  }

  try {
    let extracted = documentCache.get(slug);
    if (!extracted) {
      const parts = await Promise.all(source.documents.map(async (document) => {
        const textPath = path.join(process.cwd(), "data", "citizen-charters", document.textFile);
        const text = await readFile(textPath, "utf8");
        return `\n\nOFFICIAL DOCUMENT: ${document.title}\n\n${text}`;
      }));
      const text = parts.join("\n\n");
      const pageMarkers = text.match(/--\s*\d+\s+of\s+\d+\s*--/gi) || [];
      extracted = { text, pages: pageMarkers.length, documentCount: source.documents.length };
      documentCache.set(slug, extracted);
    }
    return Response.json({
      municipality: source.municipality,
      title: source.documents.length === 1 ? source.documents[0].title : `${source.municipality} Citizen’s Charter collection`,
      website: source.website?.replace(/^https?:\/\//, "").replace(/\/$/, "") || "Official provincial directory",
      status: source.status,
      note: source.note,
      ...extracted,
    });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? `Official charter text could not be loaded: ${error.message}` : "Official charter text could not be loaded." },
      { status: 502 }
    );
  }
}
