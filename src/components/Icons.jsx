import { FiCode, FiDatabase, FiGlobe, FiGrid, FiLayers, FiMonitor, FiServer, FiTool, FiZap, FiBarChart2, FiMail, FiSmartphone } from 'react-icons/fi';
import { FaBootstrap, FaCss3Alt, FaGitAlt, FaGithub, FaHtml5, FaJava, FaJs, FaNodeJs, FaPhp, FaPython, FaReact } from 'react-icons/fa';
import { SiAxios, SiC, SiCplusplus, SiExpress, SiFramer, SiGoogleappsscript, SiGooglesheets, SiJsonwebtokens, SiMongodb, SiMongoose, SiMysql, SiPostman, SiReactrouter, SiSqlite, SiSwiper, SiTailwindcss, SiVite } from 'react-icons/si';
const icons={FiCode,FiDatabase,FiGlobe,FiGrid,FiLayers,FiMonitor,FiServer,FiTool,FiZap,FiBarChart2,FiMail,FiSmartphone,FaBootstrap,FaCss3Alt,FaGitAlt,FaGithub,FaHtml5,FaJava,FaJs,FaNodeJs,FaPhp,FaPython,FaReact,SiAxios,SiC,SiCplusplus,SiExpress,SiFramer,SiGoogleappsscript,SiGooglesheets,SiJsonwebtokens,SiMongodb,SiMongoose,SiMysql,SiPostman,SiReactrouter,SiSqlite,SiSwiper,SiTailwindcss,SiVite};
export function SkillIcon({name, color, size=22}) {
  const Icon=icons[name] || FiCode;
  return <Icon color={/^#[\da-f]{6}$/i.test(color||'')?color:undefined} size={size} aria-hidden="true"/>;
}
