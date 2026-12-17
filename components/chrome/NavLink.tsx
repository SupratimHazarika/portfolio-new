'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { AnchorHTMLAttributes } from 'react';

export const navItems = [
  { id: 'home', label: 'Home' }, { id: 'experience', label: 'Experience' }, { id: 'projects', label: 'Projects' },
  { id: 'ai', label: 'Applied AI' }, { id: 'open-source', label: 'Open source' }, { id: 'contact', label: 'Contact' },
];

/** In-page anchor on the home page (so Lenis can glide), normal navigation from a case study. */
export default function NavLink({ id, children, ...rest }: { id: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const home = usePathname() === '/';
  return home ? <a href={`#${id}`} {...rest}>{children}</a> : <Link href={id === 'home' ? '/' : `/#${id}`} {...rest}>{children}</Link>;
}
