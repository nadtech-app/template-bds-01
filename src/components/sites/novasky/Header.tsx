"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { site } from "@/lib/content";

export default function Header() {
  const [open, setOpen] = useState(false);
  return <header className="site-header">
    <div className="header-inner">
      <button className="menu-toggle" aria-label="Mở menu" onClick={() => setOpen(true)}><Menu /></button>
      <Link className="brand" href="/" aria-label="NOVASKY"><img src={site.logo} alt="NOVASKY" /></Link>
      <nav className="desktop-nav" aria-label="Điều hướng chính"><ul>{site.menu.filter((item) => item.label).map((item) => <li key={item.href} className="nav-item"><Link href={item.href}>{item.label}{item.children.length > 0 && <ChevronDown size={14} />}</Link>{item.children.length > 0 && <ul className="subnav">{item.children.map((child) => <li key={child.href}><Link href={child.href}>{child.label}</Link></li>)}</ul>}</li>)}</ul></nav>
      <Link className="search-link" aria-label="Tìm kiếm" href="/?s="><Search size={20} /></Link>
    </div>
    <div className={`mobile-overlay ${open ? "is-open" : ""}`} onClick={() => setOpen(false)}>
      <nav className="mobile-nav" aria-label="Menu di động" onClick={(event) => event.stopPropagation()}>
        <button className="close-menu" aria-label="Đóng menu" onClick={() => setOpen(false)}><X /></button>
        {site.menu.filter((item) => item.label).map((item) => <div className="mobile-nav-item" key={item.href}><Link href={item.href} onClick={() => setOpen(false)}>{item.label}</Link>{item.children.map((child) => <Link className="mobile-subnav" href={child.href} key={child.href} onClick={() => setOpen(false)}>{child.label}</Link>)}</div>)}
      </nav>
    </div>
  </header>;
}
