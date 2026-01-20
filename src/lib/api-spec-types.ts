/**
 * API 설계서 타입 정의
 * REST API 설계 베스트 프랙티스 준수
 */

// ============================================
// Core API Specification
// ============================================

export interface APISpecification {
    id: string;
    title: string;
    version: string;
    baseUrl: string;
    description: string;

    endpoints: APIEndpoint[];
    schemas: SchemaDefinition[];

    metadata: {
        createdAt: string;
        updatedAt: string;
        author?: string;
    };
}

// ============================================
// API Endpoint
// ============================================

export type HTTPMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface APIEndpoint {
    id: string;
    method: HTTPMethod;
    path: string;
    summary: string;
    description?: string;
    tags: string[];

    // Request
    parameters?: Parameter[];
    requestBody?: RequestBody;

    // Response
    responses: Response[];

    // Examples
    examples?: Example[];
}

// ============================================
// Request Components
// ============================================

export type ParameterLocation = "path" | "query" | "header";

export interface Parameter {
    name: string;
    in: ParameterLocation;
    required: boolean;
    schema: JSONSchema;
    description?: string;
    example?: any;
}

export interface RequestBody {
    required: boolean;
    contentType: string;
    schema: JSONSchema;
    example?: any;
    description?: string;
}

// ============================================
// Response Components
// ============================================

export interface Response {
    statusCode: number;
    description: string;
    schema?: JSONSchema;
    example?: any;
    headers?: Record<string, Header>;
}

export interface Header {
    description: string;
    schema: JSONSchema;
}

// ============================================
// Schema Definition
// ============================================

export interface SchemaDefinition {
    name: string;
    type: JSONSchemaType;
    properties?: Record<string, JSONSchema>;
    required?: string[];
    description?: string;
    example?: any;
}

export type JSONSchemaType =
    | "object"
    | "array"
    | "string"
    | "number"
    | "integer"
    | "boolean"
    | "null";

export interface JSONSchema {
    type: JSONSchemaType;
    format?: string;
    properties?: Record<string, JSONSchema>;
    items?: JSONSchema;
    required?: string[];
    enum?: any[];
    description?: string;
    example?: any;

    // Validation
    minLength?: number;
    maxLength?: number;
    minimum?: number;
    maximum?: number;
    pattern?: string;
}

// ============================================
// Examples
// ============================================

export interface Example {
    name: string;
    description?: string;
    request?: {
        parameters?: Record<string, any>;
        body?: any;
    };
    response?: {
        statusCode: number;
        body: any;
    };
}

// ============================================
// Change Tracking
// ============================================

export interface Change {
    id: string;
    timestamp: string;
    type: "create" | "update" | "delete";
    target: "endpoint" | "schema" | "specification";
    targetId: string;
    oldValue?: any;
    newValue?: any;
    description: string;
}

// ============================================
// Helper Types
// ============================================

export interface ValidationError {
    field: string;
    message: string;
    value?: any;
}

export interface ExportOptions {
    format: "json" | "openapi" | "markdown";
    includeExamples: boolean;
    includeSchemas: boolean;
}
