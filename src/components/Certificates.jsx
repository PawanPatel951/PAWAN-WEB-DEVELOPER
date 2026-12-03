
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";

import {
  FiAward,
  FiMaximize2,
  FiExternalLink,
  FiX,
} from "react-icons/fi";

// Certificate Images

import internshipImg from "../assets/internships-netgram.png";
import genAIImg from "../assets/gen-AI.png";
import pythonImg from "../assets/python.png";
import digitalMarketingImg from "../assets/digital-marketing.png";

// Certificate Data

const certificates = [
  {
    id: 1,
    title: "Internship Certificate",
    issuer: "NetGram Travels",
    year: "2025",
    category: "Internship",
    image: internshipImg,
  },
  {
    id: 2,
    title: "Generative AI Certificate",
    issuer: "Online Learning Platform",
    year: "2025",
    category: "Generative AI",
    image: genAIImg,
  },
  {
    id: 3,
    title: "Python Certificate",
    issuer: "Online Learning Platform",
    year: "2025",
    category: "Programming",
    image: pythonImg,
  },
  {
    id: 4,
    title: "Digital Marketing Certificate",
    issuer: "Online Learning Platform",
    year: "2025",
    category: "Digital Marketing",
    image: digitalMarketingImg,
  },
];

// ======================================
// CERTIFICATE CARD
// ======================================

const CertificateCard = ({
  certificate,
  index,
  onView,
}) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      data-cms-id={certificate.id}
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 20 }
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
        delay: reduceMotion ? 0 : index * 0.08,
      }}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors duration-300 hover:border-blue-300"
    >

      {/* Original Certificate Image */}

      <div className="relative overflow-hidden border-b border-slate-100 bg-slate-50 p-3 sm:p-4">

        <div className="flex aspect-[4/3] items-center justify-center overflow-hidden">

          <img
            src={certificate.image}
            alt={certificate.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain transition-transform duration-500 motion-safe:group-hover:scale-[1.035]"
          />

        </div>

      </div>

      {/* Certificate Details */}

      <div className="flex flex-1 flex-col p-4 sm:p-5">

        <div className="mb-3 flex items-center justify-between gap-2">

          <span className="text-[11px] font-semibold uppercase tracking-wide text-blue-600">
            {certificate.category}
          </span>

          <span className="font-mono text-xs text-slate-400">
            {certificate.year}
          </span>

        </div>

        <h3 className="text-base font-bold leading-6 tracking-tight text-slate-900 sm:text-lg">
          {certificate.title}
        </h3>

        <p className="mt-2 text-xs leading-5 text-slate-500 sm:text-sm">
          {certificate.issuer}
        </p>

        {/* View Certificate Button */}

        <div className="mt-auto pt-5">

          <button
            type="button"
            onClick={(event) =>
              onView(certificate, event.currentTarget)
            }
            aria-label={`View ${certificate.title}`}
            className="group/button flex w-full items-center justify-between gap-3 border-t border-slate-200 pt-4 text-left text-sm font-semibold text-blue-600 transition-colors hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-blue-600"
          >

            <span>View certificate</span>

            <FiMaximize2
              size={16}
              className="shrink-0 transition-transform duration-300 motion-safe:group-hover/button:scale-110"
            />

          </button>

        </div>

      </div>

    </motion.article>
  );
};

// ======================================
// CERTIFICATE LIGHTBOX
// ======================================

const CertificateLightbox = ({
  certificate,
  onClose,
}) => {
  const closeButtonRef = useRef(null);
  const dialogRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!certificate) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }

      // Keep keyboard focus inside the modal.
      if (event.key === "Tab") {
        const elements =
          dialogRef.current?.querySelectorAll(
            'button:not([disabled]), a[href], [tabindex="0"]'
          );

        if (!elements?.length) return;

        const first = elements[0];
        const last = elements[elements.length - 1];

        if (
          event.shiftKey &&
          document.activeElement === first
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [certificate, onClose]);

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <AnimatePresence>

      {certificate && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.2,
          }}
          onClick={onClose}
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm sm:p-6"
        >

          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="certificate-modal-title"
            initial={
              reduceMotion
                ? false
                : { opacity: 0, scale: 0.97, y: 12 }
            }
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              scale: reduceMotion ? 1 : 0.97,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.25,
            }}
            onClick={(event) =>
              event.stopPropagation()
            }
            className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >

            {/* Lightbox Header */}

            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-200 px-4 py-4 sm:px-6">

              <div className="min-w-0">

                <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-blue-600">
                  Certificate preview
                </p>

                <h3
                  id="certificate-modal-title"
                  className="text-base font-bold text-slate-900 sm:text-xl"
                >
                  {certificate.title}
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  {certificate.issuer} · {certificate.year}
                </p>

              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close certificate preview"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xl text-slate-700 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                <FiX />
              </button>

            </div>

            {/* Full Certificate Image */}

            <div className="min-h-0 flex-1 overflow-auto bg-slate-100 p-3 sm:p-6">

              <img
                src={certificate.image}
                alt={`${certificate.title} full-size preview`}
                className="mx-auto block max-h-[68dvh] max-w-full object-contain"
              />

            </div>

            {/* Lightbox Footer */}

            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-4 sm:px-6">

              <span className="text-xs text-slate-500">
                Press ESC or click outside to close
              </span>

              <a
                href={certificate.image}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-800"
              >
                Open original
                <FiExternalLink size={15} />
              </a>

            </div>

          </motion.div>

        </motion.div>
      )}

    </AnimatePresence>,
    document.body
  );
};

// ======================================
// MAIN CERTIFICATES SECTION
// ======================================

const Certificates = ({
  items = certificates,
}) => {
  const [selectedCertificate, setSelectedCertificate] =
    useState(null);

  const triggerRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const handleView = (certificate, trigger) => {
    triggerRef.current = trigger;
    setSelectedCertificate(certificate);
  };

  const handleClose = () => {
    setSelectedCertificate(null);
    triggerRef.current?.focus();
  };

  return (
    <>

      <section
        id="certificates"
        className="scroll-mt-24 bg-white py-14 sm:py-20"
      >

        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">

          {/* Section Header */}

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
              duration: reduceMotion ? 0 : 0.5,
            }}
            className="mb-9 flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 sm:mb-12 lg:flex-row lg:items-end"
          >

            <div>

              <div className="mb-4 flex items-center gap-3">

                <span className="h-px w-8 bg-blue-600" />

                <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
                  05 / PROFESSIONAL CREDENTIALS
                </span>

              </div>

              <h2 className="text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                Learning beyond
                <span className="block text-blue-600 sm:inline">
                  {" "}the classroom.
                </span>
              </h2>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">
                Certifications and practical learning
                experiences that reflect my technical
                knowledge and professional development.
              </p>

            </div>

            {/* Dynamic Certificate Count */}

            <div className="flex shrink-0 items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-2xl text-blue-600">
                <FiAward aria-hidden="true" />
              </div>

              <div>

                <p className="text-2xl font-bold leading-none text-slate-900">
                  {String(items.length).padStart(2, "0")}
                </p>

                <p className="mt-1.5 text-xs text-slate-500">
                  Credentials
                </p>

              </div>

            </div>

          </motion.div>

          {/* Certificate Grid */}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {items.map((certificate, index) => (
              <CertificateCard
                key={certificate.id}
                certificate={certificate}
                index={index}
                onView={handleView}
              />
            ))}

          </div>

          {items.length === 0 && (
            <p className="py-10 text-center text-sm text-slate-500">
              Certificates will be added soon.
            </p>
          )}

        </div>

      </section>

      {/* Certificate Lightbox */}

      <CertificateLightbox
        certificate={selectedCertificate}
        onClose={handleClose}
      />

    </>
  );
};

export default Certificates;
