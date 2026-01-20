import { UIPlan } from './ui-plan';

/**
 * Mock UI Plans (LLM 없이 테스트용)
 */
export const mockPlans: Record<string, UIPlan> = {
    // 1. 단순 레이아웃
    simple: {
        layout: ["CustomComponent"],
        focus: { componentId: "welcome" },
        mode: "preview"
    },

    // 2. 편집기 레이아웃
    editor: {
        layout: ["EndpointList", "EndpointEditor"],
        focus: { componentId: "signup" },
        mode: "edit"
    },

    // 3. 전체 레이아웃
    full: {
        layout: ["EndpointList", "EndpointEditor", "PreviewPanel"],
        focus: { componentId: "signup" },
        mode: "edit"
    },

    // 4. CustomComponent만 (기존 DynamicRenderer 테스트)
    custom: {
        layout: ["CustomComponent"],
        focus: { componentId: "loginForm" },
        mode: "preview"
    }
};

/**
 * Mock 컴포넌트 데이터 (기존 스키마 사용)
 */
export const mockComponents: Record<string, any> = {
    welcome: {
        type: "card",
        id: "welcome",
        title: "환영합니다",
        className: "max-w-md mx-auto",
        children: [
            {
                type: "text",
                id: "welcome-text",
                content: "Dynamic UI Generator에 오신 것을 환영합니다!",
                tag: "p",
                className: "text-gray-700 mb-4"
            },
            {
                type: "button",
                id: "get-started",
                label: "시작하기",
                variant: "default",
                className: "w-full bg-blue-600 hover:bg-blue-700 text-white"
            }
        ]
    },

    signup: {
        type: "card",
        id: "signup",
        title: "POST /auth/signup",
        description: "사용자 회원가입 엔드포인트",
        className: "max-w-2xl",
        children: [
            {
                type: "text",
                id: "endpoint-desc",
                content: "새로운 사용자 계정을 생성합니다.",
                tag: "p",
                className: "text-gray-600 mb-4"
            },
            {
                type: "input",
                id: "email",
                label: "이메일",
                placeholder: "user@example.com",
                inputType: "email",
                className: "mb-3"
            },
            {
                type: "input",
                id: "password",
                label: "비밀번호",
                inputType: "password",
                className: "mb-3"
            },
            {
                type: "button",
                id: "submit",
                label: "회원가입",
                variant: "default",
                className: "w-full bg-green-600 hover:bg-green-700 text-white"
            }
        ]
    },

    loginForm: {
        type: "card",
        id: "loginForm",
        title: "로그인",
        className: "max-w-md mx-auto p-6",
        children: [
            {
                type: "text",
                id: "login-title",
                content: "계정에 로그인하세요",
                tag: "h2",
                className: "text-2xl font-bold mb-4 text-gray-900"
            },
            {
                type: "input",
                id: "login-email",
                label: "이메일",
                placeholder: "your@email.com",
                inputType: "email",
                className: "mb-3"
            },
            {
                type: "input",
                id: "login-password",
                label: "비밀번호",
                inputType: "password",
                className: "mb-4"
            },
            {
                type: "button",
                id: "login-submit",
                label: "로그인",
                variant: "default",
                className: "w-full bg-blue-600 hover:bg-blue-700 text-white"
            }
        ]
    }
};
