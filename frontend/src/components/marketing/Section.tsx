import type { ReactNode } from "react";

export function Section({
  eyebrow,
  title,
  description,
  children,
  id,
}: {
  eyebrow?: string;
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className="mx-auto max-w-7xl px-6 py-20 sm:py-24">
      {(eyebrow || title || description) && (
        <div className="mx-auto mb-12 max-w-2xl text-center">
          {eyebrow && (
            <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-white/60 px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--gradient-brand)" }} />
              {eyebrow}
            </div>
          )}
          {title && <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>}
          {description && <p className="mt-3 text-pretty text-muted-foreground">{description}</p>}
        </div>
      )}
      {children}
    </section>
  );
}
