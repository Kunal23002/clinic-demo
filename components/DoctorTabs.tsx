"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";

interface DoctorTabsProps {
  selectedState: string;
}

export default function DoctorTabs({ selectedState }: DoctorTabsProps) {
  const [activeTab, setActiveTab] = useState<"auto_approved" | "needs_review">("needs_review");
  const [selectedQuestionnaires, setSelectedQuestionnaires] = useState<string[]>([]);
  const [isBulkApproving, setIsBulkApproving] = useState(false);
  
  // Use Convex queries to get questionnaires
  const questionnaires = useQuery(
    api.questionnaires.getQuestionnairesByState,
    selectedState ? { state: selectedState } : "skip"
  );
  
  const updateQuestionnaireStatus = useMutation(api.questionnaires.updateQuestionnaireStatus);

  // Filter questionnaires by state if selected
  const filteredQuestionnaires = questionnaires || [];

  const handleStatusUpdate = async (questionnaireId: string, newStatus: "approved" | "rejected") => {
    try {
      // Update in Convex database
      await updateQuestionnaireStatus({
        questionnaireId: questionnaireId as any,
        status: newStatus === "approved" ? "approved" : "rejected",
      });
      
      alert(`Questionnaire ${questionnaireId} has been ${newStatus}!`);
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleBulkApprove = async () => {
    if (selectedQuestionnaires.length === 0) {
      alert("Please select questionnaires to approve.");
      return;
    }

    setIsBulkApproving(true);
    try {
      // Update all selected questionnaires
      await Promise.all(
        selectedQuestionnaires.map(id =>
          updateQuestionnaireStatus({
            questionnaireId: id as any,
            status: "approved",
          })
        )
      );
      
      alert(`Successfully approved ${selectedQuestionnaires.length} questionnaire(s)!`);
      setSelectedQuestionnaires([]);
    } catch (error) {
      console.error("Error bulk approving:", error);
      alert("Error approving questionnaires. Please try again.");
    } finally {
      setIsBulkApproving(false);
    }
  };

  const handleSelectAll = () => {
    const currentQuestionnaires = activeTab === "needs_review" ? needsReviewQuestionnaires : autoApprovedQuestionnaires;
    if (selectedQuestionnaires.length === currentQuestionnaires.length) {
      setSelectedQuestionnaires([]);
    } else {
      setSelectedQuestionnaires(currentQuestionnaires.map(q => q._id));
    }
  };

  const handleSelectQuestionnaire = (questionnaireId: string) => {
    setSelectedQuestionnaires(prev =>
      prev.includes(questionnaireId)
        ? prev.filter(id => id !== questionnaireId)
        : [...prev, questionnaireId]
    );
  };

  const autoApprovedQuestionnaires = filteredQuestionnaires?.filter(q => q.status === "auto_approved") || [];
  const needsReviewQuestionnaires = filteredQuestionnaires?.filter(q => q.status === "needs_review") || [];

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 px-6">
          <button
            onClick={() => setActiveTab("needs_review")}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === "needs_review"
                ? "border-amber-500 text-amber-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            Needs Review ({needsReviewQuestionnaires.length})
          </button>
          <button
            onClick={() => setActiveTab("auto_approved")}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === "auto_approved"
                ? "border-amber-500 text-amber-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            Auto Approved ({autoApprovedQuestionnaires.length})
          </button>
        </nav>
        
        {/* Bulk Actions */}
        {activeTab === "needs_review" && needsReviewQuestionnaires.length > 0 && (
          <div className="px-6 py-4 bg-amber-50 border-b border-amber-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedQuestionnaires.length === needsReviewQuestionnaires.length}
                    onChange={handleSelectAll}
                    className="mr-2 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Select All ({selectedQuestionnaires.length}/{needsReviewQuestionnaires.length})
                  </span>
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleBulkApprove}
                  disabled={selectedQuestionnaires.length === 0 || isBulkApproving}
                  className="px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium"
                >
                  {isBulkApproving ? "Approving..." : `Approve Selected (${selectedQuestionnaires.length})`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {questionnaires === undefined ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600"></div>
            <span className="ml-3 text-gray-600">Loading questionnaires...</span>
          </div>
        ) : activeTab === "needs_review" && (
          <div className="space-y-4">
            {needsReviewQuestionnaires.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No questionnaires need review</h3>
                <p className="text-gray-500">
                  {!questionnaires || questionnaires.length === 0 
                    ? "No patient questionnaires have been submitted yet. Patients can submit questionnaires through the Patient Portal."
                    : "All questionnaires have been processed or no submissions match the selected state."
                  }
                </p>
              </div>
            ) : (
              needsReviewQuestionnaires.map((questionnaire) => (
                <div key={questionnaire._id} className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    checked={selectedQuestionnaires.includes(questionnaire._id)}
                    onChange={() => handleSelectQuestionnaire(questionnaire._id)}
                    className="mt-6 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                  />
                  <div className="flex-1">
                    <PatientCard
                      questionnaire={questionnaire}
                      onApprove={() => handleStatusUpdate(questionnaire._id, "approved")}
                      onReject={() => handleStatusUpdate(questionnaire._id, "rejected")}
                      showActions={true}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "auto_approved" && (
          <div className="space-y-4">
            {autoApprovedQuestionnaires.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No auto-approved questionnaires</h3>
                <p className="text-gray-500">
                  {!questionnaires || questionnaires.length === 0 
                    ? "No patient questionnaires have been submitted yet. Patients can submit questionnaires through the Patient Portal."
                    : "No questionnaires have been auto-approved yet or no submissions match the selected state."
                  }
                </p>
              </div>
            ) : (
              autoApprovedQuestionnaires.map((questionnaire) => (
                <PatientCard
                  key={questionnaire._id}
                  questionnaire={questionnaire}
                  showActions={false}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

interface PatientCardProps {
  questionnaire: any;
  onApprove?: () => void;
  onReject?: () => void;
  showActions: boolean;
}

function PatientCard({ questionnaire, onApprove, onReject, showActions }: PatientCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getRiskColor = (riskScore: number) => {
    if (riskScore <= 30) return "text-green-600 bg-green-100";
    if (riskScore <= 60) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  return (
    <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {questionnaire.patient?.name || "Unknown Patient"}
              </h3>
              <p className="text-sm text-gray-500">
                {questionnaire.patient?.email || "No email"}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">
                {questionnaire.patient?.state || "Unknown State"}
              </span>
              <span className="text-gray-300">•</span>
              <span className="text-sm text-gray-500">
                {formatDate(questionnaire.createdAt)}
              </span>
            </div>
          </div>
          
          <div className="mt-3 flex items-center space-x-4">
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(questionnaire.riskScore)}`}>
              Risk Score: {questionnaire.riskScore.toFixed(1)}%
            </div>
            <div className="text-sm text-gray-500">
              {questionnaire.responses.filter((r: any) => r.category === "low_risk").length} / {questionnaire.responses.length} low-risk responses
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-amber-600 hover:text-amber-800 text-sm font-medium"
          >
            {isExpanded ? "Hide Details" : "View Details"}
          </button>
          
          {showActions && (
            <div className="flex space-x-2">
              <button
                onClick={onApprove}
                className="bg-amber-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-amber-700 transition-colors"
              >
                Approve
              </button>
              <button
                onClick={onReject}
                className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700 transition-colors"
              >
                Reject
              </button>
            </div>
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-900 mb-4">Questionnaire Responses</h4>
          <div className="space-y-3">
            {questionnaire.responses.map((response: any, index: number) => (
              <div key={index} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 mb-1">
                      Question {index + 1}
                    </p>
                    <p className="text-sm text-gray-600 mb-2">
                      {response.answer}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    response.category === "low_risk" 
                      ? "bg-green-100 text-green-800" 
                      : "bg-red-100 text-red-800"
                  }`}>
                    {response.category === "low_risk" ? "Low Risk" : "High Risk"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
