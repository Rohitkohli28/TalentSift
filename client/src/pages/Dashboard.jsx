import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  HiOutlineUserGroup,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineBriefcase,
  HiOutlinePlus,
  HiOutlineEye,
} from 'react-icons/hi';
import StatCard from '../components/StatCard';
import { ApplicationsBarChart, StatusPieChart, ScoreHistogram } from '../components/Charts';
import useFetch from '../hooks/useFetch';

/**
 * Dashboard Page — HR overview with stats, charts, and recent activity feed.
 * Premium dark theme with vibrant gradient accents.
 */
const Dashboard = () => {
  const { data, loading } = useFetch('/dashboard/stats');

  // Skeleton loader
  const Skeleton = ({ className }) => (
    <div className={`skeleton animate-pulse ${className}`} />
  );

  if (loading) {
    return (
      <div className="page-container space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const charts = data?.charts || {};
  const activity = data?.recentActivity || [];

  return (
    <div className="page-container space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-heading font-bold text-white">Dashboard</h1>
          <p className="text-sm mt-1" style={{ color: '#A1A1AA' }}>Your recruitment overview at a glance</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/jobs" className="btn-primary text-sm !py-2.5 flex items-center gap-2">
            <HiOutlinePlus className="w-4 h-4" />
            Post Job
          </Link>
          <Link to="/ranking" className="btn-secondary text-sm !py-2.5 flex items-center gap-2">
            <HiOutlineEye className="w-4 h-4" />
            View Applicants
          </Link>
        </div>
      </div>

      {/* Stat Cards — each with a different accent color */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Applicants"
          value={stats.totalApplicants || 0}
          icon={HiOutlineUserGroup}
          color="purple"
        />
        <StatCard
          title="Shortlisted"
          value={stats.shortlisted || 0}
          icon={HiOutlineCheckCircle}
          color="emerald"
        />
        <StatCard
          title="Rejected"
          value={stats.rejected || 0}
          icon={HiOutlineXCircle}
          color="pink"
        />
        <StatCard
          title="Active Jobs"
          value={stats.activeJobs || 0}
          icon={HiOutlineBriefcase}
          color="blue"
        />
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <h3 className="font-heading font-bold text-white mb-4">Applications per Job</h3>
          <ApplicationsBarChart data={charts.applicationsPerJob || []} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <h3 className="font-heading font-bold text-white mb-4">Status Breakdown</h3>
          <StatusPieChart data={charts.statusBreakdown || []} />
          <div className="flex flex-wrap justify-center gap-4 mt-4">
            {(charts.statusBreakdown || []).map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm" style={{ color: '#A1A1AA' }}>
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: ['#34D399', '#F87171', '#FBBF24', '#B692F6'][i] }}
                />
                {item.name}: {item.value}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Histogram + Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6"
        >
          <h3 className="font-heading font-bold text-white mb-4">Score Distribution</h3>
          <ScoreHistogram data={charts.scoreDistribution || []} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6"
        >
          <h3 className="font-heading font-bold text-white mb-4">Recent Activity</h3>
          <div className="space-y-3 max-h-[280px] overflow-y-auto pr-2">
            {activity.length === 0 ? (
              <p className="text-sm text-center py-8" style={{ color: '#6B7280' }}>No recent activity</p>
            ) : (
              activity.map((item) => (
                <Link
                  key={item._id}
                  to={`/candidates/${item._id}`}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-white/[0.03] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                      style={{
                        background: 'rgba(127, 86, 217, 0.12)',
                        color: '#B692F6',
                      }}
                    >
                      {item.name?.charAt(0) || '?'}
                    </div>
                    <div>
                      <p className="text-sm text-white font-medium">{item.name}</p>
                      <p className="text-xs" style={{ color: '#6B7280' }}>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm" style={{ color: '#60A5FA' }}>{item.matchScore}%</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full
                        ${item.status === 'Shortlisted' ? 'badge-shortlisted' : ''}
                        ${item.status === 'Rejected' ? 'badge-rejected' : ''}
                        ${item.status === 'Pending' ? 'badge-pending' : ''}
                        ${item.status === 'On Hold' ? 'badge-onhold' : ''}`}
                    >
                      {item.status}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
