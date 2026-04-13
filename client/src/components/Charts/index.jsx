import {
  BarChart as ReBar, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RePie, Pie, Cell,
} from 'recharts';

const COLORS = ['#34D399', '#F87171', '#FBBF24', '#B692F6'];

/** Custom tooltip styling — glassmorphism */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="px-4 py-2 text-sm rounded-xl border"
      style={{
        background: 'rgba(26, 34, 56, 0.9)',
        backdropFilter: 'blur(12px)',
        borderColor: 'rgba(255, 255, 255, 0.08)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
      }}
    >
      <p style={{ color: '#A1A1AA' }}>{label}</p>
      <p className="font-bold text-white">{payload[0].value}</p>
    </div>
  );
};

/**
 * Bar Chart — Applications per Job (Purple gradient bars)
 */
export const ApplicationsBarChart = ({ data = [] }) => (
  <ResponsiveContainer width="100%" height={300}>
    <ReBar data={data} barSize={36} radius={[8, 8, 0, 0]}>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
      <XAxis dataKey="job" tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} />
      <YAxis tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} />
      <Tooltip content={<CustomTooltip />} />
      <Bar dataKey="count" fill="#7F56D9" />
    </ReBar>
  </ResponsiveContainer>
);

/**
 * Pie Chart — Status Breakdown
 */
export const StatusPieChart = ({ data = [] }) => (
  <ResponsiveContainer width="100%" height={300}>
    <RePie>
      <Pie
        data={data}
        cx="50%"
        cy="50%"
        innerRadius={60}
        outerRadius={100}
        paddingAngle={4}
        dataKey="value"
        stroke="none"
      >
        {data.map((_, i) => (
          <Cell key={i} fill={COLORS[i % COLORS.length]} />
        ))}
      </Pie>
      <Tooltip content={<CustomTooltip />} />
    </RePie>
  </ResponsiveContainer>
);

/**
 * Histogram — Score Distribution (Blue gradient bars)
 */
export const ScoreHistogram = ({ data = [] }) => (
  <ResponsiveContainer width="100%" height={300}>
    <ReBar data={data} barSize={48} radius={[8, 8, 0, 0]}>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
      <XAxis dataKey="range" tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} />
      <YAxis tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} />
      <Tooltip content={<CustomTooltip />} />
      <Bar dataKey="count" fill="#3B82F6" />
    </ReBar>
  </ResponsiveContainer>
);
