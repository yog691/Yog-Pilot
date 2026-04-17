import { clearInMemoryPayload } from "../utils/privacy.js";

export class AiController {
  constructor({ aiService, visionService }) {
    this.aiService = aiService;
    this.visionService = visionService;
  }

  guide = async (req, res) => {
    const payload = { ...req.body };
    const visionContext = await this.visionService.analyzeFrame(payload.frame);
    const guide = await this.aiService.generateGuide({
      goal: payload.goal,
      visionContext,
      frameBase64: payload.frame
    });

    clearInMemoryPayload(payload);
    return res.json(guide);
  };

  respond = async (req, res) => {
    const payload = { ...req.body };
    const result = await this.aiService.generateAssistantReply({
      prompt: payload.prompt || "",
      history: payload.history || []
    });

    clearInMemoryPayload(payload);
    return res.json(result);
  };

  voiceGuide = async (req, res) => {
    const payload = { ...req.body };
    const result = await this.aiService.generateVoiceGuidanceTurn({
      task: payload.task || "",
      command: payload.command || "start",
      currentStep: payload.currentStep || "",
      stepNumber: payload.stepNumber || 0,
      userReply: payload.userReply || "",
      history: payload.history || []
    });

    clearInMemoryPayload(payload);
    return res.json(result);
  };
}
