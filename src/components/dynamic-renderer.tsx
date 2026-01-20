import * as React from "react";
import { UIComponent } from "@/lib/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface DynamicRendererProps {
    component: any;
}

export function DynamicRenderer({ component }: DynamicRendererProps) {
    if (!component || !component.type) return null;

    const type = component.type.toLowerCase();

    switch (type) {
        case "input":
            return (
                <div className={cn("flex flex-col gap-2", component.className)}>
                    {component.label && (
                        <label htmlFor={component.id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            {component.label}
                        </label>
                    )}
                    <Input
                        id={component.id}
                        type={component.inputType || "text"}
                        placeholder={component.placeholder}
                    />
                </div>
            );

        case "textarea":
            return (
                <div className={cn("flex flex-col gap-2", component.className)}>
                    {component.label && (
                        <label htmlFor={component.id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            {component.label}
                        </label>
                    )}
                    <textarea
                        id={component.id}
                        placeholder={component.placeholder}
                        rows={component.rows || 3}
                        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                </div>
            );

        case "button":
            return (
                <Button
                    id={component.id}
                    variant={component.variant || "default"}
                    className={component.className}
                >
                    {component.label || "Button"}
                </Button>
            );

        case "card":
        case "container": // Treating container as a card for visual structure in this demo
            return (
                <Card className={cn("w-full", component.className)}>
                    {(component.title || component.description) && (
                        <CardHeader>
                            {component.title && <CardTitle>{component.title}</CardTitle>}
                            {component.description && <CardDescription>{component.description}</CardDescription>}
                        </CardHeader>
                    )}
                    <CardContent className="space-y-4">
                        {component.children?.map((child: any, index: number) => (
                            <DynamicRenderer key={`${child.id}-${index}`} component={child} />
                        ))}
                    </CardContent>
                </Card>
            );

        case "text":
            const Tag = component.tag || "p";
            const styles = {
                h1: "scroll-m-20 text-4xl font-extrabold tracking-tight lg:text-5xl",
                h2: "scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0",
                h3: "scroll-m-20 text-2xl font-semibold tracking-tight",
                p: "leading-7 [&:not(:first-child)]:mt-6",
                span: "",
            };

            return (
                // @ts-ignore
                <Tag className={cn(styles[Tag as keyof typeof styles], component.className)}>
                    {component.content}
                </Tag>
            );

        default:
            console.warn('Unknown component type:', type, 'Full component:', component);
            return (
                <div className="p-4 border-2 border-red-500 bg-red-50 rounded-lg">
                    <p className="text-sm font-semibold text-red-800 mb-2">
                        ⚠️ 알 수 없는 컴포넌트 타입: "{type}"
                    </p>
                    <details className="text-xs text-red-700">
                        <summary className="cursor-pointer hover:underline">디버그 정보 보기</summary>
                        <pre className="mt-2 p-2 bg-white rounded overflow-auto">
                            {JSON.stringify(component, null, 2)}
                        </pre>
                    </details>
                </div>
            );
    }
}
