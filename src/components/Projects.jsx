import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import vraj1 from "../assets/vraj1.png";
import vraj_dash1 from "../assets/first_dashboard.png";
import netgramTravels1 from "../assets/netgram-travels-1.png";
import villa1 from "../assets/villa-1.png";
import ecommerce1 from "../assets/netgram-1.png";

const projects = [
  {
    id: "vraj-creation",

    title: "Vraj Creation",

    tech: [
      "React",
      "Tailwind CSS",
      "Node.js",
      "Express",
      "MongoDB",
      "Cloudinary",
      "JWT",
      "UPI",
    ],

    image: vraj1,

    live:
      "https://vraj-creation-website.netlify.app/",
  },

  {
    id: "vraj-creation-dashboard",

    title: "Vraj Creation Dashboard",

    tech: [
      "React",
      "Tailwind CSS",
      "Node.js",
      "Express",
      "MongoDB",
      "Cloudinary",
      "JWT",
    ],

    image: vraj_dash1,

    live:
      "https://vrajstore.netlify.app/login",
  },

  {
    id: "villa-website",

    title: "Villa Website",

    tech: [
      "HTML",
      "CSS",
      "JavaScript",
    ],

    image: villa1,

    live:
      "https://villa-websites.netlify.app/",
  },

  {
    id: "netgram-travels",

    title: "NetGram Travels",

    tech: [
      "HTML",
      "CSS",
      "JavaScript",
    ],

    image: netgramTravels1,

    live:
      "https://netgram-travels.netlify.app/",
  },

  {
    id: "ecommerce-website",

    title: "E-Commerce Website",

    tech: [
      "HTML",
      "CSS",
      "JavaScript",
    ],

    image: ecommerce1,

    live:
      "https://e-commerce-web-sites.netlify.app/",
  },
];

const ProjectCard = ({ project, index }) => {
  const reduceMotion = useReducedMotion();
  return (
    <motion.article
      data-cms-id={project.id}
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: reduceMotion ? 0 : 0.4, delay: reduceMotion ? 0 : (index % 3) * 0.08 }}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-lg"
    >
      <a href={project.live} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} website (new tab)`} className="block overflow-hidden bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600">
        <div className="aspect-[16/10] overflow-hidden">
          {project.image ? (
            <img src={project.image} alt={`${project.title} website screenshot`} loading="lazy" decoding="async" className="h-full w-full object-cover object-top transition-transform duration-500 motion-safe:group-hover:scale-[1.035]" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">No image available</div>
          )}
        </div>
      </a>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="text-lg font-bold tracking-tight text-slate-900">{project.title}</h3>
        <div className="flex flex-wrap gap-2">
          {(project.tech ?? []).map((technology) => (
            <span key={technology} className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{technology}</span>
          ))}
        </div>
      </div>
    </motion.article>
  );
};

const Projects = ({ items = projects }) => {
  const [showAll, setShowAll] = useState(false);
  const visibleProjects = showAll ? items : items.slice(0, 3);

  return (
    <section id="projects" className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-8 sm:mb-10">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">02 / Selected Work</span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Featured <span className="text-blue-600">Projects</span></h2>
        </div>
        <div id="project-grid" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {visibleProjects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
        {items.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No projects available yet.</p>}
        {items.length > 3 && (
          <div className="mt-9 flex justify-center">
            <button type="button" aria-expanded={showAll} aria-controls="project-grid" onClick={() => {
              if (showAll) document.getElementById("projects")?.scrollIntoView({ block: "start" });
              setShowAll((previous) => !previous);
            }} className="rounded-lg border border-blue-600 px-7 py-3 text-sm font-semibold text-blue-600 transition-colors hover:bg-blue-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
              {showAll ? "Show Less" : "More Projects"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default Projects;
