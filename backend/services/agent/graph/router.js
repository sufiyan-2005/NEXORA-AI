
// import { getModel } from "../config/llmModels.js";
// import { agent } from "../controllers/agent.controller.js"
// export const router = async (state) => {
//   try {
//     // 1. Manual agent selection
//     if (state.agent && state.agent !== "auto") {
//       return {
//         ...state,
//         agent: state.agent
//       };
//     }

//     const userPrompt = state.prompt?.toLowerCase().trim() || "";

//     // 2. Uploaded file routing
//     if (state.file) {
//       if (state.file.mimetype === "application/pdf") {
//         return { ...state, agent: "pdfRag" };
//       }

//       if (state.file.mimetype?.startsWith("image/")) {
//         return { ...state, agent: "imageAnalyzer" };
//       }
//     }

//     // 3. Direct PDF creation intent
//     const pdfPatterns = [
//       /\b(create|generate|make|build|export)\b.*\bpdf\b/,
//       /\bpdf\b.*\b(on|about|of|for)\b/,
//       /\b(make|create|generate)\s+me\s+(a\s+)?pdf\b/,
//       /\b(save|convert)\b.*\bto\s+pdf\b/
//     ];

//     if (pdfPatterns.some(pattern => pattern.test(userPrompt))) {
//       return {
//         ...state,
//         agent: "pdf"
//       };
//     }

//     // 4. Direct PPT intent
//     const pptPatterns = [
//       /\b(create|generate|make|build)\b.*\b(ppt|pptx|powerpoint|presentation|slides)\b/,
//       /\b(ppt|pptx|powerpoint)\b.*\b(on|about|of)\b/
//     ];

//     if (pptPatterns.some(pattern => pattern.test(userPrompt))) {
//       return {
//         ...state,
//         agent: "ppt"
//       };
//     }

//     // 5. LLM-based routing
//     const llm = await getModel("router");

//     const systemPrompt = `
// You are an intelligent multi-agent router.

// Select exactly ONE agent for the user's request.

// Available agents:
// - chat
// - search
// - coding
// - pdf
// - ppt
// - vision

// Routing rules:

// CHAT:
// - Greetings
// - General conversation
// - Educational explanations
// - General knowledge
// - Casual questions

// SEARCH:
// - Latest information
// - Current events
// - News
// - Live information
// - Web research
// - Finding websites and online resources

// CODING:
// - Writing code
// - Debugging
// - Fixing programming errors
// - Code explanations
// - Software development
// - APIs and databases

// PDF:
// - Creating PDF documents
// - PDF generation
// - PDF editing or conversion
// - Requests to summarize or analyze PDF content
//   when no uploaded PDF file is being processed

// PPT:
// - Creating presentations
// - PowerPoint slides
// - Editing presentations

// VISION:
// - Generating images
// - Editing images
// - Creating logos, posters and illustrations
// - Image manipulation

// IMPORTANT:
// - Choose only one agent.
// - Prefer the agent that performs the requested action.
// - If the user requests current information, choose search.
// - If the request is about programming, choose coding.
// - Return ONLY valid JSON.
// - Do not include Markdown or explanations.

// Required JSON format:
// {"agent":"chat"}

// User request:
// ${state.prompt}
// `;

//     const response = await llm.invoke(systemPrompt);

//     // 6. Extract LLM response
//     let result = response.content;

//     if (Array.isArray(result)) {
//       result = result
//         .map(item => item.text || "")
//         .join("");
//     }

//     result = String(result)
//       .replace(/```json/gi, "")
//       .replace(/```/g, "")
//       .trim();

//     // 7. Parse JSON safely
//     const jsonMatch = result.match(/\{[\s\S]*\}/);

//     if (!jsonMatch) {
//       throw new Error("Invalid router response: " + result);
//     }

//     const parsed = JSON.parse(jsonMatch[0]);

//     const allowedAgents = [
//       "chat",
//       "search",
//       "coding",
//       "pdf",
//       "ppt",
//       "vision"
//     ];

//     const selectedAgent = String(parsed.agent || "")
//       .toLowerCase()
//       .trim();

//     if (!allowedAgents.includes(selectedAgent)) {
//       throw new Error("Invalid agent selected: " + selectedAgent);
//     }

//     console.log("User Prompt:", state.prompt);
//     console.log("Selected Agent:", selectedAgent);

//     return {
//       ...state,
//       agent: selectedAgent
//     };

//   } catch (error) {
//     console.error("Router Error:", error);

//     return {
//       ...state,
//       agent: "chat",
//       error: error.message
//     };
//   }
// };


import { getModel } from "../config/llmModels.js"
import { agent } from "../controllers/agent.controller.js"

export const router = async (state) => {

  if (state.agent && state.agent !== "auto") {
    return {
      ...state,
      agent: state.agent
    }
  }

  if(state.file){
if(state.file.mimetype==="application/pdf"){
    return {
      ...state,
      agent:"pdfRag"
    }
  }

    if(state.file.mimetype.startsWith("image/")){
    return {
      ...state,
      agent:"imageAnalyzer"
    }
  }
  }

  


  const llm = await getModel("router")

  const prompt = `
You are an agent router.

Your job is to classify the user's request and route it to exactly ONE of the available agents.

Available agents:
- chat
- search
- coding
- pdf
- ppt
- image

Rules:

chat:
- General conversation
- Explanations
- Learning and educational questions
- Casual questions
- Advice that does not require external/current information
- Greetings and small talk

search:
- Current events
- Latest information
- News
- Recent developments
- Internet lookup
- Real-time or frequently changing information
- Requests to find websites, articles, documentation, or online resources

coding:
- Writing code
- Debugging code
- Fixing errors
- Explaining code
- Refactoring
- Programming questions
- Software architecture
- APIs, libraries, frameworks, databases, CLI tools, etc.

pdf:
- Creating a PDF
- Reading or analyzing a PDF
- Summarizing a PDF
- Extracting information from a PDF
- Editing or converting PDF documents

ppt:
- Creating PowerPoint presentations
- Editing presentations
- Designing slides
- Creating slide content
- Converting information into a presentation

vision:
- Generating images
- Editing images
- Image manipulation
- Creating diagrams, illustrations, posters, logos, or visual designs

Important routing rules:
1. Choose exactly ONE agent.
2. If the request requires current/latest/live information, choose search.
3. If the request is primarily about programming or code, choose coding.
4. If the request involves a PDF, choose pdf.
5. If the request involves PowerPoint or slides, choose ppt.
6. If the user wants an image created or edited, choose image.
7. Otherwise, choose chat.
8. Do not explain your decision.
9. Return ONLY valid JSON.

User Query:
 ${state.prompt}
`

  const response = await llm.invoke(prompt)

  return {
    ...state,
    agent: response.content
      .trim()
      .toLowerCase()
  }

};