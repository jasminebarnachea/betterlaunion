import Link from "next/link";

export function BrandMark({ href = "/" }: { href?: string } = {}) {
  return (
    <Link className="brand-minimal" href={href} aria-label="Better La Union home">
      <img
        className="brand-emblem-image"
        src="/images/branding/better-la-union-mark.svg"
        alt=""
        aria-hidden="true"
      />
      <span className="brand-text">
        <strong className="brand-title"><span>Better</span> La Union</strong>
        <span className="brand-subtitle">Surfing Capital of the North</span>
      </span>
    </Link>
  );
}

export default BrandMark;
