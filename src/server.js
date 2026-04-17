import http from "http";
import { WebSocketServer } from "ws";
import { env } from "./config/env.js";
import { createApp } from "./app.js";
import { AiController } from "./controllers/aiController.js";
import { VoiceController } from "./controllers/voiceController.js";
import { AiService } from "./services/aiService.js";
import { VisionService } from "./services/visionService.js";
import { VoiceService } from "./services/voiceService.js";
import { StreamingService } from "./services/streamingService.js";
import { logInfo } from "./utils/logger.js";

export function buildServer() {
  const aiService = new AiService();
  const visionService = new VisionService();
  const voiceService = new VoiceService();

  const aiController = new AiController({ aiService, visionService });
  const voiceController = new VoiceController({ voiceService });

  const app = createApp({ aiController, voiceController });
  const server = http.createServer(app);

  const wss = new WebSocketServer({
    server,
    path: "/stream"
  });

  const streamingService = new StreamingService({
    aiService,
    visionService,
    voiceService
  });

  streamingService.attach(wss);

  return server;
}

export function startServer(port = env.port) {
  const server = buildServer();

  server.listen(port, () => {
    logInfo("yogpilot_backend_started", { port });
  });

  return server;
}
