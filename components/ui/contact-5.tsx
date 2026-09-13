import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ContactMethod {
  id: string;
  icon?: ReactNode;
  label?: string;
  title: string;
  description: string;
  details: string;
  href?: string;
}

export interface Contact5Props {
  id?: string;
  className?: string;
  badge?: string;
  heading: string;
  description?: string;
  contactMethods: ContactMethod[];
  footerText?: string;
}

export function Contact5({
  id,
  className,
  badge,
  heading,
  description,
  contactMethods,
  footerText,
}: Contact5Props) {
  const columns = Math.min(Math.max(contactMethods.length, 1), 4);

  return (
    <section id={id} className={cn("contact5-section", className)}>
      <div className="contact5-container">
        <div className="contact5-heading-block">
          {badge && <span className="contact5-badge">{badge}</span>}
          <h2 className="contact5-title">{heading}</h2>
          {description && <p className="contact5-description">{description}</p>}
        </div>

        <div className="contact5-grid" style={{ ["--contact5-columns" as string]: columns }}>
          {contactMethods.map((method, index) => {
            const Tag = method.href ? "a" : "div";
            return (
              <Tag
                key={method.id}
                href={method.href}
                className={cn(
                  "contact5-card",
                  index % 2 === 1 && "contact5-card-alt",
                  method.href && "contact5-card-link"
                )}
              >
                <div className={cn("contact5-mark", method.label && "contact5-mark-label")}>
                  {method.label ?? method.icon}
                </div>
                <h3 className="contact5-card-title">{method.title}</h3>
                <p className="contact5-card-description">{method.description}</p>
                <p className="contact5-card-details">{method.details}</p>
              </Tag>
            );
          })}
        </div>

        {footerText && (
          <div className="contact5-footer">
            <p>{footerText}</p>
          </div>
        )}
      </div>
    </section>
  );
}

export default Contact5;
