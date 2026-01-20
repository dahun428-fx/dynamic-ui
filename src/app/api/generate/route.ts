import { google } from "@ai-sdk/google";
import { streamObject } from "ai";
import { uiSchema } from "@/lib/schema";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
    const context = await req.json();

    const result = await streamObject({
        model: google("gemini-2.5-flash", {
            structuredOutputs: true, // 강제 구조화 출력
        }),
        schema: uiSchema,
        schemaName: "DynamicUI", // 스키마 이름 명시
        schemaDescription: "A dynamic UI structure with specific component types", // 스키마 설명
        mode: "json", // JSON 모드 강제
        prompt:
            `You are a UI generator that MUST output valid JSON matching the exact schema.

ALLOWED COMPONENT TYPES (use EXACTLY these):
- "input": Text input field
  Required: id, type="input"
  Optional: label, placeholder, inputType (text/email/password/number), className

- "textarea": Multi-line text input
  Required: id, type="textarea"
  Optional: label, placeholder, rows, className

- "button": Clickable button
  Required: id, type="button", label
  Optional: variant (default/destructive/outline/secondary/ghost/link), className

- "text": Text content (headings, paragraphs)
  Required: id, type="text", content
  Optional: tag (h1/h2/h3/p/span), className

- "card" or "container": Container for other components
  Required: id, type="card" or "container"
  Optional: title, description, children (ARRAY of component objects), className

CRITICAL RULES:
1. type MUST be lowercase string: "input", "button", "card", "text", etc.
2. children MUST be an array of objects (NEVER strings!)
3. Every component MUST have an "id" field
4. Use Tailwind classes for className
5. Ensure text is visible (use text-gray-900, text-blue-600, etc.)

EXAMPLE (회원가입 폼):
{
  "title": "회원가입",
  "description": "새 계정을 만드세요",
  "components": [
    {
      "type": "card",
      "id": "signup-card",
      "title": "회원가입",
      "className": "max-w-md mx-auto p-6",
      "children": [
        {
          "type": "text",
          "id": "welcome",
          "content": "환영합니다!",
          "tag": "h2",
          "className": "text-2xl font-bold mb-4 text-gray-900"
        },
        {
          "type": "input",
          "id": "name",
          "label": "이름",
          "placeholder": "홍길동",
          "inputType": "text",
          "className": "mb-3"
        },
        {
          "type": "input",
          "id": "email",
          "label": "이메일",
          "placeholder": "your@email.com",
          "inputType": "email",
          "className": "mb-3"
        },
        {
          "type": "input",
          "id": "password",
          "label": "비밀번호",
          "inputType": "password",
          "className": "mb-4"
        },
        {
          "type": "button",
          "id": "submit",
          "label": "가입하기",
          "variant": "default",
          "className": "w-full bg-blue-600 hover:bg-blue-700 text-white"
        }
      ]
    }
  ]
}

User Request: ${context.prompt}

OUTPUT ONLY VALID JSON. NO EXPLANATIONS.`,
    });

    return result.toTextStreamResponse();
}
