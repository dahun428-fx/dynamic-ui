import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { APISpecification, APIEndpoint, SchemaDefinition, Change } from '@/lib/api-spec-types';

interface APISpecStore {
    // 현재 작업 중인 설계서
    currentSpec: APISpecification | null;

    // 캐시된 설계서들 (LocalStorage에 저장)
    cachedSpecs: Record<string, APISpecification>;

    // 변경사항 추적
    changes: Change[];

    // ============================================
    // Specification 관리
    // ============================================

    createSpec: (spec: APISpecification) => void;
    updateSpec: (specId: string, updates: Partial<APISpecification>) => void;
    deleteSpec: (specId: string) => void;
    loadSpec: (specId: string) => void;

    // ============================================
    // Endpoint 관리
    // ============================================

    addEndpoint: (endpoint: APIEndpoint) => void;
    updateEndpoint: (endpointId: string, updates: Partial<APIEndpoint>) => void;
    deleteEndpoint: (endpointId: string) => void;
    getEndpoint: (endpointId: string) => APIEndpoint | undefined;

    // ============================================
    // Schema 관리
    // ============================================

    addSchema: (schema: SchemaDefinition) => void;
    updateSchema: (schemaName: string, updates: Partial<SchemaDefinition>) => void;
    deleteSchema: (schemaName: string) => void;
    getSchema: (schemaName: string) => SchemaDefinition | undefined;

    // ============================================
    // 변경사항 추적
    // ============================================

    addChange: (change: Omit<Change, 'id' | 'timestamp'>) => void;
    clearChanges: () => void;
    undo: () => void;

    // ============================================
    // 캐시 관리
    // ============================================

    saveToCache: () => void;
    loadFromCache: (specId: string) => void;
    clearCache: () => void;

    // ============================================
    // 유틸리티
    // ============================================

    reset: () => void;
}

export const useAPISpecStore = create<APISpecStore>()(
    persist(
        (set, get) => ({
            // 초기 상태
            currentSpec: null,
            cachedSpecs: {},
            changes: [],

            // ============================================
            // Specification 관리
            // ============================================

            createSpec: (spec) => {
                // 기존 캐시 모두 삭제 (1개만 유지)
                set({
                    currentSpec: spec,
                    cachedSpecs: { [spec.id]: spec },
                    changes: [] // 새 API 생성 시 히스토리도 초기화
                });
                get().addChange({
                    type: 'create',
                    target: 'specification',
                    targetId: spec.id,
                    newValue: spec,
                    description: `Created specification: ${spec.title}`
                });
            },

            updateSpec: (specId, updates) => {
                const current = get().currentSpec;
                if (!current || current.id !== specId) return;

                const oldValue = { ...current };
                const newSpec = {
                    ...current,
                    ...updates,
                    metadata: {
                        ...current.metadata,
                        updatedAt: new Date().toISOString()
                    }
                };

                set({ currentSpec: newSpec });
                get().saveToCache();
                get().addChange({
                    type: 'update',
                    target: 'specification',
                    targetId: specId,
                    oldValue,
                    newValue: newSpec,
                    description: `Updated specification`
                });
            },

            deleteSpec: (specId) => {
                set((state) => {
                    const { [specId]: deleted, ...remaining } = state.cachedSpecs;
                    return {
                        cachedSpecs: remaining,
                        currentSpec: state.currentSpec?.id === specId ? null : state.currentSpec
                    };
                });
            },

            loadSpec: (specId) => {
                const spec = get().cachedSpecs[specId];
                if (spec) {
                    set({ currentSpec: spec });
                }
            },

            // ============================================
            // Endpoint 관리
            // ============================================

            addEndpoint: (endpoint) => {
                const current = get().currentSpec;
                if (!current) return;

                const newSpec = {
                    ...current,
                    endpoints: [...current.endpoints, endpoint],
                    metadata: {
                        ...current.metadata,
                        updatedAt: new Date().toISOString()
                    }
                };

                set({ currentSpec: newSpec });
                get().saveToCache();
                get().addChange({
                    type: 'create',
                    target: 'endpoint',
                    targetId: endpoint.id,
                    newValue: endpoint,
                    description: `Added endpoint: ${endpoint.method} ${endpoint.path}`
                });
            },

            updateEndpoint: (endpointId, updates) => {
                const current = get().currentSpec;
                if (!current) return;

                const endpointIndex = current.endpoints.findIndex(e => e.id === endpointId);
                if (endpointIndex === -1) return;

                const oldEndpoint = current.endpoints[endpointIndex];
                const newEndpoint = { ...oldEndpoint, ...updates };

                const newEndpoints = [...current.endpoints];
                newEndpoints[endpointIndex] = newEndpoint;

                const newSpec = {
                    ...current,
                    endpoints: newEndpoints,
                    metadata: {
                        ...current.metadata,
                        updatedAt: new Date().toISOString()
                    }
                };

                set({ currentSpec: newSpec });
                get().saveToCache();
                get().addChange({
                    type: 'update',
                    target: 'endpoint',
                    targetId: endpointId,
                    oldValue: oldEndpoint,
                    newValue: newEndpoint,
                    description: `Updated endpoint: ${newEndpoint.method} ${newEndpoint.path}`
                });
            },

            deleteEndpoint: (endpointId) => {
                const current = get().currentSpec;
                if (!current) return;

                const endpoint = current.endpoints.find(e => e.id === endpointId);
                if (!endpoint) return;

                const newSpec = {
                    ...current,
                    endpoints: current.endpoints.filter(e => e.id !== endpointId),
                    metadata: {
                        ...current.metadata,
                        updatedAt: new Date().toISOString()
                    }
                };

                set({ currentSpec: newSpec });
                get().saveToCache();
                get().addChange({
                    type: 'delete',
                    target: 'endpoint',
                    targetId: endpointId,
                    oldValue: endpoint,
                    description: `Deleted endpoint: ${endpoint.method} ${endpoint.path}`
                });
            },

            getEndpoint: (endpointId) => {
                const current = get().currentSpec;
                return current?.endpoints.find(e => e.id === endpointId);
            },

            // ============================================
            // Schema 관리
            // ============================================

            addSchema: (schema) => {
                const current = get().currentSpec;
                if (!current) return;

                const newSpec = {
                    ...current,
                    schemas: [...current.schemas, schema],
                    metadata: {
                        ...current.metadata,
                        updatedAt: new Date().toISOString()
                    }
                };

                set({ currentSpec: newSpec });
                get().saveToCache();
                get().addChange({
                    type: 'create',
                    target: 'schema',
                    targetId: schema.name,
                    newValue: schema,
                    description: `Added schema: ${schema.name}`
                });
            },

            updateSchema: (schemaName, updates) => {
                const current = get().currentSpec;
                if (!current) return;

                const schemaIndex = current.schemas.findIndex(s => s.name === schemaName);
                if (schemaIndex === -1) return;

                const oldSchema = current.schemas[schemaIndex];
                const newSchema = { ...oldSchema, ...updates };

                const newSchemas = [...current.schemas];
                newSchemas[schemaIndex] = newSchema;

                const newSpec = {
                    ...current,
                    schemas: newSchemas,
                    metadata: {
                        ...current.metadata,
                        updatedAt: new Date().toISOString()
                    }
                };

                set({ currentSpec: newSpec });
                get().saveToCache();
                get().addChange({
                    type: 'update',
                    target: 'schema',
                    targetId: schemaName,
                    oldValue: oldSchema,
                    newValue: newSchema,
                    description: `Updated schema: ${schemaName}`
                });
            },

            deleteSchema: (schemaName) => {
                const current = get().currentSpec;
                if (!current) return;

                const schema = current.schemas.find(s => s.name === schemaName);
                if (!schema) return;

                const newSpec = {
                    ...current,
                    schemas: current.schemas.filter(s => s.name !== schemaName),
                    metadata: {
                        ...current.metadata,
                        updatedAt: new Date().toISOString()
                    }
                };

                set({ currentSpec: newSpec });
                get().saveToCache();
                get().addChange({
                    type: 'delete',
                    target: 'schema',
                    targetId: schemaName,
                    oldValue: schema,
                    description: `Deleted schema: ${schemaName}`
                });
            },

            getSchema: (schemaName) => {
                const current = get().currentSpec;
                return current?.schemas.find(s => s.name === schemaName);
            },

            // ============================================
            // 변경사항 추적
            // ============================================

            addChange: (change) => {
                const newChange: Change = {
                    ...change,
                    id: `change-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                    timestamp: new Date().toISOString()
                };

                set((state) => ({
                    changes: [...state.changes, newChange]
                }));
            },

            clearChanges: () => {
                set({ changes: [] });
            },

            undo: () => {
                const changes = get().changes;
                if (changes.length === 0) return;

                const lastChange = changes[changes.length - 1];

                // Undo logic based on change type
                if (lastChange.type === 'create') {
                    if (lastChange.target === 'endpoint') {
                        get().deleteEndpoint(lastChange.targetId);
                    } else if (lastChange.target === 'schema') {
                        get().deleteSchema(lastChange.targetId);
                    }
                } else if (lastChange.type === 'update' && lastChange.oldValue) {
                    if (lastChange.target === 'endpoint') {
                        get().updateEndpoint(lastChange.targetId, lastChange.oldValue);
                    } else if (lastChange.target === 'schema') {
                        get().updateSchema(lastChange.targetId, lastChange.oldValue);
                    }
                }

                // Remove last change
                set((state) => ({
                    changes: state.changes.slice(0, -1)
                }));
            },

            // ============================================
            // 캐시 관리
            // ============================================

            saveToCache: () => {
                const current = get().currentSpec;
                if (!current) return;

                // 현재 spec만 캐시에 저장 (1개만 유지)
                set({
                    cachedSpecs: {
                        [current.id]: current
                    }
                });
            },

            loadFromCache: (specId) => {
                const spec = get().cachedSpecs[specId];
                if (spec) {
                    set({ currentSpec: spec });
                }
            },

            clearCache: () => {
                set({ cachedSpecs: {} });
            },

            // ============================================
            // 유틸리티
            // ============================================

            reset: () => {
                set({
                    currentSpec: null,
                    changes: []
                });
            }
        }),
        {
            name: 'api-spec-storage',
            partialize: (state) => ({
                cachedSpecs: state.cachedSpecs
            }),
            onRehydrateStorage: () => (state) => {
                // LocalStorage에서 로드된 후 currentSpec 복원
                if (state && !state.currentSpec) {
                    const cachedSpecIds = Object.keys(state.cachedSpecs);
                    if (cachedSpecIds.length > 0) {
                        const firstSpec = state.cachedSpecs[cachedSpecIds[0]];
                        state.currentSpec = firstSpec;
                    }
                }
            }
        }
    )
);
