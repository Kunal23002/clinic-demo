import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Get all questionnaires
export const getQuestionnaires = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("questionnaires").collect();
  },
});

// Get questionnaires by state
export const getQuestionnairesByState = query({
  args: { state: v.string() },
  handler: async (ctx, args) => {
    const questionnaires = await ctx.db.query("questionnaires").collect();
    const filteredQuestionnaires = [];
    
    for (const questionnaire of questionnaires) {
      const patient = await ctx.db.get(questionnaire.patientId);
      if (patient && patient.state === args.state) {
        filteredQuestionnaires.push({
          ...questionnaire,
          patient,
        });
      }
    }
    
    return filteredQuestionnaires;
  },
});

// Submit a new questionnaire
export const submitQuestionnaire = mutation({
  args: {
    patientName: v.string(),
    patientEmail: v.string(),
    patientState: v.string(),
    responses: v.array(v.object({
      questionId: v.string(),
      answer: v.string(),
      category: v.string(),
    })),
    riskScore: v.number(),
    status: v.union(
      v.literal("auto_approved"), 
      v.literal("needs_review"), 
      v.literal("approved"), 
      v.literal("rejected")
    ),
  },
  handler: async (ctx, args) => {
    // Create patient record
    const patientId = await ctx.db.insert("patients", {
      name: args.patientName,
      email: args.patientEmail,
      state: args.patientState,
      submissionDate: Date.now(),
    });
    
    // Create questionnaire record
    const questionnaireId = await ctx.db.insert("questionnaires", {
      patientId,
      responses: args.responses,
      riskScore: args.riskScore,
      status: args.status,
      createdAt: Date.now(),
    });
    
    return { patientId, questionnaireId };
  },
});

// Update questionnaire status (for doctor approval/rejection)
export const updateQuestionnaireStatus = mutation({
  args: {
    questionnaireId: v.id("questionnaires"),
    status: v.union(v.literal("auto_approved"), v.literal("needs_review"), v.literal("approved"), v.literal("rejected")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.questionnaireId, {
      status: args.status,
    });
  },
});

// Get questions for the questionnaire
export const getQuestions = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("questions").collect();
  },
});

// Seed questions (for initial setup)
export const seedQuestions = mutation({
  args: {},
  handler: async (ctx) => {
    const questions = [
      {
        text: "Do you have any known allergies to medications?",
        category: "high_risk" as const,
        type: "yes_no",
      },
      {
        text: "Are you currently taking any prescription medications?",
        category: "high_risk" as const,
        type: "yes_no",
      },
      {
        text: "Have you experienced any adverse reactions to supplements in the past?",
        category: "high_risk" as const,
        type: "yes_no",
      },
      {
        text: "Do you have any chronic health conditions?",
        category: "high_risk" as const,
        type: "yes_no",
      },
      {
        text: "What is your primary fitness goal?",
        category: "low_risk" as const,
        type: "multiple_choice",
      },
      {
        text: "How many days per week do you exercise?",
        category: "low_risk" as const,
        type: "number",
      },
      {
        text: "What is your current stress level (1-10)?",
        category: "low_risk" as const,
        type: "scale",
      },
      {
        text: "Do you follow any specific dietary restrictions?",
        category: "low_risk" as const,
        type: "yes_no",
      },
      {
        text: "How many hours of sleep do you get per night?",
        category: "low_risk" as const,
        type: "number",
      },
      {
        text: "What is your primary motivation for seeking performance enhancement?",
        category: "low_risk" as const,
        type: "text",
      },
    ];
    
    for (const question of questions) {
      await ctx.db.insert("questions", question);
    }
    
    return "Questions seeded successfully";
  },
});
