export const DEFAULT_RESUME = {

  // =========================================
  // PERSONAL INFORMATION
  // =========================================

  name: "Pawan Patel",

  role: "Full Stack Web Developer",

  location: "Jodhpur, Rajasthan, India",

  email: "",

  phone: "",

  github: "",

  linkedin: "",

  website: "",

  // =========================================
  // PROFILE PHOTO AND BRAND LOGO
  // =========================================

  photo: "asset:pawanp.jpeg",

  showPhoto: true,

  logo: "asset:logo.png",

  showLogo: true,

  // =========================================
  // RESUME DESIGN SETTINGS
  // =========================================

  // Available templates:
  // modern   = Modern Professional
  // classic  = Executive Clean
  // minimal  = Minimal ATS
  // creative = Creative Sidebar

  template: "modern",

  color: "#2563eb",

  // Available fonts:
  // helvetica
  // times
  // courier

  font: "helvetica",

  fontSize: 10,

  margin: 14,

  // Paper sizes:
  // a4
  // letter

  paper: "a4",

  // Page limits:
  // one  = Maximum 1 page
  // two  = Maximum 2 pages
  // auto = Automatic pagination

  pageMode: "one",

  filename: "Pawan_Patel_Resume",

  // =========================================
  // RESUME CONTENT SECTIONS
  // =========================================

  sections: [

    // =======================================
    // PROFESSIONAL SUMMARY
    // =======================================

    {

      id: "summary",

      title: "Professional Summary",

      visible: true,

      entries: [

        {

          title: "",

          text:
            "MCA student and Full Stack Web Developer with practical experience in building responsive websites and web applications. Skilled in React.js, JavaScript, Node.js, Express.js and database technologies. Interested in developing clean user interfaces, integrating APIs and creating useful digital solutions."

        }

      ]

    },

    // =======================================
    // TECHNICAL SKILLS
    // =======================================

    {

      id: "skills",

      title: "Technical Skills",

      visible: true,

      entries: [

        {

          title: "Frontend",

          text:
            "HTML5, CSS3, JavaScript, React.js, Bootstrap, Tailwind CSS"

        },

        {

          title: "Backend",

          text:
            "Node.js, Express.js, PHP, .NET"

        },

        {

          title: "Database",

          text:
            "MongoDB, MySQL, SQL"

        },

        {

          title: "Programming",

          text:
            "C, C++, Java, Python"

        },

        {

          title: "Tools",

          text:
            "VS Code, GitHub, MS Office, Canva, Google Sheets, Apps Script"

        }

      ]

    },

    // =======================================
    // INTERNSHIP EXPERIENCE
    // =======================================

    {

      id: "experience",

      title: "Internship Experience",

      visible: true,

      entries: [

        {

          title:
            "Frontend Developer Intern | NetGram IT Solutions, Jodhpur",

          text:
            "Worked on frontend UI components, responsive layouts and website performance improvements."

        }

      ]

    },

    // =======================================
    // SELECTED PROJECTS
    // =======================================

    {

      id: "projects",

      title: "Selected Projects",

      visible: true,

      entries: [

        // Project 01

        {

          title:
            "Vraj Creation India – E-Commerce Website",

          text:
            "Online storefront with product listings, shopping cart, checkout and API integration. React.js, Tailwind CSS, Node.js, Express.js and MongoDB."

        },

        // Project 02

        {

          title:
            "Vraj Creation – Admin & Inventory Dashboard",

          text:
            "Product management dashboard for product details, SKU, stock and inventory."

        },

        // Project 03

        {

          title:
            "NetGram Travels – Travel Website",

          text:
            "Responsive travel website with modern layouts and reusable React components. React.js and Tailwind CSS."

        },

        // Project 04

        {

          title:
            "Villa – Real Estate Website",

          text:
            "Responsive real estate website using HTML, CSS and JavaScript."

        },

        // Project 05

        {

          title:
            "NetCart – E-Commerce Website",

          text:
            "Shopping interface with product listings and cart functionality using HTML, CSS and JavaScript."

        },

        // Project 06

        {

          title:
            "Smart List Scanner",

          text:
            "React-based OCR application to scan item lists, edit quantities and print organized lists. React.js and Tesseract.js."

        }

      ]

    },

    // =======================================
    // EDUCATION
    // =======================================

    {

      id: "education",

      title: "Education",

      visible: true,

      entries: [

        {

          title:
            "Master of Computer Applications (MCA) | 2025 – Present",

          text:
            "Bikaner Technical University | Currently in 3rd Semester"

        },

        {

          title:
            "Bachelor of Computer Applications (BCA) | 2022 – 2025",

          text:
            "Jai Narain Vyas University, Jodhpur"

        },

        {

          title:
            "ITI – COPA | 2021 – 2022",

          text:
            "Government ITI, Bilara | 93%"

        }

      ]

    },

    // =======================================
    // CERTIFICATIONS
    // =======================================

    {

      id: "certificates",

      title: "Certifications",

      visible: true,

      entries: [

        {

          title: "",

          text:
            "NetGram IT Solutions – Frontend Developer Internship"

        },

        {

          title: "",

          text:
            "ExcelR – Vibe Coding with Generative AI"

        },

        {

          title: "",

          text:
            "ExcelR – Python Foundation"

        },

        {

          title: "",

          text:
            "WsCube Tech – Digital Marketing Fundamentals"

        }

      ]

    },

    // =======================================
    // LANGUAGES
    // =======================================

    {

      id: "languages",

      title: "Languages",

      visible: false,

      entries: []

    }

  ]

};