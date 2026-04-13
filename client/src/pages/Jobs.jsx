import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineX, HiOutlineSearch } from 'react-icons/hi';
import JobCard from '../components/JobCard';
import useFetch from '../hooks/useFetch';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

/**
 * Jobs Page — list, create, edit, delete job postings.
 * HR sees full CRUD controls. Candidates see read-only views.
 */
const Jobs = () => {
  const { data: jobs, loading, refetch } = useFetch('/jobs');
  const { isHR } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    title: '', description: '', requiredSkills: '',
    experienceRequired: '', deadline: '', status: 'Active',
  });

  const resetForm = () => {
    setForm({ title: '', description: '', requiredSkills: '', experienceRequired: '', deadline: '', status: 'Active' });
    setEditingJob(null);
  };

  const openCreateModal = () => { resetForm(); setShowModal(true); };

  const openEditModal = (job) => {
    setEditingJob(job);
    setForm({
      title: job.title,
      description: job.description,
      requiredSkills: job.requiredSkills.join(', '),
      experienceRequired: job.experienceRequired.toString(),
      deadline: new Date(job.deadline).toISOString().split('T')[0],
      status: job.status,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        requiredSkills: form.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
        experienceRequired: parseInt(form.experienceRequired),
        deadline: new Date(form.deadline).toISOString(),
      };

      if (editingJob) {
        await api.put(`/jobs/${editingJob._id}`, payload);
        toast.success('Job updated successfully');
      } else {
        await api.post('/jobs', payload);
        toast.success('Job created successfully');
      }

      setShowModal(false);
      resetForm();
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save job');
    }
  };

  const handleDelete = async (job) => {
    if (!window.confirm(`Delete "${job.title}"? This will also remove all associated candidates.`)) return;
    try {
      await api.delete(`/jobs/${job._id}`);
      toast.success('Job deleted successfully');
      refetch();
    } catch (error) {
      toast.error('Failed to delete job');
    }
  };

  const filtered = (jobs || []).filter((j) =>
    j.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-container space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-heading font-bold text-white">
            {isHR ? 'Job Postings' : 'Browse Open Positions'}
          </h1>
          <p className="text-sm mt-1" style={{ color: '#A1A1AA' }}>
            {isHR ? 'Manage your open positions' : 'Explore available job opportunities'}
          </p>
        </div>
        {isHR && (
          <button onClick={openCreateModal} className="btn-primary text-sm flex items-center gap-2">
            <HiOutlinePlus className="w-4 h-4" /> Create Job
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <HiOutlineSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
        <input
          type="text"
          placeholder="Search jobs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field !pl-11"
        />
      </div>

      {/* Loading skeleton */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-64 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-lg" style={{ color: '#6B7280' }}>No jobs found</p>
          <p className="text-sm mt-1" style={{ color: '#4B5563' }}>
            {isHR ? 'Create a new job posting to get started' : 'Check back later for new openings'}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((job) => (
            <JobCard
              key={job._id}
              job={job}
              onClick={isHR ? () => openEditModal(job) : undefined}
              onEdit={isHR ? openEditModal : undefined}
              onDelete={isHR ? handleDelete : undefined}
            />
          ))}
        </div>
      )}

      {/* Create/Edit Modal (HR only) */}
      {isHR && (
        <AnimatePresence>
          {showModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowModal(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="glass-card w-full max-w-lg max-h-[90vh] overflow-y-auto p-8"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-heading font-bold text-xl text-white gradient-text">
                    {editingJob ? 'Edit Job' : 'Create New Job'}
                  </h2>
                  <button
                    onClick={() => setShowModal(false)}
                    className="p-2 rounded-lg hover:bg-white/[0.06] transition-colors"
                    style={{ color: '#6B7280' }}
                  >
                    <HiOutlineX className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm mb-1.5" style={{ color: '#A1A1AA' }}>Job Title</label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="input-field"
                      placeholder="e.g., Senior Frontend Developer"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm mb-1.5" style={{ color: '#A1A1AA' }}>Description</label>
                    <textarea
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className="input-field !h-24 resize-none"
                      placeholder="Describe the role and responsibilities..."
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm mb-1.5" style={{ color: '#A1A1AA' }}>Required Skills (comma-separated)</label>
                    <input
                      type="text"
                      value={form.requiredSkills}
                      onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
                      className="input-field"
                      placeholder="React, TypeScript, Node.js"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm mb-1.5" style={{ color: '#A1A1AA' }}>Experience (yrs)</label>
                      <input
                        type="number"
                        min="0"
                        value={form.experienceRequired}
                        onChange={(e) => setForm({ ...form, experienceRequired: e.target.value })}
                        className="input-field"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-1.5" style={{ color: '#A1A1AA' }}>Deadline</label>
                      <input
                        type="date"
                        value={form.deadline}
                        onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                        className="input-field"
                        required
                      />
                    </div>
                  </div>

                  {editingJob && (
                    <div>
                      <label className="block text-sm mb-1.5" style={{ color: '#A1A1AA' }}>Status</label>
                      <select
                        value={form.status}
                        onChange={(e) => setForm({ ...form, status: e.target.value })}
                        className="input-field"
                      >
                        <option value="Active">Active</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>
                  )}

                  <div className="flex gap-3 pt-2">
                    <button type="submit" className="btn-primary flex-1">
                      {editingJob ? 'Save Changes' : 'Create Job'}
                    </button>
                    <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                      Cancel
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
};

export default Jobs;
