export interface QuestionnaireResponse {
  questionId: string;
  answer: string;
  category: "low_risk" | "high_risk";
}

export interface RiskCalculationResult {
  riskScore: number;
  status: "auto_approved" | "needs_review";
  lowRiskCount: number;
  totalCount: number;
  lowRiskPercentage: number;
}

/**
 * Calculate risk score and determine approval status
 * Auto-approve if risk score is 60% or below (40% or more questions are low-risk)
 * Needs review if risk score is above 60% (less than 40% questions are low-risk)
 */
export function calculateRiskScore(responses: QuestionnaireResponse[]): RiskCalculationResult {
  const totalCount = responses.length;
  const lowRiskCount = responses.filter(response => response.category === "low_risk").length;
  const lowRiskPercentage = (lowRiskCount / totalCount) * 100;
  
  // Risk score is the percentage of high-risk responses
  const riskScore = 100 - lowRiskPercentage;
  
  // Auto-approve if risk score is 60% or below (40% or more are low-risk)
  // Needs review if risk score is above 60% (less than 40% are low-risk)
  const status = riskScore <= 60 ? "auto_approved" : "needs_review";
  
  return {
    riskScore,
    status,
    lowRiskCount,
    totalCount,
    lowRiskPercentage,
  };
}

/**
 * Categorize a response based on the answer and question type
 * Enhanced logic with better pattern matching and edge case handling
 */
export function categorizeResponse(questionText: string, answer: string): "low_risk" | "high_risk" {
  const lowerAnswer = answer.toLowerCase().trim();
  const lowerQuestion = questionText.toLowerCase();
  
  // Handle empty or invalid answers
  if (!answer || answer.trim() === "" || lowerAnswer === "n/a" || lowerAnswer === "not applicable") {
    return "low_risk"; // Default to low-risk for empty answers
  }
  
  // Check for sleep-related questions
  if (lowerQuestion.includes("sleep") || lowerQuestion.includes("rest") || 
      lowerQuestion.includes("hours of sleep") || lowerQuestion.includes("sleeping")) {
    
    // Extract numeric values for sleep hours
    const numberMatch = lowerAnswer.match(/(\d+(?:\.\d+)?)/);
    if (numberMatch) {
      const sleepHours = parseFloat(numberMatch[1]);
      if (sleepHours < 4) {
        return "high_risk"; // Less than 4 hours is high risk
      }
      if (sleepHours >= 4 && sleepHours <= 6) {
        return "high_risk"; // 4-6 hours is still concerning
      }
    }
    
    // Check for text indicators of poor sleep
    const poorSleepIndicators = [
      "no", "none", "0", "never", "rarely", "insomnia", "can't sleep", "cannot sleep",
      "poor", "bad", "terrible", "awful", "disturbed", "interrupted", "wake up",
      "trouble sleeping", "sleep problems", "sleep issues"
    ];
    
    if (poorSleepIndicators.some(indicator => lowerAnswer.includes(indicator))) {
      return "high_risk";
    }
  }
  
  // Check for exercise-related questions
  if (lowerQuestion.includes("exercise") || lowerQuestion.includes("workout") || 
      lowerQuestion.includes("physical activity") || lowerQuestion.includes("fitness") ||
      lowerQuestion.includes("gym") || lowerQuestion.includes("training")) {
    
    // Extract number from answer
    const numberMatch = lowerAnswer.match(/(\d+)/);
    const exerciseCount = numberMatch ? parseInt(numberMatch[1]) : 0;
    
    // Less than 3 exercises per week is high risk (increased threshold)
    if (exerciseCount < 3) {
      return "high_risk";
    }
    
    // Check for text indicators of low activity
    const lowActivityIndicators = [
      "no", "none", "never", "rarely", "sedentary", "inactive", "0", "1", "2",
      "desk job", "office work", "sitting", "couch potato", "lazy"
    ];
    
    if (lowActivityIndicators.some(indicator => 
      lowerAnswer === indicator || 
      lowerAnswer.startsWith(indicator + " ") ||
      lowerAnswer.includes(indicator)
    )) {
      return "high_risk";
    }
    
    // Check for insufficient frequency
    if (lowerAnswer.includes("per month") || lowerAnswer.includes("/month") || 
        lowerAnswer.includes("monthly") || lowerAnswer.includes("once a month")) {
      return "high_risk"; // Monthly exercise is insufficient
    }
  }
  
  // Check for stress-related questions
  if (lowerQuestion.includes("stress") || lowerQuestion.includes("anxiety") || 
      lowerQuestion.includes("mental health") || lowerQuestion.includes("pressure") ||
      lowerQuestion.includes("overwhelmed") || lowerQuestion.includes("tension")) {
    
    const highStressIndicators = [
      "high", "very high", "extreme", "severe", "overwhelming", "constant",
      "always", "chronic", "intense", "excessive", "burnout", "burnt out",
      "unmanageable", "out of control", "can't cope", "breaking point"
    ];
    
    if (highStressIndicators.some(indicator => lowerAnswer.includes(indicator))) {
      return "high_risk";
    }
    
    // Numeric stress scales (e.g., 1-10)
    const numberMatch = lowerAnswer.match(/(\d+)/);
    if (numberMatch) {
      const stressLevel = parseInt(numberMatch[1]);
      // If stress level is 7 or above on a 10-point scale, it's high risk
      if (stressLevel >= 7) {
        return "high_risk";
      }
    }
  }
  
  // Check for diet/nutrition-related questions
  if (lowerQuestion.includes("diet") || lowerQuestion.includes("nutrition") || 
      lowerQuestion.includes("eating") || lowerQuestion.includes("food")) {
    
    const poorDietIndicators = [
      "junk food", "fast food", "processed", "unhealthy", "poor diet",
      "irregular", "skipping meals", "not eating", "binge eating",
      "sugar", "sweets", "candy", "soda", "sugary drinks"
    ];
    
    if (poorDietIndicators.some(indicator => lowerAnswer.includes(indicator))) {
      return "high_risk";
    }
  }
  
  // Enhanced medical conditions check
  const medicalHighRiskKeywords = [
    "allergies", "adverse reactions", "chronic", "prescription medications",
    "medical conditions", "health problems", "side effects", "disease",
    "disorder", "syndrome", "diagnosis", "heart", "diabetes", "hypertension",
    "blood pressure", "cholesterol", "cancer", "depression", "mental illness"
  ];
  
  const medicalHighRiskAnswers = [
    "yes", "true", "allergic", "severe", "serious", "multiple", "several",
    "diagnosed", "confirmed", "positive", "have", "suffering", "dealing with"
  ];
  
  // Check if question contains medical high-risk keywords
  const isMedicalHighRiskQuestion = medicalHighRiskKeywords.some(keyword =>
    lowerQuestion.includes(keyword)
  );
  
  // Check if answer indicates medical high risk
  const isMedicalHighRiskAnswer = medicalHighRiskAnswers.some(keyword =>
    lowerAnswer.includes(keyword)
  );
  
  // If it's a medical high-risk question and the answer is concerning, mark as high-risk
  if (isMedicalHighRiskQuestion && isMedicalHighRiskAnswer) {
    return "high_risk";
  }
  
  // Check for substance use questions
  if (lowerQuestion.includes("alcohol") || lowerQuestion.includes("smoking") || 
      lowerQuestion.includes("drugs") || lowerQuestion.includes("substance")) {
    
    const substanceRiskIndicators = [
      "daily", "every day", "frequently", "regularly", "heavy", "excessive",
      "addicted", "dependent", "can't stop", "too much", "overuse"
    ];
    
    if (substanceRiskIndicators.some(indicator => lowerAnswer.includes(indicator))) {
      return "high_risk";
    }
  }
  
  // Default to low-risk for all other cases
  return "low_risk";
}

/**
 * Get a human-readable explanation of the risk calculation
 */
export function getRiskExplanation(result: RiskCalculationResult): string {
  const { riskScore, lowRiskCount, totalCount, lowRiskPercentage } = result;
  
  if (result.status === "auto_approved") {
    return `Auto-approved: ${lowRiskCount}/${totalCount} responses were low-risk (${lowRiskPercentage.toFixed(1)}%). Risk score: ${riskScore.toFixed(1)}%`;
  } else {
    return `Needs review: Only ${lowRiskCount}/${totalCount} responses were low-risk (${lowRiskPercentage.toFixed(1)}%). Risk score: ${riskScore.toFixed(1)}%`;
  }
}

/**
 * Get risk level description for display
 */
export function getRiskLevelDescription(riskScore: number): string {
  if (riskScore <= 30) {
    return "Low Risk";
  } else if (riskScore <= 60) {
    return "Moderate Risk";
  } else if (riskScore <= 80) {
    return "High Risk";
  } else {
    return "Very High Risk";
  }
}

/**
 * Get color class for risk level display
 */
export function getRiskColorClass(riskScore: number): string {
  if (riskScore <= 30) {
    return "text-green-600 bg-green-100";
  } else if (riskScore <= 60) {
    return "text-yellow-600 bg-yellow-100";
  } else if (riskScore <= 80) {
    return "text-orange-600 bg-orange-100";
  } else {
    return "text-red-600 bg-red-100";
  }
}