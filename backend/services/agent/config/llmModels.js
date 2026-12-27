
import dotenv from "dotenv";
dotenv.config();

import { ChatOpenRouter } from "@langchain/openrouter";
import { ChatGroq } from "@langchain/groq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const groq = new ChatGroq({
  apiKey: process.env.GROQ_API_KEY,
  model: "openai/gpt-oss-20b",
  temperature: 0,
  maxRetries: 2,
});

const gemini = new ChatGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_API_KEY,
  model: "gemini-2.5-flash",
  temperature: 0,
  maxRetries: 2,
});

const openrouter = new ChatOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
  model: "deepseek/deepseek-chat",
  temperature: 0,
  maxTokens: 2500,
});

export const getModel = async (agent) => {
  switch (agent) {
    case "chat":
    case "search":
      return groq;

    case "coding":
      return openrouter;

    case "imageAnalyzer":
      return gemini;

    case "pdf":
      return gemini;

    default:
      return groq;
  }
};



// import dotenv from "dotenv";
// dotenv.config();
// import { ChatOpenRouter } from "@langchain/openrouter";
// import { ChatGroq } from "@langchain/groq";
// import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

// const groq = new ChatGroq({
//   apiKey: process.env.GROQ_API_KEY,    // groq models :-> 1. openai/gpt-oss-20b , 2. openai/gpt-oss-120b
//   model: "openai/gpt-oss-20b",        // Note: "openai/gpt-oss-120b" ki jagah groq supported model name use karo
//   temperature: 0,
//   // maxTokens: undefined,
//   maxRetries: 2,
// });

// const gemini = new ChatGoogleGenerativeAI({
//   apiKey: process.env.GOOGLE_API_KEY,
//   model: "gemini-2.5-flash",
//   temperature: 0,
//   maxRetries: 2,
// });

// const openrouter = new ChatOpenRouter({
//     model:"deepseek/deepseek-chat",
//     temperature:0,
//     maxTokens:2500
// })

// export const getModel=async (agent)=>{
//     switch (agent) {
//         case "chat":
//             return groq;
//         case "search" :    
//            return groq;
//         case "coding": 
//            return openrouter; 
//         case "imageAnalyzer": 
//            return gemini;   
    
//         default:
//             return groq;
//     }
// }