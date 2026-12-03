import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowUpRight, FiDownload, FiGithub, FiCode, FiAward, FiLayers } from "react-icons/fi";
import { SiReact, SiNodedotjs, SiMongodb } from "react-icons/si";
import { downloadResume } from "../cms/resumeGenerator";
import { DEFAULT_RESUME } from "../cms/resumeDefaults";
import portrait from "../assets/pawanp.jpeg";

export default function Hero({ data, certificateCount, contact, resume } = {}) {
  const [resumeBusy, setResumeBusy] = useState(false);
  const generateResume = async () => {
    if (resumeBusy) return;
    setResumeBusy(true);
    try {
      const current = resume || DEFAULT_RESUME;
      await downloadResume(current, value => value === "asset:pawanp.jpeg" ? portrait : value.startsWith("asset:") ? "" : value);
    } catch (error) { alert(error.message || "Unable to generate resume."); }
    finally { setResumeBusy(false); }
  };
  const githubUser = (contact?.github || "https://github.com/pawanpatel951").split("/").filter(Boolean).pop();
  const [repos, setRepos] = useState(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://api.github.com/users/${encodeURIComponent(githubUser)}`, { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error("GitHub request failed"); return r.json(); })
      .then(data => { if (typeof data.public_repos === "number") setRepos(data.public_repos); })
      .catch(() => {});
    return () => controller.abort();
  }, [githubUser]);
  const enter = (delay = 0) => ({ initial: reduced ? false : { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: reduced ? 0 : .55, delay: reduced ? 0 : delay } });
  const stats = [
    { Icon: FiGithub, value: repos === null ? "—" : repos, label: "GitHub repositories", color: "bg-[#eff6ff] text-[#2563eb]" },
    { Icon: FiLayers, value: "Full Stack", label: "Development focus", color: "bg-[#eef2ff] text-[#4f46e5]" },
    { Icon: FiAward, value: certificateCount == null ? "04" : String(certificateCount).padStart(2, "0"), label: "Certificates", color: "bg-[#ecfdf5] text-[#059669]" },
  ];
  return (
    <section id="home" className="bg-[#ffffff] text-[#0f172a]">
      <div className="mx-auto max-w-[1180px] px-6 pb-10 pt-8 sm:px-10 lg:px-12 lg:pt-12 lg:pb-14">
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <motion.div {...enter()} className="lg:pt-3">
            <span className="inline-block rounded-full bg-[#eff6ff] px-3 py-1.5 text-xs font-medium text-[#1d4ed8]">{data?.role ?? "FULL STACK WEB DEVELOPER"}</span>
            <h1 className="mt-5 max-w-[540px] text-[clamp(2rem,4.4vw,3.65rem)] font-semibold leading-[1.13] tracking-[-0.045em] text-[#0f172a]">{data?.heading ?? "Turning Ideas Into"}<br className="hidden sm:block" />{" "}<span className="text-[#2563eb]">{data?.accent ?? "Powerful Websites."}</span></h1>
            <p className="mt-5 max-w-[430px] text-sm leading-7 text-[#64748b] sm:text-base">{data?.description ?? "I'm Pawan Patel, a Full Stack Web Developer specializing in modern websites, e-commerce platforms and custom web applications."}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <a href="#contact" className="inline-flex items-center gap-2 rounded-full bg-[#2563eb] px-6 py-3.5 text-sm font-semibold !text-[#ffffff] transition-colors hover:bg-[#1d4ed8]">{data?.button ?? "Let's Collaborate"} <FiArrowUpRight /></a>
              <button type="button" onClick={generateResume} disabled={resumeBusy} className="inline-flex items-center gap-2 text-sm font-medium text-[#2563eb] hover:text-[#0f172a]"><FiDownload /> {resumeBusy ? "Generating…" : "Resume"}</button>
            </div>
          </motion.div>
          <motion.div {...enter(.12)} className="relative mx-auto mt-3 w-full max-w-[510px] lg:mt-0">
            <div className="relative mx-auto aspect-[4/5] w-[76%] overflow-hidden rounded-[24px] bg-[#e8eef8] sm:rounded-[28px]">
              <img src={data?.portrait || portrait} alt={`${data?.name ?? "Pawan Patel"}, Full Stack Web Developer`} className="h-full w-full object-cover object-top" fetchPriority="high" />
            </div>
            <div className="absolute left-0 top-[12%] z-10 w-[35%] rounded-xl bg-white p-2.5 text-center shadow-[0_8px_30px_rgba(15,23,42,.08)] sm:left-[-4%] sm:top-[10%] sm:w-[36%] sm:p-4 lg:left-[-10%] lg:top-[10%] lg:w-[40%] lg:p-5">
              <FiAward className="mx-auto mb-2 text-2xl text-[#2563eb]" />
              <p className="text-[10px] font-semibold leading-snug sm:text-xs">{data?.internship ?? "Frontend Developer Internship"}</p>
              <p className="mt-1 text-[9px] leading-snug text-[#64748b] sm:text-[11px]">{data?.issuer ?? "NetGram IT Solutions"}</p>
            </div>
            <div className="absolute right-[6%] top-[4%] grid h-11 w-11 place-items-center rounded-full bg-white text-xl text-[#339933] shadow-sm sm:h-14 sm:w-14 sm:text-2xl"><SiNodedotjs aria-label="Node.js" /></div>
            <div className="absolute left-[6%] bottom-[22%] grid h-11 w-11 place-items-center rounded-full bg-white text-xl text-[#19a6c7] shadow-sm sm:h-14 sm:w-14 sm:text-2xl"><SiReact aria-label="React" /></div>
            <div className="absolute left-[12%] bottom-[7%] grid h-10 w-10 place-items-center rounded-full bg-white text-lg text-[#47a248] shadow-sm sm:h-12 sm:w-12"><SiMongodb aria-label="MongoDB" /></div>
            <div className="absolute bottom-[8%] right-0 w-[48%] rounded-xl bg-white p-3 shadow-[0_8px_30px_rgba(15,23,42,.08)] sm:p-4">
              <div className="flex items-center gap-2"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#eff6ff] text-[#2563eb]"><FiCode /></span><p className="text-[11px] font-semibold sm:text-xs">{data?.name ?? "Pawan Patel"}</p></div>
              <p className="mt-2 text-[10px] leading-relaxed text-[#64748b] sm:text-xs">{data?.profileText ?? "React, Node.js & modern web applications."}</p>
            </div>
          </motion.div>
        </div>
        <motion.div {...enter(.22)} className="mt-12 grid items-center gap-5 lg:mt-16 lg:grid-cols-[1fr_2fr] lg:gap-12">
          <h2 className="text-xl font-semibold leading-snug tracking-tight sm:text-2xl">A Path of Development<br /> & Achievements</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {stats.map(({ Icon, value, label, color }) => <div key={label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_5px_24px_rgba(15,23,42,.035)] sm:p-5"><div className="flex items-center gap-2.5"><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${color}`}><Icon size={18} /></span><strong className="text-lg font-semibold tracking-tight text-[#0f172a]">{value}</strong></div><p className="mt-3 text-xs text-[#64748b]">{label}</p></div>)}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
