import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  openAiApiKey: process.env.OPENAI_API_KEY || "",
  speechToTextApiKey: process.env.SPEECH_TO_TEXT_API_KEY || "",
  textToSpeechApiKey: process.env.TEXT_TO_SPEECH_API_KEY || "",
  firebaseConfig: process.env.FIREBASE_CONFIG || ""
};
