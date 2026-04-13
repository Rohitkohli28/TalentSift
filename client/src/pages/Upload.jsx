import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import UploadZone from '../components/UploadZone';
import AIInsights from '../components/AIInsights';
import useFetch from '../hooks/useFetch';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

/**
 * Upload Page — candidate resume submission with job selection and form fields.
 * For candidates: pre-fills name/email from auth context.
 * For HR: shows manual candidate info form.
 */
const Upload = () => {
  const { data: jobs, loading: jobsLoading } = useFetch('/jobs');
  const { user, isCandidate } = useAuth();
  const [selectedJob, setSelectedJob] = useState('');
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', linkedIn: '' });

  // Pre-fill candidate info from auth context
  useEffect(() => {
    if (isCandidate && user) {
      setForm((prev) => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      }));
    }
  }, [isCandidate, user]);

  // Auto-select first active job
  useEffect(() => {
    if (jobs?.length) {
      const active = jobs.filter((j) => j.status === 'Active');
      if (active.length) setSelectedJob(active[0]._id);
    }
  }, [jobs]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedJob) { toast.error('Please select a job'); return; }
    if (!file) { toast.error('Please upload a resume'); return; }

    setSubmitting(true);
    setProgress(0);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('name', form.name);
      formData.append('email', form.email);
      formData.append('phone', form.phone);
      formData.append('linkedIn', form.linkedIn);

      const { data } = await api.post(`/upload-resume/${selectedJob}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          const pct = Math.round((e.loaded * 100) / e.total);
          setProgress(pct);
        },
      });

      setResult(data.candidate);
      toast.success('Resume uploaded and analyzed!');
      if (!isCandidate) {
        setForm({ name: '', email: '', phone: '', linkedIn: '' });
      }
      setFile(null);
      setProgress(0);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl lg:text-3xl font-heading font-bold text-white">
          {isCandidate ? 'Apply for a Job' : 'Upload Resume'}
        </h1>
        <p className="text-sm mt-1" style={{ color: '#A1A1AA' }}>
          {isCandidate
            ? 'Submit your resume and get an instant AI match score'
            : 'Submit a candidate resume for AI analysis and scoring'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Job Selection */}
        <div className="glass-card p-6">
          <label className="block text-sm font-medium mb-3" style={{ color: '#A1A1AA' }}>Select Job Position</label>
          <select
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            className="input-field"
            required
          >
            <option value="">-- Select a job --</option>
            {(jobs || [])
              .filter((j) => j.status === 'Active')
              .map((j) => (
                <option key={j._id} value={j._id}>{j.title}</option>
              ))}
          </select>
        </div>

        {/* Candidate Info */}
        <div className="glass-card p-6 space-y-4">
          <h3 className="font-heading font-bold text-white">
            {isCandidate ? 'Your Information' : 'Candidate Information'}
          </h3>

          {isCandidate && (
            <p className="text-xs" style={{ color: '#6B7280' }}>
              Name and email pre-filled from your account
            </p>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1.5" style={{ color: '#A1A1AA' }}>Full Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
                placeholder="John Doe"
                readOnly={isCandidate}
              />
            </div>
            <div>
              <label className="block text-sm mb-1.5" style={{ color: '#A1A1AA' }}>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field"
                placeholder="john@example.com"
                readOnly={isCandidate}
              />
            </div>
            <div>
              <label className="block text-sm mb-1.5" style={{ color: '#A1A1AA' }}>Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input-field"
                placeholder="555-0123"
              />
            </div>
            <div>
              <label className="block text-sm mb-1.5" style={{ color: '#A1A1AA' }}>LinkedIn URL</label>
              <input
                type="text"
                value={form.linkedIn}
                onChange={(e) => setForm({ ...form, linkedIn: e.target.value })}
                className="input-field"
                placeholder="linkedin.com/in/..."
              />
            </div>
          </div>
        </div>

        {/* Upload Zone */}
        <div className="glass-card p-6">
          <h3 className="font-heading font-bold text-white mb-4">Resume File</h3>
          <UploadZone onFileSelect={setFile} selectedFile={file} progress={progress} />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full !py-4 flex items-center justify-center gap-2 disabled:opacity-50 text-base"
        >
          {submitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Processing...
            </>
          ) : (
            isCandidate ? 'Submit Application' : 'Upload & Analyze Resume'
          )}
        </button>
      </form>

      {/* Result Preview */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 border-emerald-500/20"
        >
          <h3 className="font-heading font-bold mb-4" style={{ color: '#34D399' }}>✓ Analysis Complete</h3>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div><span style={{ color: '#A1A1AA' }}>Name:</span> <span className="text-white ml-2">{result.name}</span></div>
            <div><span style={{ color: '#A1A1AA' }}>Score:</span> <span className="font-mono font-bold ml-2" style={{ color: '#60A5FA' }}>{result.matchScore}%</span></div>
            <div><span style={{ color: '#A1A1AA' }}>Experience:</span> <span className="text-white ml-2">{result.experienceYears} years</span></div>
            <div><span style={{ color: '#A1A1AA' }}>Skills Found:</span> <span className="text-white ml-2">{result.skills?.length || 0}</span></div>
          </div>
          <div className="mt-4">
            <span style={{ color: '#A1A1AA' }} className="text-sm">Matched:</span>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {result.matchedSkills?.map((s) => (
                <span key={s} className="px-2 py-0.5 text-xs rounded-full border" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#34D399', borderColor: 'rgba(16, 185, 129, 0.25)' }}>{s}</span>
              ))}
            </div>
          </div>
          {result.missingSkills?.length > 0 && (
            <div className="mt-3">
              <span style={{ color: '#A1A1AA' }} className="text-sm">Missing:</span>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {result.missingSkills.map((s) => (
                  <span key={s} className="px-2 py-0.5 text-xs rounded-full border" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#F87171', borderColor: 'rgba(239, 68, 68, 0.25)' }}>{s}</span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* AI Resume Feedback Panel */}
      {result && (
        <AIInsights
          type="resume-feedback"
          data={{
            skills: result.skills,
            experienceYears: result.experienceYears,
            education: result.education,
            certifications: result.certifications,
            email: result.email,
            phone: result.phone,
            linkedIn: result.linkedIn,
          }}
          title="AI Resume Analysis"
        />
      )}

      {/* AI Job Match Feedback */}
      {result && result._id && (
        <AIInsights
          type="job-match-feedback"
          data={{ candidateId: result._id }}
          title="AI Match Insights"
        />
      )}
    </div>
  );
};

export default Upload;
