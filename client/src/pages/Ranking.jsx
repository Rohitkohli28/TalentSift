import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  HiOutlineSearch,
  HiOutlineFilter,
  HiOutlineDownload,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from 'react-icons/hi';
import CandidateRow from '../components/CandidateRow';
import useFetch from '../hooks/useFetch';
import api from '../services/api';

/**
 * Ranking Page — sortable, filterable candidate ranking table.
 */
const Ranking = () => {
  const { data: jobs } = useFetch('/jobs');
  const [selectedJob, setSelectedJob] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    search: '', status: '', minScore: '', maxScore: '',
    minExp: '', maxExp: '', page: 1, sortBy: 'matchScore', order: 'desc',
  });

  // Auto-select first job
  useEffect(() => {
    if (jobs?.length) setSelectedJob(jobs[0]._id);
  }, [jobs]);

  // Fetch candidates when job or filters change
  useEffect(() => {
    if (!selectedJob) return;
    fetchCandidates();
  }, [selectedJob, filters.page, filters.sortBy, filters.order]);

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const params = { ...filters, jobId: selectedJob };
      // Remove empty params
      Object.keys(params).forEach((k) => { if (!params[k]) delete params[k]; });
      const { data } = await api.get('/candidates', { params });
      setCandidates(data.candidates || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch (error) {
      toast.error('Failed to fetch candidates');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    setFilters({ ...filters, page: 1 });
    fetchCandidates();
    setShowFilters(false);
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/candidates/${id}/status`, { status });
      toast.success(`Status updated to ${status}`);
      setCandidates((prev) =>
        prev.map((c) => (c._id === id ? { ...c, status } : c))
      );
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleExport = async () => {
    if (!selectedJob) return;
    try {
      const response = await api.get(`/candidates/export/${selectedJob}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'candidates_export.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('CSV exported successfully');
    } catch (error) {
      toast.error('Export failed');
    }
  };

  const handleSort = (field) => {
    setFilters({
      ...filters,
      sortBy: field,
      order: filters.sortBy === field && filters.order === 'desc' ? 'asc' : 'desc',
    });
  };

  return (
    <div className="page-container space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-heading font-bold text-white">Candidate Rankings</h1>
          <p className="text-sm mt-1" style={{ color: '#A1A1AA' }}>
            {total} candidate{total !== 1 ? 's' : ''} found
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary text-sm !py-2.5 flex items-center gap-2">
            <HiOutlineFilter className="w-4 h-4" /> Filters
          </button>
          <button onClick={handleExport} className="btn-primary text-sm !py-2.5 flex items-center gap-2">
            <HiOutlineDownload className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Job Selector + Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <select
          value={selectedJob}
          onChange={(e) => setSelectedJob(e.target.value)}
          className="input-field sm:max-w-xs"
        >
          {(jobs || []).map((j) => (
            <option key={j._id} value={j._id}>{j.title}</option>
          ))}
        </select>

        <div className="relative flex-1">
          <HiOutlineSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search by name, email, skill..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
            className="input-field !pl-11"
          />
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="glass-card p-6"
        >
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs mb-1" style={{ color: '#A1A1AA' }}>Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="input-field text-sm"
              >
                <option value="">All</option>
                <option value="Pending">Pending</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Rejected">Rejected</option>
                <option value="On Hold">On Hold</option>
              </select>
            </div>
            <div>
              <label className="block text-xs mb-1" style={{ color: '#A1A1AA' }}>Min Score</label>
              <input type="number" min="0" max="100" value={filters.minScore}
                onChange={(e) => setFilters({ ...filters, minScore: e.target.value })}
                className="input-field text-sm" placeholder="0" />
            </div>
            <div>
              <label className="block text-xs mb-1" style={{ color: '#A1A1AA' }}>Max Score</label>
              <input type="number" min="0" max="100" value={filters.maxScore}
                onChange={(e) => setFilters({ ...filters, maxScore: e.target.value })}
                className="input-field text-sm" placeholder="100" />
            </div>
            <div>
              <label className="block text-xs mb-1" style={{ color: '#A1A1AA' }}>Min Exp (yrs)</label>
              <input type="number" min="0" value={filters.minExp}
                onChange={(e) => setFilters({ ...filters, minExp: e.target.value })}
                className="input-field text-sm" placeholder="0" />
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <button onClick={applyFilters} className="btn-primary text-sm !py-2">Apply Filters</button>
          </div>
        </motion.div>
      )}

      {/* Candidates Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="text-left py-3.5 px-4 text-xs font-medium" style={{ color: '#6B7280' }}>Rank</th>
                <th className="text-left py-3.5 px-4 text-xs font-medium" style={{ color: '#6B7280' }}>Candidate</th>
                <th className="text-left py-3.5 px-4 text-xs font-medium cursor-pointer hover:text-white" style={{ color: '#6B7280' }} onClick={() => handleSort('matchScore')}>
                  Score {filters.sortBy === 'matchScore' ? (filters.order === 'desc' ? '↓' : '↑') : ''}
                </th>
                <th className="text-left py-3.5 px-4 text-xs font-medium" style={{ color: '#6B7280' }}>Top Skills</th>
                <th className="text-left py-3.5 px-4 text-xs font-medium cursor-pointer hover:text-white" style={{ color: '#6B7280' }} onClick={() => handleSort('experienceYears')}>
                  Exp {filters.sortBy === 'experienceYears' ? (filters.order === 'desc' ? '↓' : '↑') : ''}
                </th>
                <th className="text-left py-3.5 px-4 text-xs font-medium" style={{ color: '#6B7280' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}><td colSpan="6" className="py-4 px-4"><div className="skeleton h-12 rounded-lg" /></td></tr>
                ))
              ) : candidates.length === 0 ? (
                <tr><td colSpan="6" className="py-16 text-center" style={{ color: '#6B7280' }}>No candidates found</td></tr>
              ) : (
                candidates.map((c, i) => (
                  <CandidateRow
                    key={c._id}
                    candidate={c}
                    rank={(filters.page - 1) * 20 + i + 1}
                    onClick={(cand) => navigate(`/candidates/${cand._id}`)}
                    onStatusChange={handleStatusChange}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-white/[0.06]">
            <p className="text-sm" style={{ color: '#A1A1AA' }}>
              Page {filters.page} of {pages}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFilters({ ...filters, page: Math.max(1, filters.page - 1) })}
                disabled={filters.page === 1}
                className="p-2 rounded-lg hover:bg-white/[0.06] disabled:opacity-30"
                style={{ color: '#A1A1AA' }}
              >
                <HiOutlineChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setFilters({ ...filters, page: Math.min(pages, filters.page + 1) })}
                disabled={filters.page === pages}
                className="p-2 rounded-lg hover:bg-white/[0.06] disabled:opacity-30"
                style={{ color: '#A1A1AA' }}
              >
                <HiOutlineChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Ranking;
