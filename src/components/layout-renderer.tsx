import { UIPlan } from '@/lib/ui-plan';
import { DynamicRenderer } from './dynamic-renderer';
import { EndpointList } from './endpoint-list';
import { EndpointEditor } from './endpoint-editor';
import { SchemaForm } from './schema-form';
import { PreviewPanel } from './preview-panel';
import { useUIStore } from '@/store/ui-store';

interface LayoutRendererProps {
    plan: UIPlan;
}

export function LayoutRenderer({ plan }: LayoutRendererProps) {
    const components = useUIStore((state) => state.components);

    return (
        <div className="w-full max-w-6xl grid gap-6">
            {plan.layout.map((blockType, index) => {
                switch (blockType) {
                    case "EndpointList":
                        return <EndpointList key={index} />;

                    case "EndpointEditor":
                        return <EndpointEditor key={index} />;

                    case "SchemaForm":
                        return <SchemaForm key={index} />;

                    case "PreviewPanel":
                        return <PreviewPanel key={index} />;

                    case "CustomComponent":
                        // 기존 DynamicRenderer 재사용
                        const componentId = plan.focus?.componentId;
                        const componentData = componentId ? components[componentId] : null;
                        return componentData ? (
                            <div key={index} className="w-full">
                                <DynamicRenderer component={componentData} />
                            </div>
                        ) : (
                            <div key={index} className="p-4 border rounded bg-gray-50 text-gray-500">
                                No component data for ID: {componentId}
                            </div>
                        );

                    default:
                        return (
                            <div key={index} className="p-4 border rounded bg-red-50 text-red-600">
                                Unknown block type: {blockType}
                            </div>
                        );
                }
            })}
        </div>
    );
}
