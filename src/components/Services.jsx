
import { motion, useReducedMotion } from "framer-motion";

import {
  FiMonitor,
  FiServer,
  FiDatabase,
  FiSmartphone,
  FiZap,
  FiTool,
  FiArrowUpRight,
} from "react-icons/fi";

const defaultservices = [
  {
    id: "01",
    icon: FiMonitor,
    title: "Web Development",
    description:
      "Modern, responsive websites designed around your business and its customers.",
    technologies: ["React", "JavaScript", "Tailwind CSS"],
    color: "bg-blue-50 text-blue-600",
  },
  {
    id: "02",
    icon: FiServer,
    title: "Full Stack Development",
    description:
      "Complete web applications with reliable backend systems, APIs and authentication.",
    technologies: ["Node.js", "Express", "MongoDB"],
    color: "bg-violet-50 text-violet-600",
  },
  {
    id: "03",
    icon: FiDatabase,
    title: "Database Solutions",
    description:
      "Structured database integration for secure and efficient data management.",
    technologies: ["MongoDB", "MySQL", "SQL"],
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    id: "04",
    icon: FiSmartphone,
    title: "Responsive Design",
    description:
      "Clean interfaces that work naturally on mobile, tablet and desktop devices.",
    technologies: ["HTML", "CSS", "Tailwind CSS"],
    color: "bg-orange-50 text-orange-600",
  },
  {
    id: "05",
    icon: FiZap,
    title: "Performance & UI",
    description:
      "Faster loading, smooth interactions and a better overall user experience.",
    technologies: ["Framer Motion", "Vite", "AOS"],
    color: "bg-amber-50 text-amber-600",
  },
  {
    id: "06",
    icon: FiTool,
    title: "Website Maintenance",
    description:
      "Technical support, bug fixes, website updates and ongoing improvements.",
    technologies: ["Git", "GitHub", "Debugging"],
    color: "bg-cyan-50 text-cyan-600",
  },
];

const cmsIcons = { FiDatabase, FiMonitor, FiServer, FiSmartphone, FiTool, FiZap };

const Services = ({ items } = {}) => {
  const services = items ? items.map(item => ({ ...item, icon: Object.hasOwn(cmsIcons, item.icon) ? cmsIcons[item.icon] : FiMonitor })) : defaultservices;
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="services"
      className="relative bg-white py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">

        <div className="grid items-start gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">

          {/* LEFT SIDE — INTRODUCTION */}

          <motion.div
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 20 }
            }
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{ once: true }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
            }}
            className="lg:sticky lg:top-28"
          >

            {/* Section Label */}

            <div className="mb-5 flex items-center gap-3">

              <span className="h-px w-8 bg-blue-600" />

              <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
                03 / SERVICES
              </span>

            </div>

            {/* Heading */}

            <h2 className="text-3xl font-bold leading-[1.2] tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              What I can do
              <br className="hidden lg:block" />
              {" "}for your
              <span className="text-blue-600">
                {" "}business.
              </span>
            </h2>

            {/* Description */}

            <p className="mt-6 max-w-md text-base leading-8 text-slate-500">
              Practical web solutions built around your
              business needs, from the first line of code
              to the final launch.
            </p>

            <p className="mt-4 max-w-md text-sm leading-7 text-slate-500">
              I focus on clean development, thoughtful
              interfaces and reliable functionality to help
              businesses establish a better digital presence.
            </p>

            {/* Availability */}

            <div className="mt-7 flex items-center gap-2.5">

              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 motion-safe:animate-ping" />

                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>

              <span className="text-sm font-medium text-emerald-600">
                Available for freelance projects
              </span>

            </div>

            {/* Contact Button */}

            <a
              href="#contact"
              className="group mt-7 inline-flex items-center justify-center gap-3 rounded-lg bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors duration-300 hover:bg-blue-700"
            >
              Discuss a project

              <FiArrowUpRight
                size={18}
                className="transition-transform duration-300 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
              />
            </a>

          </motion.div>

          {/* RIGHT SIDE — SERVICES LIST */}

          <div className="border-t border-slate-200">

            {services.map((service, index) => {
              const Icon = service.icon;

              return (
                <motion.article
                  key={service.id}
                  data-cms-id={service.id}
                  initial={
                    reduceMotion
                      ? false
                      : { opacity: 0, y: 15 }
                  }
                  whileInView={{
                    opacity: 1,
                    y: 0,
                  }}
                  viewport={{
                    once: true,
                    amount: 0.15,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.45,
                    delay: reduceMotion ? 0 : index * 0.06,
                  }}
                  className="group relative border-b border-slate-200 px-2 py-6 transition-colors duration-300 hover:bg-slate-50 sm:px-4"
                >

                  <div className="flex items-start gap-3 sm:gap-5">

                    {/* Service Number */}

                    <span className="hidden pt-3 font-mono text-xs text-slate-400 sm:block">
                      {service.number ?? service.id}
                    </span>

                    {/* Service Icon */}

                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-xl transition-transform duration-300 motion-safe:group-hover:-translate-y-1 sm:h-12 sm:w-12 ${service.color}`}
                    >
                      <Icon />
                    </div>

                    {/* Service Details */}

                    <div className="min-w-0 flex-1">

                      <h3 className="text-base font-bold tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-blue-600 sm:text-lg">
                        {service.title}
                      </h3>

                      <p className="mt-1.5 text-sm leading-6 text-slate-500">
                        {service.description}
                      </p>

                      {/* Technologies */}

                      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">

                        {service.technologies.map(
                          (technology, techIndex) => (
                            <span
                              key={technology}
                              className="inline-flex items-center gap-2 text-xs font-medium text-slate-500"
                            >

                              {techIndex !== 0 && (
                                <span className="h-1 w-1 rounded-full bg-slate-300" />
                              )}

                              {technology}

                            </span>
                          )
                        )}

                      </div>

                    </div>

                  </div>

                  {/* Subtle Hover Line */}

                  <span className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-0 bg-blue-600 transition-all duration-500 group-hover:w-full" />

                </motion.article>
              );
            })}

          </div>

        </div>

      </div>
    </section>
  );
};

export default Services;
