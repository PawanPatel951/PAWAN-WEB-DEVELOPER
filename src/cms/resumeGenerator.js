import { jsPDF } from "jspdf";

// ==========================================
// RESUME PDF GENERATOR
// ==========================================

async function buildResumePdf(JsPDF, r, resolvePhoto) {

  const d = new JsPDF({
    orientation: "portrait",
    unit: "mm",
    format: r.paper || "a4"
  });

  const W = d.internal.pageSize.getWidth();
  const H = d.internal.pageSize.getHeight();

  const m = Number(r.margin) || 18;
  const fs = Number(r.fontSize) || 10;
  const font = r.font || "helvetica";

  const rgb = (r.color || "#14234b")
    .match(/[0-9a-f]{2}/gi)
    .map(x => parseInt(x, 16));

  const style = r.template || "modern";

  const side = style === "creative" ? 12 : 0;

  const x = m + side;
  const width = W - x - m;

  const normal = [42, 51, 65];
  const muted = [85, 96, 112];

  // Standard PDF fonts support Latin text.

  const txt = s => String(s || "")
    .replace(/[–—]/g, "-")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/•/g, "-");

  let y = m;

  // ========================================
  // FONT SETTINGS
  // ========================================

  function set(
    size,
    bold = false,
    color = normal
  ) {

    d.setFont(
      font,
      bold ? "bold" : "normal"
    );

    d.setFontSize(size);

    d.setTextColor(...color);

  }

  // ========================================
  // PAGE DECORATION
  // ========================================

  function pageDecor() {

    if (style === "creative") {

      d.setFillColor(...rgb);

      d.rect(0, 0, 8, H, "F");

    }

  }

  // ========================================
  // AUTOMATIC PAGE BREAK
  // ========================================

  function newPage() {

    d.addPage();

    pageDecor();

    y = m;

  }

  function ensure(h) {

    if (y + h > H - m - 9) {

      newPage();

    }

  }

  // ========================================
  // TEXT WRAPPING
  // ========================================

  function lines(
    text,
    size,
    bold = false,
    w = width
  ) {

    set(size, bold);

    return d.splitTextToSize(
      txt(text),
      w
    );

  }

  function write(
    text,
    size,
    bold = false,
    color = normal
  ) {

    const list = lines(text, size, bold);

    const lh = size * 0.3528 * 1.36;

    for (const line of list) {

      ensure(lh);

      set(size, bold, color);

      d.text(line, x, y);

      y += lh;

    }

  }

  pageDecor();

  // ========================================
  // PROFILE PHOTO
  // ========================================

  let photo = null;

  if (r.showPhoto && r.photo) {

    const src = resolvePhoto(r.photo);

    if (!src) {

      throw new Error(
        "Resume photo is unavailable. Change photo or switch it off."
      );

    }

    photo = await new Promise(
      (resolve, reject) => {

        const im = new Image();

        if (!src.startsWith("data:")) {

          im.crossOrigin = "anonymous";

        }

        const timer = setTimeout(
          () => reject(
            new Error("Photo loading timed out.")
          ),
          8000
        );

        im.onload = () => {

          clearTimeout(timer);

          try {

            const cv =
              document.createElement("canvas");

            cv.width = 300;
            cv.height = 360;

            const ctx = cv.getContext("2d");

            const ratio = Math.max(
              300 / im.width,
              360 / im.height
            );

            const sw = 300 / ratio;
            const sh = 360 / ratio;

            ctx.fillStyle = "#fff";

            ctx.fillRect(0, 0, 300, 360);

            ctx.drawImage(

              im,

              (im.width - sw) / 2,

              (im.height - sh) / 2,

              sw,

              sh,

              0,

              0,

              300,

              360

            );

            resolve(
              cv.toDataURL(
                "image/jpeg",
                0.88
              )
            );

          } catch (e) {

            reject(
              new Error(
                "Photo cannot be included in PDF. Use a CORS-enabled image or switch photo off."
              )
            );

          }

        };

        im.onerror = () => {

          clearTimeout(timer);

          reject(
            new Error(
              "Resume photo could not load."
            )
          );

        };

        im.src = src;

      }
    );

  }

  // ========================================
  // RESUME HEADER
  // ========================================

  const photoW = photo ? 26 : 0;

  const hw =
    width - photoW - (photo ? 6 : 0);

  const headerX = x;

  const contacts = [

    r.location,

    r.email,

    r.phone,

    r.github,

    r.linkedin,

    r.website

  ].filter(Boolean);

  const nameLines = lines(
    r.name,
    22,
    true,
    hw
  );

  const roleLines = lines(
    r.role,
    11,
    true,
    hw
  );

  const contactLines = contacts.flatMap(
    v => lines(v, 8.5, false, hw)
  );

  const headerH = Math.max(

    35,

    nameLines.length * 9 +
    roleLines.length * 5.5 +
    contactLines.length * 4.1 +
    10,

    photo ? 37 : 0

  );

  const modern = style === "modern";

  // Automatic header text contrast

  const white = modern && (

    rgb[0] * 0.299 +
    rgb[1] * 0.587 +
    rgb[2] * 0.114 < 155

  );

  // Modern template header background

  if (modern) {

    d.setFillColor(...rgb);

    d.rect(
      0,
      0,
      W,
      m + headerH,
      "F"
    );

  }

  let hy = m;

  // Full name

  set(
    22,
    true,
    white
      ? [255, 255, 255]
      : modern
        ? normal
        : rgb
  );

  nameLines.forEach(t => {

    d.text(t, headerX, hy + 5);

    hy += 9;

  });

  // Professional title

  set(
    11,
    true,
    white ? [255, 255, 255] : normal
  );

  roleLines.forEach(t => {

    d.text(t, headerX, hy + 3);

    hy += 5.5;

  });

  // Contact information

  set(
    8.5,
    false,
    white ? [255, 255, 255] : muted
  );

  contactLines.forEach(t => {

    d.text(t, headerX, hy + 2);

    hy += 4.1;

  });

  // Profile photograph

  if (photo) {

    d.addImage(

      photo,

      "JPEG",

      W - m - photoW,

      m,

      photoW,

      31.2

    );

  }

  y = m + headerH + 7;

  // Classic template divider

  if (style === "classic") {

    d.setDrawColor(...rgb);

    d.setLineWidth(0.6);

    d.line(
      x,
      y - 4,
      W - m,
      y - 4
    );

  }

  // ========================================
  // DYNAMIC RESUME SECTIONS
  // ========================================

  for (const s of r.sections || []) {

    // Skip hidden sections

    if (!s.visible || !s.title) continue;

    const heading = lines(

      s.title.toUpperCase(),

      fs + 1.5,

      true

    );

    ensure(
      heading.length * 5 + 12
    );

    y += 2;

    // Creative template decoration

    if (style === "creative") {

      d.setFillColor(...rgb);

      d.rect(

        x - 3,

        y - 4,

        1,

        heading.length * 5 + 1,

        "F"

      );

    }

    // Section heading

    write(

      s.title.toUpperCase(),

      fs + 1.5,

      true,

      rgb

    );

    // Section underline

    if (style !== "minimal") {

      d.setDrawColor(...rgb);

      d.setLineWidth(0.35);

      d.line(

        x,

        y - 1.5,

        W - m,

        y - 1.5

      );

    }

    y += 2;

    // Section entries

    for (const e of s.entries || []) {

      if (!e.title && !e.text) continue;

      ensure(

        (

          e.title

            ? Math.min(

                3,

                lines(e.title, fs, true).length

              ) * fs * 0.48

            : 0

        ) +

        fs * 0.5 + 1

      );

      if (e.title) {

        write(
          e.title,
          fs,
          true
        );

      }

      if (e.text) {

        write(

          e.text,

          fs,

          false,

          muted

        );

      }

      y += 2;

    }

    y += 2;

  }

  // ========================================
  // FOOTER AND PAGE NUMBER
  // ========================================

  const n = d.internal.getNumberOfPages();

  for (let i = 1; i <= n; i++) {

    d.setPage(i);

    set(8, false, muted);

    d.text(

      txt(r.name),

      x,

      H - 8

    );

    d.text(

      `${i} / ${n}`,

      W - m,

      H - 8,

      { align: "right" }

    );

  }

  return d;

}

// ==========================================
// CUSTOM PDF FILENAME
// ==========================================

function resumeFilename(r) {

  return (

    String(r.filename || "Resume")

      .replace(/\.pdf$/i, "")

      .replace(/[^a-zA-Z0-9_-]/g, "_")

      .slice(0, 100)

    || "Resume"

  ) + ".pdf";

}

// ==========================================
// DOWNLOAD RESUME PDF
// ==========================================

export async function downloadResume(
  resume,
  resolvePhoto
) {

  const doc = await buildResumePdf(

    jsPDF,

    resume,

    resolvePhoto

  );

  doc.save(
    resumeFilename(resume)
  );

}