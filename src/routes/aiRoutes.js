import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";

export function createAiRoutes(aiController) {
  const router = Router();
  router.post("/guide", asyncHandler(aiController.guide));
  router.post("/respond", asyncHandler(aiController.respond));
  router.post("/voice-guide", asyncHandler(aiController.voiceGuide));
  return router;
}
