import { ArrowUpRight, BookmarkSimple, MapPin } from "@phosphor-icons/react";
import type { Municipality } from "@/data/municipalities";

type Props = {
  municipality: Municipality;
  index: number;
  active: boolean;
  compact?: boolean;
  onSelect: () => void;
};

export function MunicipalityCard({ municipality, index, active, compact, onSelect }: Props) {
  return (
    <button
      className={`place-card palette-coast ${active ? "active" : ""} ${compact ? "compact" : ""}`}
      onClick={onSelect}
      aria-label={`View ${municipality.name}`}
    >
      <span className="place-card-art" />
      <span className="place-card-shade" />
      <span className="place-card-number">{String(index + 1).padStart(2, "0")}</span>
      <span className="save-button" aria-hidden="true"><BookmarkSimple size={18} weight="fill" /></span>
      <span className="place-card-copy">
        <small><MapPin size={13} weight="fill" /> {municipality.slug==="san-fernando-city"?"City":"Municipality"} · La Union</small>
        <strong>{municipality.name}</strong>
        <em>{municipality.featured}</em>
      </span>
      <span className="card-arrow"><ArrowUpRight size={18} /></span>
    </button>
  );
}
