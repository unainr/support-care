import { z } from "zod";

export const agentSchema = z.object({
    name: z.string(),
    
})