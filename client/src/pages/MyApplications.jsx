import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  HiOutlineBriefcase,
  HiOutlineCalendar,
  HiOutlineLightBulb,
  HiOutlineArrowRight,
} from 'react-icons/hi';
import ScoreRing from '../components/ScoreRing';
import SkillTag from '../components/SkillTag';
import AIInsights from '../components/AIInsights';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

/**
 * My Applications Page — Candidate's personal dashboard.
 * Shows their submitted applications, match scores, and improvement suggestions.
 */
const MyApplications = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppId, setSelectedAppId] = useState(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const { data } = await api.get('/my-applications');
      setApplications(data);
    } catch (error) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const Skeleton = ({ className }) => (
    <div className={`skeleton animate-pulse ${className}`} />
  );

  if (loading) {
    return (
      <div className="page-container space-y-6">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <div className="grid gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-heading font-bold text-white">
            Welcome, {user?.name || 'Candidate'}
          </h1>
          <p className="text-sm mt-1" style={{ color: '#A1A1AA' }}>
            Track your applications and match scores
          </p>
        </div>
        <Link to="/apply" className="btn-primary text-sm flex items-center gap-2">
          <HiOutlineBriefcase className="w-4 h-4" />
          Apply for a Job
        </Link>
      </div>

      {/* Application count */}
      <div className="glass-card p-6 flex items-center gap-4">
        <div className="p-3 rounded-xl border" style={{ background: 'rgba(127, 86, 217, 0.1)', borderColor: 'rgba(127, 86, 217, 0.2)' }}>
          <HiOutlineBriefcase className="w-6 h-6" style={{ color: '#B692F6' }} />
        </div>
        <div>
          <p className="text-2xl font-heading font-bold text-white">{applications.length}</p>
          <p className="text-sm" style={{ color: '#A1A1AA' }}>Total Applications</p>
        </div>
      </div>

      {/* Applications List */}
      {applications.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card p-12 text-center"
        >
          <HiOutlineBriefcase className="w-16 h-16 mx-auto mb-4" style={{ color: '#4B5563' }} />
          <h3 className="font-heading font-bold text-xl text-white mb-2">
            No Applications Yet
          </h3>
          <p style={{ color: '#A1A1AA' }} className="mb-6">
            Start by applying to a job position. Your resume will be analyzed by our AI.
          </p>
          <Link to="/apply" className="btn-primary inline-flex items-center gap-2">
            Apply Now <HiOutlineArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {applications.map((app, index) => (
            <motion.div
              key={app._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-card-hover p-6"
            >
              <div className="flex flex-col lg:flex-row gap-6">
                {/* Score Ring */}
                <div className="flex flex-col items-center gap-2 flex-shrink-0">
                  <ScoreRing score={app.matchScore} size={120} strokeWidth={8} />
                </div>

                {/* Application Details */}
                <div className="flex-1 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-heading font-bold text-lg text-white">
                        {app.jobId?.title || 'Unknown Job'}
                      </h3>
                      <div className="flex items-center gap-3 mt-1 text-sm text-gray-400">
                        <span className="flex items-center gap-1" style={{ color: '#A1A1AA' }}>
                          <HiOutlineCalendar className="w-3.5 h-3.5" />
                          Applied {new Date(app.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-sm font-semibold px-4 py-1.5 rounded-full border
                        ${app.status === 'Shortlisted' ? 'badge-shortlisted' : ''}
                        ${app.status === 'Rejected' ? 'badge-rejected' : ''}
                        ${app.status === 'Pending' ? 'badge-pending' : ''}
                        ${app.status === 'On Hold' ? 'badge-onhold' : ''}`}
                    >
                      {app.status}
                    </span>
                  </div>

                  {/* Matched Skills */}
                  {app.matchedSkills?.length > 0 && (
                    <div>
                      <p className="text-xs mb-2" style={{ color: '#6B7280' }}>
                        ✓ Matched Skills ({app.matchedSkills.length}/{(app.matchedSkills.length + (app.missingSkills?.length || 0))})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {app.matchedSkills.map((s) => (
                          <SkillTag key={s} skill={s} variant="matched" />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Missing Skills */}
                  {app.missingSkills?.length > 0 && (
                    <div>
                      <p className="text-xs mb-2" style={{ color: '#6B7280' }}>
                        ✗ Missing Skills ({app.missingSkills.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {app.missingSkills.map((s) => (
                          <SkillTag key={s} skill={s} variant="missing" />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* AI Match Insights (expandable per application) */}
              <button
                onClick={() => setSelectedAppId(selectedAppId === app._id ? null : app._id)}
                className="mt-3 text-xs flex items-center gap-1 transition-colors hover:opacity-80"
                style={{ color: '#B692F6' }}
              >
                {selectedAppId === app._id ? '▾ Hide AI Insights' : '▸ View AI Match Insights'}
              </button>
              {selectedAppId === app._id && (
                <div className="mt-3">
                  <AIInsights
                    type="job-match-feedback"
                    data={{ candidateId: app._id }}
                    title="AI Match Insights"
                  />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* How to Improve Section */}
      {applications.some((a) => a.missingSkills?.length > 0) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6 border-amber-500/20"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg border" style={{ background: 'rgba(245, 158, 11, 0.1)', borderColor: 'rgba(245, 158, 11, 0.2)' }}>
              <HiOutlineLightBulb className="w-5 h-5" style={{ color: '#FBBF24' }} />
            </div>
            <h3 className="font-heading font-bold text-white">How to Improve Your Score</h3>
          </div>
          <p className="text-sm mb-4" style={{ color: '#A1A1AA' }}>
            Based on your applications, here are skills you should learn to increase your match scores:
          </p>

          <div className="space-y-3">
            {applications
              .filter((a) => a.missingSkills?.length > 0)
              .map((app) => (
                <div key={app._id} className="flex items-start gap-3 p-3 rounded-xl bg-navy-800/50">
                  <span className="text-xs mt-0.5 min-w-0 shrink-0" style={{ color: '#6B7280' }}>
                    {app.jobId?.title}:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {app.missingSkills.map((s) => (
                      <span key={s} className="px-2 py-0.5 text-xs rounded-md border" style={{ background: 'rgba(245, 158, 11, 0.08)', color: '#FBBF24', borderColor: 'rgba(245, 158, 11, 0.2)' }}>
                        + {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default MyApplications;
