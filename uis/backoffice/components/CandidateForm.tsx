"use client";

import { useState } from "react";
import type { Candidate, CreateCandidatePayload } from "@/types";

interface Option {
  value: string;
  label: string;
}

interface CandidateFormProps {
  initial?: Candidate;
  onSubmit: (payload: CreateCandidatePayload) => Promise<void>;
  onCancel?: () => void;
  statusOptions?: Option[];
  stageOptions?: Option[];
}

export function CandidateForm({
  initial,
  onSubmit,
  onCancel,
  statusOptions,
  stageOptions,
}: CandidateFormProps) {
  const [fullName, setFullName] = useState(initial?.full_name ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [position, setPosition] = useState(initial?.position ?? "");
  const [linkedinUrl, setLinkedinUrl] = useState(initial?.linkedin_url ?? "");
  const [cvUrl, setCvUrl] = useState(initial?.cv_url ?? "");
  const [experienceYears, setExperienceYears] = useState(
    initial?.experience_years?.toString() ?? ""
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({
        full_name: fullName,
        email,
        phone,
        position,
        linkedin_url: linkedinUrl || null,
        cv_url: cvUrl || null,
        experience_years: Number(experienceYears),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const isEdit = !!initial;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Full Name */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">
          Full Name <span className="text-red-500">*</span>
        </label>
        <input className="input" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
      </div>

      {/* Email */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">
          Email <span className="text-red-500">*</span>
        </label>
        <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>

      {/* Phone */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">
          Phone <span className="text-red-500">*</span>
        </label>
        <input className="input" required value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>

      {/* Position */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">
          Position <span className="text-red-500">*</span>
        </label>
        <input className="input" required value={position} onChange={(e) => setPosition(e.target.value)} />
      </div>

      {/* LinkedIn URL */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">LinkedIn URL</label>
        <input className="input" type="url" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} />
      </div>

      {/* CV URL */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">CV URL</label>
        <input className="input" type="url" value={cvUrl} onChange={(e) => setCvUrl(e.target.value)} />
      </div>

      {/* Experience Years */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">
          Years of Experience <span className="text-red-500">*</span>
        </label>
        <input className="input" type="number" min="0" step="0.5" required value={experienceYears} onChange={(e) => setExperienceYears(e.target.value)} />
      </div>

      {/* Buttons */}
      <div className="flex gap-3 mt-2">
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Saving…" : isEdit ? "Update Candidate" : "Add Candidate"}
        </button>
        {onCancel && (
          <button className="btn btn-secondary" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
