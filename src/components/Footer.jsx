
import { motion, useReducedMotion } from "framer-motion";
import { FiCode, FiArrowUp } from "react-icons/fi";

const Footer = () => {
  const reduceMotion = useReducedMotion();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  };

  return (
    <footer className="border-t border-slate-200 bg-slate-50">

      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-6 sm:px-8 md:flex-row lg:px-12">

        {/* Brand Logo */}

        <a
          href="#home"
          aria-label="Pawan Patel Home"
          className="group flex items-center gap-2.5"
        >
          <motion.div
            whileHover={reduceMotion ? {} : { rotate: -8 }}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white"
          >
            <FiCode size={22} />

            <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-blue-400" />
          </motion.div>

          <div>
            <h2 className="text-xl font-extrabold leading-none tracking-tight text-slate-900">
              pawan<span className="text-blue-600">.</span>
            </h2>

            <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.18em] text-slate-500">
              Web Developer
            </p>
          </div>
        </a>

        {/* Copyright */}

        <p className="text-center text-xs leading-6 text-slate-500 sm:text-sm">
          © {new Date().getFullYear()}{" "}
          <span className="font-semibold text-slate-700">
            Pawan Patel.
          </span>{" "}
          Crafted with purpose.
        </p>

        {/* Back To Top */}

        <motion.button
          type="button"
          onClick={scrollToTop}
          whileHover={reduceMotion ? {} : { y: -3 }}
          whileTap={reduceMotion ? {} : { scale: 0.95 }}
          aria-label="Back to top"
          title="Back to top"
          className="group flex items-center gap-3 text-xs font-medium text-slate-500 transition-colors hover:text-blue-600"
        >
          <span>Back to top</span>

          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors duration-300 group-hover:border-blue-600 group-hover:bg-blue-600 group-hover:text-white">
            <FiArrowUp size={18} />
          </span>
        </motion.button>

      </div>

    </footer>
  );
};

export default Footer;
