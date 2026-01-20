import { APISpecification } from './api-spec-types';

/**
 * Export API Specification to various formats
 */

// ============================================
// JSON Export
// ============================================

export function exportToJSON(spec: APISpecification): string {
    return JSON.stringify(spec, null, 2);
}

// ============================================
// OpenAPI 3.0 Export
// ============================================

export function exportToOpenAPI(spec: APISpecification): string {
    const openapi = {
        openapi: '3.0.0',
        info: {
            title: spec.title,
            version: spec.version,
            description: spec.description
        },
        servers: [
            {
                url: spec.baseUrl,
                description: 'API Server'
            }
        ],
        paths: {} as any,
        components: {
            schemas: {} as any
        }
    };

    // Convert endpoints to paths
    spec.endpoints.forEach(endpoint => {
        const path = endpoint.path;
        const method = endpoint.method.toLowerCase();

        if (!openapi.paths[path]) {
            openapi.paths[path] = {};
        }

        openapi.paths[path][method] = {
            summary: endpoint.summary,
            description: endpoint.description,
            tags: endpoint.tags,
            parameters: endpoint.parameters?.map(param => ({
                name: param.name,
                in: param.in,
                required: param.required,
                schema: param.schema,
                description: param.description
            })),
            requestBody: endpoint.requestBody ? {
                required: endpoint.requestBody.required,
                content: {
                    [endpoint.requestBody.contentType]: {
                        schema: endpoint.requestBody.schema,
                        example: endpoint.requestBody.example
                    }
                }
            } : undefined,
            responses: endpoint.responses.reduce((acc, response) => {
                acc[response.statusCode] = {
                    description: response.description,
                    content: response.schema ? {
                        'application/json': {
                            schema: response.schema,
                            example: response.example
                        }
                    } : undefined
                };
                return acc;
            }, {} as any)
        };
    });

    // Convert schemas to components
    spec.schemas.forEach(schema => {
        openapi.components.schemas[schema.name] = {
            type: schema.type,
            properties: schema.properties,
            required: schema.required,
            description: schema.description
        };
    });

    return JSON.stringify(openapi, null, 2);
}

// ============================================
// Markdown Export
// ============================================

export function exportToMarkdown(spec: APISpecification): string {
    let md = `# ${spec.title}\n\n`;
    md += `**Version:** ${spec.version}\n\n`;
    md += `**Base URL:** \`${spec.baseUrl}\`\n\n`;
    md += `${spec.description}\n\n`;

    // Table of Contents
    md += `## Table of Contents\n\n`;
    spec.endpoints.forEach(endpoint => {
        md += `- [${endpoint.method} ${endpoint.path}](#${endpoint.method.toLowerCase()}-${endpoint.path.replace(/\//g, '').replace(/[{}]/g, '')})\n`;
    });
    md += `\n---\n\n`;

    // Endpoints
    md += `## Endpoints\n\n`;
    spec.endpoints.forEach(endpoint => {
        md += `### ${endpoint.method} ${endpoint.path}\n\n`;
        md += `**Summary:** ${endpoint.summary}\n\n`;

        if (endpoint.description) {
            md += `${endpoint.description}\n\n`;
        }

        md += `**Tags:** ${endpoint.tags.map(t => `\`${t}\``).join(', ')}\n\n`;

        // Parameters
        if (endpoint.parameters && endpoint.parameters.length > 0) {
            md += `#### Parameters\n\n`;
            md += `| Name | In | Type | Required | Description |\n`;
            md += `|------|-----|------|----------|-------------|\n`;
            endpoint.parameters.forEach(param => {
                md += `| \`${param.name}\` | ${param.in} | ${param.schema.type} | ${param.required ? '✓' : ''} | ${param.description || ''} |\n`;
            });
            md += `\n`;
        }

        // Request Body
        if (endpoint.requestBody) {
            md += `#### Request Body\n\n`;
            md += `**Content-Type:** \`${endpoint.requestBody.contentType}\`\n\n`;
            if (endpoint.requestBody.required) {
                md += `**Required:** Yes\n\n`;
            }
            md += `\`\`\`json\n${JSON.stringify(endpoint.requestBody.schema, null, 2)}\n\`\`\`\n\n`;

            if (endpoint.requestBody.example) {
                md += `**Example:**\n\n`;
                md += `\`\`\`json\n${JSON.stringify(endpoint.requestBody.example, null, 2)}\n\`\`\`\n\n`;
            }
        }

        // Responses
        md += `#### Responses\n\n`;
        endpoint.responses.forEach(response => {
            md += `**${response.statusCode}** - ${response.description}\n\n`;
            if (response.schema) {
                md += `\`\`\`json\n${JSON.stringify(response.schema, null, 2)}\n\`\`\`\n\n`;
            }
            if (response.example) {
                md += `**Example:**\n\n`;
                md += `\`\`\`json\n${JSON.stringify(response.example, null, 2)}\n\`\`\`\n\n`;
            }
        });

        md += `---\n\n`;
    });

    // Schemas
    if (spec.schemas.length > 0) {
        md += `## Schemas\n\n`;
        spec.schemas.forEach(schema => {
            md += `### ${schema.name}\n\n`;
            if (schema.description) {
                md += `${schema.description}\n\n`;
            }
            md += `\`\`\`json\n${JSON.stringify({ type: schema.type, properties: schema.properties, required: schema.required }, null, 2)}\n\`\`\`\n\n`;
        });
    }

    return md;
}

// ============================================
// Download Helper
// ============================================

export function downloadFile(content: string, filename: string, mimeType: string = 'text/plain') {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

export function exportSpecification(spec: APISpecification, format: 'json' | 'openapi' | 'markdown') {
    const filename = `${spec.title.replace(/\s+/g, '-').toLowerCase()}-${spec.version}`;

    switch (format) {
        case 'json':
            downloadFile(exportToJSON(spec), `${filename}.json`, 'application/json');
            break;
        case 'openapi':
            downloadFile(exportToOpenAPI(spec), `${filename}-openapi.json`, 'application/json');
            break;
        case 'markdown':
            downloadFile(exportToMarkdown(spec), `${filename}.md`, 'text/markdown');
            break;
    }
}
