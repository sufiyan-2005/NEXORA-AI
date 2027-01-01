// import "dotenv/config";
// import express from "express";
// import proxy from "express-http-proxy";
// import cors from "cors";
// import dns from "dns";
// import cookieParser from "cookie-parser";
// import morgan from "morgan";
// import { getCurrentUser } from "./controllers/user.controller.js";
// import protect from "./middleWare/auth.middleware.js";
// import { proxyWithHeader } from "./utils/proxyWithHeader.js";

// const port = Number(process.env.PORT) || 8000;
// const authServiceUrl = process.env.AUTH_SERVICES?.trim().replace(/\/+$/, "");
// const chatServiceUrl = process.env.CHAT_SERVICES?.trim().replace(/\/+$/, "");
// const agentServiceUrl = process.env.AGENT_SERVICES?.trim().replace(/\/+$/, "");
// const billingServiceUrl = process.env.BILLING_SERVICES?.trim().replace(/\/+$/, "");

// dns.setServers(["8.8.8.8", "8.8.4.4"]);

// const app = express();

// const allowedOrigins = (process.env.FRONTEND_URL || "")
//   .split(",")
//   .map((u) => u.trim().replace(/\/+$/, ""))
//   .filter(Boolean);

// app.use(
//   cors({
//     origin(origin, callback) {
//       if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
//         return callback(null, true);
//       }
//       return callback(new Error(`CORS blocked for origin: ${origin}`));
//     },
//     credentials: true,
//     methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//   })
// );

// app.use(morgan("dev"));
// app.use(cookieParser());

// function createServiceProxy(targetUrl, serviceName) {
//   if (!targetUrl) {
//     return (_req, res) => {
//       res.status(503).json({ error: `${serviceName} URL is not configured` });
//     };
//   }

//   return proxy(targetUrl, {
//     timeout: 15000,
//     preserveHostHdr: false,
//     proxyReqPathResolver(req) {
//       return req.originalUrl;
//     },
//     proxyErrorHandler(err, res, next) {
//       console.error(`[gateway -> ${serviceName}] proxy error:`, err.code || err.message);
//       if (res.headersSent) return next(err);
//       res.status(502).json({
//         error: `Bad gateway: ${serviceName} unreachable`,
//         code: err.code || "PROXY_ERROR",
//       });
//     },
//   });
// }

// app.get("/health", (_req, res) => {
//   res.status(200).json({ status: "ok", service: "gateway" });
// });

// app.use("/api/auth", createServiceProxy(authServiceUrl, "auth"));
// app.use("/api/chat", protect, proxyWithHeader(chatServiceUrl));
// app.use("/api/agent", protect, proxyWithHeader(agentServiceUrl));
// app.use("/api/billing", protect, proxyWithHeader(billingServiceUrl));

// app.get("/api/me", protect, getCurrentUser);

// app.get("/", (_req, res) => {
//   res.json({ message: "hello from gateway v6" });
// });

// app.use((err, _req, res, _next) => {
//   console.error("[gateway] unhandled error:", err);
//   res.status(err.status || 500).json({ error: err.message || "Internal server error" });
// });

// app.listen(port, "0.0.0.0", () => {
//   console.log(`gateway started at ${port}`);
//   console.log("AUTH_SERVICES:", authServiceUrl || "MISSING");
// });



import express from "express"
import dotenv from "dotenv"
import proxy from "express-http-proxy"
dotenv.config()
import cors from "cors"
import cookieParser from "cookie-parser"
import { getCurrentUser } from "./controllers/user.controller.js"
import protect from "./middleWare/auth.middleware.js"
import { proxyWithHeader } from "./utils/proxyWithHeader.js"
import morgan from "morgan"
const port =process.env.PORT

const app=express()
app.use(cors({
    origin:process.env.FRONTEND_URL,
    credentials:true
}))
app.use(morgan("dev"))
app.use(cookieParser())
app.use("/api/auth",proxy(process.env.AUTH_SERVICE))
app.use("/api/chat",protect,proxyWithHeader(process.env.CHAT_SERVICE))
app.use("/api/agent",protect,proxyWithHeader(process.env.AGENT_SERVICE))
app.use("/api/billing",protect,proxyWithHeader(process.env.BILLING_SERVICE))
app.get("/api/me",protect,getCurrentUser)
app.get("/",(req,res)=>{
    res.json({message:"hello from gateway v5"})
})

app.listen(port,()=>{
    console.log(`gateway started at ${port}`)
})

