import { checkAgentLimit } from "../config/agentLimit.js";
import { getModel } from "../config/llmModels.js";
import { deductCredits } from "../utils/deductCredits.js";

function extractText(content) {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item.text === "string") return item.text;
        return "";
      })
      .join("\n");
  }
  return String(content ?? "");
}

function parseJsonObject(rawText) {
  const cleaned = extractText(rawText)
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    throw new Error("Model did not return valid JSON");
  }
}

async function fetchUnsplashImagesForTopic(query, count = 8) {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY;
  if (!accessKey || !query) return [];

  try {
    const url = `[https://api.unsplash.com/search/photos?query=$](https://api.unsplash.com/search/photos?query=$){encodeURIComponent(
      query
    )}&per_page=${count}&orientation=landscape`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Client-ID ${accessKey}`,
      },
    });

    if (!res.ok) return [];
    const json = await res.json();
    const results = Array.isArray(json?.results) ? json.results : [];

    return results
      .map((item) => item?.urls?.regular || item?.urls?.small)
      .filter(Boolean);
  } catch {
    return [];
  }
}

function injectDynamicImages(files = [], dynamicUrls = []) {
  if (!Array.isArray(files) || dynamicUrls.length === 0) return files || [];

  let idx = 0;

  return files.map((file) => {
    if (!file || typeof file.content !== "string") return file;

    const updatedContent = file.content.replace(
      /(<img\b[^>]*\bsrc\s*=\s*)(["'])([^"']*)\2/gi,
      (fullMatch, prefix, quote) => {
        const chosenUrl = dynamicUrls[idx % dynamicUrls.length];
        idx++;
        return `${prefix}${quote}${chosenUrl}${quote}`;
      }
    );

    return {
      ...file,
      content: updatedContent,
    };
  });
}

export const codingAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId, "coding");

    const intentLlm = await getModel("intent");
    const llm = await getModel("coding");

    const intentRes = await intentLlm.invoke(`
You are an intent classifier.

Return ONLY one of these values:
CODE_GENERATION
CODE_REVIEW
CODE_EXPLANATION
DEBUGGING
OPTIMIZATION
CONVERSION
DOCUMENTATION

User Request:
${state.prompt}
    `);

    const intent = extractText(intentRes.content).trim().toUpperCase();

    if (intent === "CODE_GENERATION") {
      const dynamicImages = await fetchUnsplashImagesForTopic(state.prompt, 8);

      const imageInstruction =
        dynamicImages.length > 0
          ? `
Use ONLY these real Unsplash URLs returned for the user's request (${state.prompt}):
${dynamicImages.map((u, i) => `${i + 1}. ${u}`).join("\n")}
Match each image naturally to the user's request and sections.
          `
          : `
Use image URLs directly matching the user's request (${state.prompt}) and each card/section's subject (for example, Unsplash URLs relevant to the specific item/topic in the user's prompt). Do not use unrelated random images.
          `;

      const prompt = `
You are NOXORA AI Coding Agent.

Generate the requested project.

Default stack:
- HTML
- CSS
- JavaScript

Use React / Express.js / Next.js / Vue ONLY if explicitly requested.

Rules:
- Responsive
- Modern UI
- CSS Variables
- Flexbox/Grid
- Smooth Scroll
- Hover Effects
- Beautiful spacing
- Single page unless user asks otherwise.

IMAGES
=========================
${imageInstruction}
- Ensure all <img> elements have proper object-fit: cover and clean aspect ratios so they never stretch or distort.

Return ONLY valid JSON.

Schema:
{
  "files": [
    {
      "name": "index.html",
      "content": "..."
    },
    {
      "name": "style.css",
      "content": "..."
    },
    {
      "name": "script.js",
      "content": "..."
    }
  ]
}

Rules:
- Output must start with {
- Output must end with }
- No markdown
- No explanation
- No extra text
- No \`\`\`
- Properly escape newlines (\\n) and quotes (\\") inside JSON strings
- Never mention intent

User Request:
${state.prompt}
      `;

      const res = await llm.invoke(prompt);
      const data = parseJsonObject(res.content);
      const finalFiles =
        dynamicImages.length > 0
          ? injectDynamicImages(data.files || [], dynamicImages)
          : data.files || [];

      await deductCredits(state.userId, "coding");

      return {
        ...state,
        aiResponse: "Code Generated Successfully.",
        artifacts: [
          {
            id: Date.now(),
            type: "Project",
            files: finalFiles,
            title: state.prompt,
          },
        ],
      };
    }

    const res = await llm.invoke(`
The user's request category is: ${intent}

Return Markdown only.

Never generate project files.

Use headings like:
# Overview
## Explanation
## Problems
## Improvements
## Best Practices
## Optimized Code (if needed)

User Request:
${state.prompt}
    `);

    const data = extractText(res.content);
    await deductCredits(state.userId, "coding");

    return {
      ...state,
      aiResponse: data,
      artifacts: [],
    };
  } catch (error) {
    console.error("codingAgent error:", error);
    return {
      ...state,
      aiResponse:
        error?.response?.data?.message ||
        error?.data?.message ||
        error?.message ||
        "failed to generate code",
      artifacts: [],
    };
  }
};

// import { checkAgentLimit } from "../config/agentLimit.js";
// import { getModel } from "../config/llmModels.js";
// import { deductCredits } from "../utils/deductCredits.js";

// function extractText(content) {
//   if (typeof content === "string") return content;
//   if (Array.isArray(content)) {
//     return content
//       .map((item) => {
//         if (typeof item === "string") return item;
//         if (item && typeof item.text === "string") return item.text;
//         return "";
//       })
//       .join("\n");
//   }
//   return String(content ?? "");
// }

// function parseJsonObject(rawText) {
//   const cleaned = extractText(rawText)
//     .replace(/^```json\s*/i, "")
//     .replace(/^```\s*/i, "")
//     .replace(/\s*```$/i, "")
//     .trim();

//   try {
//     return JSON.parse(cleaned);
//   } catch {
//     const firstBrace = cleaned.indexOf("{");
//     const lastBrace = cleaned.lastIndexOf("}");
//     if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
//       return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
//     }
//     throw new Error("Model did not return valid JSON");
//   }
// }

// function sanitizeImageUrlsInFiles(files = [], promptText = "") {
//   if (!Array.isArray(files)) return [];

//   const topicSlug =
//     String(promptText || "modern-ui")
//       .toLowerCase()
//       .replace(/[^a-z0-9]+/g, "-")
//       .replace(/^-|-$/g, "")
//       .slice(0, 30) || "modern-ui";

//   let counter = 1;

//   return files.map((file) => {
//     if (!file || typeof file.content !== "string") return file;

//     let updatedContent = file.content;

//     // Replace any unsplash / broken placeholder image URLs with reliable seed URLs
//     updatedContent = updatedContent.replace(
//       /(https?:\/\/(?:images\.unsplash\.com|source\.unsplash\.com|via\.placeholder\.com|placehold\.co)[^\s"'`<>)]*)/gi,
//       () => `[https://picsum.photos/seed/$](https://picsum.photos/seed/$){topicSlug}-${counter++}/800/500`
//     );

//     return {
//       ...file,
//       content: updatedContent,
//     };
//   });
// }

// export const codingAgent = async (state) => {
//   try {
//     await checkAgentLimit(state.userId, "coding");

//     const intentLlm = await getModel("intent");
//     const llm = await getModel("coding");

//     const intentRes = await intentLlm.invoke(`
// You are an intent classifier.

// Return ONLY one of these values:
// CODE_GENERATION
// CODE_REVIEW
// CODE_EXPLANATION
// DEBUGGING
// OPTIMIZATION
// CONVERSION
// DOCUMENTATION

// User Request:
// ${state.prompt}
//     `);

//     const intent = extractText(intentRes.content).trim().toUpperCase();

//     if (intent === "CODE_GENERATION") {
//       const prompt = `
// You are NOXORA AI Coding Agent.

// Generate the requested project.

// Default stack:
// - HTML
// - CSS
// - JavaScript

// Use React / Express.js / Next.js / Vue ONLY if explicitly requested.

// Rules:
// - Responsive
// - Modern UI
// - CSS Variables
// - Flexbox/Grid
// - Smooth Scroll
// - Hover Effects
// - Beautiful spacing
// - Single page unless user asks otherwise.

// IMAGES
// =========================
// - Never guess Unsplash URLs or use broken image links or via.placeholder.com.
// - Always use working image URLs like:
//   [https://picsum.photos/seed/](https://picsum.photos/seed/)<topic>-1/800/500
//   [https://picsum.photos/seed/](https://picsum.photos/seed/)<topic>-2/800/500
// - For every <img> tag, also include an onerror fallback:
//   onerror="this.onerror=null;this.src='[https://picsum.photos/seed/fallback-1/800/500](https://picsum.photos/seed/fallback-1/800/500)';"

// Return ONLY valid JSON.

// Schema:
// {
//   "files": [
//     {
//       "name": "index.html",
//       "content": "..."
//     },
//     {
//       "name": "style.css",
//       "content": "..."
//     },
//     {
//       "name": "script.js",
//       "content": "..."
//     }
//   ]
// }

// Rules:
// - Output must start with {
// - Output must end with }
// - No markdown
// - No explanation
// - No extra text
// - No \`\`\`
// - Properly escape newlines (\\n) and quotes (\\") inside JSON strings
// - Never mention intent

// User Request:
// ${state.prompt}
//       `;

//       const res = await llm.invoke(prompt);
//       const data = parseJsonObject(res.content);
//       const safeFiles = sanitizeImageUrlsInFiles(data.files || [], state.prompt);

//       await deductCredits(state.userId, "coding");

//       return {
//         ...state,
//         aiResponse: "Code Generated Successfully.",
//         artifacts: [
//           {
//             id: Date.now(),
//             type: "Project",
//             files: safeFiles,
//             title: state.prompt,
//           },
//         ],
//       };
//     }

//     const res = await llm.invoke(`
// The user's request category is: ${intent}

// Return Markdown only.

// Never generate project files.

// Use headings like:
// # Overview
// ## Explanation
// ## Problems
// ## Improvements
// ## Best Practices
// ## Optimized Code (if needed)

// User Request:
// ${state.prompt}
//     `);

//     const data = extractText(res.content);
//     await deductCredits(state.userId, "coding");

//     return {
//       ...state,
//       aiResponse: data,
//       artifacts: [],
//     };
//   } catch (error) {
//     console.error("codingAgent error:", error);
//     return {
//       ...state,
//       aiResponse:
//         error?.response?.data?.message ||
//         error?.data?.message ||
//         error?.message ||
//         "failed to generate code",
//       artifacts: [],
//     };
//   }
// };





// main code |
          // v

// import { checkAgentLimit } from "../config/agentLimit.js"
// import { getModel } from "../config/llmModels.js"
// import { deductCredits } from "../utils/deductCredits.js"

// export const codingAgent=async (state) => {
// try {
//    await checkAgentLimit(state.userId,"coding")
//    const intentLlm=await getModel("intent")
//    const llm=await getModel("coding")
//    const intentRes=await intentLlm.invoke(`
//     You are an intent classifier.

// Return ONLY one of these values.

// CODE_GENERATION
// CODE_REVIEW
// CODE_EXPLANATION
// DEBUGGING
// OPTIMIZATION
// CONVERSION
// DOCUMENTATION

// User Request:
// ${state.prompt}
//     `)
//     const intent=intentRes.content
//     if(intent=="CODE_GENERATION"){
//         const prompt=`
//         You are NOXORA AI Coding Agent.

// Generate the requested project.

// Default stack:
// - HTML
// - CSS
// - JavaScript

// Use React/ Express.js / Next.js / Vue ONLY if explicitly requested.

// Rules:

// - Responsive
// - Modern UI
// - CSS Variables
// - Flexbox/Grid
// - Smooth Scroll
// - Hover Effects
// - Beautiful spacing
// - Single page unless user asks otherwise.

// IMAGES
// =========================

// Always use real Unsplash images.

// Never use placeholders.

// Return ONLY valid JSON.

// Schema:

// {
//   "files":[
//     {
//       "name":"index.html",
//       "content":"..."
//     },
//     {
//       "name":"style.css",
//       "content":"..."
//     },
//     {
//       "name":"script.js",
//       "content":"..."
//     }
//   ]
// }

// Rules:

// - Output must start with {
// - Output must end with }
// - No markdown
// - No explanation
// - No extra text
// - No \`\`\`
// - Never mention intent

// User Request:
// ${state.prompt}
//         ` 
//         const res=await llm.invoke(prompt)
//         console.log(res)
//         const data=JSON.parse(res.content)
//         await deductCredits(state.userId,"coding")
        
//         return {
//             ...state,
//             aiResponse:"Code Generated Successfully.",
//             artifacts:[
//                 {
//                     id:Date.now(),
//                     type:"Project",
//                     files:data.files || [],
//                     title:state.prompt
//                 }
//             ]
//         }
//     }

//     const res=await llm.invoke(`
//         The user's request is:

// ${intent}

// Return Markdown only.

// Never generate project files.

// Use headings like:

// # Overview

// ## Explanation

// ## Problems

// ## Improvements

// ## Best Practices

// ## Optimized Code (if needed)

// User Request:

// ${state.prompt}
//         `)

//    const data=res.content   
//    await deductCredits(state.userId,"coding")
   
//    return {
//     ...state,
//     aiResponse:data,
//     artifacts:[]
//    }  
// } catch (error) {
//    console.log(error)
//          return {
//             ...state,
//             aiResponse:error?.data?.message || "failed to generate code",
//             artifacts:[]
//         }
// }
  
// }