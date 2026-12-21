import { useEffect, useRef, useState } from 'react';
import { FiArrowDownRight, FiArrowRight, FiArrowUp, FiArrowUpRight, FiAward, FiBookOpen, FiBriefcase, FiCheckCircle, FiCode, FiDownload, FiExternalLink, FiGithub, FiGlobe, FiLinkedin, FiMail, FiMapPin, FiMenu, FiPhone, FiX } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { SkillIcon } from './Icons.jsx';
import { imageUrl, safeLink, projectInfo } from '../data/content.js';

const nav = [['About', '#about'], ['Work', '#work'], ['Skills', '#skills'], ['Experience', '#experience'], ['Contact', '#contact']];
const palette = ['lime', 'lavender', 'yellow', 'peach', 'sky', 'pink'];
const stack = [['FaReact', '#149ec0', 'React'], ['FaNodeJs', '#579b45', 'Node.js'], ['SiMongodb', '#16884b', 'MongoDB'], ['SiGooglesheets', '#0F9D58', 'Googlesheets'], ['FaJs', '#d9a400', 'JavaScript'], ['FaGithub', '#25282a', 'GitHub']];
const reveal = (i = 0, type = 'fade-up') => ({ 'data-aos': type, 'data-aos-delay': Math.min(i * 75, 225) });
export function Brand({ name = 'Pawan Patel' }) {
  return <a className="brand" href="/" aria-label={name + ' home'}><span className="brand-icon"><FiCode size={20} /></span><span>{name}<b>.</b></span></a>;
}
export function External({ href, children, ...props }) {
  const url = safeLink(href); return url ? <a href={url} target="_blank" rel="noopener noreferrer" {...props}>{children}</a> : null;
}
function Doodle({ className = '', kind = 'spark' }) {
  return <span aria-hidden="true" className={'doodle doodle-' + kind + ' ' + className}>{kind === 'spark' ? '✳' : kind === 'star' ? '✦' : kind === 'smile' ? '☺' : null}</span>;
}
function SectionHeading({ title, accent, description, kicker, children }) {
  return <div className="section-heading" {...reveal()}><div>{kicker && <p className="eyebrow"><span /> {kicker}</p>}<h2>{title}{accent && <> <em>{accent}</em></>}</h2>{description && <p className="section-description">{description}</p>}</div>{children}</div>;
}
export function Navbar({ name, secondary = false }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
  if (!open) return;

  const closeMenu = () => {
    setOpen(false);
  };

  window.addEventListener("scroll", closeMenu, {
    passive: true,
  });

  window.addEventListener("resize", closeMenu);

  return () => {
    window.removeEventListener("scroll", closeMenu);
    window.removeEventListener("resize", closeMenu);
  };
}, [open]);
  return <header className="header"><div className="shell nav-wrap"><Brand name={name} /><button className="mobile-menu icon-button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <FiX /> : <FiMenu />}</button><nav className={open ? 'navigation open' : 'navigation'} aria-label="Main navigation">{nav.map(([label, href]) => <a key={href} href={secondary ? '/' + href : href} onClick={() => setOpen(false)}>{label}</a>)}</nav><a className="header-cta" href="/resume">Resume <FiArrowUpRight size={16} /></a></div></header>;
}
export function Hero({ hero, contact, about }) {
  return <section className="hero shell" id="home">
    <div className="hero-copy">
      <div className="status"><span className={about.available ? 'status-dot' : 'status-dot offline'} />{about.available ? 'Available for work' : 'Building web experiences'}</div>
      <p className="hero-intro">Hey there! I’m <strong>{hero.name}</strong> <span aria-hidden="true" className="wave-hand">✌</span></p>
      <h1><span>{hero.heading || 'Full stack'}</span><br /><span className="hero-accent">{hero.accent || 'developer.'}</span><Doodle kind="star" className="headline-star" /></h1>
      <span className="role-sticker"><FiCode /> {hero.role}</span>
      <p className="hero-description">{hero.description}</p>
      <div className="hero-actions"><a className="btn btn-dark" href="#work">{hero.button || 'Explore my projects'} <FiArrowDownRight size={20} /></a><a className="btn btn-outline" href="/resume">View CV <FiDownload size={18} /></a></div>
      <div className="socials"><External href={contact.github} aria-label="GitHub"><FiGithub /></External><External href={contact.linkedin} aria-label="LinkedIn"><FiLinkedin /></External><a href={'mailto:' + contact.email} aria-label="Email"><FiMail /></a><span>Find me online</span></div>
    </div>
    <div className="hero-visual">
      <div className="hero-orbit" />
      <Doodle kind="spark" className="hero-spark" />
      <Doodle kind="smile" className="hero-smile" />
      <div className="portrait-card"><img
  fetchPriority="high"
  decoding="async"
  src={imageUrl(hero.portrait) || '/images/portrait.webp'}
  alt={hero.name + ' – full stack web developer'}
  width="660"
  height="781"
  onError={(e) => {
    if (e.currentTarget.getAttribute('src') !== '/images/portrait.webp') {
      e.currentTarget.src = '/images/portrait.webp';
    }
  }}
/></div>
      <div className="portrait-info"><div className="portrait-heading"><span className="avatar-dot"><FiCode size={22} /></span><div><h2>{hero.name}</h2><small>{hero.role}</small></div></div><div className="portrait-line"><FiMapPin /> {contact.location?.split(',').slice(0, 2).join(',')}</div><a className="portrait-line" href={'mailto:' + contact.email}><FiMail /> {contact.email}</a><External className="portrait-line" href={contact.github}><FiGithub /> View GitHub <FiArrowUpRight className="end-icon" /></External></div>
      <span className="coding-note"><span>Code thoughtfully.</span><span>Build boldly.</span></span>
      <Doodle kind="star" className="hero-small-star" />
    </div>
    <div className="tech-strip"><span>My core stack</span><div>{stack.map(([name, color, label]) => <span key={label}><SkillIcon name={name} color={color} size={25} />{label}</span>)}</div></div>
  </section>;
}
export function About({ data, hero, projects, groups, certificates, expertise }) {
  const totalSkills = new Set(groups.flatMap(g => g.skills.map(s => s.name.toLowerCase()))).size;
  const [githubStats, setGithubStats] = useState({
  count: null,
  status: "loading",
});

useEffect(() => {
  const controller = new AbortController();

  const loadGithubProjects = async () => {
    try {
      const response = await fetch(
        "https://api.github.com/users/PawanPatel951",
        { signal: controller.signal }
      );

      if (!response.ok) {
        throw new Error("GitHub API unavailable");
      }

      const result = await response.json();

      if (!Number.isInteger(result.public_repos)) {
        throw new Error("Invalid GitHub response");
      }

      if (!controller.signal.aborted) {
        setGithubStats({
          count: result.public_repos,
          status: "live",
        });
      }
    } catch {
      if (!controller.signal.aborted) {
        setGithubStats((prev) => ({
          ...prev,
          status: prev.count === null ? "unavailable" : "cached",
        }));
      }
    }
  };

  loadGithubProjects();

  const interval = setInterval(loadGithubProjects, 300000);

  return () => {
    controller.abort();
    clearInterval(interval);
  };
}, []);

  return <section className="section shell about-section" id="about">
    <SectionHeading kicker="A little about me" title="The person" accent="behind the code." />
    <div className="about-layout">
      <div className="about-photo-card" {...reveal(0, 'fade-right')}><div className="about-photo"><img
  src={imageUrl(data.photo) || '/images/portrait-casual.webp'}
  alt={hero.name + ' – about me'}
  loading="lazy"
  decoding="async"
  width="660"
  height="927"
  onError={(e) => {
    if (e.currentTarget.getAttribute('src') !== '/images/portrait-casual.webp') {
      e.currentTarget.src = '/images/portrait-casual.webp';
    }
  }}
/></div><div className="about-photo-note"><FiMapPin /> <span>{data.location}</span></div><Doodle kind="spark" className="about-spark" /></div>
      <div className="about-text" {...reveal(1, 'fade-left')}><span className="small-label"><FiCode /> Developer & learner</span><h3>{data.heading || 'Hello, I’m Pawan.'}</h3><p className="about-lead">{data.intro}</p><p>{data.description}</p>{data.extra && <p>{data.extra}</p>}<div className="about-focus">{expertise.map(e => <span key={e.id}><SkillIcon size={18} name={e.icon} />{e.title}</span>)}</div><a href="/resume" className="text-link">Get to know my experience <FiArrowRight /></a></div>
    </div>
   <div className="about-stats">
  {[
    {
      value: projects.length,
      label: "Projects in my portfolio",
      color: "lime",
      icon: FiGlobe,
    },
    {
      value: githubStats.count ?? "—",
      label: "GitHub public repositories",
      color: "sky",
      icon: FiGithub,
      github: true,
    },
    {
      value: totalSkills,
      label: "Technologies & tools",
      color: "lavender",
      icon: FiCode,
    },
    {
      value: certificates.length,
      label: "Certifications & credentials",
      color: "yellow",
      icon: FiAward,
    },
  ].map((s, i) => (
    <article
      className={"stat-box tone-" + s.color}
      key={s.label}
      {...reveal(i)}
    >
      {s.github ? (
        <div className="github-stat-meta">
          <FiGithub size={25} />

          <span className={"github-live " + githubStats.status}>
            <i />

            {{
              live: "Live",
              loading: "Loading",
              cached: "Last known",
              unavailable: "Offline",
            }[githubStats.status]}
          </span>
        </div>
      ) : (
        <s.icon size={25} />
      )}

      <strong>{s.value}</strong>
      <p>{s.label}</p>
    </article>
  ))}
</div>
  </section>;
}
export function Services({ items }) {
  return <section className="section shell services-section" id="services"><SectionHeading kicker="What I do" title="From idea" accent="to launch." description="Practical development services for businesses and digital products." /><div className="service-grid">{items.map((s, i) => <article key={s.id} className={'service-card tone-' + palette[i % palette.length]} {...reveal(i % 3)}><span className="service-icon"><SkillIcon size={30} name={s.icon} /></span><h3>{s.title}</h3><p>{s.description}</p><div className="service-tags">{s.technologies?.map(t => <span key={t}>{t}</span>)}</div><a className="service-link" href="#contact" aria-label={'Discuss ' + s.title}><FiArrowUpRight size={23} /></a></article>)}</div></section>;
}
function Dialog({ children, onClose, label }) {
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; el?.showModal(); return () => { if (el?.open) el.close(); }; }, []);
  return <dialog className="detail-dialog" ref={ref} aria-label={label} onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === ref.current) onClose(); }}><div className="dialog-inner"><button className="dialog-close icon-button" onClick={onClose} aria-label="Close dialog"><FiX size={22} /></button>{children}</div></dialog>;
}
function ProjectCard({ project, index, setSelected }) {
  const p = projectInfo(project);
  return <article className={'project-card project-' + (index % 6) + ' tone-' + palette[index % palette.length]} {...reveal(index % 3)}>
    <button type="button" className="project-visual" onClick={() => setSelected(p)} aria-label={'Preview ' + p.title}><div className="browser-frame"><div className="browser-bar"><i /><i /><i /><span>{p.title}</span></div><img src={imageUrl(p.image) || '/images/netcart.webp'} alt={p.title + ' project screenshot'} loading="lazy" decoding="async" width="1200" height="570" /></div><span className="preview-icon"><FiArrowUpRight size={21} /></span></button>
    <div className="project-body"><p className="project-type"><i />{p.type}</p><h3>{p.title}</h3><p className="project-description">{p.description}</p><div className="tags">{(p.tech || []).slice(0, 5).map(t => <span key={t}>{t}</span>)}</div><div className="project-actions"><button className="text-link" onClick={() => setSelected(p)}>View project <FiArrowRight /></button><External className="project-link" href={p.live} aria-label={'Open ' + p.title}>Live site <FiArrowUpRight size={17} /></External></div></div>
  </article>;
}
export function Projects({ items, all = false }) {
  const [filter, setFilter] = useState('All work'); const [selected, setSelected] = useState(null);
  const shown = all ? items : items.slice(0, 5);
  const filtered = shown.filter(p => filter === 'All work' || projectInfo(p).category === filter);
  return <section className={"work-section section shell " + (all ? "all-project-page" : "")} id="work">
    {all && <a href="/#work" className="text-link all-project-back"><FiArrowUpRight style={{ transform: "rotate(-90deg)" }} /> Back to portfolio</a>}
    <SectionHeading kicker="Portfolio" title={all ? "All" : "Projects I’ve"} accent={all ? "projects." : "built."} description={all ? "Explore the complete collection of my websites and applications." : "Real websites and applications, built with care and attention to detail."}><div className="filters" aria-label="Filter projects">{['All work', 'Full stack', 'Frontend'].map(f => <button key={f} aria-pressed={filter === f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>{f}</button>)}</div></SectionHeading>
    <div className={'project-grid ' + (filter === 'All work' ? 'all-projects' : '')}>{filtered.map((p, i) => <ProjectCard key={p.id} project={p} index={i} setSelected={setSelected} />)}</div>
    {!filtered.length && <p className="empty-state">No projects in this category yet.</p>}
    {!all && <div className="all-project-cta"><a className="btn btn-dark" href="/projects">Explore all projects <FiArrowRight size={20} /></a></div>}
    {selected && <Dialog label={selected.title} onClose={() => setSelected(null)}><p className="eyebrow"><span /> {selected.type}</p><h2>{selected.title}</h2><p>{selected.description}</p><div className="tags">{selected.tech?.map(t => <span key={t}>{t}</span>)}</div><img className="dialog-image" src={imageUrl(selected.image)} alt={selected.title + ' screenshot'} />{selected.gallery?.map(img => <img key={img} className="dialog-image" loading="lazy" src={imageUrl(img)} alt={selected.title + ' additional screenshot'} />)}<External className="btn btn-dark" href={selected.live}>Open live website <FiExternalLink /></External></Dialog>}
  </section>;
}
export function Experience({ resume, education, hero }) {
  return <section className="section shell journey-section" id="experience"><SectionHeading kicker="My journey" title="Experience" accent="& education." description="Learning, building and growing as a developer." /><div className="journey-grid">
    <article className="journey-card journey-experience" {...reveal(0, 'fade-right')}><span className="journey-icon"><FiBriefcase size={29} /></span><h3>Experience</h3><div className="timeline"><div><i /><div>{resume.experienceDuration && <small>{resume.experienceDuration}</small>}<h4>{resume.experienceTitle || hero.internship}</h4><p className="company">{resume.experienceCompany || hero.issuer}</p><p>{resume.experienceDetails}</p></div></div><div><i /><div><small>Hands-on development</small><h4>Independent web projects</h4><p>Designed and developed practical websites, e-commerce stores and business dashboards showcased in my portfolio.</p></div></div></div><a className="text-link" href="#work">Explore my work <FiArrowRight /></a><Doodle kind="star" className="journey-doodle" /></article>
    <article className="journey-card journey-education" {...reveal(0, 'fade-left')}><span className="journey-icon"><FiBookOpen size={29} /></span><h3>Education</h3><div className="timeline">{education.map(e => <div key={e.id}><i /><div><small>{e.year}</small><h4>{e.title}</h4><p>{e.institute}</p></div></div>)}</div><a className="text-link" href="/resume">View my resume <FiArrowRight /></a><Doodle kind="spark" className="journey-doodle" /></article>
  </div></section>;
}
export function Skills({ groups }) {
  return <section className="skills-section section" id="skills"><div className="shell"><SectionHeading kicker="My toolkit" title="Technologies I" accent="work with." description="A growing collection of tools for modern web development." /><div className="skills-grid">{groups.map((g, i) => <article key={g.id} className={'skill-card tone-' + palette[i % palette.length]} {...reveal(i % 3)}><div className="skill-heading"><span className="skill-icon"><SkillIcon name={g.icon} size={24} /></span><h3>{g.title}</h3></div><p>{g.description}</p><div className="skill-list">{g.skills.map((s, j) => <div key={s.id || j}><SkillIcon name={s.icon} color={s.color} size={23} /><span>{s.name}</span></div>)}</div></article>)}</div></div></section>;
}
export function Certificates({ certificates }) {
  const [selected, setSelected] = useState(null);
  return <section className="section shell certificate-section" id="certificates"><SectionHeading kicker="Continuous learning" title="Certificates" accent="& achievements." description="Courses, practical learning and professional credentials." /><div className="certificate-grid">{certificates.map((c, i) => <button key={c.id} className="certificate-card" onClick={() => setSelected(c)} {...reveal(i)}><div className={'certificate-image tone-' + palette[i % palette.length]}><img src={imageUrl(c.image)} alt={c.title} loading="lazy" decoding="async" width="280" height="180" /><span><FiArrowUpRight /></span></div><small>{c.issuer} · {c.year}</small><h3>{c.title}</h3><span className="text-link">View certificate <FiArrowRight /></span></button>)}</div>{selected && <Dialog label={selected.title} onClose={() => setSelected(null)}><h2>{selected.title}</h2><p>{selected.issuer} · {selected.year}</p><img className="dialog-image certificate-full" src={imageUrl(selected.image)} alt={selected.title} /></Dialog>}</section>;
}
export function Contact({ contact, hero }) {
  const whatsapp = String(contact.whatsapp || '').replace(/\D/g, '');
  return <><section className="contact-section section shell" id="contact"><div className="contact-card" {...reveal()}><div><p className="eyebrow"><span /> Let’s connect</p><h2>Have a project<br />in <em>mind?</em></h2><p className="contact-description">Let’s turn your idea into something useful, beautiful and built to last.</p><div className="contact-buttons"><a className="btn btn-dark" href={'mailto:' + contact.email}>Get in touch <FiArrowUpRight /></a>{whatsapp && <External className="btn btn-outline" href={'https://wa.me/' + whatsapp + '?text=' + encodeURIComponent('Hi Pawan, I would like to discuss a project.')}><FaWhatsapp size={20} /> WhatsApp</External>}</div></div><div className="contact-details"><h3>Say hello!</h3><a href={'mailto:' + contact.email}><FiMail />{contact.email}</a>{contact.phoneLink && <a href={'tel:' + contact.phoneLink}><FiPhone /> {contact.phone}</a>}<External href={contact.github}><FiGithub /> GitHub <FiArrowUpRight /></External><External href={contact.linkedin}><FiLinkedin /> LinkedIn <FiArrowUpRight /></External><span><FiMapPin /> {contact.location}</span></div><Doodle kind="spark" className="contact-doodle" /></div></section><footer className="footer shell"><Brand name={hero.name} /><p>Designed & built by {hero.name}.</p><a href="#home">Back to top <FiArrowUp /></a></footer></>;
}
