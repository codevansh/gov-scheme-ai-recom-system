import z, { optional } from 'zod'

export const schemeSchema = z.object({
    name: z.string(),
    description: z.string(),
    state: z.string(),
    benefits: z.array(z.string()),
    criteria: z.object({
        min_age: z.number().nonnegative().optional(),
        max_age: z.number().nonnegative().optional(),
        category: z.array(z.string()).optional(),
        education_level: z.array(z.string()).optional()
    }),
    documents_required: z.array(z.string()).optional(),
    official_link: z.string().url()
})