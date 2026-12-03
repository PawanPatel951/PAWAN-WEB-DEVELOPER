
import { motion, useReducedMotion } from "framer-motion";
import {
  FiCode,
  FiMonitor,
  FiDatabase,
  FiMapPin,
  FiGithub,
  FiArrowUpRight,
  FiCheckCircle,
} from "react-icons/fi";

import resume from "../assets/Resume.pdf";

const defaultExpertise = [
  {
    icon: FiMonitor,
    title: "Frontend Development",
    text: "Modern, responsive and user-friendly interfaces.",
    number: "01",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: FiCode,
    title: "Backend Development",
    text: "Reliable APIs and scalable server-side applications.",
    number: "02",
    color: "bg-violet-50 text-violet-600",
  },
  {
    icon: FiDatabase,
    title: "Database Management",
    text: "Efficient and structured database solutions.",
    number: "03",
    color: "bg-emerald-50 text-emerald-600",
  },
];



const About = ({ data, items, profile, contact } = {}) => {
  const icons = { FiMonitor, FiCode, FiDatabase };
  const expertise = items ? items.map(item => ({ ...item, icon: Object.hasOwn(icons, item.icon) ? icons[item.icon] : FiCode })) : defaultExpertise;
const codeLines = [
  <>
    <span className="text-violet-600">const</span>
    {" developer = {"}
  </>,
  <>
    {"  name: "}
    <span className="text-emerald-600">{JSON.stringify(profile?.name ?? "Pawan Patel")}</span>,
  </>,
  <>
    {"  role: "}
    <span className="text-emerald-600">{JSON.stringify(data?.codeRole ?? "Full Stack Developer")}</span>,
  </>,
  <>{"  skills: ["}</>,
  <span className="text-emerald-600">
    {'    "React", "JavaScript",'}
  </span>,
  <span className="text-emerald-600">
    {'    "Node.js", "MongoDB"'}
  </span>,
  <>{"  ],"}</>,
  <>
    {"  location: "}
    <span className="text-emerald-600">{JSON.stringify(data?.codeLocation ?? "Jodhpur, India")}</span>,
  </>,
  <>
    {"  available: "}
    <span className="text-blue-600">{String(data?.available ?? true)}</span>
  </>,
  <>
    {"};"}
    <span className="ml-1 inline-block h-4 w-0.5 bg-blue-600 align-middle motion-safe:animate-pulse" />
  </>,
];
  const reduceMotion = useReducedMotion();

  const reveal = {
    initial: reduceMotion
      ? { opacity: 1 }
      : { opacity: 0, y: 25 },

    whileInView: {
      opacity: 1,
      y: 0,
    },

    viewport: {
      once: true,
      amount: 0.15,
    },

    transition: {
      duration: reduceMotion ? 0 : 0.6,
      ease: "easeOut",
    },
  };

  return (
    <section
      id="about"
      className="relative overflow-hidden bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">

        {/* Main About Layout */}

        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">

          {/* Left Content */}

          <motion.div {...reveal} className="min-w-0">

            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-blue-600" />

              <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
                01 / GET TO KNOW ME
              </span>
            </div>

            <h2 className="text-4xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl">
              {data?.heading ?? "More than just code."}
              <span className="mt-1 block text-blue-600">
                {data?.accent ?? "I build solutions."}
              </span>
            </h2>

            <p className="mt-6 text-lg font-medium leading-8 text-slate-700">
              {data?.intro ?? "Hi, I'm Pawan Patel \u2014 a Full Stack Web Developer based in Jodhpur, Rajasthan."}
            </p>

            <p className="mt-4 text-[15px] leading-8 text-slate-500">
              {data?.description ?? "I enjoy turning ideas into modern websites and practical web applications. My focus is on clean interfaces, smooth functionality and reliable backend systems that solve real-world problems."}
            </p>

            <p className="mt-3 text-[15px] leading-8 text-slate-500">
              {data?.extra ?? "I'm continuously exploring new technologies and improving my skills through hands-on development."}
            </p>

            {/* Personal Information */}

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">

              <div className="flex items-center gap-2 text-sm text-slate-600">
                <FiMapPin className="text-lg text-blue-600" />
                {data?.location ?? "Jodhpur, Rajasthan"}
              </div>

              <div className="flex items-center gap-2 text-sm text-emerald-600">
                <FiCheckCircle className="text-lg" />
                {data?.available === false ? "Currently unavailable" : "Open to projects"}
              </div>

            </div>

            {/* Buttons */}

            <div className="mt-8 flex flex-wrap items-center gap-4">

              <motion.a
                whileHover={reduceMotion ? {} : { y: -3 }}
                whileTap={reduceMotion ? {} : { scale: 0.97 }}
                href={resume}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 rounded-lg bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                View Resume
                <FiArrowUpRight size={18} />
              </motion.a>

              <motion.a
                whileHover={reduceMotion ? {} : { y: -3 }}
                href={contact?.github ?? "https://github.com/pawanpatel951"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-6 py-3.5 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600"
              >
                <FiGithub size={18} />
                GitHub
              </motion.a>

            </div>

          </motion.div>

          {/* Right Developer Window */}

          <motion.div
            {...reveal}
            className="min-w-0 rounded-2xl bg-slate-100 p-3 sm:p-5"
          >

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg">

              {/* Window Header */}

              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-4 sm:px-5">

                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>

                <span className="font-mono text-xs font-medium text-slate-500">
                  developer.js
                </span>

                <FiCode className="text-lg text-slate-500" />

              </div>

              {/* Animated Code Lines */}

              <div className="overflow-x-auto px-2 py-6 sm:px-5">

                {codeLines.map((line, index) => (
                  <motion.div
                    key={index}
                    initial={
                      reduceMotion
                        ? { opacity: 1 }
                        : { opacity: 0, x: -8 }
                    }
                    whileInView={{
                      opacity: 1,
                      x: 0,
                    }}
                    viewport={{ once: true }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.35,
                      delay: reduceMotion ? 0 : index * 0.07,
                    }}
                    className="flex min-h-[30px] items-center gap-2 font-mono text-[11px] leading-7 text-slate-700 sm:gap-4 sm:text-sm"
                  >

                    <span className="w-5 shrink-0 select-none text-right text-slate-400">
                      {index + 1}
                    </span>

                    <code className="whitespace-pre">
                      {line}
                    </code>

                  </motion.div>
                ))}

              </div>

              {/* Window Footer */}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3">

                <div className="flex items-center gap-2 text-[11px] font-medium text-emerald-600">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 motion-safe:animate-pulse" />
                  Ready for new projects
                </div>

                <span className="font-mono text-[10px] text-slate-500">
                  JavaScript · UTF-8
                </span>

              </div>

            </div>

          </motion.div>

        </div>

        {/* Development Expertise */}

        <div className="mt-12 grid divide-y divide-slate-200 border-t border-slate-200 pt-3 sm:mt-16 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:pt-8">

          {expertise.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.article
                key={item.id ?? item.title}
                data-cms-id={item.id}
                {...reveal}
                transition={{
                  duration: reduceMotion ? 0 : 0.5,
                  delay: reduceMotion ? 0 : index * 0.1,
                }}
                className="group py-6 sm:px-6 sm:py-1 sm:first:pl-0 sm:last:pr-0"
              >

                <div className="mb-4 flex items-center justify-between">

                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl transition-transform duration-300 motion-safe:group-hover:-translate-y-1 ${item.color}`}
                  >
                    <Icon />
                  </div>

                  <span className="font-mono text-xs text-slate-400">
                    {item.number}
                  </span>

                </div>

                <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                  {item.title}
                </h3>

                <p className="mt-2 max-w-xs text-sm leading-7 text-slate-500">
                  {item.text}
                </p>

              </motion.article>
            );
          })}

        </div>

      </div>
    </section>
  );
};

export default About;
