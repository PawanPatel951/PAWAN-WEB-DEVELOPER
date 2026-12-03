
import { motion, useReducedMotion } from "framer-motion";

import {
  FaJava,
  FaPython,
  FaHtml5,
  FaCss3Alt,
  FaJs,
  FaReact,
  FaPhp,
  FaNodeJs,
  FaBootstrap,
  FaGitAlt,
  FaGithub,
} from "react-icons/fa";

import {
  SiC,
  SiCplusplus,
  SiTailwindcss,
  SiExpress,
  SiMongodb,
  SiMysql,
  SiSqlite,
  SiMongoose,
  SiGooglesheets,
  SiGoogleappsscript,
  SiPostman,
  SiVite,
  SiAxios,
  SiSwiper,
  SiReactrouter,
  SiJsonwebtokens,
  SiFramer,
} from "react-icons/si";

import {
  FiCode,
  FiDatabase,
  FiServer,
  FiMonitor,
  FiTool,
  FiLayers,
  FiMail,
  FiGlobe,
  FiBarChart2,
  FiZap,
  FiGrid,
} from "react-icons/fi";

const defaultskillGroups = [
  {
    id: "programming",
    title: "Programming Languages",
    icon: FiCode,
    description: "Core programming and problem-solving.",
    skills: [
      { name: "C", icon: SiC, color: "#00599C" },
      { name: "C++", icon: SiCplusplus, color: "#00599C" },
      { name: "Java", icon: FaJava, color: "#E76F00" },
      { name: "Python", icon: FaPython, color: "#3776AB" },
      { name: "JavaScript", icon: FaJs, color: "#CA8A04" },
      { name: "PHP", icon: FaPhp, color: "#777BB4" },
    ],
  },

  {
    id: "frontend",
    title: "Frontend Development",
    icon: FiMonitor,
    description: "Responsive and interactive user interfaces.",
    skills: [
      { name: "HTML5", icon: FaHtml5, color: "#E34F26" },
      { name: "CSS3", icon: FaCss3Alt, color: "#1572B6" },
      { name: "React.js", icon: FaReact, color: "#0891B2" },
      { name: "Tailwind CSS", icon: SiTailwindcss, color: "#06B6D4" },
      { name: "Bootstrap", icon: FaBootstrap, color: "#7952B3" },
    ],
  },

  {
    id: "backend",
    title: "Backend Development",
    icon: FiServer,
    description: "Server-side logic, APIs and authentication.",
    skills: [
      { name: "Node.js", icon: FaNodeJs, color: "#339933" },
      { name: "Express.js", icon: SiExpress, color: "#334155" },
      { name: "REST API", icon: FiGlobe, color: "#2563EB" },
      { name: "JWT", icon: SiJsonwebtokens, color: "#9333EA" },
      { name: "Nodemailer", icon: FiMail, color: "#16A34A" },
    ],
  },

  {
    id: "database",
    title: "Database & Integration",
    icon: FiDatabase,
    description: "Data management, storage and automation.",
    skills: [
      { name: "MongoDB", icon: SiMongodb, color: "#47A248" },
      { name: "MySQL", icon: SiMysql, color: "#4479A1" },
      { name: "SQL", icon: FiDatabase, color: "#2563EB" },
      { name: "SQLite", icon: SiSqlite, color: "#003B57" },
      { name: "Mongoose", icon: SiMongoose, color: "#880000" },
      {
        name: "Google Sheets",
        icon: SiGooglesheets,
        color: "#0F9D58",
      },
      {
        name: "Google Apps Script",
        icon: SiGoogleappsscript,
        color: "#4285F4",
      },
    ],
  },

  {
    id: "tools",
    title: "Developer Tools",
    icon: FiTool,
    description: "Development, testing and version control.",
    skills: [
      { name: "Git", icon: FaGitAlt, color: "#F05032" },
      { name: "GitHub", icon: FaGithub, color: "#24292E" },
      { name: "VS Code", icon: FiCode, color: "#007ACC" },
      { name: "Vite", icon: SiVite, color: "#646CFF" },
      { name: "Axios", icon: SiAxios, color: "#5A29E4" },
      { name: "Postman", icon: SiPostman, color: "#FF6C37" },
    ],
  },

  {
    id: "libraries",
    title: "Libraries & Frameworks",
    icon: FiLayers,
    description: "Animations, navigation and data visualization.",
    skills: [
      {
        name: "Framer Motion",
        icon: SiFramer,
        color: "#9333EA",
      },
      { name: "AOS", icon: FiZap, color: "#2563EB" },
      { name: "Swiper", icon: SiSwiper, color: "#0080FF" },
      { name: "Recharts", icon: FiBarChart2, color: "#059669" },
      {
        name: "React Router",
        icon: SiReactrouter,
        color: "#CA4245",
      },
      {
        name: "React Icons",
        icon: FiGrid,
        color: "#E91E63",
      },
    ],
  },
];

const SkillItem = ({ skill, index, reduceMotion }) => {
  const Icon = skill.icon;

  return (
    <motion.div
      data-cms-id={skill.id}
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 10 }
      }
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{ once: true }}
      transition={{
        duration: reduceMotion ? 0 : 0.35,
        delay: reduceMotion ? 0 : index * 0.035,
      }}
      whileHover={
        reduceMotion ? {} : { y: -3 }
      }
      className="group inline-flex min-h-[48px] items-center gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-3 transition-colors duration-300 hover:border-blue-200 hover:bg-blue-50/40 sm:px-4"
    >
      <Icon
        aria-hidden="true"
        style={{ color: skill.color }}
        className="shrink-0 text-xl transition-transform duration-300 motion-safe:group-hover:scale-110 sm:text-2xl"
      />

      <span className="text-xs font-semibold text-slate-700 sm:text-sm">
        {skill.name}
      </span>
    </motion.div>
  );
};

const cmsIcons = { FaBootstrap, FaCss3Alt, FaGitAlt, FaGithub, FaHtml5, FaJava, FaJs, FaNodeJs, FaPhp, FaPython, FaReact, FiBarChart2, FiCode, FiDatabase, FiGlobe, FiGrid, FiLayers, FiMail, FiMonitor, FiServer, FiTool, FiZap, SiAxios, SiC, SiCplusplus, SiExpress, SiFramer, SiGoogleappsscript, SiGooglesheets, SiJsonwebtokens, SiMongodb, SiMongoose, SiMysql, SiPostman, SiReactrouter, SiSqlite, SiSwiper, SiTailwindcss, SiVite };

const Skills = ({ items } = {}) => {
  const skillGroups = items ? items.map(item => ({ ...item, icon: Object.hasOwn(cmsIcons, item.icon) ? cmsIcons[item.icon] : FiCode, skills: item.skills.map(skill => ({ ...skill, icon: Object.hasOwn(cmsIcons, skill.icon) ? cmsIcons[skill.icon] : FiCode })) })) : defaultskillGroups;
  const reduceMotion = useReducedMotion();

  // Automatically calculate unique technologies.
  const totalSkills = new Set(
    skillGroups.flatMap((group) =>
      group.skills.map((skill) => skill.name)
    )
  ).size;

  return (
    <section
      id="skills"
      className="relative scroll-mt-24 bg-white py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">

        {/* ========================================
            SECTION HEADING
        ======================================== */}

        <motion.div
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 20 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: reduceMotion ? 0 : 0.6,
          }}
          className="mb-10 flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 lg:flex-row lg:items-end"
        >
          <div>
            <div className="mb-4 flex items-center gap-3">

              <span className="h-px w-8 bg-blue-600" />

              <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
                04 / TECHNICAL SKILLS
              </span>

            </div>

            <h2 className="text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              My technology{" "}
              <span className="text-blue-600">
                stack.
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
              The languages, frameworks and development tools
              I use to build modern web applications.
            </p>
          </div>

          {/* Dynamic Technology Count */}

          <div className="flex items-center gap-4 lg:pb-1">
            <span className="text-4xl font-bold tracking-tight text-blue-600">
              {totalSkills}
            </span>

            <div className="border-l border-slate-200 pl-4">
              <p className="text-sm font-semibold text-slate-800">
                Technologies
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Across {skillGroups.length} categories
              </p>
            </div>
          </div>

        </motion.div>

        {/* ========================================
            SKILL GROUPS
        ======================================== */}

        <div className="divide-y divide-slate-200">

          {skillGroups.map((group) => {
            const GroupIcon = group.icon;

            return (
              <motion.div
                key={group.id}
                data-cms-id={group.id}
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
                  amount: 0.1,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.45,
                }}
                className="grid items-center gap-5 py-6 first:pt-0 sm:py-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10"
              >

                {/* Category Information */}

                <div className="flex items-start gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-lg text-slate-600">
                    <GroupIcon aria-hidden="true" />
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {group.title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {group.description}
                    </p>
                  </div>

                </div>

                {/* Technology Icons */}

                <div className="flex min-w-0 flex-wrap gap-2.5 sm:gap-3">

                  {group.skills.map((skill, index) => (
                    <SkillItem
                      key={skill.id ?? skill.name}
                      skill={skill}
                      index={index}
                      reduceMotion={reduceMotion}
                    />
                  ))}

                </div>

              </motion.div>
            );
          })}

        </div>

        {/* ========================================
            BOTTOM NOTE
        ======================================== */}

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6">

          <div className="flex items-center gap-2.5">

            <span className="relative flex h-2 w-2">

              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 motion-safe:animate-ping" />

              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />

            </span>

            <span className="text-sm font-medium text-slate-600">
              Continuously learning and improving.
            </span>

          </div>

          <span className="text-xs text-slate-400">
            Full Stack Web Development
          </span>

        </div>

      </div>
    </section>
  );
};

export default Skills;
