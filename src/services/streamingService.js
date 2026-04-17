import { clearInMemoryPayload } from "../utils/privacy.js";
import { logError } from "../utils/logger.js";

export class StreamingService {
  constructor({ aiService, visionService, voiceService }) {
    this.aiService = aiService;
    this.visionService = visionService;
    this.voiceService = voiceService;
  }

  attach(wss) {
    wss.on("connection", (socket) => {
      socket.send(
        JSON.stringify({
          type: "connected",
          payload: { status: "ready" }
        })
      );

      socket.on("message", async (rawMessage) => {
        let parsedMessage;

        try {
          parsedMessage = JSON.parse(rawMessage.toString());

          if (parsedMessage.type !== "frame") {
            return;
          }

          const { frameBase64, goal } = parsedMessage.payload;
          const visionContext = await this.visionService.analyzeFrame(frameBase64);
          const guide = await this.aiService.generateGuide({
            goal,
            visionContext,
            frameBase64
          });
          const voice = await this.voiceService.synthesize(guide.instruction);

          socket.send(
            JSON.stringify({
              type: "instruction",
              payload: {
                instruction: guide.instruction,
                step: guide.step,
                voice
              }
            })
          );
        } catch (error) {
          logError("streaming_message_failed", { error: error.message });
          socket.send(
            JSON.stringify({
              type: "error",
              payload: { message: "Unable to process the current screen frame." }
            })
          );
        } finally {
          clearInMemoryPayload(parsedMessage?.payload);
        }
      });
    });
  }
}
