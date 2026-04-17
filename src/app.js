import express from "express";
import cors from "cors";
import helmet from "helmet";
import { createAiRoutes } from "./routes/aiRoutes.js";
import { createVoiceRoutes } from "./routes/voiceRoutes.js";

export function createApp({ aiController, voiceController }) {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: "25mb" }));

  app.get("/health", (_req, res) => {
    res.json({
      status: "ok",
      privacy: "in-memory-only"
    });
  });

  app.use("/ai", createAiRoutes(aiController));
  app.use("/voice", createVoiceRoutes(voiceController));

  app.use((error, _req, res, _next) => {
    res.status(500).json({
      message: error.message || "Internal server error"
    });
  });

  return app;
}
