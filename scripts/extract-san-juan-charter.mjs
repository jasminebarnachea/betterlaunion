import { writeFile } from "node:fs/promises";

const endpoint = "http://sanjuanlaunion.gov.ph/wp-json/wp/v2/pages";
const output = new URL("../data/citizen-charters/san-juan.txt", import.meta.url);

function decode(value) {
  return value
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&#8217;|&rsquo;/gi, "’")
    .replace(/&#8216;|&lsquo;/gi, "‘")
    .replace(/&#8220;|&ldquo;/gi, "“")
    .replace(/&#8221;|&rdquo;/gi, "”")
    .replace(/&#8211;|&ndash;/gi, "–")
    .replace(/&#8212;|&mdash;/gi, "—")
    .replace(/&#038;|&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#039;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)));
}

function text(value) {
  return decode(
    value
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<(?:br|\/p|\/div|\/li|\/h[1-6])[^>]*>/gi, " ")
      .replace(/<li[^>]*>/gi, " • ")
      .replace(/<[^>]+>/g, " ")
  ).replace(/\s+/g, " ").trim();
}

function tableRows(table) {
  return [...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
    .map((row) => [...row[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((cell) => text(cell[1])))
    .filter((row) => row.length);
}

function serviceText(page, pageIndex, pageCount) {
  const tables = [...page.content.rendered.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)]
    .map((match) => tableRows(match[1]));
  const metadata = { office: "Not stated", classification: "Not stated", transaction: "Not stated", who: "Not stated" };
  const requirements = [];
  const steps = [];

  for (const rows of tables) {
    const contents = rows.flat().join(" ").toLowerCase();
    if (contents.includes("office or division")) {
      for (const row of rows) {
        const label = (row[0] || "").toLowerCase();
        if (label.includes("office or division")) metadata.office = row[1] || metadata.office;
        else if (label.includes("classification")) metadata.classification = row[1] || metadata.classification;
        else if (label.includes("type of transaction")) metadata.transaction = row[1] || metadata.transaction;
        else if (label.includes("who may avail")) metadata.who = row[1] || metadata.who;
      }
    }
    if (contents.includes("checklist of requirements") && contents.includes("where to secure")) {
      for (const row of rows.slice(1)) {
        if (row[0] && !/checklist of requirements/i.test(row[0])) requirements.push([row[0], row[1] || "Not separately stated"]);
      }
    }
    if (contents.includes("client step") && contents.includes("agency action")) {
      for (const row of rows.slice(1)) {
        if (!row.some(Boolean) || /total processing time/i.test(row.join(" "))) continue;
        steps.push({
          client: row[0] || "No separate client action stated.",
          agency: row[1] || "No separate agency action stated.",
          fee: row[2] || "Not separately stated",
          time: row[3] || "Not separately stated",
          person: row[4] || "Not separately stated",
        });
      }
    }
  }

  const title = text(page.title.rendered);
  const requirementText = requirements.map(([requirement, source], index) => `${index + 1}. ${requirement}\n${source}`).join("\n");
  const stepText = steps.map((step, index) => `${index + 1}. ${step.client}\n${index + 1}. ${step.agency} ${step.fee} ${step.time} ${step.person}`).join("\n");
  return `-- ${pageIndex + 1} of ${pageCount} --\n\n${title}\nOffice or Division: ${metadata.office}\nClassification: ${metadata.classification}\nType of Transaction: ${metadata.transaction}\nWho may avail: ${metadata.who}\nCHECKLIST OF REQUIREMENTS WHERE TO SECURE\n${requirementText}\nCLIENT STEPS\nAGENCY ACTIONS\nFEES TO BE PAID\nPROCESSING TIME\nPERSON RESPONSIBLE\n${stepText}\nTOTAL`;
}

const pages = [];
for (let pageNumber = 1; pageNumber <= 5; pageNumber += 1) {
  const url = `${endpoint}?per_page=100&page=${pageNumber}&_fields=link,title,content`;
  const response = await fetch(url);
  if (response.status === 400) break;
  if (!response.ok) throw new Error(`San Juan official API returned ${response.status}`);
  const batch = await response.json();
  pages.push(...batch);
  if (batch.length < 100) break;
}

const services = pages
  .filter((page) => /Office(?:\s|&nbsp;)+(?:or|of)(?:\s|&nbsp;)+Division/i.test(page.content.rendered) && /CLIENTS?\s*STEPS/i.test(page.content.rendered))
  .sort((left, right) => left.link.localeCompare(right.link));

if (!services.length) throw new Error("No official San Juan Citizen’s Charter service tables were found.");
await writeFile(output, `${services.map((page, index) => serviceText(page, index, services.length)).join("\n\n")}\n`, "utf8");
console.log(`Extracted ${services.length} official San Juan Citizen’s Charter services.`);
