import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { useAPISpecStore } from '@/store/api-spec-store';
import { SchemaDefinition } from '@/lib/api-spec-types';
import { ChevronRight, ChevronDown, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/button';

export function SchemaDefinitionPanel() {
    const { currentSpec } = useAPISpecStore();
    const [expandedSchemas, setExpandedSchemas] = useState<Set<string>>(new Set());

    if (!currentSpec || currentSpec.schemas.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>📦 Schemas</CardTitle>
                    <CardDescription>재사용 가능한 데이터 모델</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center text-muted-foreground py-8">
                        <p>정의된 스키마가 없습니다</p>
                        <Button className="mt-4" size="sm">
                            <Plus className="w-4 h-4 mr-2" />
                            스키마 추가
                        </Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    const toggleSchema = (schemaName: string) => {
        setExpandedSchemas(prev => {
            const next = new Set(prev);
            if (next.has(schemaName)) {
                next.delete(schemaName);
            } else {
                next.add(schemaName);
            }
            return next;
        });
    };

    const renderProperty = (name: string, schema: any, indent: number = 0) => {
        const isRequired = currentSpec.schemas.find(s => s.properties?.[name])?.required?.includes(name);

        return (
            <div key={name} className="py-1" style={{ paddingLeft: `${indent * 16}px` }}>
                <div className="flex items-center gap-2 text-sm">
                    <span className="font-mono text-blue-600">{name}</span>
                    <span className="text-gray-400">:</span>
                    <span className="text-purple-600">{schema.type}</span>
                    {schema.format && (
                        <span className="text-xs text-gray-500">({schema.format})</span>
                    )}
                    {isRequired && (
                        <span className="text-xs text-red-500">*required</span>
                    )}
                </div>
                {schema.description && (
                    <div className="text-xs text-gray-500 ml-4">{schema.description}</div>
                )}
                {schema.example && (
                    <div className="text-xs text-gray-400 ml-4 font-mono">
                        example: {JSON.stringify(schema.example)}
                    </div>
                )}
            </div>
        );
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>📦 Schemas</CardTitle>
                        <CardDescription>
                            {currentSpec.schemas.length}개의 스키마 정의
                        </CardDescription>
                    </div>
                    <Button size="sm" variant="outline">
                        <Plus className="w-4 h-4 mr-2" />
                        추가
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {currentSpec.schemas.map((schema) => {
                        const isExpanded = expandedSchemas.has(schema.name);

                        return (
                            <div key={schema.name} className="border rounded-lg">
                                <button
                                    onClick={() => toggleSchema(schema.name)}
                                    className="w-full p-3 flex items-center justify-between hover:bg-gray-50 transition"
                                >
                                    <div className="flex items-center gap-2">
                                        {isExpanded ? (
                                            <ChevronDown className="w-4 h-4 text-gray-500" />
                                        ) : (
                                            <ChevronRight className="w-4 h-4 text-gray-500" />
                                        )}
                                        <span className="font-semibold text-gray-900">{schema.name}</span>
                                        <span className="text-xs text-gray-500">{schema.type}</span>
                                    </div>
                                    {schema.required && schema.required.length > 0 && (
                                        <span className="text-xs text-gray-500">
                                            {schema.required.length} required fields
                                        </span>
                                    )}
                                </button>

                                {isExpanded && (
                                    <div className="px-3 pb-3 border-t bg-gray-50">
                                        {schema.description && (
                                            <p className="text-sm text-gray-600 py-2 border-b mb-2">
                                                {schema.description}
                                            </p>
                                        )}

                                        {schema.properties && (
                                            <div className="space-y-1">
                                                {Object.entries(schema.properties).map(([propName, propSchema]) =>
                                                    renderProperty(propName, propSchema)
                                                )}
                                            </div>
                                        )}

                                        {schema.example && (
                                            <div className="mt-3 pt-3 border-t">
                                                <div className="text-xs font-semibold text-gray-700 mb-1">Example:</div>
                                                <pre className="text-xs bg-white p-2 rounded border overflow-auto">
                                                    {JSON.stringify(schema.example, null, 2)}
                                                </pre>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}
