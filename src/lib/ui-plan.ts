import { z } from "zod";

/**
 * UI Plan: LLM이 생성하는 레이아웃 계획
 * LLM은 "어떤 컴포넌트를 보여줄지"만 결정
 */
export interface UIPlan {
    layout: LayoutBlock[];
    focus?: {
        componentId?: string;
    };
    mode: "preview" | "edit";
}

/**
 * 사용 가능한 레이아웃 블록 타입
 */
export type LayoutBlock =
    | "EndpointList"      // API 엔드포인트 목록
    | "EndpointEditor"    // 엔드포인트 편집기
    | "SchemaForm"        // JSON Schema 폼
    | "PreviewPanel"      // 미리보기 패널
    | "CustomComponent";  // 기존 DynamicRenderer 사용

/**
 * Zod 스키마 (LLM 출력 검증용)
 */
export const uiPlanSchema = z.object({
    layout: z.array(z.enum([
        "EndpointList",
        "EndpointEditor",
        "SchemaForm",
        "PreviewPanel",
        "CustomComponent"
    ])),
    focus: z.object({
        componentId: z.string().optional()
    }).optional(),
    mode: z.enum(["preview", "edit"])
});

/**
 * 컴포넌트 데이터 (기존 스키마 재사용)
 */
export interface ComponentData {
    [key: string]: any;
}
