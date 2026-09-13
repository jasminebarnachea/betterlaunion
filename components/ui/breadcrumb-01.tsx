import Link from "next/link";

export type Breadcrumb1Segment = {
  label: string;
  href?: string;
  current?: boolean;
};

export function Breadcrumb1({
  segments,
  className = "",
}: {
  segments: readonly Breadcrumb1Segment[];
  className?: string;
}) {
  return (
    <nav className={`breadcrumb-01 ${className}`} aria-label="Citizen's Charter provenance">
      <ol>
        {segments.map((segment, index) => (
          <li key={`${segment.label}-${index}`}>
            {segment.href && !segment.current ? (
              <Link href={segment.href}>{segment.label}</Link>
            ) : (
              <span aria-current={segment.current ? "page" : undefined}>{segment.label}</span>
            )}
            {index < segments.length - 1 && <i aria-hidden="true">/</i>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default Breadcrumb1;
