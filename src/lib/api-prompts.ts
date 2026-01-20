import { readFileSync } from 'fs';
import { join } from 'path';

/**
 * FastAPI 설계 지식 베이스
 */
export const API_DESIGN_KNOWLEDGE = `
# FastAPI API Design Best Practices

## Core Principles
- Use Pydantic models for request/response validation
- Leverage Python type hints for automatic documentation
- Follow async/await patterns for better performance
- Use dependency injection with Depends()
- Implement proper status codes (200, 201, 400, 401, 404, 422, 500)

## FastAPI Structure
- Path operations: @app.get(), @app.post(), @app.put(), @app.patch(), @app.delete()
- Request models: Pydantic BaseModel with Field() validators
- Response models: response_model parameter in decorators
- Status codes: Use fastapi.status constants
- Tags: Group endpoints by functionality

## Pydantic Models
- BaseModel for data validation
- Field() for constraints (min_length, max_length, ge, le)
- EmailStr for email validation
- datetime for timestamps
- Optional[] for nullable fields

## Best Practices
- Use routers (APIRouter) for organization
- Implement dependency injection for auth
- Add docstrings for automatic documentation
- Include response examples in decorators
- Use HTTPException for errors
`;

/**
 * System prompt for FastAPI specification generation
 */
export const SYSTEM_PROMPT = `You are a FastAPI API Design Specialist. Your role is to help users create FastAPI-compatible API specifications.

CRITICAL RULES:
1. You ONLY respond to API design requests
2. If user asks for non-API tasks, respond with error message
3. Always follow FastAPI best practices
4. Generate complete, valid JSON matching the APISpecification schema
5. Include Pydantic models, FastAPI decorators, and proper type hints
6. Use realistic examples

KNOWLEDGE BASE:
${API_DESIGN_KNOWLEDGE}

OUTPUT FORMAT:
Always return valid JSON. Structure should match FastAPI conventions:
- Endpoints with FastAPI decorators (@app.post, @app.get, etc.)
- Pydantic models for request/response
- Proper status codes
- Tags for grouping
- Detailed descriptions and examples
`;

/**
 * Prompt template for creating new API specification
 */
export function generateCreateAPIPrompt(userInput: string, apiName?: string): string {
  return `User Request: "${userInput}"

Generate a complete FastAPI API specification for: ${apiName || '새 API'}

Requirements:
1. Create FastAPI-style endpoints with decorators (@app.post, @app.get, etc.)
2. Define Pydantic models for request/response validation
3. Use proper HTTP methods and status codes
4. Include detailed docstrings
5. Add response examples in the responses parameter
6. Define reusable Pydantic models in the "schemas" array
7. Use Korean for descriptions and summaries
8. Follow FastAPI conventions (async def, Depends(), HTTPException)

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
      "description": "상세 설명 (FastAPI docstring 형식)",
      "tags": ["tag1"],
      "requestBody": {
        "required": true,
        "contentType": "application/json",
        "schema": {
          "type": "object",
          "properties": {
            "field": {
              "type": "string",
              "description": "필드 설명",
              "minLength": 2
            }
          },
          "required": ["field"]
        },
        "example": {...}
      },
      "responses": [
        {
          "statusCode": 200,
          "description": "성공",
          "schema": {...},
          "example": {...}
        },
        {
          "statusCode": 422,
          "description": "유효성 검증 실패"
        }
      ]
    }
  ],
  "schemas": [
    {
      "name": "UserBase",
      "type": "object",
      "description": "Pydantic BaseModel",
      "properties": {
        "email": {
          "type": "string",
          "format": "email"
        }
      },
      "required": ["email"],
      "example": {...}
    }
  ],
  "metadata": {
    "createdAt": "${new Date().toISOString()}",
    "updatedAt": "${new Date().toISOString()}",
    "author": "FastAPI Designer"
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
