
import { usePortfolio } from "./cms/usePortfolio";
import { FaWhatsapp } from "react-icons/fa";

// Components
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Projects from "./components/Projects";
import Services from "./components/Services";
import Skills from "./components/Skills";
import Certificates from "./components/Certificates";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

// Global CSS
import "./index.css";

// WhatsApp Configuration
const WHATSAPP_NUMBER = "919116012951";

const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hi Pawan, I visited your portfolio and would like to discuss a project."
)}`;

// Education Data
const defaultEducation = [
  {
    id: 1,
    year: "2025 — PRESENT",
    title: "Master of Computer Applications (MCA)",
    institute: "Bikaner Technical University",
  },
  {
    id: 2,
    year: "2022 — 2025",
    title: "Bachelor of Computer Applications (BCA)",
    institute: "Jai Narain Vyas University, Jodhpur",
  },
  {
    id: 3,
    year: "2021 — 2022",
    title: "ITI – COPA",
    institute: "Government ITI, Bilara",
  },
];

const App = () => {
  const cms = usePortfolio();
  const education = cms?.education ?? defaultEducation;
  const contact = cms?.contact?.[0];
  const chatUrl = contact ? `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent("Hi Pawan, I visited your portfolio and would like to discuss a project.")}` : whatsappUrl;
  return (
    <div className="min-h-screen bg-white text-slate-900">

      {/* Navbar */}
      <Navbar />

      {/* Main Website */}
      <main>

        {/* Home */}
        <Hero resume={cms?.resume} data={cms?.hero?.[0]} certificateCount={cms?.certificates?.length} contact={contact} />

        {/* About */}
        <About data={cms?.about?.[0]} items={cms?.expertise} profile={cms?.hero?.[0]} contact={contact} />

        {/* Projects */}
        <Projects items={cms?.projects} />

        {/* Services */}
        <Services items={cms?.services} />

        {/* Technical Skills */}
        <Skills items={cms?.skills} />

        {/* Certificates */}
        <Certificates items={cms?.certificates} />

        {/* Education */}
        <section
          id="education"
          className="scroll-mt-24 bg-white py-14 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">

            {/* Heading */}
            <div className="mb-9">

              <div className="mb-4 flex items-center gap-3">
                <span className="h-px w-8 bg-blue-600" />

                <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
                  Academic Journey
                </span>
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Academic{" "}
                <span className="text-blue-600">
                  background.
                </span>
              </h2>

            </div>

            {/* Education Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {education.map((item) => (
                <article
                  key={item.id}
                  data-cms-id={item.id}
                  className="group border-t-2 border-slate-200 py-5 transition-colors duration-300 hover:border-blue-600"
                >

                  <span className="text-xs font-semibold tracking-wider text-blue-600">
                    {item.year}
                  </span>

                  <h3 className="mt-3 text-base font-bold leading-7 text-slate-900">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {item.institute}
                  </p>

                </article>
              ))}

            </div>

          </div>
        </section>

        {/* Contact */}
        <Contact data={contact} />

      </main>

      {/* Footer */}
      <Footer />

      {/* Floating WhatsApp Button */}
      <a
        href={chatUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
        className="group fixed bottom-5 right-5 z-[90] flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-all duration-300 hover:bg-[#128C7E] motion-safe:hover:-translate-y-1 sm:bottom-7 sm:right-7 sm:h-14 sm:w-14"
      >
        <FaWhatsapp size={28} />
      </a>

    </div>
  );
};

export default App;
