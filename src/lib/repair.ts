import { z } from "zod";

/**
 * LLM이 잘못된 형식으로 반환한 데이터를 수정합니다.
 */
export function repairComponent(component: any): any {
    if (!component || typeof component !== 'object') {
        return null;
    }

    // children이 문자열 배열인 경우 → 객체로 변환 시도
    if (Array.isArray(component.children)) {
        const repairedChildren: any[] = [];

        for (let i = 0; i < component.children.length; i++) {
            const child = component.children[i];

            // 문자열인 경우 → text 컴포넌트로 변환
            if (typeof child === 'string') {
                // 키-값 패턴 감지 (예: ["type", "text", "id", "foo"])
                if (i + 1 < component.children.length &&
                    (child === 'type' || child === 'id' || child === 'content')) {
                    // 키-값 쌍을 객체로 변환
                    const obj: any = {};
                    for (let j = i; j < component.children.length; j += 2) {
                        const key = component.children[j];
                        const value = component.children[j + 1];
                        if (typeof key === 'string' && value !== undefined) {
                            obj[key] = value;
                        } else {
                            break;
                        }
                    }

                    if (obj.type && obj.id) {
                        repairedChildren.push(repairComponent(obj));
                        // 처리한 항목들 건너뛰기
                        const keysProcessed = Object.keys(obj).length * 2;
                        i += keysProcessed - 1;
                        continue;
                    }
                }

                // 일반 텍스트 → text 컴포넌트로 변환
                repairedChildren.push({
                    type: 'text',
                    id: `text-${i}`,
                    content: child,
                    tag: 'p',
                    className: 'text-gray-900'
                });
            }
            // 이미 객체인 경우 → 재귀적으로 수정
            else if (typeof child === 'object') {
                const repaired = repairComponent(child);
                if (repaired) {
                    repairedChildren.push(repaired);
                }
            }
        }

        component.children = repairedChildren;
    }

    // id가 없으면 생성
    if (!component.id) {
        component.id = `${component.type || 'component'}-${Math.random().toString(36).substr(2, 9)}`;
    }

    // type이 없으면 container로 설정
    if (!component.type) {
        component.type = 'container';
    }

    return component;
}

/**
 * 전체 UI 스키마를 수정합니다.
 */
export function repairUISchema(data: any): any {
    if (!data || typeof data !== 'object') {
        return {
            title: "Error",
            description: "Invalid data received",
            components: []
        };
    }

    const repaired = {
        title: data.title || "Untitled UI",
        description: data.description || "",
        components: []
    };

    if (Array.isArray(data.components)) {
        repaired.components = data.components
            .map(repairComponent)
            .filter(c => c !== null);
    }

    return repaired;
}
