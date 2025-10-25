"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { calculateRiskScore, categorizeResponse, type QuestionnaireResponse } from "../lib/riskCalculator";

interface QuestionnaireFormProps {
  onSubmission: (result: {
    status: "auto_approved" | "needs_review";
    riskScore: number;
    lowRiskPercentage: number;
  }) => void;
  isSubmitting: boolean;
}

export default function QuestionnaireForm({ onSubmission, isSubmitting }: QuestionnaireFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    state: "",
  });
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  const questions = useQuery(api.questionnaires.getQuestions);
  const submitQuestionnaire = useMutation(api.questionnaires.submitQuestionnaire);

  const US_STATES = [
    "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
    "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
    "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan",
    "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire",
    "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio",
    "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota",
    "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia",
    "Wisconsin", "Wyoming"
  ];

  const handleInputChange = (field: string, value: string) => {
    if (field.startsWith("question_")) {
      setResponses(prev => ({ ...prev, [field]: value }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = async () => {
    if (!questions) return;

    setIsSubmittingForm(true);
    
    try {
      // Prepare responses with categorization
      const questionnaireResponses: QuestionnaireResponse[] = questions.map((question, index) => ({
        questionId: question._id,
        answer: responses[`question_${index}`] || "",
        category: categorizeResponse(question.text, responses[`question_${index}`] || ""),
      }));

      // Calculate risk score
      const riskResult = calculateRiskScore(questionnaireResponses);

      // Submit to Convex database
      await submitQuestionnaire({
        patientName: formData.name,
        patientEmail: formData.email,
        patientState: formData.state,
        responses: questionnaireResponses,
        riskScore: riskResult.riskScore,
        status: riskResult.status,
      });

      console.log("Questionnaire submitted to Convex database");

      // Call the submission handler
      onSubmission({
        status: riskResult.status,
        riskScore: riskResult.riskScore,
        lowRiskPercentage: riskResult.lowRiskPercentage,
      });
    } catch (error) {
      console.error("Error submitting questionnaire:", error);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const renderQuestion = (question: any, index: number) => {
    const questionId = `question_${index}`;
    const currentAnswer = responses[questionId] || "";

    return (
      <div key={question._id} className="bg-white rounded-lg p-6 shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {index + 1}. {question.text}
        </h3>
        
        {question.type === "yes_no" && (
          <div className="space-y-3">
            <label className="flex items-center">
              <input
                type="radio"
                name={questionId}
                value="yes"
                checked={currentAnswer === "yes"}
                onChange={(e) => handleInputChange(questionId, e.target.value)}
                className="mr-3 w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <span className="text-gray-900">Yes</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name={questionId}
                value="no"
                checked={currentAnswer === "no"}
                onChange={(e) => handleInputChange(questionId, e.target.value)}
                className="mr-3 w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <span className="text-gray-900">No</span>
            </label>
          </div>
        )}

        {question.type === "number" && (
          <input
            type="number"
            value={currentAnswer}
            onChange={(e) => handleInputChange(questionId, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-500"
            placeholder="Enter your answer"
          />
        )}

        {question.type === "scale" && (
          <div className="space-y-2">
            <input
              type="range"
              min="1"
              max="10"
              value={currentAnswer || "5"}
              onChange={(e) => handleInputChange(questionId, e.target.value)}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((parseInt(currentAnswer || "5") - 1) / 9) * 100}%, #e5e7eb ${((parseInt(currentAnswer || "5") - 1) / 9) * 100}%, #e5e7eb 100%)`
              }}
            />
            <div className="flex justify-between text-sm text-gray-600">
              <span>1 (Low)</span>
              <span className="font-medium text-gray-900">{currentAnswer || "5"}</span>
              <span>10 (High)</span>
            </div>
          </div>
        )}

        {question.type === "text" && (
          <textarea
            value={currentAnswer}
            onChange={(e) => handleInputChange(questionId, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-500"
            rows={3}
            placeholder="Enter your answer"
          />
        )}

        {question.type === "multiple_choice" && (
          <div className="space-y-2">
            {["Improved athletic performance", "Better focus and concentration", "Enhanced recovery", "General wellness", "Weight management"].map((option) => (
              <label key={option} className="flex items-center">
                <input
                  type="radio"
                  name={questionId}
                  value={option}
                  checked={currentAnswer === option}
                  onChange={(e) => handleInputChange(questionId, e.target.value)}
                  className="mr-3 w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
                <span className="text-gray-900">{option}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    );
  };

  if (!questions) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      {currentStep === 0 && (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Patient Information</h2>
            <p className="text-gray-600">Please provide your basic information to get started</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-500"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                State *
              </label>
              <select
                value={formData.state}
                onChange={(e) => handleInputChange("state", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                required
              >
                <option value="">Select your state</option>
                {US_STATES.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => setCurrentStep(1)}
              disabled={!formData.name || !formData.email || !formData.state}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Continue to Questionnaire
            </button>
          </div>
        </div>
      )}

      {currentStep === 1 && (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Health & Performance Questionnaire</h2>
            <p className="text-gray-600">Please answer all questions honestly to help us provide the best care</p>
          </div>

          <div className="space-y-6">
            {questions.map((question, index) => renderQuestion(question, index))}
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setCurrentStep(0)}
              className="bg-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-400 transition-colors"
            >
              Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmittingForm || Object.keys(responses).length < questions.length}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmittingForm ? "Submitting..." : "Submit Questionnaire"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
