
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import {
  FiMail,
  FiPhone,
  FiMapPin,
  FiGithub,
  FiLinkedin,
  FiInstagram,
  FiArrowUpRight,
  FiCopy,
  FiCheck,
  FiGlobe,
} from "react-icons/fi";

import { FaWhatsapp } from "react-icons/fa";

// ========================================
// CONTACT CONFIGURATION
// ========================================

const DEFAULT_CONTACT = {
  email: "pawanpatelrj19@gmail.com",
  phone: "+91 91160 12951",
  phoneLink: "+919116012951",
  whatsapp: "919116012951",
  location: "Jodhpur, Rajasthan, India",
};

// ========================================
// CONTACT COMPONENT
// ========================================

const Contact = ({ data } = {}) => {
  const CONTACT = { ...DEFAULT_CONTACT, ...data };
const whatsappUrl = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
  "Hi Pawan, I visited your portfolio and would like to discuss a project."
)}`;

const socialLinks = [
  {
    icon: FiGithub,
    label: "GitHub",
    href: CONTACT.github || "https://github.com/pawanpatel951",
    color: "hover:bg-slate-900 hover:text-white",
  },
  {
    icon: FiLinkedin,
    label: "LinkedIn",
    href: CONTACT.linkedin || "https://www.linkedin.com/in/pawan-patel-928913367/",
    color: "hover:bg-[#0077B5] hover:text-white",
  },
  {
    icon: FiInstagram,
    label: "Instagram",
    href: CONTACT.instagram || "https://www.instagram.com/-.pavanpatel/",
    color: "hover:bg-pink-600 hover:text-white",
  },
];

const contactInfo = [
  {
    icon: FiMail,
    title: "Email address",
    value: CONTACT.email,
    href: `mailto:${CONTACT.email}`,
    color: "bg-blue-50 text-blue-600",
    copyable: true,
  },
  {
    icon: FiPhone,
    title: "Phone number",
    value: CONTACT.phone,
    href: `tel:${CONTACT.phoneLink}`,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: FiMapPin,
    title: "Based in",
    value: CONTACT.location,
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.location)}`,
    color: "bg-violet-50 text-violet-600",
    external: true,
  },
];


  const reduceMotion = useReducedMotion();
  const [copyStatus, setCopyStatus] = useState("");

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  };

  const reveal = {
    initial: reduceMotion
      ? false
      : { opacity: 0, y: 20 },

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
      id="contact"
      className="relative scroll-mt-24 border-t border-slate-100 bg-white py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">

        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">

          {/* =====================================
              LEFT — CONTACT INTRODUCTION
          ====================================== */}

          <motion.div
            {...reveal}
            className="min-w-0"
          >

            {/* Section Label */}

            <div className="mb-6 flex items-center gap-3">

              <span className="h-px w-8 bg-blue-600" />

              <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
                06 / CONTACT
              </span>

            </div>

            {/* Availability */}

            <div className="mb-5 flex items-center gap-2.5">

              <span className="relative flex h-2.5 w-2.5 shrink-0">

                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 motion-safe:animate-ping" />

                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />

              </span>

              <span className="text-sm font-medium text-emerald-700">
                Available for new projects
              </span>

            </div>

            {/* Main Heading */}

            <h2 className="text-4xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">

              Have something
              <br className="hidden sm:block" />

              {" "}in mind?

              <span className="mt-2 block text-blue-600">
                Let's talk.
              </span>

            </h2>

            <p className="mt-6 max-w-lg text-[15px] leading-8 text-slate-500 sm:text-base">
              Have a website idea, business requirement or
              an opportunity? I'd love to hear about it.
              Let's discuss how we can turn your ideas into
              something useful and impactful.
            </p>

            {/* Contact Buttons */}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">

              <motion.a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={
                  reduceMotion ? {} : { y: -3 }
                }
                whileTap={
                  reduceMotion ? {} : { scale: 0.98 }
                }
                className="inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-[#15803d] px-6 py-3.5 text-sm font-semibold text-white transition-colors duration-300 hover:bg-green-800"
              >

                <FaWhatsapp size={21} />

                Chat on WhatsApp

                <FiArrowUpRight size={17} />

              </motion.a>

              <motion.a
                href={`mailto:${CONTACT.email}?subject=Project%20Enquiry`}
                whileHover={
                  reduceMotion ? {} : { y: -3 }
                }
                className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition-colors duration-300 hover:border-blue-400 hover:text-blue-600"
              >

                <FiMail size={18} />

                Send an email

              </motion.a>

            </div>

            {/* Social Profiles */}

            <div className="mt-9 border-t border-slate-200 pt-6">

              <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Find me online
              </p>

              <div className="flex flex-wrap gap-3">

                {socialLinks.map((social) => {
                  const Icon = social.icon;

                  return (
                    <motion.a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${social.label}`}
                      title={social.label}
                      whileHover={
                        reduceMotion ? {} : { y: -3 }
                      }
                      className={`inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition-colors duration-300 ${social.color}`}
                    >

                      <Icon size={18} />

                      {social.label}

                    </motion.a>
                  );
                })}

              </div>

            </div>

          </motion.div>

          {/* =====================================
              RIGHT — CONTACT INFORMATION
          ====================================== */}

          <motion.div
            {...reveal}
            className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-8"
          >

            <div className="mb-6">

              <h3 className="text-xl font-bold tracking-tight text-slate-900">
                Contact information
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Choose the most convenient way to reach me.
              </p>

            </div>

            {/* Contact Details */}

            <div className="divide-y divide-slate-200 border-y border-slate-200">

              {contactInfo.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="flex min-w-0 items-center gap-3 py-5 sm:gap-4"
                  >

                    <a
                      href={item.href}
                      target={
                        item.external
                          ? "_blank"
                          : undefined
                      }
                      rel={
                        item.external
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="group flex min-w-0 flex-1 items-center gap-3 sm:gap-4"
                    >

                      {/* Icon */}

                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-xl transition-transform duration-300 motion-safe:group-hover:scale-105 sm:h-12 sm:w-12 ${item.color}`}
                      >
                        <Icon />
                      </div>

                      {/* Text */}

                      <div className="min-w-0 flex-1">

                        <p className="text-xs font-medium text-slate-500">
                          {item.title}
                        </p>

                        <p className="mt-1.5 break-words text-sm font-semibold leading-6 text-slate-800 transition-colors group-hover:text-blue-600">
                          {item.value}
                        </p>

                      </div>

                      {!item.copyable && (
                        <FiArrowUpRight
                          size={16}
                          className="shrink-0 text-slate-400 transition-colors group-hover:text-blue-600"
                        />
                      )}

                    </a>

                    {/* Copy Email */}

                    {item.copyable && (
                      <button
                        type="button"
                        onClick={copyEmail}
                        aria-label="Copy email address"
                        title="Copy email address"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 transition-colors hover:border-blue-300 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-blue-600"
                      >

                        {copyStatus === "copied" ? (
                          <FiCheck className="text-emerald-600" />
                        ) : (
                          <FiCopy />
                        )}

                      </button>
                    )}

                  </div>
                );
              })}

            </div>

            {/* Copy Feedback */}

            <p
              aria-live="polite"
              className="mt-2 text-xs text-slate-600"
            >
              {copyStatus === "copied"
                ? "Email address copied."
                : copyStatus === "failed"
                ? "Unable to copy. Please select the email manually."
                : ""}
            </p>

            {/* Remote Availability */}

            <div className="mt-6 flex items-start gap-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-lg text-blue-600">
                <FiGlobe />
              </div>

              <div>

                <p className="text-sm font-semibold text-slate-800">
                  Available for remote projects
                </p>

                <p className="mt-1 text-xs leading-6 text-slate-500">
                  Open to freelance work, collaborations
                  and development opportunities.
                </p>

              </div>

            </div>

          </motion.div>

        </div>

      </div>
    </section>
  );
};

export default Contact;
