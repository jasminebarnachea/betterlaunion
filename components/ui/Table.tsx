import type * as React from "react";

function cx(...values: Array<string | undefined | false>): string {
  return values.filter(Boolean).join(" ");
}

export function Table({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"table"> & { variant?: "default" | "card" }) {
  return (
    <div className="data-table-container" data-variant={variant}>
      <table className={cx("data-table", className)} {...props} />
    </div>
  );
}

export function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead className={cx("data-table-header", className)} {...props} />;
}

export function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody className={cx("data-table-body", className)} {...props} />;
}

export function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return <tfoot className={cx("data-table-footer", className)} {...props} />;
}

export function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return <tr className={cx("data-table-row", className)} {...props} />;
}

export function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return <th className={cx("data-table-head", className)} {...props} />;
}

export function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return <td className={cx("data-table-cell", className)} {...props} />;
}

export function TableBadge({
  tone = "default",
  children,
}: {
  tone?: "success" | "warning" | "destructive" | "default";
  children: React.ReactNode;
}) {
  return (
    <span className={`data-table-badge data-table-badge-${tone}`}>
      <span className="data-table-badge-dot" aria-hidden="true" />
      {children}
    </span>
  );
}

export default Table;
