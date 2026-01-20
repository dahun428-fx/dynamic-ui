import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { useAPISpecStore } from '@/store/api-spec-store';
import { Undo, History, Trash2 } from 'lucide-react';

export function ChangeHistory() {
    const { changes, undo, clearChanges } = useAPISpecStore();

    if (changes.length === 0) {
        return null;
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <History className="w-5 h-5" />
                        변경 기록 ({changes.length})
                    </CardTitle>
                    <div className="flex gap-2">
                        <Button onClick={undo} size="sm" variant="outline" disabled={changes.length === 0}>
                            <Undo className="w-4 h-4 mr-2" />
                            Undo
                        </Button>
                        <Button onClick={clearChanges} size="sm" variant="ghost" disabled={changes.length === 0}>
                            <Trash2 className="w-4 h-4 mr-2" />
                            Clear
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                    {changes.slice().reverse().map((change, idx) => {
                        const typeColors = {
                            create: 'bg-green-100 text-green-800',
                            update: 'bg-blue-100 text-blue-800',
                            delete: 'bg-red-100 text-red-800'
                        };

                        return (
                            <div key={change.id} className="p-3 bg-gray-50 rounded-md border">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${typeColors[change.type]}`}>
                                            {change.type.toUpperCase()}
                                        </span>
                                        <span className="text-xs text-gray-500">
                                            {change.target}
                                        </span>
                                    </div>
                                    <span className="text-xs text-gray-400">
                                        {new Date(change.timestamp).toLocaleTimeString('ko-KR')}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-700 mt-1">{change.description}</p>
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}
