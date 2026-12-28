import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { PDFParse } from 'pdf-parse';

const jobs = [
  ['tmp/citizen-charters/balaoan-2021.pdf','data/citizen-charters/balaoan.txt','Balaoan Citizen’s Charter 2021'],
  ['tmp/citizen-charters/bagulin-2026.pdf','data/citizen-charters/bagulin.txt','Bagulin Citizen’s Charter 2026'],
  ['tmp/citizen-charters/rosario-2023.pdf','data/citizen-charters/rosario.txt','Rosario Citizen’s Charter 2023'],
];
for (const letter of ['A','B','C','D','E','F']) {
  jobs.push([`tmp/citizen-charters/bangar-Citizens-Charter-${letter}.pdf`,`data/citizen-charters/bangar-${letter.toLowerCase()}.txt`,`Bangar Citizen’s Charter ${letter}`]);
}
const burgosDir='tmp/citizen-charters/burgos';
const outDir='data/citizen-charters/burgos';
await mkdir(outDir,{recursive:true});
for (const file of await readdir(burgosDir)) {
  if (file.endsWith('.pdf')) jobs.push([`${burgosDir}/${file}`,`${outDir}/${file.replace(/\.pdf$/i,'')}.txt`,file.replace(/\.pdf$/i,'').replace(/-/g,' ')]);
}
for (const [input,output,title] of jobs) {
  const started=Date.now();
  const parser=new PDFParse({data:await readFile(input)});
  const result=await parser.getText();
  await parser.destroy();
  const text=result.text
    .replace(/\r/g,'\n')
    .replace(/[ \t]+\n/g,'\n')
    .replace(/\n{3,}/g,'\n\n');
  await writeFile(output,`OFFICIAL DOCUMENT: ${title}\n\n${text}`,'utf8');
  console.log(`${input} -> ${output} pages=${result.total} chars=${text.length} ms=${Date.now()-started}`);
}
