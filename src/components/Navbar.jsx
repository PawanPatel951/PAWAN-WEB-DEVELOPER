import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { FiMenu, FiX } from "react-icons/fi";

const navItems = [
  { name: "Home", href: "#home" },
  { name: "About me", href: "#about" },
  { name: "Work", href: "#projects" },
  { name: "Services", href: "#services" },
  { name: "Skills", href: "#skills" },
  { name: "Certificates", href: "#certificates" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#home");
  const root = useRef(null);
  const panel = useRef(null);
  const toggle = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        let current = "#home";
        for (const { href } of [...navItems, { href: "#contact" }]) {
          const el = document.getElementById(href.slice(1));
          if (el && el.getBoundingClientRect().top <= 130) current = href;
        }
        if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) current = "#contact";
        setActive(current);
        frame = 0;
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const gesture = (e) => { if (!panel.current?.contains(e.target)) close(); };
    const outside = (e) => { if (!root.current?.contains(e.target)) close(); };
    const key = (e) => { if (e.key === "Escape") { close(); toggle.current?.focus(); } };
    const resize = () => { if (window.innerWidth >= 1024) close(); };
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("touchmove", gesture, { passive: true });
    window.addEventListener("wheel", gesture, { passive: true });
    document.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", key);
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("scroll", close);
      window.removeEventListener("touchmove", gesture);
      window.removeEventListener("wheel", gesture);
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", resize);
    };
  }, [open]);

  const navigate = (href) => { setActive(href); setOpen(false); };

  return (
    <header ref={root} className="sticky top-0 z-[100] w-full bg-transparent px-4 py-4 sm:py-5">
      <div className="relative mx-auto flex w-full max-w-[820px] items-center justify-between gap-3 rounded-full bg-[#0f172a] py-2 pl-5 pr-2 text-white shadow-[0_5px_20px_rgba(15,23,42,0.12)] sm:pl-6">
        <a href="#home" onClick={() => navigate("#home")} className="shrink-0 text-sm font-bold tracking-tight !text-white sm:text-base" aria-label="Pawan Patel home">pawan<span className="text-[#93c5fd]">.dev</span></a>
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {navItems.map(({ name, href }) => (
            <a key={href} href={href} onClick={() => navigate(href)} aria-current={active === href ? "location" : undefined} className={`relative isolate whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium transition-colors ${active === href ? "!text-[#93c5fd]" : "!text-white/75 hover:!text-white"}`}>
              {active === href && <motion.span layoutId="forest-active" className="absolute inset-0 -z-10 rounded-full bg-white/10" transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 350, damping: 30 }} />}
              {name}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <a href="#contact" onClick={() => navigate("#contact")} className="rounded-full bg-[#ffffff] px-4 py-2.5 text-xs font-bold !text-[#0f172a] transition-colors hover:bg-blue-100 sm:px-5">Let's chat</a>
          <button ref={toggle} type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(v => !v)} className="grid h-9 w-9 place-items-center rounded-full border border-white/25 text-white lg:hidden">{open ? <FiX size={20} /> : <FiMenu size={20} />}</button>
        </div>
        <AnimatePresence initial={false}>
          {open && <motion.nav ref={panel} id="mobile-navigation" aria-label="Mobile navigation" initial={reduced ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -8 }} transition={{ duration: reduced ? 0 : 0.2 }} className="absolute inset-x-0 top-[calc(100%+10px)] max-h-[calc(100dvh-110px)] overflow-y-auto rounded-2xl border border-[#0f172a]/10 bg-[#ffffff] p-3 shadow-lg lg:hidden">
            {navItems.map(({name, href}) => <a key={href} href={href} onClick={() => navigate(href)} aria-current={active === href ? "location" : undefined} className={`block rounded-xl px-4 py-3 text-sm font-medium !text-[#0f172a] ${active === href ? "bg-blue-50" : "hover:bg-[#0f172a]/5"}`}>{name}</a>)}
          </motion.nav>}
        </AnimatePresence>
      </div>
    </header>
  );
}
