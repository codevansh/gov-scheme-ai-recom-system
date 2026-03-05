import { z } from 'zod'

export const registerSchema = z.object({
    name: z.string().min(2).max(25),
    email: z.string().email(),
    password: z.string().min(8).max(20),
    address: z.string().max(200),
    phone_no: z.string().length(10),
    age: z.number().min(16),
    state: z.string(),
    category: z.string(),
    college_name: z.string(),
    education_level: z.string()
})

export const loginSchema = z.object({
    email: z.email(),
    password: z.string().max(10),
    // phone_no: z.string().max(10)
})