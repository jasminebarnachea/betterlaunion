import Link from "next/link";
import {BrandMark} from "@/components/BrandMark";
import {LaUnionHistoryTimeline} from "@/components/LaUnionHistoryTimeline";

export const metadata={title:"History of La Union | ELYU",description:"An accessible, interactive chronology of the Province of La Union."};

export default function HistoryPage(){return <main className="history-page">
  <header><BrandMark href="/"/><nav><Link href="/province">Province</Link><Link href="/government">Government</Link><Link href="/statistics">Statistics</Link><Link href="/map">Map</Link></nav><Link className="history-back" href="/province">Province profile →</Link></header>
  <LaUnionHistoryTimeline/>
</main>}
