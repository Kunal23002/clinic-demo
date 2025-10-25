"use client";

import { useState } from "react";
import QuestionnaireForm from "../../components/QuestionnaireForm";
import { getRiskLevelDescription, getRiskColorClass, getRiskExplanation } from "../../lib/riskCalculator";

export default function PatientPortal() {
  const [submissionStatus, setSubmissionStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [submissionResult, setSubmissionResult] = useState<{
    status: "auto_approved" | "needs_review";
    riskScore: number;
    lowRiskPercentage: number;
  } | null>(null);

  const handleSubmission = (result: {
    status: "auto_approved" | "needs_review";
    riskScore: number;
    lowRiskPercentage: number;
  }) => {
    setSubmissionResult(result);
    setSubmissionStatus("success");
  };

  if (submissionStatus === "success" && submissionResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-2xl w-full">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {submissionResult.status === "auto_approved" 
                ? "Prescription Approved!" 
                : "Under Review"
              }
            </h1>
            
            <p className="text-lg text-gray-600 mb-6">
              {submissionResult.status === "auto_approved"
                ? "Your prescription has been automatically approved based on your responses. You will receive further instructions via email."
                : "Your questionnaire has been submitted for doctor review. You will be notified of the decision within 24-48 hours."
              }
            </p>
            
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-gray-900 mb-4">Risk Assessment Summary</h3>
              
              {/* Risk Level Badge */}
              <div className="flex items-center justify-center mb-4">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskColorClass(submissionResult.riskScore)}`}>
                  {getRiskLevelDescription(submissionResult.riskScore)}
                </span>
              </div>
              
              {/* Detailed Information */}
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span>Risk Score:</span>
                  <span className="font-medium">{submissionResult.riskScore.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Low-Risk Responses:</span>
                  <span className="font-medium">{submissionResult.lowRiskPercentage.toFixed(1)}%</span>
                </div>
                <div className="pt-2 border-t border-gray-200">
                  <p className="text-xs text-gray-600">
                    {getRiskExplanation({
                      riskScore: submissionResult.riskScore,
                      status: submissionResult.status,
                      lowRiskCount: Math.round((submissionResult.lowRiskPercentage / 100) * 10), // Assuming 10 questions
                      totalCount: 10,
                      lowRiskPercentage: submissionResult.lowRiskPercentage
                    })}
                  </p>
                </div>
              </div>
            </div>
            
            <button
              onClick={() => {
                setSubmissionStatus("idle");
                setSubmissionResult(null);
              }}
              className="bg-amber-600 text-white px-6 py-3 rounded-lg hover:bg-amber-700 transition-colors"
            >
              Submit Another Questionnaire
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-amber-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">Limitless</h1>
            </div>
            <div className="text-sm text-gray-500">
              Patient Portal
            </div>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-amber-800 to-amber-600 text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Unlock Your Peak Performance
            </h1>
            <p className="text-xl mb-8 text-amber-100">
              Complete our comprehensive questionnaire to get started with your personalized treatment plan
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 text-sm">
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  503A Pharmacy Certified
                </span>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 text-sm">
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  LegitScript Certified
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Questionnaire Form */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <QuestionnaireForm 
          onSubmission={handleSubmission}
          isSubmitting={submissionStatus === "submitting"}
        />
      </div>
    </div>
  );
}
