import pptxgen from "pptxgenjs";

const COLORS = {
  primary: "2563EB",
  primaryDark: "1E40AF",
  secondary: "0F172A",
  dark: "111827",
  text: "334155",
  light: "F8FAFC",
  border: "E2E8F0",
  white: "FFFFFF",
  muted: "64748B",
  accent: "60A5FA",
  paleBlue: "EFF6FF",
  paleIndigo: "EEF2FF",
};

const SW = 13.333;
const SH = 7.5;

export const generatePpt = async (data) => {
  const ppt = new pptxgen();

  ppt.layout = "LAYOUT_WIDE";
  ppt.author = "NEXORA AI";
  ppt.subject = data.title || "AI Generated Presentation";
  ppt.title = data.title || "NEXORA AI Presentation";
  ppt.company = "NEXORA AI";
  ppt.lang = "en-US";

  ppt.theme = {
    headFontFace: "Aptos Display",
    bodyFontFace: "Aptos",
    lang: "en-US",
  };

  const slides = Array.isArray(data?.slides) ? data.slides : [];

  addCover(ppt, data);

  slides.forEach((slideData, index) => {
    addContentSlide(
      ppt,
      slideData,
      index + 1,
      slides.length
    );
  });

  addThankYou(ppt);

  return ppt;
};


// ---------------- COVER SLIDE ----------------

const addCover = (ppt, data) => {
  const slide = ppt.addSlide();

  slide.background = {
    color: COLORS.secondary,
  };

  // Decorative background shapes
  slide.addShape(ppt.ShapeType.ellipse, {
    x: 9.4,
    y: -1.8,
    w: 5.5,
    h: 5.5,
    fill: {
      color: COLORS.primary,
      transparency: 65,
    },
    line: {
      color: COLORS.primary,
      transparency: 100,
    },
  });

  slide.addShape(ppt.ShapeType.ellipse, {
    x: 10.6,
    y: 3.8,
    w: 3.5,
    h: 3.5,
    fill: {
      color: COLORS.accent,
      transparency: 78,
    },
    line: {
      color: COLORS.accent,
      transparency: 100,
    },
  });

  // Top accent line
  slide.addShape(ppt.ShapeType.rect, {
    x: 0,
    y: 0,
    w: SW,
    h: 0.12,
    fill: {
      color: COLORS.accent,
    },
    line: {
      color: COLORS.accent,
    },
  });

  // Branding
  slide.addText("NEXORA AI", {
    x: 0.85,
    y: 0.65,
    w: 3,
    h: 0.35,
    fontFace: "Aptos",
    fontSize: 13,
    bold: true,
    charSpacing: 2,
    color: "BFDBFE",
    margin: 0,
  });

  slide.addShape(ppt.ShapeType.line, {
    x: 0.85,
    y: 1.35,
    w: 1.1,
    h: 0,
    line: {
      color: COLORS.accent,
      width: 3,
    },
  });

  // Main title
  slide.addText(data?.title || "Untitled Presentation", {
    x: 0.85,
    y: 1.75,
    w: 11.4,
    h: 1.35,
    fontFace: "Aptos Display",
    fontSize: 32,
    bold: true,
    color: COLORS.white,
    breakLine: false,
    valign: "mid",
    margin: 0,
    fit: "shrink",
  });

  // Subtitle
  slide.addText(data?.subtitle || "A presentation by NEXORA AI", {
    x: 0.9,
    y: 3.35,
    w: 10.5,
    h: 0.7,
    fontFace: "Aptos",
    fontSize: 17,
    color: "CBD5E1",
    margin: 0,
    valign: "top",
    fit: "shrink",
  });

  // Bottom branding
  slide.addShape(ppt.ShapeType.line, {
    x: 0.85,
    y: 6.65,
    w: 11.65,
    h: 0,
    line: {
      color: "334155",
      width: 1,
    },
  });

  slide.addText("GENERATED WITH NEXORA AI", {
    x: 0.85,
    y: 6.9,
    w: 5,
    h: 0.25,
    fontSize: 9,
    bold: true,
    charSpacing: 1.2,
    color: "94A3B8",
    margin: 0,
  });
};


// ---------------- CONTENT SLIDE ----------------

const addContentSlide = (ppt, slideData, page, total) => {
  const slide = ppt.addSlide();

  slide.background = {
    color: COLORS.white,
  };

  const title = slideData?.title || `Section ${page}`;

  const points = Array.isArray(slideData?.points)
    ? slideData.points
        .filter((point) => point !== null && point !== undefined)
        .map((point) => String(point).trim())
        .filter(Boolean)
        .slice(0, 6)
    : [];

  // Top accent strip
  slide.addShape(ppt.ShapeType.rect, {
    x: 0,
    y: 0,
    w: SW,
    h: 0.09,
    fill: {
      color: COLORS.primary,
    },
    line: {
      color: COLORS.primary,
    },
  });

  // Small section label
  slide.addText("NEXORA AI  /  PRESENTATION", {
    x: 0.7,
    y: 0.35,
    w: 5,
    h: 0.2,
    fontSize: 9,
    bold: true,
    charSpacing: 1.2,
    color: COLORS.muted,
    margin: 0,
  });

  // Slide title
  slide.addText(title, {
    x: 0.7,
    y: 0.75,
    w: 11.9,
    h: 0.65,
    fontFace: "Aptos Display",
    fontSize: 25,
    bold: true,
    color: COLORS.secondary,
    margin: 0,
    valign: "mid",
    fit: "shrink",
  });

  // Divider
  slide.addShape(ppt.ShapeType.line, {
    x: 0.7,
    y: 1.48,
    w: 11.95,
    h: 0,
    line: {
      color: COLORS.border,
      width: 1.2,
    },
  });

  // Bullet cards
  const startY = 1.72;
  const availableHeight = 4.85;
  const gap = 0.12;

  const count = Math.max(points.length, 1);
  const cardHeight = Math.min(
    0.92,
    (availableHeight - gap * (count - 1)) / count
  );

  if (points.length === 0) {
    slide.addText("No content available for this slide.", {
      x: 0.9,
      y: 2.3,
      w: 11,
      h: 0.5,
      fontSize: 16,
      color: COLORS.muted,
      margin: 0,
    });
  }

  points.forEach((point, index) => {
    const y = startY + index * (cardHeight + gap);

    const cardColor = index % 2 === 0
      ? COLORS.paleBlue
      : COLORS.light;

    // Card background
    slide.addShape(ppt.ShapeType.roundRect, {
      x: 0.72,
      y,
      w: 11.9,
      h: cardHeight,
      rectRadius: 0.08,
      fill: {
        color: cardColor,
      },
      line: {
        color: COLORS.border,
        width: 0.8,
      },
    });

    // Number circle
    slide.addShape(ppt.ShapeType.ellipse, {
      x: 0.98,
      y: y + (cardHeight - 0.36) / 2,
      w: 0.36,
      h: 0.36,
      fill: {
        color: COLORS.primary,
      },
      line: {
        color: COLORS.primary,
      },
    });

    slide.addText(String(index + 1).padStart(2, "0"), {
      x: 0.98,
      y: y + (cardHeight - 0.36) / 2 + 0.02,
      w: 0.36,
      h: 0.3,
      fontSize: 9,
      bold: true,
      color: COLORS.white,
      align: "center",
      valign: "mid",
      margin: 0,
    });

    // Point text
    slide.addText(point, {
      x: 1.55,
      y: y + 0.06,
      w: 10.65,
      h: cardHeight - 0.12,
      fontFace: "Aptos",
      fontSize: 15,
      color: COLORS.text,
      valign: "mid",
      margin: 0.04,
      breakLine: false,
      fit: "shrink",
      paraSpaceAfterPt: 0,
    });
  });

  // Footer divider
  slide.addShape(ppt.ShapeType.line, {
    x: 0.7,
    y: 6.85,
    w: 11.95,
    h: 0,
    line: {
      color: COLORS.border,
      width: 0.8,
    },
  });

  // Footer branding
  slide.addText("NEXORA AI", {
    x: 0.7,
    y: 7.02,
    w: 2,
    h: 0.2,
    fontSize: 9,
    bold: true,
    charSpacing: 1,
    color: COLORS.muted,
    margin: 0,
  });

  // Page number
  slide.addText(`${page} / ${total}`, {
    x: 11.7,
    y: 7.02,
    w: 0.9,
    h: 0.2,
    fontSize: 9,
    bold: true,
    color: COLORS.primary,
    align: "right",
    margin: 0,
  });
};


// ---------------- THANK YOU SLIDE ----------------

const addThankYou = (ppt) => {
  const slide = ppt.addSlide();

  slide.background = {
    color: COLORS.secondary,
  };

  // Decorative accent
  slide.addShape(ppt.ShapeType.ellipse, {
    x: 9.7,
    y: -1.6,
    w: 5,
    h: 5,
    fill: {
      color: COLORS.primary,
      transparency: 65,
    },
    line: {
      color: COLORS.primary,
      transparency: 100,
    },
  });

  slide.addShape(ppt.ShapeType.rect, {
    x: 0,
    y: 0,
    w: SW,
    h: 0.12,
    fill: {
      color: COLORS.accent,
    },
    line: {
      color: COLORS.accent,
    },
  });

  slide.addText("THANK YOU", {
    x: 0.8,
    y: 2.25,
    w: 11.7,
    h: 0.85,
    fontFace: "Aptos Display",
    fontSize: 38,
    bold: true,
    color: COLORS.white,
    align: "center",
    valign: "mid",
    margin: 0,
  });

  slide.addShape(ppt.ShapeType.line, {
    x: 5.7,
    y: 3.35,
    w: 1.9,
    h: 0,
    line: {
      color: COLORS.accent,
      width: 3,
    },
  });

  slide.addText("Created with NEXORA AI", {
    x: 0.8,
    y: 3.7,
    w: 11.7,
    h: 0.4,
    fontSize: 15,
    color: "CBD5E1",
    align: "center",
    margin: 0,
  });

  slide.addText("NEXORA AI", {
    x: 0,
    y: 6.9,
    w: SW,
    h: 0.25,
    fontSize: 10,
    bold: true,
    charSpacing: 2,
    color: "94A3B8",
    align: "center",
    margin: 0,
  });
};