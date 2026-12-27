import axios from "axios";
import { getModel } from "../config/llmModels.js";
import { uploadToS3 } from "../utils/uploadToS3.js";
import { getFromS3 } from "../utils/getFromS3.js";
import { deductCredits } from "../utils/deductCredits.js";
import { checkAgentLimit } from "../config/agentLimit.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function shortError(err) {
  const status = err?.response?.status;
  let detail = err?.message || "Image generation failed";

  const raw = err?.response?.data;
  if (raw && Buffer.isBuffer(raw)) {
    const text = raw.toString("utf8").replace(/[^\x20-\x7E\n]/g, "").trim();
    if (text && text.length < 300) detail = text;
  }

  return status ? `HTTP ${status}: ${detail}` : detail;
}

function cleanImagePrompt(rawPrompt) {
  return String(rawPrompt || "")
    .replace(/^(prompt\s*:|image prompt\s*:)/i, "")
    .replace(/[*_`#]/g, "")
    .replace(/[’‘]/g, "'")
    .replace(/[“”"]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 400); // Keep URL length safe for Pollinations
}

function detectImageType(buf, headerType = "") {
  if (!buf || buf.length < 2000) return null;

  // PNG magic bytes: 89 50 4E 47
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: "png", mime: "image/png" };
  }
  // JPEG magic bytes: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  // WEBP magic bytes: RIFF....WEBP
  if (
    buf.slice(0, 4).toString("ascii") === "RIFF" &&
    buf.slice(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mime: "image/webp" };
  }

  if (headerType.includes("image/png")) return { ext: "png", mime: "image/png" };
  if (headerType.includes("image/jpeg")) return { ext: "jpg", mime: "image/jpeg" };
  if (headerType.includes("image/webp")) return { ext: "webp", mime: "image/webp" };

  return null;
}

async function generateImageBuffer(prompt) {
  const cleanPrompt = cleanImagePrompt(prompt);
  if (!cleanPrompt) throw new Error("Empty image prompt");

  const encoded = encodeURIComponent(cleanPrompt);
  const seed = Math.floor(Math.random() * 1000000);

  // Use explicit model=flux, random seed, and enhance=false for accurate results
  const endpoints = [
    `https://image.pollinations.ai/prompt/${encoded}?model=flux&width=1024&height=1024&seed=${seed}&nologo=true&enhance=false`,
    `https://image.pollinations.ai/prompt/${encoded}?model=turbo&width=1024&height=1024&seed=${seed}&nologo=true&enhance=false`,
  ];

  const headers = {
    "User-Agent": "Mozilla/5.0",
    Accept: "image/*",
  };

  // Optional: If you have a Pollinations API key, add it in .env
  if (process.env.POLLINATIONS_API_KEY) {
    headers.Authorization = `Bearer ${process.env.POLLINATIONS_API_KEY}`;
  }

  let lastErr;

  for (const url of endpoints) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const res = await axios.get(url, {
          responseType: "arraybuffer",
          timeout: 60000,
          maxRedirects: 5,
          headers,
        });

        const buf = Buffer.from(res.data);
        const contentType = String(res.headers?.["content-type"] || "");
        const imageInfo = detectImageType(buf, contentType);

        if (imageInfo) {
          return { buffer: buf, ...imageInfo };
        }

        throw new Error(`Invalid image response (${contentType || "unknown type"})`);
      } catch (err) {
        lastErr = err;
        console.log(`[visionAgent] ${url.split("?")[0]} [try ${attempt}] -> ${shortError(err)}`);
        await sleep(1500 * attempt);
      }
    }
  }

  throw lastErr;
}

export const visionAgent = async (state) => {
  try {
    await checkAgentLimit(state.userId, "image");

    const llm = await getModel("image");
    const res = await llm.invoke(`
You are an expert AI image prompt engineer.
Rewrite the user request into a clear, vivid, single-paragraph image prompt (under 60 words).
Include subject, lighting, camera style, and key details.
Do NOT include quotes, markdown, or labels like "Prompt:". Return ONLY the raw prompt text.

User Request:
${state.prompt}
`);

    const rawText =
      typeof res?.content === "string"
        ? res.content
        : Array.isArray(res?.content)
          ? res.content.map((p) => p?.text || "").join(" ")
          : "";

    const promptText = cleanImagePrompt(rawText) || cleanImagePrompt(state.prompt);

    const { buffer, ext, mime } = await generateImageBuffer(promptText);
    const filename = `image-${Date.now()}.${ext}`;

    await uploadToS3(filename, buffer, mime);
    const downloadUrl = await getFromS3(filename, 24 * 60);
    await deductCredits(state.userId, "vision");

    return {
      ...state,
      file: { filename, url: downloadUrl },
      aiResponse: `
![Generated Image](${downloadUrl})

📥 [Download Image](${downloadUrl})

⏳ Link expires in 24 minutes.
`,
    };
  } catch (error) {
    console.log("[visionAgent] Failed:", shortError(error));
    return {
      ...state,
      aiResponse: "Sorry! Image generation failed. Please try again in a few moments.",
    };
  }
};




// import { getModel } from "../config/llmModels.js"
// import axios from "axios"
// import { uploadToS3 } from "../utils/uploadToS3.js"
// import { getFromS3 } from "../utils/getFromS3.js"
// import { deductCredits } from "../utils/deductCredits.js"
// import { checkAgentLimit } from "../config/agentLimit.js"
// export const visionAgent=async (state) => {

//     try {
//         await checkAgentLimit(state.userId,"image")
//          const llm=await getModel("image")
//     const res=await llm.invoke(`
//         You are an elite AI image prompt engineer.

// Convert the user request into a highly detailed image generation prompt.

// Requirements:

// - Cinematic lighting
// - Professional composition
// - Ultra realistic
// - High detail
// - Beautiful color palette
// - Sharp focus
// - 8K quality
// - Photorealistic
// - Depth of field
// - Professional photography
// - Stunning visuals

// Return only the image prompt.

// User Request:
// ${state.prompt}

//         `)

// const prompt=res.content.trim()

// const imageUrl=`https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}`

// const imageRes=await axios.get(imageUrl,{responseType:"arraybuffer"})
// await deductCredits(state.userId,"vision")
// const buffer=Buffer.from(imageRes.data)
// const filename=`image-${Date.now()}.png`

// await uploadToS3(filename,buffer,"image/png")
// const downloadUrl=await getFromS3(filename,24*60)

// return {
//     ...state,
//     aiResponse:`

// ![Generated Image](${downloadUrl})

// 📥 [Download Image](${downloadUrl})

// ⏳ Link expires in 10 minutes.`
// }
//     } catch (error) {
//        console.log(error)
//          return {
//             ...state,
//             aiResponse:error?.data?.message || "failed to generate image"
//         }
//     }
   


// }