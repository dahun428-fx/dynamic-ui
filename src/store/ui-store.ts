import { create } from 'zustand';
import { UIPlan } from '@/lib/ui-plan';
import { Patch, generatePatch } from '@/lib/patch-generator';

interface UIStore {
    // UI Plan
    currentPlan: UIPlan | null;
    setPlan: (plan: UIPlan) => void;

    // 컴포넌트 데이터 (기존 DynamicRenderer용)
    components: Record<string, any>;
    updateComponent: (id: string, data: any) => void;

    // 히스토리 (Accept/Reject용)
    history: UIPlan[];
    addToHistory: (plan: UIPlan) => void;
    undo: () => void;

    // Patch 관리
    patches: Patch[];
    generateCurrentPatch: () => Patch[];

    // Accept/Reject
    acceptPlan: () => void;
    rejectPlan: () => void;

    // 모드
    isPreviewMode: boolean;
    toggleMode: () => void;

    // 리셋
    reset: () => void;
}

export const useUIStore = create<UIStore>((set, get) => ({
    // 초기 상태
    currentPlan: null,
    components: {},
    history: [],
    patches: [],
    isPreviewMode: true,

    // UI Plan 설정
    setPlan: (plan) => {
        const current = get().currentPlan;
        if (current) {
            // 히스토리에 추가
            set((state) => ({
                history: [...state.history, current]
            }));
        }
        set({ currentPlan: plan });
    },

    // 컴포넌트 데이터 업데이트
    updateComponent: (id, data) => set((state) => ({
        components: { ...state.components, [id]: data }
    })),

    // 히스토리 관리
    addToHistory: (plan) => set((state) => ({
        history: [...state.history, plan]
    })),

    undo: () => {
        const history = get().history;
        if (history.length > 0) {
            const previous = history[history.length - 1];
            set({
                currentPlan: previous,
                history: history.slice(0, -1)
            });
        }
    },

    // Patch 생성
    generateCurrentPatch: () => {
        const current = get().currentPlan;
        const history = get().history;
        const previous = history.length > 0 ? history[history.length - 1] : null;

        if (!current) return [];

        const patches = generatePatch(previous, current);
        set({ patches });
        return patches;
    },

    // Accept: 현재 Plan 확정
    acceptPlan: () => {
        const patches = get().generateCurrentPatch();
        console.log('✅ Plan Accepted. Patches:', patches);

        // 히스토리 클리어 (확정되었으므로)
        set({ history: [], patches: [] });
    },

    // Reject: 이전 상태로 되돌리기
    rejectPlan: () => {
        get().undo();
        set({ patches: [] });
    },

    // 모드 토글
    toggleMode: () => set((state) => ({
        isPreviewMode: !state.isPreviewMode
    })),

    // 전체 리셋
    reset: () => set({
        currentPlan: null,
        components: {},
        history: [],
        patches: [],
        isPreviewMode: true
    })
}));
