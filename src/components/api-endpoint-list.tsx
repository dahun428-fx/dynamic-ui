import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { useAPISpecStore } from '@/store/api-spec-store';
import { APIEndpoint } from '@/lib/api-spec-types';
import { useState } from 'react';

interface APIEndpointListProps {
    onSelectEndpoint?: (endpointId: string) => void;
}

export function APIEndpointList({ onSelectEndpoint }: APIEndpointListProps) {
    const { currentSpec } = useAPISpecStore();
    const [selectedId, setSelectedId] = useState<string | null>(null);

    if (!currentSpec || currentSpec.endpoints.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>📋 Endpoints</CardTitle>
                    <CardDescription>API 엔드포인트 목록</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center text-muted-foreground py-8">
                        엔드포인트가 없습니다
                    </div>
                </CardContent>
            </Card>
        );
    }

    const handleSelect = (endpointId: string) => {
        setSelectedId(endpointId);
        onSelectEndpoint?.(endpointId);
    };

    const getMethodColor = (method: string) => {
        const colors = {
            GET: "bg-blue-100 text-blue-800 border-blue-200",
            POST: "bg-green-100 text-green-800 border-green-200",
            PUT: "bg-orange-100 text-orange-800 border-orange-200",
            PATCH: "bg-purple-100 text-purple-800 border-purple-200",
            DELETE: "bg-red-100 text-red-800 border-red-200"
        };
        return colors[method as keyof typeof colors] || "bg-gray-100 text-gray-800";
    };

    // Group by tags
    const groupedEndpoints = currentSpec.endpoints.reduce((acc, endpoint) => {
        const tag = endpoint.tags[0] || 'untagged';
        if (!acc[tag]) acc[tag] = [];
        acc[tag].push(endpoint);
        return acc;
    }, {} as Record<string, APIEndpoint[]>);

    return (
        <Card>
            <CardHeader>
                <CardTitle>📋 Endpoints</CardTitle>
                <CardDescription>
                    {currentSpec.endpoints.length}개의 엔드포인트
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {Object.entries(groupedEndpoints).map(([tag, endpoints]) => (
                        <div key={tag}>
                            <div className="text-xs font-semibold text-gray-500 uppercase mb-2 px-2">
                                {tag}
                            </div>
                            <div className="space-y-2">
                                {endpoints.map((endpoint) => (
                                    <button
                                        key={endpoint.id}
                                        onClick={() => handleSelect(endpoint.id)}
                                        className={`w-full text-left p-3 rounded-lg border-2 transition-all hover:shadow-md ${selectedId === endpoint.id
                                                ? 'border-primary bg-primary/5'
                                                : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className={`px-2 py-1 rounded text-xs font-semibold border ${getMethodColor(endpoint.method)}`}>
                                                {endpoint.method}
                                            </span>
                                            <span className="font-mono text-sm font-medium flex-1">
                                                {endpoint.path}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-600 mt-1 ml-16">
                                            {endpoint.summary}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
