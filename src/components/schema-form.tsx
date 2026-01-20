"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import Form from '@rjsf/core';
import validator from '@rjsf/validator-ajv8';
import { RJSFSchema } from '@rjsf/utils';
import { APIEndpoint, mockEndpoints } from '@/lib/api-types';
import { useUIStore } from '@/store/ui-store';
import { useState, useEffect } from 'react';

export function SchemaForm() {
    const { currentPlan } = useUIStore();
    const endpointId = currentPlan?.focus?.componentId;

    const [endpoint, setEndpoint] = useState<APIEndpoint | null>(null);
    const [formData, setFormData] = useState<any>({});

    useEffect(() => {
        if (endpointId) {
            const found = mockEndpoints.find(e => e.id === endpointId);
            if (found) {
                setEndpoint(found);
            }
        }
    }, [endpointId]);

    if (!endpoint || !endpoint.requestSchema) {
        return (
            <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                    Request Schema가 없습니다
                </CardContent>
            </Card>
        );
    }

    const handleSubmit = ({ formData }: any) => {
        console.log('Form submitted:', formData);
        setFormData(formData);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>📝 Request Form</CardTitle>
                <CardDescription>
                    JSON Schema 기반 자동 생성 폼
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form
                    schema={endpoint.requestSchema as RJSFSchema}
                    validator={validator}
                    formData={formData}
                    onSubmit={handleSubmit}
                    onChange={({ formData }) => setFormData(formData)}
                >
                    <div className="mt-4">
                        <button
                            type="submit"
                            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
                        >
                            Submit
                        </button>
                    </div>
                </Form>

                {/* Form Data Preview */}
                {Object.keys(formData).length > 0 && (
                    <div className="mt-6">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Form Data:</h4>
                        <pre className="p-3 bg-gray-50 rounded-md text-xs overflow-auto">
                            {JSON.stringify(formData, null, 2)}
                        </pre>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
