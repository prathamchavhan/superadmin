'use client';

import { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { supabase } from '@/lib/supabaseClient'; // <-- adjust if no path alias

// ----- Config ---------------------------------------------------------------
const MAX_FILE_BYTES = 1 * 1024 * 1024; // 1MB
const STORAGE_BUCKET = 'job-descriptions'; // create in Supabase Storage UI

// map of job types & work modes for selects (customize)
const JOB_TYPES = ['Full Time', 'Part Time', 'Internship', 'Contract', 'Freelance'];
const WORK_MODES = ['Onsite', 'Remote', 'Hybrid'];
const APPLY_MODES = ['Internal Apply', 'External URL', 'Email Apply'];

export default function ListJob() {
  // Form state ---------------------------------------------------------------
  const [companyName, setCompanyName] = useState('');
  const [companyLogo, setCompanyLogo] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [jobType, setJobType] = useState('');
  const [location, setLocation] = useState('');
  const [experienceYears, setExperienceYears] = useState(0.1); // slider min 0.1
  const [workMode, setWorkMode] = useState('');
  const [salaryLakh, setSalaryLakh] = useState(1); // slider
  const [mandatorySkills, setMandatorySkills] = useState('');
  const [optionalSkills, setOptionalSkills] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [applyMode, setApplyMode] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [uploadFile, setUploadFile] = useState(null); // File obj
  const [loading, setLoading] = useState(false);
 


  // UI state ----------------------------------------------------------------
  const [uploading, setUploading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [summary, setSummary] = useState('');
  const [applyUrl, setApplyUrl] = useState('');


  // --------------------------------------------------------------------------
  // Helpers
  // --------------------------------------------------------------------------
  
  
  const parseSkillString = (str) => {
    if (!str) return [];
    return str
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10); // arbitrary safety cap
  };

  const summarizeText = (text) => {
    // naive client-side summary (first ~40 words) fallback
    if (!text) return '';
    const words = text.split(/\s+/).filter(Boolean);
    return words.slice(0, 40).join(' ') + (words.length > 40 ? '…' : '');
  };

  const handleSummarizeClick = () => {
    const s = summarizeText(jobDescription);
    setSummary(s);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setError('File too large (max 1MB).');
      return;
    }
    const ext = file.name.split('.').pop()?.toLowerCase();
    const allowed = ['pdf', 'txt', 'doc', 'docx'];
    if (!allowed.includes(ext)) {
      setError('Invalid file type. Allowed: PDF, TXT, DOC, DOCX.');
      return;
    }
    setError('');
    setUploadFile(file);
  };

  // Uploads file to Supabase Storage & returns public URL (or null)
  const uploadDescriptionFile = async () => {
    if (!uploadFile) return null;
    setUploading(true);
    try {
      const fileExt = uploadFile.name.split('.').pop();
      const filePath = `jd/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
      const { error: upErr } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, uploadFile, { cacheControl: '3600', upsert: false });
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
      return pub?.publicUrl ?? null;
    } catch (err) {
      setError(err.message || 'Upload failed');
      return null;
    } finally {
      setUploading(false);
    }
  };

  // Build row payload for Supabase table `job`
  const buildPayload = async (status) => {
    const descFileUrl = await uploadDescriptionFile();
    return {
      apply_url: applyMode === 'External URL' ? applyUrl || null : null,

      company_name: companyName || null,
      company_logo: companyLogo || null,
      job_role: jobRole || null,
      job_type: jobType || null,
      location: location || null,
      experience_years: experienceYears !== '' ? Number(experienceYears) : null,
      work_mode: workMode || null,
      salary_lakh: salaryLakh !== '' ? Number(salaryLakh) : null,
      mandatory_skills: parseSkillString(mandatorySkills),
      optional_skills: parseSkillString(optionalSkills),
      start_date: startDate || null,
      end_date: endDate || null,
      apply_mode: applyMode || null,
      job_description: jobDescription || null,
      summary: summary || null,
      description_file_url: descFileUrl,
      status: status, // 'draft' | 'published'
    };
  };

  // Insert row ---------------------------------------------------------------
  const createOrSave = async (status) => {
    setError('');
    setSuccess('');
    setCreating(true);
    try {
      const payload = await buildPayload(status);
      const { error: dbErr } = await supabase.from('jobs').insert([payload]);
      if (dbErr) throw dbErr;
      setSuccess(status === 'draft' ? 'Draft saved!' : 'Job created successfully!');
      // optionally reset form
      // resetForm();
      resetForm();
       setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      setError(err.message || 'Failed to save job');
    } finally {
      setCreating(false);
    }
  };

  const handleSaveDraft = () => createOrSave('draft');
  const handleCreateJob = () => createOrSave('published');

  // optionally clear form after submit
  const resetForm = () => {
    setCompanyName('');
    setCompanyLogo('');
    setJobRole('');
    setJobType('');
    setLocation('');
    setExperienceYears(0.1);
    setWorkMode('');
    setSalaryLakh(1);
    setMandatorySkills('');
    setOptionalSkills('');
    setStartDate('');
    setEndDate('');
    setApplyMode('');
    setJobDescription('');
    setUploadFile(null);
    setSummary('');
  };

  // --------------------------------------------------------------------------
  // Layout (modal-style card centered; scrollable if tall)
  // --------------------------------------------------------------------------
  return (
    <div className="d-flex justify-content-center align-items-start align-items-md-center min-vh-100 p-3 p-md-5 bg-body-tertiary">
      <div
        className="bg-white shadow rounded-4 w-100"
        style={{ maxWidth: '900px', maxHeight: '90vh', overflowY: 'auto', padding: '2rem' }}
      >
        <h2 className="fw-bold mb-4">List New Job</h2>

        {/* Row 1: Company */}
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Company Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="Company Name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Company Logo URL</label>
            <input
              type="text"
              className="form-control"
              placeholder="Company Logo URL"
              value={companyLogo}
              onChange={(e) => setCompanyLogo(e.target.value)}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Job Role</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter Job Role"
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Job Type</label>
            <select
              className="form-select"
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
            >
              <option value="">Choose a Job Type</option>
              {JOB_TYPES.map((jt) => (
                <option key={jt} value={jt}>{jt}</option>
              ))}
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label">Location</label>
            <input
              type="text"
              className="form-control"
              placeholder="Search for a location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Experience Required</label>
            <div className="d-flex align-items-center gap-2 mb-1 small">
              <span>Value:</span>
              <input
                type="number"
                min="0"
                step="0.1"
                style={{ width: '80px' }}
                className="form-control form-control-sm"
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
              />
              <span>years</span>
            </div>
            <input
              type="range"
              className="form-range"
              min="0"
              max="30"
              step="0.1"
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Work Mode</label>
            <select
              className="form-select"
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
            >
              <option value="">Choose work mode</option>
              {WORK_MODES.map((wm) => (
                <option key={wm} value={wm}>{wm}</option>
              ))}
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label">Salary</label>
            <div className="d-flex align-items-center gap-2 mb-1 small">
              <span>Value:</span>
              <input
                type="number"
                min="0"
                step="0.5"
                style={{ width: '80px' }}
                className="form-control form-control-sm"
                value={salaryLakh}
                onChange={(e) => setSalaryLakh(e.target.value)}
              />
              <span>lakh</span>
            </div>
            <input
              type="range"
              className="form-range"
              min="0"
              max="100"
              step="0.5"
              value={salaryLakh}
              onChange={(e) => setSalaryLakh(e.target.value)}
            />
          </div>
        </div>

        <hr className="my-4" />

        {/* Skills */}
        <h5>Skills Required</h5>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Mandatory Skills</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter 1 - 3 mandatory skills"
              value={mandatorySkills}
              onChange={(e) => setMandatorySkills(e.target.value)}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">Optional Skills</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter 1 - 3 optional skills"
              value={optionalSkills}
              onChange={(e) => setOptionalSkills(e.target.value)}
            />
          </div>
        </div>

        <hr className="my-4" />

        {/* Dates & Apply mode */}
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Start Date</label>
            <input
              type="date"
              className="form-control"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label">End Date</label>
            <input
              type="date"
              className="form-control"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <div className="col-12">
            <label className="form-label">Select Apply option</label>
            <select
              className="form-select"
              value={applyMode}
              onChange={(e) => setApplyMode(e.target.value)}
            >
              <option value="">Select the mode for candidates to apply</option>
              {APPLY_MODES.map((am) => (
                <option key={am} value={am}>{am}</option>
              ))}
            </select>
          </div>
        </div>
        {/* Conditionally show URL field if applyMode is "External URL" */}
{applyMode === 'External URL' && (
  <div className="col-12 mt-3">
    <label className="form-label">Application URL</label>
    <input
      type="url"
      className="form-control"
      placeholder="https://example.com/apply"
      value={applyUrl}
      onChange={(e) => setApplyUrl(e.target.value)}
    />
  </div>
)}

        <hr className="my-4" />

        {/* Job Description */}
        <div className="mb-3">
          <label className="form-label">Job Description</label>
          <textarea
            className="form-control"
            rows={5}
            placeholder="Write Job Description"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
        </div>

        {/* Upload description file */}
        <div className="mb-4">
          <label className="form-label">Upload description</label>
          <input type="file" className="form-control" onChange={handleFileChange} />
          <div className="form-text">Maximum file size 1MB – Only PDF, TXT, DOC, DOCX.</div>
        </div>

        {/* Summary preview */}
        {summary && (
          <div className="alert alert-info py-2 small">
            <strong>Summary preview: </strong>{summary}
          </div>
        )}

        {/* Buttons */}
        <div className="d-flex flex-wrap gap-2 justify-content-end mt-4">
          <div className="d-flex flex-wrap gap-2 justify-content-end mt-4">
  <button
    type="button"
    className="btn btn-outline-secondary"
    onClick={handleSummarizeClick}
    disabled={!jobDescription || uploading || creating}
  >
    {loading ? "Summarizing..." : "Summarize JD"}
  </button>
</div>

          <button
            type="button"
            className="btn btn-outline-dark"
            onClick={handleSaveDraft}
            disabled={uploading || creating}
          >
            Save as draft
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleCreateJob}
            disabled={uploading || creating}
          >
            {creating ? 'Saving…' : 'Create Job'}
          </button>
        </div>

        {error && <p className="text-danger mt-3 mb-0">{error}</p>}
        {success && <p className="text-success mt-3 mb-0">{success}</p>}
      </div>
    </div>
  );
}