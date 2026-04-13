import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  HiOutlineCloudUpload,
  HiOutlineLightningBolt,
  HiOutlineChartBar,
  HiArrowRight,
  HiOutlineStar,
  HiOutlineShieldCheck,
  HiOutlineClock,
} from 'react-icons/hi';

/**
 * Landing Page — public-facing hero, features, how-it-works, testimonials, footer.
 * Premium futuristic dark theme with vibrant gradient accents.
 */
const Landing = () => {
  const features = [
    {
      icon: HiOutlineCloudUpload,
      title: 'Smart Upload',
      desc: 'Upload resumes via drag & drop. We support PDF and DOCX formats with instant text extraction.',
      gradient: 'linear-gradient(135deg, #7F56D9, #B692F6)',
      glow: 'rgba(127, 86, 217, 0.12)',
    },
    {
      icon: HiOutlineLightningBolt,
      title: 'AI Parsing',
      desc: 'Our NLP engine extracts skills, experience, education, and certifications automatically.',
      gradient: 'linear-gradient(135deg, #3B82F6, #60A5FA)',
      glow: 'rgba(59, 130, 246, 0.12)',
    },
    {
      icon: HiOutlineChartBar,
      title: 'Intelligent Ranking',
      desc: 'Candidates are scored and ranked by AI matching against job requirements in seconds.',
      gradient: 'linear-gradient(135deg, #EC4899, #F472B6)',
      glow: 'rgba(236, 72, 153, 0.12)',
    },
  ];

  const steps = [
    { num: '01', title: 'Post a Job', desc: 'Define role requirements, skills, and experience level.' },
    { num: '02', title: 'Collect Resumes', desc: 'Candidates upload their resumes. AI parses them instantly.' },
    { num: '03', title: 'Review Rankings', desc: 'See candidates ranked by match score. Shortlist the best.' },
  ];

  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'VP of Engineering, TechForward',
      text: 'TalentSift cut our screening time by 80%. We went from reviewing 500 resumes manually to shortlisting top candidates in minutes.',
    },
    {
      name: 'Marcus Johnson',
      role: 'HR Director, GlobalScale',
      text: 'The AI matching is incredibly accurate. It understands skill nuances that keyword-based tools miss completely.',
    },
    {
      name: 'Priya Sharma',
      role: 'Talent Lead, InnovateCo',
      text: 'Beautiful interface, powerful AI. Our recruiter team adopted it on day one with zero training needed.',
    },
  ];

  return (
    <div className="min-h-screen overflow-hidden" style={{ background: '#0B0F1A' }}>
      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 lg:px-16 py-5">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center font-heading font-bold text-lg text-white"
            style={{ background: 'linear-gradient(135deg, #7F56D9, #3B82F6)' }}
          >
            T
          </div>
          <span className="font-heading font-bold text-xl gradient-text">TalentSift</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-sm hover:text-white transition-colors" style={{ color: '#A1A1AA' }}>
            Login
          </Link>
          <Link to="/login" className="btn-primary text-sm !py-2.5 !px-5">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative px-6 lg:px-16 pt-16 pb-24 lg:pt-24 lg:pb-32">
        {/* Glow effects — multi-color orbs */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full blur-[120px] pointer-events-none"
          style={{ background: 'rgba(127, 86, 217, 0.08)' }} />
        <div className="absolute top-40 right-1/4 w-[400px] h-[400px] rounded-full blur-[100px] pointer-events-none"
          style={{ background: 'rgba(59, 130, 246, 0.06)' }} />
        <div className="absolute bottom-20 left-1/4 w-[300px] h-[300px] rounded-full blur-[100px] pointer-events-none"
          style={{ background: 'rgba(236, 72, 153, 0.05)' }} />

        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <span
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm mb-6 border"
              style={{
                background: 'rgba(127, 86, 217, 0.08)',
                borderColor: 'rgba(127, 86, 217, 0.2)',
                color: '#B692F6',
              }}
            >
              <HiOutlineLightningBolt className="w-4 h-4" />
              AI-Powered Recruitment
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-heading font-extrabold text-white leading-tight mb-6">
              Hire Smarter with{' '}
              <span className="gradient-text">AI-Driven</span>
              <br />
              Resume Screening
            </h1>
            <p className="text-lg lg:text-xl max-w-2xl mx-auto mb-10" style={{ color: '#A1A1AA' }}>
              TalentSift uses advanced NLP to automatically parse, analyze, and rank
              job applicants — reducing your screening time by up to 90%.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/login" className="btn-primary text-base !py-4 !px-8 flex items-center gap-2">
                Start Screening <HiArrowRight className="w-5 h-5" />
              </Link>
              <a href="#features" className="btn-secondary text-base !py-4 !px-8">
                Learn More
              </a>
            </div>
          </motion.div>

          {/* Floating stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="grid grid-cols-3 gap-6 mt-20 max-w-xl mx-auto"
          >
            {[
              { value: '90%', label: 'Time Saved', color: '#B692F6' },
              { value: '10K+', label: 'Resumes Parsed', color: '#60A5FA' },
              { value: '98%', label: 'Accuracy', color: '#F472B6' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <p className="text-2xl lg:text-3xl font-heading font-bold" style={{ color: s.color }}>{s.value}</p>
                <p className="text-xs mt-1" style={{ color: '#6B7280' }}>{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 lg:px-16 py-20" style={{ background: 'rgba(18, 24, 38, 0.3)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-heading font-bold text-white mb-4">
              Powerful Features
            </h2>
            <p style={{ color: '#A1A1AA' }} className="max-w-xl mx-auto">
              Everything you need to transform your recruitment pipeline.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="glass-card-hover p-8 text-center"
              >
                <div
                  className="w-14 h-14 rounded-2xl border flex items-center justify-center mx-auto mb-5"
                  style={{
                    background: f.glow,
                    borderColor: f.glow.replace('0.12', '0.2'),
                  }}
                >
                  <f.icon className="w-7 h-7" style={{ color: f.gradient.includes('7F56D9') ? '#B692F6' : f.gradient.includes('3B82F6') ? '#60A5FA' : '#F472B6' }} />
                </div>
                <h3 className="font-heading font-bold text-lg text-white mb-3">{f.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: '#A1A1AA' }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-6 lg:px-16 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-heading font-bold text-white mb-4">
              How It Works
            </h2>
            <p style={{ color: '#A1A1AA' }}>Three simple steps to smarter hiring.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="relative"
              >
                <span
                  className="text-6xl font-heading font-extrabold absolute -top-4 -left-2"
                  style={{ color: 'rgba(127, 86, 217, 0.08)' }}
                >
                  {s.num}
                </span>
                <div className="pt-8 pl-2">
                  <h3 className="font-heading font-bold text-xl text-white mb-2">{s.title}</h3>
                  <p className="text-sm" style={{ color: '#A1A1AA' }}>{s.desc}</p>
                </div>
                {i < 2 && (
                  <div className="hidden md:block absolute top-12 -right-4" style={{ color: 'rgba(127, 86, 217, 0.25)' }}>
                    <HiArrowRight className="w-8 h-8" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-6 lg:px-16 py-20" style={{ background: 'rgba(18, 24, 38, 0.3)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-heading font-bold text-white mb-4">
              Trusted by HR Teams
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="glass-card p-6"
              >
                <div className="flex gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <HiOutlineStar key={s} className="w-4 h-4" style={{ color: '#FBBF24', fill: '#FBBF24' }} />
                  ))}
                </div>
                <p className="text-sm mb-6 leading-relaxed italic" style={{ color: '#A1A1AA' }}>"{t.text}"</p>
                <div>
                  <p className="text-sm font-medium text-white">{t.name}</p>
                  <p className="text-xs" style={{ color: '#6B7280' }}>{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 lg:px-16 py-12 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-heading font-bold text-sm text-white"
              style={{ background: 'linear-gradient(135deg, #7F56D9, #3B82F6)' }}
            >
              T
            </div>
            <span className="font-heading font-bold gradient-text">TalentSift</span>
          </div>
          <div className="flex items-center gap-6 text-sm" style={{ color: '#6B7280' }}>
            <span className="flex items-center gap-1"><HiOutlineShieldCheck className="w-4 h-4" /> Secure</span>
            <span className="flex items-center gap-1"><HiOutlineClock className="w-4 h-4" /> Real-time</span>
            <span className="flex items-center gap-1"><HiOutlineLightningBolt className="w-4 h-4" /> AI-Powered</span>
          </div>
          <p className="text-xs" style={{ color: '#4B5563' }}>© 2026 TalentSift. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
