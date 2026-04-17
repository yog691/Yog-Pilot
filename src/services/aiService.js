import OpenAI from "openai";
import { env } from "../config/env.js";

export class AiService {
  constructor() {
    this.client = env.openAiApiKey ? new OpenAI({ apiKey: env.openAiApiKey }) : null;
  }

  getImageInput(frameBase64) {
    if (!frameBase64) {
      return null;
    }

    if (frameBase64.startsWith("data:image/")) {
      return {
        type: "input_image",
        image_url: frameBase64
      };
    }

    return {
      type: "input_image",
      image_url: `data:image/jpeg;base64,${frameBase64}`
    };
  }

  async generateGuide({ goal, visionContext, frameBase64 }) {
    if (!this.client) {
      return {
        instruction:
          "Tap the primary action near the bottom, then wait for the next screen before continuing.",
        step: {
          title: "Move forward",
          detail: "Use the main button that appears most prominent on screen.",
          confidence: 0.72
        },
        summary: `Fallback guidance created for goal: ${goal || "general help"}`
      };
    }

    const imageInput = this.getImageInput(frameBase64);

    const response = await this.client.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content:
            "You are a privacy-first mobile screen guidance assistant. Return concise JSON with instruction, step.title, step.detail, step.confidence, and summary."
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `Goal: ${goal}\nVision context: ${JSON.stringify(visionContext)}\nLook at the provided screen image and guide the user with the next single best step.`
            },
            ...(imageInput ? [imageInput] : [])
          ]
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "guide_response",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              instruction: { type: "string" },
              step: {
                type: "object",
                additionalProperties: false,
                properties: {
                  title: { type: "string" },
                  detail: { type: "string" },
                  confidence: { type: "number" }
                },
                required: ["title", "detail", "confidence"]
              },
              summary: { type: "string" }
            },
            required: ["instruction", "step", "summary"]
          }
        }
      }
    });

    return JSON.parse(response.output_text);
  }

  async generateAssistantReply({ prompt, history = [] }) {
    if (!this.client) {
      return {
        reply:
          "I can help with that. Tell me what is on your screen or what task you want to complete next."
      };
    }

    const conversation = history.map((message) => ({
      role: message.role,
      content: message.text
    }));

    const response = await this.client.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content:
            "You are Yogpilot, a privacy-first mobile AI assistant. Reply clearly, conversationally, and in 1 to 3 short sentences suitable for speaking aloud."
        },
        ...conversation,
        {
          role: "user",
          content: prompt
        }
      ]
    });

    return {
      reply: response.output_text
    };
  }

  async generateVoiceGuidanceTurn({
    task,
    command,
    currentStep,
    stepNumber = 0,
    userReply = "",
    history = []
  }) {
    if (!this.client) {
      const fallbackSteps = [
        "Open the app or website where you want to begin the task.",
        "Find the sign up or create account button and tap it.",
        "Enter the required details one field at a time.",
        "Submit the form and wait for the confirmation screen."
      ];
      const safeIndex = Math.max(0, Math.min(stepNumber, fallbackSteps.length - 1));
      const nextIndex =
        command === "next"
          ? Math.min(safeIndex + 1, fallbackSteps.length - 1)
          : command === "back"
            ? Math.max(safeIndex - 1, 0)
            : safeIndex;

      const selectedStep = fallbackSteps[nextIndex];

      return {
        task,
        stepNumber: nextIndex + 1,
        currentStep: selectedStep,
        simpleHelp: `Take it slowly: ${selectedStep}`,
        completed: nextIndex === fallbackSteps.length - 1 && command === "next",
        canGoBack: nextIndex > 0,
        suggestedCommand: command === "start" ? "next" : command
      };
    }

    const response = await this.client.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content:
            "You are Yogpilot, a real-time voice guidance tutor. Return JSON only. Give exactly one step at a time, keep instructions short and beginner-friendly, and react to commands start, next, repeat, back, and help. For help, simplify the current step instead of moving forward. If the task seems complete, mark completed true."
        },
        {
          role: "user",
          content: JSON.stringify({
            task,
            command,
            currentStep,
            stepNumber,
            userReply,
            history
          })
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "voice_guidance_turn",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              task: { type: "string" },
              stepNumber: { type: "number" },
              currentStep: { type: "string" },
              simpleHelp: { type: "string" },
              completed: { type: "boolean" },
              canGoBack: { type: "boolean" },
              suggestedCommand: {
                type: "string",
                enum: ["start", "next", "repeat", "back", "help"]
              }
            },
            required: [
              "task",
              "stepNumber",
              "currentStep",
              "simpleHelp",
              "completed",
              "canGoBack",
              "suggestedCommand"
            ]
          }
        }
      }
    });

    return JSON.parse(response.output_text);
  }
}
