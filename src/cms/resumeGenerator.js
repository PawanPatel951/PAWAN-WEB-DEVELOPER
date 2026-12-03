import { jsPDF } from "jspdf";

// =============================================
// SHARED RESUME PDF ENGINE
// =============================================

async function renderResumeDocument(
  JsPDF,
  input,
  resolveImage = value => value
) {
  const r = input || {};

  const clamp = (v, min, max, fallback) =>
    Number.isFinite(Number(v)) &&
    v !== "" &&
    v != null
      ? Math.max(min, Math.min(max, Number(v)))
      : fallback;

  // Support old and new template names.

  const aliases = {
    "modern-card": "modern",
    "clean-minimal": "minimal",
    "sidebar-pro": "creative",
    "compact-onepage": "classic"
  };

  const template =
    aliases[r.template] ||
    (
      ["modern", "classic", "minimal", "creative"]
        .includes(r.template)
        ? r.template
        : "modern"
    );

  const mode = ["one", "two", "auto"]
    .includes(r.pageMode)
      ? r.pageMode
      : "one";

  const font = ["helvetica", "times", "courier"]
    .includes(r.font)
      ? r.font
      : "helvetica";

  const preferredSize = clamp(
    r.fontSize, 8, 13, 10
  );

  const preferredMargin = clamp(
    r.margin, 12, 25, 14
  );

  // ===========================================
  // RESUME COLOR THEME
  // ===========================================

  const hex = /^#[a-f0-9]{6}$/i.test(r.color || "")
    ? r.color
    : "#2563eb";

  const accent = hex
    .slice(1)
    .match(/../g)
    .map(v => parseInt(v, 16));

  const ink = [22, 32, 49];

  const muted = [63, 76, 94];

  const faint = [220, 228, 239];

  const tint = accent.map(
    v => Math.round(v * .085 + 255 * .915)
  );

  const contrast =
    accent[0] * .299 +
    accent[1] * .587 +
    accent[2] * .114 > 157
      ? ink
      : [255, 255, 255];

  const accentText =
    accent[0] * .299 +
    accent[1] * .587 +
    accent[2] * .114 > 145
      ? accent.map(v => Math.round(v * .58))
      : accent;

  // ===========================================
  // TEXT NORMALIZATION
  // ===========================================

  const clean = v =>
    String(v ?? "")
      .replace(/[–—]/g, "-")
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/•/g, "-")
      .trim();

  // Include only visible sections.
  // Never delete or truncate visible content.

  const sections = (
    Array.isArray(r.sections)
      ? r.sections
      : []
  )
    .filter(s => s.visible && clean(s.title))
    .map(s => ({
      ...s,

      entries: (s.entries || [])
        .filter(e =>
          clean(e.title) || clean(e.text)
        )
    }))
    .filter(s => s.entries.length);

  // ===========================================
  // IMAGE LOADING
  // ===========================================

  async function load(value, label) {

    const src = resolveImage(value);

    if (!src) {
      throw new Error(
        label +
        " not available. Choose a file or turn it off."
      );
    }

    // Embedded JPEG and PNG images.

    if (
      /^data:image\/(jpeg|png);base64,/i.test(src)
    ) {
      return src;
    }

    return new Promise((resolve, reject) => {

      const img = new Image();

      if (!src.startsWith("data:")) {
        img.crossOrigin = "anonymous";
      }

      const timer = setTimeout(
        () => reject(
          new Error(
            label +
            " timed out. Choose an image file instead."
          )
        ),
        8000
      );

      img.onload = () => {

        clearTimeout(timer);

        try {

          const scale = Math.min(
            1,
            480 / Math.max(
              img.naturalWidth,
              img.naturalHeight
            )
          );

          const canvas =
            document.createElement("canvas");

          canvas.width = Math.max(
            1,
            Math.round(img.naturalWidth * scale)
          );

          canvas.height = Math.max(
            1,
            Math.round(img.naturalHeight * scale)
          );

          const ctx = canvas.getContext("2d");

          ctx.fillStyle = "#fff";

          ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
          );

          ctx.drawImage(
            img,
            0,
            0,
            canvas.width,
            canvas.height
          );

          resolve(
            canvas.toDataURL("image/jpeg", .86)
          );

        } catch (_) {

          reject(
            new Error(
              label +
              " cannot be embedded. Choose a file instead of a remote URL."
            )
          );

        }

      };

      img.onerror = () => {

        clearTimeout(timer);

        reject(
          new Error(
            label +
            " could not load. Choose a file instead."
          )
        );

      };

      img.src = src;

    });

  }

  // ===========================================
  // PROFILE PHOTO AND BRAND LOGO
  // ===========================================

  const [photo, logo] = await Promise.all([

    r.showPhoto && r.photo
      ? load(r.photo, "Profile photo")
      : null,

    r.showLogo !== false && r.logo
      ? load(r.logo, "Logo")
      : null

  ]);

  const showMark = r.showLogo !== false;

  const initials = (
    clean(r.name)
      .split(/\s+/)
      .map(v => v[0])
      .slice(0, 2)
      .join("") || "CV"
  ).toUpperCase();

  const contacts = [

    r.location,
    r.email,
    r.phone,
    r.github,
    r.linkedin,
    r.website

  ]
    .map(clean)
    .filter(Boolean);

  // ===========================================
  // CREATE PDF DOCUMENT
  // ===========================================

  function create(size, margin, density, limit) {

    const d = new JsPDF({

      orientation: "portrait",

      unit: "mm",

      format:
        r.paper === "letter"
          ? "letter"
          : "a4",

      compress: true

    });

    const W =
      d.internal.pageSize.getWidth();

    const H =
      d.internal.pageSize.getHeight();

    const sidebar = template === "creative";

    const rail = sidebar ? 48 : 0;

    const x =
      margin + rail + (sidebar ? 7 : 0);

    const width = W - x - margin;

    const bottom = H - margin - 5;

    const gap = 1.7 - density * .625;

    const lineFactor =
      1.27 - density * .085;

    let y = margin;

    let page = 1;

    // =========================================
    // FONT MANAGEMENT
    // =========================================

    const fontSet = (
      s,
      b = false,
      c = ink
    ) => {

      d.setFont(
        font,
        b ? "bold" : "normal"
      );

      d.setFontSize(s);

      d.setTextColor(...c);

    };

    const wrap = (t, s, b, w) => {

      fontSet(s, b);

      return d.splitTextToSize(
        clean(t),
        Math.max(5, w)
      );

    };

    const lh = s =>
      s * .352778 * lineFactor;

    // =========================================
    // IMAGE DRAWING
    // =========================================

    function picture(data, px, py, pw, ph) {

      if (!data) return;

      const p = d.getImageProperties(data);

      const f = Math.min(
        pw / p.width,
        ph / p.height
      );

      const iw = p.width * f;

      const ih = p.height * f;

      d.addImage(

        data,

        p.fileType || undefined,

        px + (pw - iw) / 2,

        py + (ph - ih) / 2,

        iw,

        ih,

        undefined,

        "FAST"

      );

    }

    // =========================================
    // LOGO / PERSONAL BRAND MARK
    // =========================================

    function mark(px, py, w) {

      if (!showMark) return;

      if (logo) {

        picture(
          logo,
          px,
          py,
          w,
          w
        );

        return;

      }

      // Initials fallback if logo is empty.

      d.setFillColor(...accent);

      d.roundedRect(
        px,
        py,
        w,
        w,
        1.5,
        1.5,
        "F"
      );

      fontSet(
        w * 1.3,
        true,
        contrast
      );

      d.text(

        initials,

        px + w / 2,

        py + w * .65,

        {
          align: "center"
        }

      );

    }

    // =========================================
    // HEADER AND TEMPLATE DESIGNS
    // =========================================

    function header() {

      // =======================================
      // CREATIVE SIDEBAR TEMPLATE
      // =======================================

      if (sidebar) {

        d.setFillColor(...tint);

        d.rect(
          0,
          0,
          margin + rail,
          H,
          "F"
        );

        d.setFillColor(...accent);

        d.rect(
          0,
          0,
          2.5,
          H,
          "F"
        );

        const sx = margin;

        const sw = rail - 5;

        let sy = margin;

        if (showMark) {

          mark(sx, sy, 11);

          sy += 14;

        }

        if (photo) {

          picture(
            photo,
            sx,
            sy,
            sw,
            32
          );

          sy += 35;

        }

        const nameSize =
          preferredSize > 11 ? 19 : 17;

        for (
          const t of wrap(
            r.name,
            nameSize,
            true,
            sw
          )
        ) {

          fontSet(nameSize, true);

          d.text(
            t,
            sx,
            sy + nameSize * .31
          );

          sy += nameSize * .40;

        }

        sy += 2;

        for (
          const t of wrap(
            r.role,
            10,
            true,
            sw
          )
        ) {

          fontSet(
            10,
            true,
            accentText
          );

          d.text(
            t,
            sx,
            sy + 3
          );

          sy += 4;

        }

        sy += 5;

        if (contacts.length) {

          fontSet(
            8.5,
            true,
            accentText
          );

          d.text(
            "CONTACT",
            sx,
            sy
          );

          sy += 4;

        }

        for (const c of contacts) {

          for (
            const t of wrap(
              c,
              8,
              false,
              sw
            )
          ) {

            fontSet(
              8,
              false,
              muted
            );

            d.text(
              t,
              sx,
              sy + 2.5
            );

            sy += 3.5;

          }

          sy += 1.3;

        }

        if (sy > bottom) {

          throw new Error(
            "Contact information is too long for the sidebar. Shorten it or select another template."
          );

        }

        y = margin;

        return;

      }

      // =======================================
      // MODERN / CLASSIC / MINIMAL
      // =======================================

      const modern =
        template === "modern";

      const classic =
        template === "classic";

      const pad =
        modern ? 5 : 0;

      const hx =
        margin +
        pad +
        (showMark ? 13 : 0);

      const right =
        photo ? 23 : 0;

      const hw =
        W -
        margin -
        pad -
        hx -
        right -
        (photo ? 4 : 0);

      const nsize =
        density === 2 ? 19 : 22;

      const roleSize = 10.5;

      const contactSize = Math.max(
        8,
        Math.min(9, size)
      );

      const names = wrap(
        r.name,
        nsize,
        true,
        hw
      );

      const roles = wrap(
        r.role,
        roleSize,
        true,
        hw
      );

      const cs = contacts.length

        ? wrap(
            contacts.join("  |  "),
            contactSize,
            false,
            hw
          )

        : [];

      const headH = Math.max(

        photo ? 28 : 0,

        showMark ? 11 : 0,

        names.length * nsize * .40 +
        roles.length * 4.5 +
        cs.length * 3.6 +
        3

      ) + pad * 2;

      if (
        margin + headH + 10 > bottom
      ) {

        throw new Error(
          "Resume header is too long. Shorten the name, title or contact links."
        );

      }

      // Modern header background.

      if (modern) {

        d.setFillColor(...tint);

        d.roundedRect(

          margin,
          margin,
          W - 2 * margin,
          headH,
          2.4,
          2.4,
          "F"

        );

        d.setFillColor(...accent);

        d.roundedRect(

          margin,
          margin,
          2,
          headH,
          1,
          1,
          "F"

        );

      }

      // Classic corporate header.

      if (classic) {

        d.setFillColor(...accent);

        d.rect(

          margin,
          margin,
          W - 2 * margin,
          1.1,
          "F"

        );

      }

      const py =
        margin +
        pad +
        (classic ? 2 : 0);

      if (showMark) {

        mark(
          margin + pad,
          py + 1,
          10
        );

      }

      if (photo) {

        picture(

          photo,

          W - margin - pad - right,

          py,

          right,

          28

        );

      }

      let hy = py;

      // Full name.

      for (const t of names) {

        fontSet(nsize, true);

        d.text(
          t,
          hx,
          hy + nsize * .31
        );

        hy += nsize * .40;

      }

      hy += .6;

      // Professional designation.

      for (const t of roles) {

        fontSet(
          roleSize,
          true,
          accentText
        );

        d.text(
          t,
          hx,
          hy + 3.1
        );

        hy += 4.5;

      }

      if (cs.length) {

        hy += .6;

      }

      // Contact information.

      for (const t of cs) {

        fontSet(
          contactSize,
          false,
          muted
        );

        d.text(
          t,
          hx,
          hy + 2.7
        );

        hy += 3.6;

      }

      y = Math.max(

        margin + headH,

        hy + 1

      ) + 3.4;

      if (!modern) {

        d.setDrawColor(...accent);

        d.setLineWidth(.48);

        d.line(
          margin,
          y,
          W - margin,
          y
        );

        y += 3;

      }

    }

    // =========================================
    // SMART PAGE MANAGEMENT
    // =========================================

    function newPage() {

      page++;

      if (page > limit) {

        throw {
          pageOverflow: true
        };

      }

      d.addPage();

      if (sidebar) {

        header();

      } else {

        d.setDrawColor(...accent);

        d.setLineWidth(.55);

        d.line(

          margin,
          margin,
          W - margin,
          margin

        );

        fontSet(
          8.5,
          true,
          muted
        );

        d.text(

          wrap(
            r.name,
            8.5,
            true,
            width
          )[0] || "",

          x,

          margin + 4

        );

        y = margin + 8;

      }

    }

    function ensure(h) {

      if (y + h > bottom) {

        newPage();

      }

    }

    // =========================================
    // TEXT AND PARAGRAPH RENDERING
    // =========================================

    function textLines(
      lines,
      s,
      b,
      c,
      indent = 0
    ) {

      for (const line of lines) {

        ensure(lh(s));

        fontSet(s, b, c);

        d.text(

          line,

          x + indent,

          y + s * .29

        );

        y += lh(s);

      }

    }

    function paragraph(
      t,
      s,
      b,
      c,
      indent = 0
    ) {

      textLines(

        wrap(
          t,
          s,
          b,
          width - indent
        ),

        s,
        b,
        c,
        indent

      );

    }

    // =========================================
    // COMPACT SKILLS AND SHORT ENTRIES
    // =========================================

    function mixed(title, body, s) {

      const label =
        clean(title) + ": ";

      fontSet(s, true);

      const lw =
        d.getTextWidth(label);

      if (lw > width * .48) {

        paragraph(
          title,
          s,
          true,
          ink
        );

        paragraph(
          body,
          s,
          false,
          muted
        );

        return;

      }

      fontSet(s, false);

      const words = clean(body)
        .split(/\s+/);

      let first = "";

      while (words.length) {

        const trial = first

          ? first + " " + words[0]

          : words[0];

        if (
          d.getTextWidth(trial) >
          width - lw
        ) {
          break;
        }

        first = trial;

        words.shift();

      }

      ensure(lh(s));

      fontSet(s, true);

      d.text(

        label,

        x,

        y + s * .29

      );

      fontSet(
        s,
        false,
        muted
      );

      if (first) {

        d.text(

          first,

          x + lw,

          y + s * .29

        );

      }

      y += lh(s);

      if (words.length) {

        paragraph(

          words.join(" "),

          s,

          false,

          muted

        );

      }

    }

    // =========================================
    // RENDER RESUME SECTIONS
    // =========================================

    header();

    const headingSize = Math.max(
      9.2,
      size + 1.05
    );

    for (const section of sections) {

      const heading = wrap(

        clean(section.title).toUpperCase(),

        headingSize,

        true,

        width - 3.5

      );

      const headHeight =
        heading.length *
        lh(headingSize) +
        1.7;

      ensure(

        headHeight +
        lh(size) * 1.8 +
        gap

      );

      y += gap;

      // Section accent decoration.

      if (template !== "minimal") {

        d.setFillColor(...accent);

        d.roundedRect(

          x,

          y + .55,

          1.45,

          Math.max(
            2.7,
            headingSize * .34
          ),

          .35,

          .35,

          "F"

        );

      }

      textLines(

        heading,

        headingSize,

        true,

        accentText,

        template === "minimal"
          ? 0
          : 3.5

      );

      // Section divider.

      if (template !== "minimal") {

        d.setDrawColor(...faint);

        d.setLineWidth(.22);

        d.line(

          x,

          y + .15,

          x + width,

          y + .15

        );

      }

      y += .9;

      // Render all visible section entries.

      for (const entry of section.entries) {

        const title =
          clean(entry.title);

        const body =
          clean(entry.text);

        const smallLabel =

          title &&

          body &&

          (

            section.id === "skills" ||

            title.length <= 23 ||

            (
              density === 2 &&
              title.length <= 38
            )

          );

        const titleLines = title

          ? wrap(
              title,
              size,
              true,
              width
            )

          : [];

        ensure(

          lh(size) *

          (
            title && body

              ? Math.min(
                  3,
                  titleLines.length + 1
                )

              : 1
          )

        );

        if (smallLabel) {

          mixed(
            title,
            body,
            size
          );

        } else {

          if (title) {

            textLines(

              titleLines,

              size,

              true,

              ink

            );

          }

          if (body) {

            paragraph(

              body,

              size,

              false,

              muted

            );

          }

        }

        y += gap;

      }

      y += 1.4 - density * .4;

    }

    // =========================================
    // FOOTER AND PAGE NUMBERING
    // =========================================

    const count =
      d.internal.getNumberOfPages();

    for (
      let i = 1;
      i <= count;
      i++
    ) {

      d.setPage(i);

      d.setDrawColor(...faint);

      d.setLineWidth(.22);

      d.line(

        x,

        H - 9,

        W - margin,

        H - 9

      );

      fontSet(
        7.8,
        false,
        muted
      );

      d.text(

        wrap(

          r.name,

          7.8,

          false,

          width - 18

        )[0] || "",

        x,

        H - 5.4

      );

      d.text(

        `${i} / ${count}`,

        W - margin,

        H - 5.4,

        {
          align: "right"
        }

      );

    }

    // PDF document metadata.

    d.setProperties({

      title:
        clean(r.name) + " | Resume",

      author:
        clean(r.name),

      subject:
        clean(r.role)

    });

    // Layout information for dashboard preview.

    d.resumeLayout = {

      pages: count,

      fontSize: size,

      margin,

      compacted:

        density !== 0 ||

        size < preferredSize ||

        margin < preferredMargin

    };

    return d;

  }

  // ===========================================
  // 1 PAGE / 2 PAGES / AUTO SMART FIT
  // ===========================================

  const limit =

    mode === "one"

      ? 1

      : mode === "two"

        ? 2

        : 50;

  const attempts = [

    [
      preferredSize,
      preferredMargin,
      0
    ]

  ];

  // Try reducing spacing before font size.
  // No visible resume content is removed.

  if (mode !== "auto") {

    attempts.push(

      [
        preferredSize,
        preferredMargin,
        .5
      ],

      [
        preferredSize,
        preferredMargin,
        1
      ],

      [
        preferredSize,
        12,
        1
      ]

    );

    for (

      let s = preferredSize;

      s >= 8;

      s -= .25

    ) {

      attempts.push([

        Math.round(s * 100) / 100,

        12,

        2

      ]);

    }

    attempts.push([
      8,
      12,
      2
    ]);

  }

  for (
    const [size, margin, density]
    of attempts
  ) {

    try {

      return create(

        size,

        margin,

        density,

        limit

      );

    } catch (error) {

      if (!error?.pageOverflow) {

        throw error;

      }

    }

  }

  throw new Error(

    `All visible content cannot fit within ${limit} page${limit === 1 ? "" : "s"} at a readable 8 pt. Shorten or hide a few entries, or choose ${limit === 1 ? "up to 2 pages" : "Auto pages"}. No content has been removed.`

  );

}

// =============================================
// SAFE PDF FILENAME
// =============================================

function resumeFilename(r) {

  return (

    String(
      r.filename || "Resume"
    )

      .replace(/\.pdf$/i, "")

      .replace(
        /[^a-zA-Z0-9_-]/g,
        "_"
      )

      .slice(0, 100)

    || "Resume"

  ) + ".pdf";

}

// =============================================
// ORIGINAL PORTFOLIO ASSETS
// =============================================

// Automatically resolve original project images,
// profile photograph and logo from src/assets.

const originalAssets = import.meta.glob(

  "../assets/*.{png,jpg,jpeg,webp,gif}",

  {
    eager: true,
    query: "?url",
    import: "default"
  }

);

// =============================================
// BUILD RESUME PDF
// =============================================

export async function buildResumePdf(

  resume,

  resolvePhoto = value => value

) {

  const data = {

    pageMode: "one",

    logo: "asset:logo.png",

    showLogo: true,

    ...resume

  };

  return renderResumeDocument(

    jsPDF,

    data,

    value => {

      if (typeof value !== "string") {

        return "";

      }

      if (value.startsWith("asset:")) {

        return (

          originalAssets[
            "../assets/" + value.slice(6)
          ] ||

          resolvePhoto(value) ||

          ""

        );

      }

      return resolvePhoto(value) || value;

    }

  );

}

// =============================================
// DOWNLOAD UPDATED RESUME
// =============================================

export async function downloadResume(

  resume,

  resolvePhoto

) {

  const doc = await buildResumePdf(

    resume,

    resolvePhoto

  );

  doc.save(

    resumeFilename(resume)

  );

}