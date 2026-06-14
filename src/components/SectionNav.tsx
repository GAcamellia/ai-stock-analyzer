"use client";

import { useEffect, useMemo, useState } from "react";

type SectionItem = {
  href: string;
  label: string;
};

export default function SectionNav({
  title,
  items,
}: {
  title: string;
  items: SectionItem[];
}) {
  const sectionIds = useMemo(
    () =>
      items
        .map((item) => item.href.replace(/^#/, ""))
        .filter((id) => id.length > 0),
    [items]
  );
  const [activeHref, setActiveHref] = useState(items[0]?.href ?? "");

  useEffect(() => {
    if (items.length === 0) {
      return;
    }

    const syncFromHash = () => {
      const hash = window.location.hash;
      if (items.some((item) => item.href === hash)) {
        setActiveHref(hash);
      }
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);

    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);

    if (sections.length === 0) {
      return () => {
        window.removeEventListener("hashchange", syncFromHash);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => right.intersectionRatio - left.intersectionRatio);

        if (visibleEntries.length === 0) {
          return;
        }

        const nextId = visibleEntries[0].target.getAttribute("id");
        if (nextId) {
          setActiveHref(`#${nextId}`);
        }
      },
      {
        rootMargin: "-18% 0px -55% 0px",
        threshold: [0.2, 0.35, 0.5, 0.7],
      }
    );

    sections.forEach((section) => observer.observe(section));

    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      observer.disconnect();
    };
  }, [items, sectionIds]);

  const activeItem = items.find((item) => item.href === activeHref) ?? items[0];

  return (
    <aside className="hidden xl:block">
      <div className="sticky top-8 rounded-2xl border border-terminal-border bg-[#07111f] p-4">
        <p className="text-xs uppercase tracking-[0.18em] text-terminal-muted">{title}</p>
        <p className="mt-2 text-sm font-medium text-terminal-text">{activeItem?.label}</p>
        <nav className="mt-4 space-y-2">
          {items.map((item) => (
            <a
              aria-current={item.href === activeHref ? "location" : undefined}
              className={[
                "block rounded-xl px-3 py-2 text-sm transition",
                item.href === activeHref
                  ? "bg-terminal-accent/12 text-terminal-text shadow-[inset_0_0_0_1px_rgba(106,227,255,0.18)]"
                  : "text-terminal-muted hover:bg-terminal-accent/10 hover:text-terminal-text",
              ].join(" ")}
              href={item.href}
              key={item.href}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </aside>
  );
}
