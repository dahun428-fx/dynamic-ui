import { z } from "zod";

// Define the available component types
export const componentTypeSchema = z.enum([
  "input",
  "textarea",
  "button",
  "card",
  "container",
  "text",
]);

// Base properties shared by most components
const baseComponentSchema = z.object({
  id: z.string().describe("Unique identifier for the component"),
  label: z.string().optional().describe("Label text for the component"),
  className: z.string().optional().describe("Tailwind CSS classes for styling"),
});

// Specific component schemas
export const inputSchema = baseComponentSchema.extend({
  type: z.literal("input"),
  placeholder: z.string().optional(),
  inputType: z.enum(["text", "email", "password", "number"]).default("text"),
});

export const textareaSchema = baseComponentSchema.extend({
  type: z.literal("textarea"),
  placeholder: z.string().optional(),
  rows: z.number().optional().default(3),
});

export const buttonSchema = baseComponentSchema.extend({
  type: z.literal("button"),
  variant: z.enum(["default", "destructive", "outline", "secondary", "ghost", "link"]).default("default"),
  action: z.string().optional().describe("Action to perform when clicked (e.g., 'submit', 'reset')"),
});

export const textSchema = baseComponentSchema.extend({
  type: z.literal("text"),
  content: z.string(),
  tag: z.enum(["h1", "h2", "h3", "p", "span"]).default("p"),
});

// Recursive schema for container/card that can hold other components
// We need to use z.lazy for recursion
export type UIComponent = z.infer<typeof baseComponentSchema> & {
  type: string;
  children?: UIComponent[];
  [key: string]: any;
};

export const uiComponentSchema: z.ZodType<UIComponent> = z.lazy(() =>
  z.union([
    inputSchema,
    textareaSchema,
    buttonSchema,
    textSchema,
    baseComponentSchema.extend({
      type: z.enum(["card", "container"]),
      title: z.string().optional().describe("Title for card/container"),
      description: z.string().optional().describe("Description for card"),
      children: z.array(uiComponentSchema).optional(),
    }),
  ])
);

// The top-level schema expected from the LLM
export const uiSchema = z.object({
  title: z.string().describe("Title of the generated UI"),
  description: z.string().describe("Brief description of what this UI does"),
  components: z.array(uiComponentSchema).describe("List of root level components"),
});
