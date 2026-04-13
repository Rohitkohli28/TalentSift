import ScoreRing from './ScoreRing';
import SkillTag from './SkillTag';

/**
 * Candidate Row component — displays candidate info in a table row format.
 * Premium dark styling with hover glow effects.
 */
const CandidateRow = ({ candidate, rank, onClick, onStatusChange }) => {
  const statusColors = {
    Pending: 'badge-pending',
    Shortlisted: 'badge-shortlisted',
    Rejected: 'badge-rejected',
    'On Hold': 'badge-onhold',
  };

  return (
    <tr
      className="border-b border-white/[0.04] hover:bg-white/[0.02] cursor-pointer transition-colors"
      onClick={() => onClick?.(candidate)}
    >
      {/* Rank */}
      <td className="py-4 px-4">
        <span className="font-mono text-sm" style={{ color: '#6B7280' }}>#{rank}</span>
      </td>

      {/* Name & Email */}
      <td className="py-4 px-4">
        <div>
          <p className="font-medium text-white text-sm">{candidate.name}</p>
          <p className="text-xs" style={{ color: '#6B7280' }}>{candidate.email}</p>
        </div>
      </td>

      {/* Score Ring */}
      <td className="py-4 px-4">
        <ScoreRing score={candidate.matchScore} size={56} strokeWidth={5} showLabel={true} />
      </td>

      {/* Top Skills */}
      <td className="py-4 px-4">
        <div className="flex flex-wrap gap-1 max-w-[200px]">
          {candidate.matchedSkills?.slice(0, 3).map((s) => (
            <SkillTag key={s} skill={s} variant="matched" />
          ))}
          {candidate.matchedSkills?.length > 3 && (
            <span className="text-xs self-center" style={{ color: '#6B7280' }}>
              +{candidate.matchedSkills.length - 3}
            </span>
          )}
        </div>
      </td>

      {/* Experience */}
      <td className="py-4 px-4">
        <span className="text-sm font-mono" style={{ color: '#A1A1AA' }}>
          {candidate.experienceYears} yrs
        </span>
      </td>

      {/* Status */}
      <td className="py-4 px-4" onClick={(e) => e.stopPropagation()}>
        <select
          value={candidate.status}
          onChange={(e) => onStatusChange?.(candidate._id, e.target.value)}
          className={`text-xs font-semibold px-3 py-1.5 rounded-full border bg-transparent cursor-pointer
            focus:outline-none focus:ring-1 focus:ring-violet-500
            ${statusColors[candidate.status] || 'badge-pending'}`}
        >
          <option value="Pending">Pending</option>
          <option value="Shortlisted">Shortlisted</option>
          <option value="Rejected">Rejected</option>
          <option value="On Hold">On Hold</option>
        </select>
      </td>
    </tr>
  );
};

export default CandidateRow;
