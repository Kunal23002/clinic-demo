import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  patients: defineTable({
    name: v.string(),
    email: v.string(),
    state: v.string(),
    submissionDate: v.number(),
  }),
  
  questionnaires: defineTable({
    patientId: v.id("patients"),
    responses: v.array(v.object({
      questionId: v.string(),
      answer: v.string(),
      category: v.string(), // "low_risk" or "high_risk"
    })),
    riskScore: v.number(),
    status: v.union(
      v.literal("auto_approved"), 
      v.literal("needs_review"), 
      v.literal("approved"), 
      v.literal("rejected")
    ),
    createdAt: v.number(),
  }),
  
  questions: defineTable({
    text: v.string(),
    category: v.union(v.literal("low_risk"), v.literal("high_risk")),
    type: v.string(),
  }),
});
