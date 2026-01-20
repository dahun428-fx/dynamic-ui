import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { APIEndpoint, mockEndpoints } from '@/lib/api-types';
import { useUIStore } from '@/store/ui-store';
import { useState, useEffect } from 'react';

export function EndpointEditor() {
    const { currentPlan } = useUIStore();
    const endpointId = currentPlan?.focus?.componentId;

    const [endpoint, setEndpoint] = useState<APIEndpoint | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        if (endpointId) {
            const found = mockEndpoints.find(e => e.id === endpointId);
            if (found) {
                setEndpoint(found);
            }
        }
    }, [endpointId]);

    if (!endpoint) {
        return (
            <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                    엔드포인트를 선택하세요
                </CardContent>
            </Card>
        );
    }

    const methodColors = {
        GET: "bg-blue-600",
        POST: "bg-green-600",
        PUT: "bg-orange-600",
        DELETE: "bg-red-600",
        PATCH: "bg-purple-600"
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded text-white text-sm font-bold ${methodColors[endpoint.method]}`}>
                                {endpoint.method}
                            </span>
                            <span className="font-mono">{endpoint.path}</span>
                        </CardTitle>
                        <CardDescription className="mt-2">
                            {endpoint.summary}
                        </CardDescription>
                    </div>
                    <Button
                        variant={isEditing ? "default" : "outline"}
                        onClick={() => setIsEditing(!isEditing)}
                    >
                        {isEditing ? "저장" : "편집"}
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Path */}
                <div>
                    <label className="text-sm font-medium text-gray-700">Path</label>
                    <Input
                        value={endpoint.path}
                        disabled={!isEditing}
                        className="mt-1 font-mono"
                    />
                </div>

                {/* Summary */}
                <div>
                    <label className="text-sm font-medium text-gray-700">Summary</label>
                    <Input
                        value={endpoint.summary}
                        disabled={!isEditing}
                        className="mt-1"
                    />
                </div>

                {/* Description */}
                <div>
                    <label className="text-sm font-medium text-gray-700">Description</label>
                    <textarea
                        value={endpoint.description || ''}
                        disabled={!isEditing}
                        className="mt-1 w-full px-3 py-2 border rounded-md min-h-[80px] disabled:bg-gray-50"
                    />
                </div>

                {/* Tags */}
                {endpoint.tags && endpoint.tags.length > 0 && (
                    <div>
                        <label className="text-sm font-medium text-gray-700">Tags</label>
                        <div className="mt-1 flex gap-2">
                            {endpoint.tags.map((tag) => (
                                <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Request Schema Preview */}
                {endpoint.requestSchema && (
                    <div>
                        <label className="text-sm font-medium text-gray-700">Request Schema</label>
                        <pre className="mt-1 p-3 bg-gray-50 rounded-md text-xs overflow-auto max-h-40">
                            {JSON.stringify(endpoint.requestSchema, null, 2)}
                        </pre>
                    </div>
                )}

                {/* Response Schema Preview */}
                {endpoint.responseSchema && (
                    <div>
                        <label className="text-sm font-medium text-gray-700">Response Schema</label>
                        <pre className="mt-1 p-3 bg-gray-50 rounded-md text-xs overflow-auto max-h-40">
                            {JSON.stringify(endpoint.responseSchema, null, 2)}
                        </pre>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
