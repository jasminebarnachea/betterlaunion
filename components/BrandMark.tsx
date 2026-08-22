import Link from "next/link";

export function BrandMark({ href = "/" }: { href?: string } = {}) {
  return (
    <Link className="brand-minimal" href={href} aria-label="Better La Union home">
      <span className="brand-emblem" aria-hidden="true">
        <span className="emblem-bar bar-1" />
        <span className="emblem-bar bar-2" />
        <span className="emblem-bar bar-3" />
      </span>
      <span className="brand-text">
        <strong className="brand-title">Better La Union</strong>
        <span className="brand-subtitle">Civic &amp; Tourism Portal</span>
      </span>
    </Link>
  );
}

export default BrandMark;
