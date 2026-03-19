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
    education_level: z.string(),
    // Optional new fields
    gender: z.string().optional(),
    district: z.string().optional(),
    rural_urban: z.enum(["rural", "urban"]).optional(),
    employment_status: z.string().optional(),
    disability_status: z.enum(["none", "yes", "pwbd"]).optional(),
    bpl_status: z.enum(["no", "yes"]).optional(),
    income: z.number().optional(),
    sem1_result: z.number().min(0).max(10).optional(),
    sem2_result: z.number().min(0).max(10).optional(),
    sem3_result: z.number().min(0).max(10).optional(),
    sem4_result: z.number().min(0).max(10).optional(),
    sem5_result: z.number().min(0).max(10).optional(),
    sem6_result: z.number().min(0).max(10).optional(),
    sem7_result: z.number().min(0).max(10).optional(),
    sem8_result: z.number().min(0).max(10).optional()
})

export const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8).max(20)
})


