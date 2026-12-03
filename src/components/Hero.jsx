import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowUpRight, FiDownload, FiGithub, FiCode, FiAward, FiLayers } from "react-icons/fi";
import { SiReact, SiNodedotjs, SiMongodb } from "react-icons/si";
import { jsPDF } from "jspdf";
import portrait from "../assets/pawanp.jpeg";

const generateResume = () => {
  const doc = new jsPDF("p", "mm", "a4");

  const pageWidth = 210;
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  let y = 55;

  const colors = {
    navy: [20, 35, 75],
    blue: [37, 99, 235],
    dark: [35, 43, 58],
    gray: [95, 105, 120],
    light: [235, 241, 250],
  };

  const checkPage = (height = 12) => {
    if (y + height > 277) {
      doc.addPage();
      y = 22;
    }
  };

  const section = (title) => {
    checkPage(18);
    y += 3;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...colors.navy);
    doc.text(title.toUpperCase(), margin, y);

    y += 3;
    doc.setDrawColor(...colors.blue);
    doc.setLineWidth(0.7);
    doc.line(margin, y, pageWidth - margin, y);
    y += 7;
  };

  const paragraph = (text, size = 9.5) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(size);
    doc.setTextColor(...colors.gray);

    const lines = doc.splitTextToSize(text, contentWidth);
    const height = lines.length * 4.7 + 2;

    checkPage(height);
    doc.text(lines, margin, y);
    y += height;
  };

  const item = (title, description) => {
    checkPage(17);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.8);
    doc.setTextColor(...colors.dark);
    doc.text(title, margin, y);
    y += 5;

    paragraph(description, 9.2);
    y += 1;
  };

  const skill = (title, description) => {
    const lines = doc.splitTextToSize(description, contentWidth - 35);
    const height = Math.max(5, lines.length * 4.5) + 2;

    checkPage(height);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(...colors.dark);
    doc.text(title, margin, y);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(...colors.gray);
    doc.text(lines, margin + 35, y);

    y += height;
  };

  // Header
  doc.setFillColor(...colors.navy);
  doc.rect(0, 0, pageWidth, 46, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(25);
  doc.setTextColor(255, 255, 255);
  doc.text("PAWAN PATEL", margin, 19);

  doc.setFontSize(11);
  doc.setTextColor(160, 195, 255);
  doc.text("FULL STACK WEB DEVELOPER", margin, 27);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(235, 240, 250);
  doc.text("Jodhpur, Rajasthan, India", margin, 35);

  doc.setFontSize(8.5);
  doc.text(
    "React.js  |  Node.js  |  Express.js  |  MongoDB",
    margin,
    41
  );

  // Professional Summary
  section("Professional Summary");

  paragraph(
    "MCA student and Full Stack Web Developer with practical experience in building responsive websites and web applications. Skilled in React.js, JavaScript, Node.js, Express.js and database technologies. Interested in developing clean user interfaces, integrating APIs and creating useful digital solutions."
  );

  // Technical Skills
  section("Technical Skills");

  skill("Frontend", "HTML5, CSS3, JavaScript, React.js, Bootstrap, Tailwind CSS");
  skill("Backend", "Node.js, Express.js, PHP, .NET");
  skill("Database", "MongoDB, MySQL, SQL");
  skill("Programming", "C, C++, Java, Python");
  skill("Tools", "VS Code, GitHub, MS Office, Canva, Google Sheets, Apps Script");

  // Internship
  section("Internship Experience");

  item(
    "Frontend Developer Intern | NetGram IT Solutions, Jodhpur",
    "Worked on frontend UI components, responsive layouts and website performance improvements."
  );

  // Projects
  section("Selected Projects");

  item(
    "01. Vraj Creation India – E-Commerce Website",
    "Developed an online storefront for handcrafted products with product listings, shopping cart, checkout and API integration. Technologies: React.js, Tailwind CSS, Node.js, Express.js and MongoDB."
  );

  item(
    "02. Vraj Creation – Admin & Inventory Dashboard",
    "Built a separate product management dashboard for managing product details, SKU, stock and inventory."
  );

  item(
    "03. NetGram Travels – Travel Website",
    "Developed a responsive travel website with modern layouts and reusable React components. Technologies: React.js and Tailwind CSS."
  );

  item(
    "04. Villa – Real Estate Website",
    "Created a responsive real estate website using HTML, CSS and JavaScript."
  );

  item(
    "05. NetCart – E-Commerce Website",
    "Built a shopping interface with product listings and cart functionality using HTML, CSS and JavaScript."
  );

  item(
    "06. Smart List Scanner",
    "Developed a React-based OCR application to scan item lists, edit quantities and print organized lists. Technologies: React.js and Tesseract.js."
  );

  // Education
  section("Education");

  item(
    "Master of Computer Applications (MCA) | 2025 – Present",
    "Bikaner Technical University | Currently in 3rd Semester"
  );

  item(
    "Bachelor of Computer Applications (BCA) | 2022 – 2025",
    "Jai Narain Vyas University, Jodhpur"
  );

  item(
    "ITI – COPA | 2021 – 2022",
    "Government ITI, Bilara | 93%"
  );

  // Certifications
  section("Certifications");

  paragraph("• NetGram IT Solutions – Frontend Developer Internship");
  paragraph("• ExcelR – Vibe Coding with Generative AI");
  paragraph("• ExcelR – Python Foundation");
  paragraph("• WsCube Tech – Digital Marketing Fundamentals");

  // Footer
  const totalPages = doc.internal.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    doc.setDrawColor(220, 225, 235);
    doc.line(margin, 285, pageWidth - margin, 285);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(125, 135, 150);

    doc.text("PAWAN PATEL | FULL STACK WEB DEVELOPER", margin, 291);

    doc.text(`Page ${i} of ${totalPages}`, 192, 291, {
      align: "right",
    });
  }

  doc.save("Pawan_Patel_Resume.pdf");
};


export default function Hero({ data, certificateCount, contact } = {}) {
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
              <button type="button" onClick={generateResume} className="inline-flex items-center gap-2 text-sm font-medium text-[#2563eb] hover:text-[#0f172a]"><FiDownload /> Resume</button>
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
