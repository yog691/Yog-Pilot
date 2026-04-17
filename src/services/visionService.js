// This service is intentionally lightweight so the app can run locally
// without extra OCR dependencies. Replace with a dedicated OCR provider later.
export class VisionService {
  async analyzeFrame(frameBase64) {
    const hasFrame = Boolean(frameBase64);

    return {
      text: hasFrame ? "Detected a primary action and a center content card." : "",
      elements: hasFrame
        ? [
            { type: "button", label: "Primary Action", position: "bottom" },
            { type: "card", label: "Main Content", position: "center" }
          ]
        : []
    };
  }
}
