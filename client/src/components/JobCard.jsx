import { motion } from 'framer-motion';
import { HiOutlineBriefcase, HiOutlineClock, HiOutlineUserGroup } from 'react-icons/hi';

/**
 * Job Card component — displays a job posting in card format.
 * Premium glassmorphism design with vibrant accent colors.
 */
const JobCard = ({ job, onClick, onEdit, onDelete }) => {
  const isActive = job.status === 'Active';
  const daysLeft = Math.ceil(
    (new Date(job.deadline) - new Date()) / (1000 * 60 * 60 * 24)
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="glass-card-hover p-6 cursor-pointer group"
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="p-2.5 rounded-xl border"
          style={{
            background: 'rgba(127, 86, 217, 0.1)',
            borderColor: 'rgba(127, 86, 217, 0.2)',
          }}
        >
          <HiOutlineBriefcase className="w-5 h-5" style={{ color: '#B692F6' }} />
        </div>
        <span className={isActive ? 'badge-active' : 'badge-closed'}>
          {job.status}
        </span>
      </div>

      <h3 className="font-heading font-bold text-lg text-white mb-2 group-hover:text-violet-300 transition-colors">
        {job.title}
      </h3>

      <p className="text-sm mb-4 line-clamp-2" style={{ color: '#A1A1AA' }}>
        {job.description}
      </p>

      {/* Skills preview */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {job.requiredSkills?.slice(0, 4).map((skill) => (
          <span
            key={skill}
            className="px-2 py-0.5 text-xs rounded-md border"
            style={{
              background: 'rgba(26, 34, 56, 0.8)',
              borderColor: 'rgba(255, 255, 255, 0.06)',
              color: '#A1A1AA',
            }}
          >
            {skill}
          </span>
        ))}
        {job.requiredSkills?.length > 4 && (
          <span className="px-2 py-0.5 text-xs rounded-md" style={{ background: 'rgba(26, 34, 56, 0.8)', color: '#6B7280' }}>
            +{job.requiredSkills.length - 4}
          </span>
        )}
      </div>

      {/* Footer info */}
      <div className="flex items-center justify-between pt-4 border-t border-white/[0.06]">
        <div className="flex items-center gap-4 text-xs" style={{ color: '#6B7280' }}>
          <span className="flex items-center gap-1">
            <HiOutlineClock className="w-3.5 h-3.5" />
            {daysLeft > 0 ? `${daysLeft}d left` : 'Expired'}
          </span>
          <span className="flex items-center gap-1">
            <HiOutlineUserGroup className="w-3.5 h-3.5" />
            {job.applicantCount || 0} applicants
          </span>
        </div>
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit?.(job); }}
            className="text-xs hover:text-violet-300 transition-colors"
            style={{ color: '#B692F6' }}
          >
            Edit
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete?.(job); }}
            className="text-xs text-red-400 hover:text-red-300"
          >
            Delete
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default JobCard;
