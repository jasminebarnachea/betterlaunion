import Link from "next/link";
import { HomeIcon } from "lucide-react";

export type BreadcrumbSegment = {
  label: string;
  href?: string;
  current?: boolean;
  onClick?: () => void;
};

export function Breadcrumb8({
  segments,
  homeHref = "/",
  className = "",
}: {
  segments: readonly BreadcrumbSegment[];
  homeHref?: string;
  className?: string;
}) {
  return (
    <nav className={`pill-breadcrumb ${className}`} aria-label="Breadcrumb">
      <ol>
        <li>
          <Link href={homeHref} className="pill-breadcrumb-home" aria-label="Home">
            <HomeIcon />
          </Link>
        </li>
        {segments.map((segment) => (
          <li key={segment.label}>
            <span className="pill-breadcrumb-separator" aria-hidden="true">/</span>
            {segment.current ? (
              <span className="pill-breadcrumb-current" aria-current="page">{segment.label}</span>
            ) : segment.onClick ? (
              <button type="button" onClick={segment.onClick}>{segment.label}</button>
            ) : (
              <Link href={segment.href || "#"}>{segment.label}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default Breadcrumb8;
