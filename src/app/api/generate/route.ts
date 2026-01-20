import { google } from "@ai-sdk/google";
import { streamObject } from "ai";
import { z } from "zod";
import { SYSTEM_PROMPT, generateCreateAPIPrompt } from "@/lib/api-prompts";
import { repairAPISpec } from '@/lib/api-repair';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

// API Specification Schema for LLM output
const apiSpecificationSchema = z.object({
    id: z.string(),
    title: z.string(),
    version: z.string(),
    baseUrl: z.string(),
    description: z.string(),

    endpoints: z.array(z.object({
        id: z.string(),
        method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]),
        path: z.string(),
        summary: z.string(),
        description: z.string().optional(),
        tags: z.array(z.string()),

        parameters: z.array(z.object({
            name: z.string(),
            in: z.enum(["path", "query", "header"]),
            required: z.boolean(),
            schema: z.any(),
            description: z.string().optional(),
            example: z.any().optional()
        })).optional(),

        requestBody: z.object({
            required: z.boolean(),
            contentType: z.string(),
            schema: z.any(),
            example: z.any().optional(),
            description: z.string().optional()
        }).optional(),

        responses: z.array(z.object({
            statusCode: z.number(),
            description: z.string(),
            schema: z.any().optional(),
            example: z.any().optional()
        })),

        examples: z.array(z.object({
            name: z.string(),
            description: z.string().optional(),
            request: z.any().optional(),
            response: z.any().optional()
        })).optional()
    })),

    schemas: z.array(z.object({
        name: z.string(),
        type: z.string(),
        properties: z.any().optional(),
        required: z.array(z.string()).optional(),
        description: z.string().optional(),
        example: z.any().optional()
    })),

    metadata: z.object({
        createdAt: z.string(),
        updatedAt: z.string(),
        author: z.string().optional()
    })
});

export async function POST(req: Request) {
    const context = await req.json();
    const { prompt, apiName } = context;

    const result = await streamObject({
        model: google("gemini-2.5-flash"),
        schema: apiSpecificationSchema,
        system: SYSTEM_PROMPT,
        prompt: generateCreateAPIPrompt(prompt, apiName),
    });

    return result.toTextStreamResponse();
}
