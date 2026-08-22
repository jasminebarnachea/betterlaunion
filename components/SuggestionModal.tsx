"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cancel01Icon,
  CheckmarkBadge01Icon,
  SentIcon,
  Comment01Icon,
} from "@hugeicons/core-free-icons";

export function SuggestionModal({
  isOpen,
  onClose,
  defaultDepartment = "Provincial Government of La Union",
  defaultService = "General Public Service",
}: {
  isOpen: boolean;
  onClose: () => void;
  defaultDepartment?: string;
  defaultService?: string;
}) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [category, setCategory] = useState("service-improvement");
  const [suggestion, setSuggestion] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggestion.trim()) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setName("");
    setContact("");
    setSuggestion("");
    onClose();
  };

  return (
    <div className="suggestion-modal-overlay" onClick={onClose}>
      <div
        className="suggestion-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="suggestion-modal-header">
          <div className="modal-title-wrap">
            <span className="modal-tag">
              <HugeiconsIcon icon={Comment01Icon} /> Citizen Feedback
            </span>
            <h3>Submit Suggestion or Feedback</h3>
            <p>
              Target Office: <b>{defaultDepartment}</b> · {defaultService}
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <HugeiconsIcon icon={Cancel01Icon} />
          </button>
        </header>

        {submitted ? (
          <div className="modal-success-state">
            <div className="success-icon-wrap">
              <HugeiconsIcon icon={CheckmarkBadge01Icon} />
            </div>
            <h4>Thank You for Your Civic Input!</h4>
            <p>
              Your suggestion has been logged for review by the{" "}
              <b>{defaultDepartment}</b> and the Administration.
            </p>
            <button
              type="button"
              className="btn-modal-done"
              onClick={handleReset}
            >
              Done &amp; Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="suggestion-modal-form">
            <div className="form-group">
              <label htmlFor="suggestion-category">Feedback Category</label>
              <select
                id="suggestion-category"
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="service-improvement">Service &amp; Process Improvement</option>
                <option value="citizen-charter-request">Citizen Charter Clarification</option>
                <option value="transparency-inquiry">Transparency &amp; Public Records Inquiry</option>
                <option value="facility-feedback">Office / Health Facility Feedback</option>
                <option value="general-commendation">Civic Commendation / General Suggestion</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="citizen-suggestion">
                Your Suggestion / Details <span className="req">*</span>
              </label>
              <textarea
                id="citizen-suggestion"
                className="form-textarea"
                rows={4}
                required
                placeholder="Describe your suggestion, service inquiry, or improvement ideas for this office..."
                value={suggestion}
                onChange={(e) => setSuggestion(e.target.value)}
              />
            </div>

            <div className="form-grid-2col">
              <div className="form-group">
                <label htmlFor="citizen-name">Your Name (Optional)</label>
                <input
                  id="citizen-name"
                  type="text"
                  className="form-input"
                  placeholder="Juan Dela Cruz"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="citizen-contact">Email / Mobile (Optional)</label>
                <input
                  id="citizen-contact"
                  type="text"
                  className="form-input"
                  placeholder="juan@email.com or 09XX..."
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />
              </div>
            </div>

            <div className="modal-footer-actions">
              <button
                type="button"
                className="btn-cancel-modal"
                onClick={onClose}
              >
                Cancel
              </button>
              <button type="submit" className="btn-submit-suggestion">
                <HugeiconsIcon icon={SentIcon} /> Submit Suggestion
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
