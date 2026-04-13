import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineSparkles,
  HiOutlineCheckCircle,
  HiOutlineExclamationCircle,
  HiOutlineLightBulb,
  HiOutlineChevronDown,
  HiOutlineChevronUp,
} from 'react-icons/hi';
import api from '../services/api';

/**
 * AI Insights Panel — shows AI-generated feedback for candidates or HR.
 * Premium glassmorphism with gradient accent borders.
 */
const AIInsights = ({ type, data, autoFetch = true, title }) => {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (autoFetch && data) {
      fetchInsights();
    }
  }, [data, autoFetch]);

  const fetchInsights = async () => {
    setLoading(true);
    setError(null);
    try {
      const endpoint = `/ai/${type}`;
      const { data: result } = await api.post(endpoint, data);
      setInsights(result);
    } catch (err) {
      setError('Failed to load AI insights');
    } finally {
      setLoading(false);
    }
  };

  const panelTitle = title || {
    'resume-feedback': 'AI Resume Analysis',
    'job-match-feedback': 'AI Match Insights',
    'hr-insights': 'AI Candidate Summary',
  }[type] || 'AI Insights';

  if (loading) {
    return (
      <div className="glass-card p-6" style={{ borderColor: 'rgba(127, 86, 217, 0.15)' }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg border" style={{ background: 'rgba(127, 86, 217, 0.1)', borderColor: 'rgba(127, 86, 217, 0.2)' }}>
            <HiOutlineSparkles className="w-5 h-5 animate-pulse" style={{ color: '#B692F6' }} />
          </div>
          <div>
            <h3 className="font-heading font-bold text-white text-sm">{panelTitle}</h3>
            <p className="text-xs" style={{ color: '#6B7280' }}>Analyzing...</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="skeleton h-4 rounded w-3/4" />
          <div className="skeleton h-4 rounded w-1/2" />
          <div className="skeleton h-4 rounded w-5/6" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card p-6" style={{ borderColor: 'rgba(239, 68, 68, 0.15)' }}>
        <p className="text-sm" style={{ color: '#F87171' }}>{error}</p>
        <button onClick={fetchInsights} className="text-xs mt-2 hover:underline" style={{ color: '#B692F6' }}>
          Try again
        </button>
      </div>
    );
  }

  if (!insights) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card overflow-hidden"
      style={{ borderColor: 'rgba(127, 86, 217, 0.15)' }}
    >
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-3">
          <div
            className="p-2 rounded-lg border"
            style={{
              background: 'linear-gradient(135deg, rgba(127, 86, 217, 0.1), rgba(59, 130, 246, 0.08))',
              borderColor: 'rgba(127, 86, 217, 0.2)',
            }}
          >
            <HiOutlineSparkles className="w-5 h-5" style={{ color: '#B692F6' }} />
          </div>
          <div className="text-left">
            <h3 className="font-heading font-bold text-white text-sm">{panelTitle}</h3>
            {insights.summary && (
              <p className="text-xs mt-0.5 line-clamp-1" style={{ color: '#A1A1AA' }}>{insights.summary}</p>
            )}
          </div>
        </div>
        {expanded
          ? <HiOutlineChevronUp className="w-5 h-5" style={{ color: '#6B7280' }} />
          : <HiOutlineChevronDown className="w-5 h-5" style={{ color: '#6B7280' }} />
        }
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-6 space-y-5">

              {/* === Resume Feedback === */}
              {type === 'resume-feedback' && (
                <>
                  {/* Quality Score */}
                  {insights.qualityScore !== undefined && (
                    <div className="flex items-center gap-4 p-4 rounded-xl" style={{ background: 'rgba(11, 15, 26, 0.6)' }}>
                      <div className="text-center">
                        <p className="text-3xl font-heading font-bold"
                          style={{
                            color: insights.qualityScore >= 80 ? '#34D399' :
                              insights.qualityScore >= 60 ? '#FBBF24' : '#F87171'
                          }}>
                          {insights.qualityScore}
                        </p>
                        <p className="text-xs" style={{ color: '#6B7280' }}>Quality Score</p>
                      </div>
                      <div className="flex-1">
                        <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'rgba(26, 34, 56, 0.8)' }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${insights.qualityScore}%` }}
                            transition={{ duration: 1, ease: 'easeOut' }}
                            className="h-full rounded-full"
                            style={{
                              background: insights.qualityScore >= 80 ? '#34D399' :
                                insights.qualityScore >= 60 ? '#FBBF24' : '#F87171'
                            }}
                          />
                        </div>
                        <p className="text-xs mt-2" style={{ color: '#A1A1AA' }}>{insights.summary}</p>
                      </div>
                    </div>
                  )}

                  {/* Strengths */}
                  {insights.strengths?.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5" style={{ color: '#34D399' }}>
                        <HiOutlineCheckCircle className="w-4 h-4" /> Strengths
                      </h4>
                      <ul className="space-y-1.5">
                        {insights.strengths.map((s, i) => (
                          <li key={i} className="text-sm pl-5 relative before:content-[''] before:absolute before:left-0 before:top-2 before:w-2 before:h-2 before:rounded-full" style={{ color: '#A1A1AA' }}>
                            <span className="absolute left-0 top-2 w-2 h-2 rounded-full" style={{ background: 'rgba(52, 211, 153, 0.3)' }} />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Weaknesses */}
                  {insights.weaknesses?.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5" style={{ color: '#F87171' }}>
                        <HiOutlineExclamationCircle className="w-4 h-4" /> Issues Found
                      </h4>
                      <ul className="space-y-1.5">
                        {insights.weaknesses.map((w, i) => (
                          <li key={i} className="text-sm pl-5 relative" style={{ color: '#A1A1AA' }}>
                            <span className="absolute left-0 top-2 w-2 h-2 rounded-full" style={{ background: 'rgba(248, 113, 113, 0.3)' }} />
                            {w}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Improvements */}
                  {insights.improvements?.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5" style={{ color: '#FBBF24' }}>
                        <HiOutlineLightBulb className="w-4 h-4" /> Suggested Improvements
                      </h4>
                      <div className="space-y-2">
                        {insights.improvements.map((imp, i) => (
                          <div key={i} className="flex items-start gap-2 text-sm">
                            <span className="flex-shrink-0 mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase"
                              style={{
                                background: imp.priority === 'high' ? 'rgba(239, 68, 68, 0.15)' :
                                  imp.priority === 'medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(107, 114, 128, 0.15)',
                                color: imp.priority === 'high' ? '#F87171' :
                                  imp.priority === 'medium' ? '#FBBF24' : '#6B7280',
                              }}>
                              {imp.priority}
                            </span>
                            <span style={{ color: '#A1A1AA' }}>{imp.text}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* === Job Match Feedback === */}
              {type === 'job-match-feedback' && (
                <>
                  {insights.explanations?.map((exp, i) => (
                    <p key={i} className="text-sm" style={{ color: '#A1A1AA' }}>
                      {exp.split(/\*\*(.*?)\*\*/g).map((part, k) =>
                        k % 2 === 1 ? <strong key={k} className="text-white">{part}</strong> : <span key={k}>{part}</span>
                      )}
                    </p>
                  ))}

                  {insights.recommendation && (
                    <div className="p-4 rounded-xl border"
                      style={{
                        background: insights.recommendation.level === 'excellent' ? 'rgba(16, 185, 129, 0.06)' :
                          insights.recommendation.level === 'good' ? 'rgba(59, 130, 246, 0.06)' :
                            insights.recommendation.level === 'moderate' ? 'rgba(245, 158, 11, 0.06)' :
                              'rgba(239, 68, 68, 0.06)',
                        borderColor: insights.recommendation.level === 'excellent' ? 'rgba(16, 185, 129, 0.15)' :
                          insights.recommendation.level === 'good' ? 'rgba(59, 130, 246, 0.15)' :
                            insights.recommendation.level === 'moderate' ? 'rgba(245, 158, 11, 0.15)' :
                              'rgba(239, 68, 68, 0.15)',
                      }}>
                      <p className="text-sm" style={{ color: '#E2E8F0' }}>{insights.recommendation.text}</p>
                    </div>
                  )}

                  {insights.skillGapInsights?.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium mb-2" style={{ color: '#A1A1AA' }}>Skill Gap Analysis</h4>
                      {insights.skillGapInsights.map((gap, i) => (
                        <div key={i} className="p-3 rounded-xl mb-2" style={{ background: 'rgba(11, 15, 26, 0.6)' }}>
                          <p className="text-xs capitalize mb-1" style={{ color: '#6B7280' }}>{gap.domain}</p>
                          <p className="text-sm" style={{ color: '#FBBF24' }}>{gap.tip}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* === HR Insights === */}
              {type === 'hr-insights' && (
                <>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {insights.strengths?.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium mb-2" style={{ color: '#34D399' }}>Strengths</h4>
                        <ul className="space-y-1">
                          {insights.strengths.map((s, i) => (
                            <li key={i} className="text-sm flex items-start gap-1.5" style={{ color: '#A1A1AA' }}>
                              <HiOutlineCheckCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" style={{ color: '#34D399' }} />
                              {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {insights.flags?.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium mb-2" style={{ color: '#F87171' }}>Red Flags</h4>
                        <ul className="space-y-1">
                          {insights.flags.map((f, i) => (
                            <li key={i} className="text-sm flex items-start gap-1.5" style={{ color: '#A1A1AA' }}>
                              <HiOutlineExclamationCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" style={{ color: '#F87171' }} />
                              {f}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {insights.recommendation && (
                    <div className="p-4 rounded-xl border"
                      style={{
                        background: insights.recommendation.confidence === 'high' ? 'rgba(16, 185, 129, 0.06)' :
                          insights.recommendation.confidence === 'medium' ? 'rgba(245, 158, 11, 0.06)' :
                            'rgba(107, 114, 128, 0.06)',
                        borderColor: insights.recommendation.confidence === 'high' ? 'rgba(16, 185, 129, 0.15)' :
                          insights.recommendation.confidence === 'medium' ? 'rgba(245, 158, 11, 0.15)' :
                            'rgba(255, 255, 255, 0.06)',
                      }}>
                      <p className="text-xs mb-1" style={{ color: '#6B7280' }}>
                        AI Recommendation (confidence: {insights.recommendation.confidence})
                      </p>
                      <p className="text-sm font-medium text-white">{insights.recommendation.action}</p>
                    </div>
                  )}

                  {insights.rankingExplanation?.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium mb-2" style={{ color: '#A1A1AA' }}>Score Breakdown</h4>
                      {insights.rankingExplanation.map((exp, i) => (
                        <p key={i} className="text-xs mb-1" style={{ color: '#6B7280' }}>• {exp}</p>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AIInsights;
