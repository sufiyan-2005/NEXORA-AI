
import { randomUUID } from "node:crypto";

import { getModel } from "../config/llmModels.js";
import { generatePdf } from "../utils/generatePdf.js";
import { getFromS3 } from "../utils/getFromS3.js";
import { uploadToS3 } from "../utils/uploadToS3.js";
import { deductCredits } from "../utils/deductCredits.js";
import { checkAgentLimit } from "../config/agentLimit.js";

// =====================================
// CONFIGURATION
// =====================================

const DOWNLOAD_EXPIRY = 24 * 60 * 60;

const MIN_SECTIONS = 6;
const MAX_SECTIONS = 8;

const MIN_POINTS = 5;
const MAX_POINTS = 7;

const MIN_POINT_WORDS = 25;

// =====================================
// EXTRACT LLM RESPONSE
// =====================================


function extractText(response) {
  if (typeof response === "string") {
    return response.trim();
  }

  // LangChain AIMessage
  const content = response?.content;

  if (typeof content === "string") {
    return content.trim();
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;

        if (typeof part?.text === "string") {
          return part.text;
        }

        if (typeof part?.content === "string") {
          return part.content;
        }

        return "";
      })
      .filter(Boolean)
      .join("\n")
      .trim();
  }

  // Other common response formats
  if (typeof response?.text === "string") {
    return response.text.trim();
  }

  if (typeof response?.output_text === "string") {
    return response.output_text.trim();
  }

  if (typeof response?.output === "string") {
    return response.output.trim();
  }

  return "";
}


// =====================================
// EXTRACT VALID JSON
// =====================================

function extractJson(rawContent) {
  const raw = extractText(rawContent)
    .replace(/^\uFEFF/, "")
    .trim();

  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const start = cleaned.indexOf("{");

  if (start === -1) {
    throw new Error("AI response does not contain JSON.");
  }

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < cleaned.length; i++) {
    const char = cleaned[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }

      continue;
    }

    if (char === '"') {
      inString = true;
    } else if (char === "{") {
      depth++;
    } else if (char === "}") {
      depth--;

      if (depth === 0) {
        return JSON.parse(cleaned.slice(start, i + 1));
      }
    }
  }

  throw new Error(
    "AI response is incomplete or was truncated. Please retry."
  );
}

// =====================================
// VALIDATE PDF DATA
// =====================================

function validatePdfData(parsed) {
  if (
    !parsed ||
    typeof parsed !== "object" ||
    Array.isArray(parsed)
  ) {
    throw new Error("Invalid PDF data received.");
  }

  const title =
    typeof parsed.title === "string"
      ? parsed.title.trim()
      : "";

  const subtitle =
    typeof parsed.subtitle === "string"
      ? parsed.subtitle.trim()
      : "";

  if (!title) {
    throw new Error("PDF title is missing.");
  }

  if (!Array.isArray(parsed.sections)) {
    throw new Error("PDF sections are missing.");
  }

  const sections = parsed.sections
    .filter(
      (section) =>
        section &&
        typeof section === "object" &&
        !Array.isArray(section)
    )
    .map((section, index) => ({
      heading:
        typeof section.heading === "string" &&
        section.heading.trim()
          ? section.heading.trim()
          : `Section ${index + 1}`,

      points: Array.isArray(section.points)
        ? section.points
            .filter((point) => typeof point === "string")
            .map((point) => point.trim())
            .filter(Boolean)
        : [],
    }))
    .filter(
      (section) =>
        section.points.length >= MIN_POINTS &&
        section.points.length <= MAX_POINTS &&
        section.points.every(
          (point) =>
            point.split(/\s+/).filter(Boolean).length >=
            MIN_POINT_WORDS
        )
    );

  if (
    sections.length < MIN_SECTIONS ||
    sections.length > MAX_SECTIONS
  ) {
    throw new Error(
      `Document must contain ${MIN_SECTIONS}-${MAX_SECTIONS} detailed sections.`
    );
  }

  return {
    title,
    subtitle,
    sections,
  };
}

// =====================================
// PARSE PDF PAYLOAD
// =====================================

function parsePdfPayload(rawContent) {
  const parsed = extractJson(rawContent);

  return validatePdfData(parsed);
}

// =====================================
// AI PROMPT
// =====================================

function createPdfPrompt(topic) {
  return `
You are NEXORA AI, a professional research writer,
academic writer and expert document creator.

Your job is to create a comprehensive, informative,
high-quality document based on the user's topic.

USER TOPIC:
${topic}

=====================================
CONTENT DEPTH REQUIREMENTS
=====================================

Create a detailed document, NOT a short summary.

1. Generate 6-8 meaningful sections.

2. Every section must contain 5-7 detailed points.

3. Each point must generally contain 35-60 words.

4. Explain concepts with sufficient depth.

5. Include definitions, explanations, reasoning,
   practical examples and relevant details.

6. Do not write one-line or generic bullet points.

7. Avoid repeating the same information in different sections.

8. Maintain a logical flow from basic concepts
   to advanced concepts.

9. Adapt the document structure to the topic.

10. Use professional, clear and grammatically
    correct English.

=====================================
SUGGESTED DOCUMENT STRUCTURE
=====================================

Select relevant sections according to the topic:

- Introduction
- Background and Fundamentals
- Core Concepts
- Detailed Working and Explanation
- Types and Classification
- Real-World Applications
- Advantages and Benefits
- Challenges and Limitations
- Practical Examples or Case Studies
- Future Scope
- Conclusion

Do not force irrelevant sections.

=====================================
QUALITY REQUIREMENTS
=====================================

- Explain WHY and HOW, not just WHAT.
- Include practical examples wherever relevant.
- Explain technical terms in understandable language.
- Use specific and meaningful information.
- Include comparisons where useful.
- Make the document valuable for learning and reference.
- Never add meaningless filler just to increase length.
- Do not invent facts, statistics or references.

=====================================
OUTPUT FORMAT
=====================================

Return ONLY valid JSON.

Use exactly this structure:

{
  "title": "Professional Document Title",
  "subtitle": "Detailed document description",
  "sections": [
    {
      "heading": "Introduction",
      "points": [
        "A comprehensive explanation of the topic with meaningful details and examples.",
        "Another detailed explanation containing relevant information."
      ]
    }
  ]
}

IMPORTANT RULES:

- Minimum 6 sections.
- Maximum 8 sections.
- Minimum 5 points per section.
- Maximum 7 points per section.
- Each point should generally contain 35-60 words.
- All points must be complete sentences.
- Do not use markdown inside JSON values.
- Do not return incomplete content.
- Do not stop before completing all sections.
- Ensure all JSON brackets and quotation marks are valid.

Return ONLY JSON.
`;
}

// =====================================
// RETRY PROMPT
// =====================================

function createRetryPrompt(topic, previousResponse, error) {
  return `
Your previous document generation failed validation.

Original topic:
${topic}

Reason for failure:
${error}

Previous AI response:
${previousResponse.slice(0, 12000)}

Generate a NEW complete document.

Follow the original document instructions.

Requirements:
- Return only valid JSON.
- Include 6-8 sections.
- Each section must contain 5-7 points.
- Each point must contain at least 25 words.
- Include a meaningful title and subtitle.
- Complete every section.
- Do not return explanations or markdown fences.
- Ensure the JSON is syntactically valid.

Do not simply return the previous incomplete response.
Generate the complete corrected document.
`;
}

// =====================================
// PDF AGENT
// =====================================

export const pdfAgent = async (state) => {
  try {
    // 1. Check agent limit

    await checkAgentLimit(state.userId, "pdf");

    // 2. Validate topic

    const topic = String(state.prompt || "").trim();

    if (!topic) {
      throw new Error(
        "Please provide a topic to generate your PDF."
      );
    }

    // 3. Initialize model

    const llm = await getModel("pdf");

    // 4. Generate detailed content

    const prompt = createPdfPrompt(topic);

    let data;
    let rawResponse = "";

    try {
      const response = await llm.invoke(prompt);

console.log("========== PDF LLM DEBUG ==========");

console.log("Response type:", typeof response);
console.log("Response keys:", Object.keys(response || {}));

console.log("Content:", response?.content);

console.log("Extracted response:", extractText(response?.content));

console.log("===================================");

rawResponse = extractText(response?.content);

data = parsePdfPayload(rawResponse);

    } catch (firstError) {
      console.warn(
        "[PDF AGENT] First generation failed:",
        firstError.message
      );

      // 5. Retry generation

      const retryPrompt = createRetryPrompt(
        topic,
        rawResponse,
        firstError.message
      );

      const retryResponse = await llm.invoke(
        prompt + "\n\n" + retryPrompt
      );

      data = parsePdfPayload(retryResponse?.content);
    }

    // 6. Generate PDF

    const pdfBuffer = await generatePdf(data);

    if (
      !Buffer.isBuffer(pdfBuffer) ||
      pdfBuffer.length === 0
    ) {
      throw new Error("Generated PDF is empty.");
    }

    // 7. Create unique filename

    const filename = `nexora-${randomUUID()}.pdf`;

    // 8. Upload to AWS S3

    await uploadToS3(
      filename,
      pdfBuffer,
      "application/pdf"
    );

    // 9. Generate download URL

    const downloadUrl = await getFromS3(
      filename,
      DOWNLOAD_EXPIRY
    );

    if (!downloadUrl) {
      throw new Error(
        "Unable to generate PDF download URL."
      );
    }

    // 10. Deduct credits

    await deductCredits(state.userId, "pdf");

    // 11. Calculate document statistics

    const totalPoints = data.sections.reduce(
      (total, section) =>
        total + section.points.length,
      0
    );

    const totalWords = data.sections.reduce(
      (total, section) =>
        total +
        section.points.reduce(
          (count, point) =>
            count + point.split(/\s+/).filter(Boolean).length,
          0
        ),
      0
    );

    // 12. Return response

    return {
      ...state,

      file: {
        filename,
        url: downloadUrl,
      },

      aiResponse: `
# PDF Generated Successfully 🎉

## ${data.title}

${data.subtitle}

### Document Overview

- **Sections:** ${data.sections.length}
- **Total Points:** ${totalPoints}
- **Total Words:** ${totalWords}
- **Format:** PDF
- **Generated By:** NEXORA AI

📥 [Download Your PDF](${downloadUrl})

_Your download link expires in 24 hours._
      `.trim(),
    };

  } catch (error) {
    console.error(
      "[NEXORA PDF AGENT ERROR]",
      error
    );

    return {
      ...state,

      file: null,

      aiResponse:
        error?.data?.message ||
        error?.message ||
        "Unable to generate PDF. Please try again.",
    };
  }
};