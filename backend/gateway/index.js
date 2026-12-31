
// import express from "express";
// import dotenv from "dotenv";
// import proxy from "express-http-proxy";
// import cors from "cors";
// import dns from "dns";
// import cookieParser from "cookie-parser";
// import { getCurrentUser } from "./controllers/user.controller.js";
// import protect from "./middleWare/auth.middleware.js";
// import { proxyWithHeader } from "./utils/proxyWithHeader.js";
// import morgan from "morgan";

// dotenv.config();

// const port = process.env.PORT;

// dns.setServers(["8.8.8.8", "8.8.4.4"]);

// const app = express();

// // Remove trailing slash from frontend URL
// const frontendUrl = process.env.FRONTEND_URL?.trim().replace(/\/+$/, "");

// app.use(
//   cors({
//     origin: frontendUrl,
//     credentials: true,
//     methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//   })
// );

// app.use(morgan("dev"));
// app.use(cookieParser());

// app.use("/api/auth", proxy(process.env.AUTH_SERVICES));
// app.use("/api/chat", protect, proxyWithHeader(process.env.CHAT_SERVICES));
// app.use("/api/agent", protect, proxyWithHeader(process.env.AGENT_SERVICES));
// app.use("/api/billing", protect, proxyWithHeader(process.env.BILLING_SERVICES));

// app.get("/api/me", protect, getCurrentUser);

// app.get("/", (req, res) => {
//   res.json({ message: "hello from gateway v4" });
// });

// app.listen(port, () => {
//   console.log(`gateway started at ${port}`);
// });



import express from "express"
import dotenv from "dotenv"
import proxy from "express-http-proxy"
dotenv.config()
import cors from "cors"
import dns from "dns"
import cookieParser from "cookie-parser"
import { getCurrentUser } from "./controllers/user.controller.js"
import protect from "./middleWare/auth.middleware.js"
import { proxyWithHeader } from "./utils/proxyWithHeader.js"
import morgan from "morgan"
const port =process.env.PORT
dotenv.config()

dns.setServers(['8.8.8.8' , '8.8.4.4']);
const app=express()
app.use(cors({
    origin:process.env.FRONTEND_URL,
    credentials:true
}))
app.use(morgan("dev"))
app.use(cookieParser())
app.use("/api/auth",proxy(process.env.AUTH_SERVICES))
app.use("/api/chat",protect,proxyWithHeader(process.env.CHAT_SERVICES))
app.use("/api/agent",protect,proxyWithHeader(process.env.AGENT_SERVICES))
app.use("/api/billing",protect,proxyWithHeader(process.env.BILLING_SERVICES))
app.get("/api/me",protect,getCurrentUser)
app.get("/",(req,res)=>{
    res.json({message:"hello from gateway v5"})
})

app.listen(port,()=>{
    console.log(`gateway started at ${port}`)
})
