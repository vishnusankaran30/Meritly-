"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SIDEBAR_NAV, TAB_NAV } from "./nav";

const useIsActive = () => {
  const pathname = usePathname();
  return (href: string) => pathname === href || pathname.startsWith(`${href}/`);
};

export function SidebarLinks() {
  const isActive = useIsActive();
  return (
    <ul className="flex flex-col gap-1">
      {SIDEBAR_NAV.map(({ href, label, Icon }) => (
        <li key={href}>
          <Link
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className="flex min-h-11 items-center gap-3 rounded-control px-3 text-sm hover:bg-tint aria-[current=page]:bg-tint aria-[current=page]:font-semibold"
          >
            <Icon />
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function TabLinks() {
  const isActive = useIsActive();
  return (
    <ul className="grid grid-cols-4">
      {TAB_NAV.map(({ href, label, Icon }) => (
        <li key={href}>
          <Link
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs text-muted aria-[current=page]:font-semibold aria-[current=page]:text-primary"
          >
            <Icon />
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
