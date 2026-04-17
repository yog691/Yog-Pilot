import OpenAI from "openai";
import { toFile } from "openai/uploads";
import { env } from "../config/env.js";

export class VoiceService {
  constructor() {
    this.client = env.openAiApiKey ? new OpenAI({ apiKey: env.openAiApiKey }) : null;
  }

  ensureClient() {
    if (!this.client) {
      throw new Error("OPENAI_API_KEY is required for speech features.");
    }
  }

  getFileExtension(mimeType = "") {
    const extensionMap = {
      "audio/mp4": "mp4",
      "audio/m4a": "m4a",
      "audio/mpeg": "mp3",
      "audio/mp3": "mp3",
      "audio/wav": "wav",
      "audio/x-wav": "wav",
      "audio/webm": "webm",
      "audio/ogg": "ogg",
      "audio/flac": "flac"
    };

    return extensionMap[mimeType] ?? "wav";
  }

  getBase64Payload(audioBase64 = "") {
    return audioBase64.includes(",") ? audioBase64.split(",")[1] : audioBase64;
  }

  async transcribe({ audioBase64, mimeType = "audio/wav" }) {
    this.ensureClient();

    const base64Payload = this.getBase64Payload(audioBase64);
    const buffer = Buffer.from(base64Payload, "base64");
    const extension = this.getFileExtension(mimeType);
    const file = await toFile(buffer, `recording.${extension}`, {
      type: mimeType
    });

    const response = await this.client.audio.transcriptions.create({
      file,
      model: "gpt-4o-mini-transcribe"
    });

    return {
      text: response.text,
      mode: "openai-stt"
    };
  }

  async synthesize(text, voice = "alloy") {
    this.ensureClient();

    const response = await this.client.audio.speech.create({
      model: "gpt-4o-mini-tts",
      voice,
      input: text,
      format: "mp3"
    });

    const buffer = Buffer.from(await response.arrayBuffer());

    return {
      text,
      audioBase64: buffer.toString("base64"),
      mimeType: "audio/mpeg",
      mode: "openai-tts",
      voice
    };
  }
}
