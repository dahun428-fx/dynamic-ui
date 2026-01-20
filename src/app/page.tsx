"use client";

import { useAPISpecStore } from "@/store/api-spec-store";
import { mockAuthAPISpec } from "@/lib/mock-api-specs";
import { SpecificationOverview } from "@/components/specification-overview";
import { APIEndpointList } from "@/components/api-endpoint-list";
import { EndpointDetailEditor } from "@/components/api-endpoint-detail-editor";
import { SchemaDefinitionPanel } from "@/components/schema-definition-panel";
import { APIGeneratorChat } from "@/components/api-generator-chat";
import { SpecificationManager } from "@/components/specification-manager";
import { ChangeHistory } from "@/components/change-history";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { FileJson, Plus, Sparkles } from "lucide-react";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import { IntentType } from "@/lib/intent-classifier";
import { z } from "zod";

export default function Page() {
  const { currentSpec, createSpec } = useAPISpecStore();
  const [selectedEndpointId, setSelectedEndpointId] = useState<string | null>(null);
  const [showChat, setShowChat] = useState(false);

  // LLM Integration
  const { object, submit, isLoading, error } = useObject({
    api: "/api/generate",
    schema: z.any(), // Schema is handled server-side
    onFinish: ({ object: result }) => {
      if (result) {
        createSpec(result as any);
        setShowChat(false);
      }
    }
  });

  // Load mock spec on mount
  useEffect(() => {
    if (!currentSpec) {
      createSpec(mockAuthAPISpec);
    }
  }, []);

  // Auto-select first endpoint
  useEffect(() => {
    if (currentSpec && currentSpec.endpoints.length > 0 && !selectedEndpointId) {
      setSelectedEndpointId(currentSpec.endpoints[0].id);
    }
  }, [currentSpec]);

  const handleGenerate = (prompt: string, intent: IntentType) => {
    if (intent === IntentType.CREATE_API) {
      submit({ prompt });
    }
    // TODO: Handle other intents (ADD_ENDPOINT, MODIFY_ENDPOINT)
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-24 bg-muted/30">
      {/* Header */}
      <div className="z-10 w-full max-w-7xl mb-8">
        <div className="flex items-center justify-between p-4 rounded-xl border bg-background shadow-sm">
          <div className="flex items-center gap-3">
            <FileJson className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-2xl font-bold">API 설계서 제작 도구</h1>
              <p className="text-sm text-muted-foreground">
                LLM 기반 REST API 설계 및 문서화
              </p>
            </div>
          </div>
          <Button onClick={() => setShowChat(!showChat)}>
            <Sparkles className="w-4 h-4 mr-2" />
            {showChat ? 'AI 닫기' : 'AI로 생성'}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl space-y-6">
        {/* AI Chat */}
        {showChat && (
          <APIGeneratorChat
            onGenerate={handleGenerate}
            isLoading={isLoading}
            error={error?.message}
          />
        )}

        {/* Specification Overview */}
        <SpecificationOverview />

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Endpoint List */}
          <div className="lg:col-span-1">
            <APIEndpointList onSelectEndpoint={setSelectedEndpointId} />
          </div>

          {/* Right: Endpoint Detail */}
          <div className="lg:col-span-2">
            {selectedEndpointId ? (
              <EndpointDetailEditor endpointId={selectedEndpointId} />
            ) : (
              <div className="p-12 text-center text-muted-foreground border-2 border-dashed rounded-xl">
                엔드포인트를 선택하세요
              </div>
            )}
          </div>
        </div>

        {/* Schema Definitions */}
        <SchemaDefinitionPanel />

        {/* Bottom Row: Manager and History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SpecificationManager />
          <ChangeHistory />
        </div>
      </div>
    </main>
  );
}
