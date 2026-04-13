const Candidate = require('../models/Candidate');
const Job = require('../models/Job');

/**
 * @desc    Get dashboard statistics and chart data
 * @route   GET /api/dashboard/stats
 * @access  Private (HR)
 */
const getDashboardStats = async (req, res) => {
  try {
    // Run all count queries in parallel for performance
    const [
      totalApplicants,
      shortlisted,
      rejected,
      onHold,
      pending,
      activeJobs,
      closedJobs,
      allJobs,
      allCandidates,
    ] = await Promise.all([
      Candidate.countDocuments(),
      Candidate.countDocuments({ status: 'Shortlisted' }),
      Candidate.countDocuments({ status: 'Rejected' }),
      Candidate.countDocuments({ status: 'On Hold' }),
      Candidate.countDocuments({ status: 'Pending' }),
      Job.countDocuments({ status: 'Active' }),
      Job.countDocuments({ status: 'Closed' }),
      Job.find().select('title'),
      Candidate.find().select('matchScore jobId status createdAt name'),
    ]);

    // Applications per job — for bar chart
    const applicationsPerJob = await Promise.all(
      allJobs.map(async (job) => {
        const count = await Candidate.countDocuments({ jobId: job._id });
        return { job: job.title, count };
      })
    );

    // Status breakdown — for pie chart
    const statusBreakdown = [
      { name: 'Shortlisted', value: shortlisted },
      { name: 'Rejected', value: rejected },
      { name: 'On Hold', value: onHold },
      { name: 'Pending', value: pending },
    ];

    // Score distribution — for histogram (ranges: 0-20, 21-40, 41-60, 61-80, 81-100)
    const scoreDistribution = [
      { range: '0-20', count: 0 },
      { range: '21-40', count: 0 },
      { range: '41-60', count: 0 },
      { range: '61-80', count: 0 },
      { range: '81-100', count: 0 },
    ];

    allCandidates.forEach((c) => {
      if (c.matchScore <= 20) scoreDistribution[0].count++;
      else if (c.matchScore <= 40) scoreDistribution[1].count++;
      else if (c.matchScore <= 60) scoreDistribution[2].count++;
      else if (c.matchScore <= 80) scoreDistribution[3].count++;
      else scoreDistribution[4].count++;
    });

    // Recent activity — latest 10 candidates
    const recentActivity = allCandidates
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 10)
      .map((c) => ({
        _id: c._id,
        name: c.name,
        status: c.status,
        matchScore: c.matchScore,
        createdAt: c.createdAt,
      }));

    res.json({
      stats: {
        totalApplicants,
        shortlisted,
        rejected,
        onHold,
        pending,
        activeJobs,
        closedJobs,
      },
      charts: {
        applicationsPerJob,
        statusBreakdown,
        scoreDistribution,
      },
      recentActivity,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error.message);
    res.status(500).json({ message: 'Server error fetching dashboard stats' });
  }
};

module.exports = { getDashboardStats };
