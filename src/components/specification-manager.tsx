import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { useAPISpecStore } from '@/store/api-spec-store';
import { exportSpecification } from '@/lib/export-utils';
import { Download, FileJson, FileCode, FileText, Trash2 } from 'lucide-react';
import { useState } from 'react';

export function SpecificationManager() {
    const { currentSpec, cachedSpecs, loadFromCache, deleteSpec } = useAPISpecStore();
    const [showExportMenu, setShowExportMenu] = useState(false);

    const handleExport = (format: 'json' | 'openapi' | 'markdown') => {
        if (currentSpec) {
            exportSpecification(currentSpec, format);
            setShowExportMenu(false);
        }
    };

    const specList = Object.values(cachedSpecs);

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle>📚 저장된 설계서</CardTitle>
                    {currentSpec && (
                        <div className="relative">
                            <Button
                                onClick={() => setShowExportMenu(!showExportMenu)}
                                size="sm"
                                variant="outline"
                            >
                                <Download className="w-4 h-4 mr-2" />
                                Export
                            </Button>

                            {showExportMenu && (
                                <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg z-10">
                                    <button
                                        onClick={() => handleExport('json')}
                                        className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-2"
                                    >
                                        <FileJson className="w-4 h-4" />
                                        JSON
                                    </button>
                                    <button
                                        onClick={() => handleExport('openapi')}
                                        className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-2"
                                    >
                                        <FileCode className="w-4 h-4" />
                                        OpenAPI 3.0
                                    </button>
                                    <button
                                        onClick={() => handleExport('markdown')}
                                        className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-2"
                                    >
                                        <FileText className="w-4 h-4" />
                                        Markdown
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </CardHeader>
            <CardContent>
                {specList.length === 0 ? (
                    <div className="text-center text-muted-foreground py-8">
                        저장된 설계서가 없습니다
                    </div>
                ) : (
                    <div className="space-y-2">
                        {specList.map((spec) => (
                            <div
                                key={spec.id}
                                className={`p-3 rounded-lg border-2 transition-all ${currentSpec?.id === spec.id
                                        ? 'border-primary bg-primary/5'
                                        : 'border-gray-200 hover:border-gray-300'
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <button
                                        onClick={() => loadFromCache(spec.id)}
                                        className="flex-1 text-left"
                                    >
                                        <div className="font-semibold">{spec.title}</div>
                                        <div className="text-sm text-gray-500">
                                            v{spec.version} • {spec.endpoints.length} endpoints
                                        </div>
                                        <div className="text-xs text-gray-400 mt-1">
                                            {new Date(spec.metadata.updatedAt).toLocaleString('ko-KR')}
                                        </div>
                                    </button>
                                    <Button
                                        onClick={() => {
                                            if (confirm(`"${spec.title}"을(를) 삭제하시겠습니까?`)) {
                                                deleteSpec(spec.id);
                                            }
                                        }}
                                        size="sm"
                                        variant="ghost"
                                    >
                                        <Trash2 className="w-4 h-4 text-red-500" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
