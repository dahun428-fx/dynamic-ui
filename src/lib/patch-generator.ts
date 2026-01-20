import { UIPlan } from './ui-plan';

/**
 * Patch: 변경사항을 나타내는 데이터
 */
export interface Patch {
    timestamp: string;
    operation: 'add' | 'remove' | 'modify';
    path: string;
    oldValue?: any;
    newValue?: any;
}

/**
 * 두 UI Plan을 비교하여 Patch 생성
 */
export function generatePatch(oldPlan: UIPlan | null, newPlan: UIPlan): Patch[] {
    const patches: Patch[] = [];
    const timestamp = new Date().toISOString();

    if (!oldPlan) {
        // 새로 생성된 경우
        patches.push({
            timestamp,
            operation: 'add',
            path: '/layout',
            newValue: newPlan.layout
        });
        return patches;
    }

    // Layout 변경 감지
    if (JSON.stringify(oldPlan.layout) !== JSON.stringify(newPlan.layout)) {
        patches.push({
            timestamp,
            operation: 'modify',
            path: '/layout',
            oldValue: oldPlan.layout,
            newValue: newPlan.layout
        });
    }

    // Focus 변경 감지
    if (JSON.stringify(oldPlan.focus) !== JSON.stringify(newPlan.focus)) {
        patches.push({
            timestamp,
            operation: 'modify',
            path: '/focus',
            oldValue: oldPlan.focus,
            newValue: newPlan.focus
        });
    }

    // Mode 변경 감지
    if (oldPlan.mode !== newPlan.mode) {
        patches.push({
            timestamp,
            operation: 'modify',
            path: '/mode',
            oldValue: oldPlan.mode,
            newValue: newPlan.mode
        });
    }

    return patches;
}

/**
 * Patch를 LLM에게 전달할 수 있는 텍스트로 변환
 */
export function patchToPrompt(patches: Patch[]): string {
    if (patches.length === 0) {
        return 'No changes detected.';
    }

    const lines = patches.map(patch => {
        switch (patch.operation) {
            case 'add':
                return `➕ Added ${patch.path}: ${JSON.stringify(patch.newValue)}`;
            case 'remove':
                return `➖ Removed ${patch.path}: ${JSON.stringify(patch.oldValue)}`;
            case 'modify':
                return `🔄 Modified ${patch.path}:\n  From: ${JSON.stringify(patch.oldValue)}\n  To: ${JSON.stringify(patch.newValue)}`;
            default:
                return '';
        }
    });

    return lines.join('\n\n');
}

/**
 * Patch를 사람이 읽기 쉬운 형식으로 변환
 */
export function patchToHumanReadable(patches: Patch[]): string {
    if (patches.length === 0) {
        return '변경사항이 없습니다.';
    }

    const lines = patches.map(patch => {
        const time = new Date(patch.timestamp).toLocaleTimeString('ko-KR');

        switch (patch.operation) {
            case 'add':
                return `[${time}] 추가: ${patch.path}`;
            case 'remove':
                return `[${time}] 삭제: ${patch.path}`;
            case 'modify':
                return `[${time}] 수정: ${patch.path}`;
            default:
                return '';
        }
    });

    return lines.join('\n');
}
