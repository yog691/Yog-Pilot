export class VoiceController {
  constructor({ voiceService }) {
    this.voiceService = voiceService;
  }

  transcribe = async (req, res) => {
    const result = await this.voiceService.transcribe({
      audioBase64: req.body.audioBase64 || "",
      mimeType: req.body.mimeType || "audio/wav"
    });

    return res.json(result);
  };

  speak = async (req, res) => {
    const result = await this.voiceService.synthesize(
      req.body.text || "",
      req.body.voice || "alloy"
    );
    return res.json(result);
  };
}
