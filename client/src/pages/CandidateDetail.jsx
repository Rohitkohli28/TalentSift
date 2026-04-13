import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  HiOutlineArrowLeft,
  HiOutlineDownload,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineAcademicCap,
  HiOutlineBriefcase,
  HiOutlineExternalLink,
} from 'react-icons/hi';
import ScoreRing from '../components/ScoreRing';
import SkillTag from '../components/SkillTag';
import AIInsights from '../components/AIInsights';
import useFetch from '../hooks/useFetch';
import api from '../services/api';

/**
 * Candidate Detail Page — full profile with large score ring,
 * matched/missing skill tags, and resume download.
 */
const CandidateDetail = () => {
  const { id } = useParams();
  const { data: candidate, loading, refetch } = useFetch(`/candidates/${id}`);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const handleStatusChange = async (status) => {
    setUpdatingStatus(true);
    try {
      await api.patch(`/candidates/${id}/status`, { status });
      toast.success(`Status updated to ${status}`);
      refetch();
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container space-y-6">
        <div className="skeleton h-8 w-32 rounded-lg" />
        <div className="glass-card p-8">
          <div className="skeleton h-48 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="page-container text-center py-20">
        <p className="text-gray-400 text-lg">Candidate not found</p>
        <Link to="/ranking" className="mt-4 inline-block hover:underline" style={{ color: '#B692F6' }}>
          ← Back to Rankings
        </Link>
      </div>
    );
  }

  return (
    <div className="page-container max-w-4xl mx-auto space-y-6">
      {/* Back link */}
      <Link
        to="/ranking"
        className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
      >
        <HiOutlineArrowLeft className="w-4 h-4" />
        Back to Rankings
      </Link>

      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8"
      >
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left — Score */}
          <div className="flex flex-col items-center lg:items-start gap-4">
            <ScoreRing score={candidate.matchScore} size={160} strokeWidth={10} />
            <div className="text-center lg:text-left">
              <p className="text-sm" style={{ color: '#A1A1AA' }}>
                Job: <span style={{ color: '#B692F6' }}>{candidate.jobId?.title || 'N/A'}</span>
              </p>
            </div>
          </div>

          {/* Right — Info */}
          <div className="flex-1 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-heading font-bold text-white">{candidate.name}</h1>
                <p className="text-sm mt-1" style={{ color: '#A1A1AA' }}>{candidate.education || 'Education not specified'}</p>
              </div>
              <select
                value={candidate.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={updatingStatus}
                className={`text-sm font-semibold px-4 py-2 rounded-xl border bg-transparent cursor-pointer
                  focus:outline-none focus:ring-1 focus:ring-violet-500
                  ${candidate.status === 'Shortlisted' ? 'badge-shortlisted' : ''}
                  ${candidate.status === 'Rejected' ? 'badge-rejected' : ''}
                  ${candidate.status === 'Pending' ? 'badge-pending' : ''}
                  ${candidate.status === 'On Hold' ? 'badge-onhold' : ''}`}
              >
                <option value="Pending">Pending</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Rejected">Rejected</option>
                <option value="On Hold">On Hold</option>
              </select>
            </div>

            {/* Contact Info */}
            <div className="grid sm:grid-cols-2 gap-3">
              {candidate.email && (
                <div className="flex items-center gap-2 text-sm" style={{ color: '#A1A1AA' }}>
                  <HiOutlineMail className="w-4 h-4" style={{ color: '#6B7280' }} />
                  {candidate.email}
                </div>
              )}
              {candidate.phone && (
                <div className="flex items-center gap-2 text-sm" style={{ color: '#A1A1AA' }}>
                  <HiOutlinePhone className="w-4 h-4" style={{ color: '#6B7280' }} />
                  {candidate.phone}
                </div>
              )}
              <div className="flex items-center gap-2 text-sm" style={{ color: '#A1A1AA' }}>
                <HiOutlineBriefcase className="w-4 h-4" style={{ color: '#6B7280' }} />
                {candidate.experienceYears} years experience
              </div>
              <div className="flex items-center gap-2 text-sm" style={{ color: '#A1A1AA' }}>
                <HiOutlineAcademicCap className="w-4 h-4" style={{ color: '#6B7280' }} />
                {candidate.education || 'N/A'}
              </div>
              {candidate.linkedIn && (
                <a
                  href={candidate.linkedIn.startsWith('http') ? candidate.linkedIn : `https://${candidate.linkedIn}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm hover:opacity-80"
                  style={{ color: '#B692F6' }}
                >
                  <HiOutlineExternalLink className="w-4 h-4" />
                  LinkedIn Profile
                </a>
              )}
            </div>

            {/* Certifications */}
            {candidate.certifications?.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2" style={{ color: '#A1A1AA' }}>Certifications</h4>
                <div className="flex flex-wrap gap-2">
                  {candidate.certifications.map((cert, i) => (
                    <span key={i} className="px-3 py-1 text-xs rounded-full border" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#FBBF24', borderColor: 'rgba(245, 158, 11, 0.25)' }}>
                      {cert}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Resume download */}
            {candidate.resumeURL && (
              <a
                href={`/${candidate.resumeURL}`}
                download
                className="btn-secondary text-sm inline-flex items-center gap-2"
              >
                <HiOutlineDownload className="w-4 h-4" />
                Download Resume
              </a>
            )}
          </div>
        </div>
      </motion.div>

      {/* Skills Section */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Matched Skills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6"
        >
          <h3 className="font-heading font-bold mb-4 flex items-center gap-2" style={{ color: '#34D399' }}>
            <span className="w-2 h-2 rounded-full" style={{ background: '#34D399' }} />
            Matched Skills ({candidate.matchedSkills?.length || 0})
          </h3>
          <div className="flex flex-wrap gap-2">
            {candidate.matchedSkills?.length > 0 ? (
              candidate.matchedSkills.map((s) => (
                <SkillTag key={s} skill={s} variant="matched" />
              ))
            ) : (
              <p className="text-sm" style={{ color: '#6B7280' }}>No matched skills</p>
            )}
          </div>
        </motion.div>

        {/* Missing Skills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <h3 className="font-heading font-bold mb-4 flex items-center gap-2" style={{ color: '#F87171' }}>
            <span className="w-2 h-2 rounded-full" style={{ background: '#F87171' }} />
            Missing Skills ({candidate.missingSkills?.length || 0})
          </h3>
          <div className="flex flex-wrap gap-2">
            {candidate.missingSkills?.length > 0 ? (
              candidate.missingSkills.map((s) => (
                <SkillTag key={s} skill={s} variant="missing" />
              ))
            ) : (
              <p className="text-sm" style={{ color: '#6B7280' }}>No missing skills — perfect match!</p>
            )}
          </div>
        </motion.div>
      </div>

      {/* All Skills */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card p-6"
      >
        <h3 className="font-heading font-bold text-white mb-4">
          All Extracted Skills ({candidate.skills?.length || 0})
        </h3>
        <div className="flex flex-wrap gap-2">
          {candidate.skills?.map((s) => (
            <SkillTag key={s} skill={s} variant="default" />
          ))}
        </div>
      </motion.div>

      {/* AI HR Insights Panel */}
      {candidate._id && (
        <AIInsights
          type="hr-insights"
          data={{ candidateId: candidate._id }}
          title="AI Candidate Summary"
        />
      )}
    </div>
  );
};

export default CandidateDetail;
