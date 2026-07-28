"use client";
import Link from "next/link";
import {Menu,Search,X} from "lucide-react";
import {useState} from "react";
import {QuotePopup} from "./QuotePopup";
export function Header(){
  const [open,setOpen]=useState(false);
  return <header className="header"><a className="skip" href="#content">Skip to content</a><div className="nav shell">
    <Link href="/" className="brand"><img src="/ppm-logo.png" alt="PPM Zambia"/></Link>
    <nav className={open?"navlinks open":"navlinks"} aria-label="Main navigation">
      <Link href="/products/">Products</Link><Link href="/applications/">Applications</Link><Link href="/about/">About</Link><Link href="/contact/">Contact</Link>
      <Link href="/products/" aria-label="Search catalogue"><Search size={19}/></Link><QuotePopup/>
    </nav>
    <button className="menu" onClick={()=>setOpen(!open)} aria-label={open?"Close menu":"Open menu"}>{open?<X/>:<Menu/>}</button>
  </div></header>
}
