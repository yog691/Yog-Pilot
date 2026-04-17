import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";

export function createVoiceRoutes(voiceController) {
  const router = Router();
  router.post("/transcribe", asyncHandler(voiceController.transcribe));
  router.post("/speak", asyncHandler(voiceController.speak));
  return router;
}
