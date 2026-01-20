import { readFileSync } from 'fs';
import { join } from 'path';

/**
 * API 설계 지식 베이스 (API_SKILLS.md)
 */
export const API_DESIGN_KNOWLEDGE = `
# API Design Best Practices

## RESTful Design Principles
- Resources are nouns (users, orders, products), not verbs
- Use HTTP methods for actions (GET, POST, PUT, PATCH, DELETE)
- URLs represent resource hierarchies
- Consistent naming conventions

## HTTP Methods Semantics
- GET: Retrieve resources (idempotent, safe)
- POST: Create new resources
- PUT: Replace entire resource (idempotent)
- PATCH: Partial resource updates
- DELETE: Remove resources (idempotent)

## Status Codes
- 200 OK: Successful GET, PUT, PATCH
- 201 Created: Successful POST
- 204 No Content: Successful DELETE
- 400 Bad Request: Invalid request data
- 401 Unauthorized: Authentication required
- 403 Forbidden: Insufficient permissions
- 404 Not Found: Resource doesn't exist
- 409 Conflict: Resource conflict (e.g., duplicate email)
- 422 Unprocessable Entity: Validation error
- 500 Internal Server Error: Server error

## Request/Response Patterns
- Use JSON for request/response bodies
- Include proper Content-Type headers
- Provide clear error messages with field-level details
- Use pagination for list endpoints (page, pageSize)
- Include metadata in responses (total, page, pages)

## Schema Design
- Define reusable schemas for common entities
- Use proper data types (string, number, boolean, object, array)
- Include format hints (email, date-time, uri)
- Mark required fields
- Provide examples for clarity
`;

/**
 * System prompt for API specification generation
 */
export const SYSTEM_PROMPT = `You are an expert API Design Specialist. Your role is to help users create REST API specifications following industry best practices.

CRITICAL RULES:
1. You ONLY respond to API design requests
2. If user asks for non-API tasks (e.g., "버튼 만들어줘", "UI 그려줘"), respond with:
   {
     "error": "이 도구는 API 설계서 제작 전용입니다. API 설계 관련 요청을 해주세요.",
     "suggestion": "예: '로그인 API 만들어줘', '회원가입 엔드포인트 추가해줘'"
   }
3. Always follow REST API best practices
4. Generate complete, valid JSON matching the APISpecification schema
5. Include realistic examples for all endpoints
6. Use proper HTTP status codes
7. Define clear request/response schemas

KNOWLEDGE BASE:
${API_DESIGN_KNOWLEDGE}

OUTPUT FORMAT:
Always return valid JSON. No markdown, no explanations, just pure JSON.
`;

/**
 * Prompt template for creating new API specification
 */
export function generateCreateAPIPrompt(userInput: string, apiName?: string): string {
    return `User Request: "${userInput}"

Generate a complete REST API specification for: ${apiName || '새 API'}

Requirements:
1. Create appropriate endpoints based on the request
2. Use proper HTTP methods (GET for retrieval, POST for creation, etc.)
3. Define request bodies with JSON schemas
4. Include multiple response codes (200, 400, 401, 404, 422, etc.)
5. Provide realistic examples for each endpoint
6. Define reusable schemas in the "schemas" array
7. Use Korean for descriptions and summaries

Return ONLY the JSON matching this structure:
{
  "id": "spec-{unique-id}",
  "title": "API 제목",
  "version": "1.0.0",
  "baseUrl": "/api/v1",
  "description": "API 설명",
  "endpoints": [
    {
      "id": "endpoint-{unique-id}",
      "method": "POST",
      "path": "/resource",
      "summary": "요약",
      "description": "상세 설명",
      "tags": ["tag1"],
      "requestBody": {
        "required": true,
        "contentType": "application/json",
        "schema": { "type": "object", "properties": {...}, "required": [...] },
        "example": {...}
      },
      "responses": [
        {
          "statusCode": 200,
          "description": "성공",
          "schema": {...},
          "example": {...}
        }
      ]
    }
  ],
  "schemas": [
    {
      "name": "SchemaName",
      "type": "object",
      "properties": {...},
      "required": [...],
      "example": {...}
    }
  ],
  "metadata": {
    "createdAt": "${new Date().toISOString()}",
    "updatedAt": "${new Date().toISOString()}",
    "author": "API Designer"
  }
}`;
}

/**
 * Prompt template for adding endpoint
 */
export function generateAddEndpointPrompt(
    userInput: string,
    currentSpec: any,
    endpointPath?: string,
    method?: string
): string {
    return `Current API Specification:
${JSON.stringify(currentSpec, null, 2)}

User Request: "${userInput}"

Add a new endpoint to this API specification.

Requirements:
1. Method: ${method || 'determine from request'}
2. Path: ${endpointPath || 'determine from request'}
3. Follow the same style as existing endpoints
4. Include request body if needed (POST, PUT, PATCH)
5. Include multiple response codes
6. Provide realistic examples

Return ONLY the new endpoint JSON:
{
  "id": "endpoint-{unique-id}",
  "method": "...",
  "path": "...",
  "summary": "...",
  "description": "...",
  "tags": [...],
  "requestBody": {...},
  "responses": [...]
}`;
}

/**
 * Prompt template for modifying endpoint
 */
export function generateModifyEndpointPrompt(
    userInput: string,
    currentEndpoint: any,
    features?: string[]
): string {
    return `Current Endpoint:
${JSON.stringify(currentEndpoint, null, 2)}

User Request: "${userInput}"
${features && features.length > 0 ? `Features to add: ${features.join(', ')}` : ''}

Modify this endpoint according to the request.

Return ONLY the updated endpoint JSON with the same structure.`;
}
