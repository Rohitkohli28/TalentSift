import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  HiOutlineMail,
  HiOutlineLockClosed,
  HiOutlineUser,
  HiOutlinePhone,
  HiOutlineOfficeBuilding,
  HiOutlineBriefcase,
  HiOutlineAcademicCap,
} from 'react-icons/hi';

/**
 * Login / Register Page — tabbed auth with role selector (HR / Candidate).
 * Premium dark theme with vibrant gradient accents.
 */
const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState('candidate');
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', company: '',
  });
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const userData = await login(form.email, form.password);
        toast.success('Welcome back!');
        navigate(userData.role === 'hr' ? '/dashboard' : '/my-applications');
      } else {
        if (!form.name.trim()) {
          toast.error('Name is required');
          setLoading(false);
          return;
        }
        const userData = await register(
          form.name,
          form.email,
          form.password,
          selectedRole,
          form.phone,
          form.company
        );
        toast.success('Account created successfully!');
        navigate(userData.role === 'hr' ? '/dashboard' : '/my-applications');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden" style={{ background: '#0B0F1A' }}>
      {/* Background glow orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none"
        style={{ background: 'rgba(127, 86, 217, 0.08)' }} />
      <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] rounded-full blur-[100px] pointer-events-none"
        style={{ background: 'rgba(59, 130, 246, 0.06)' }} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center font-heading font-bold text-2xl text-white mx-auto mb-4"
            style={{ background: 'linear-gradient(135deg, #7F56D9, #3B82F6)' }}
          >
            T
          </div>
          <h1 className="font-heading font-bold text-2xl text-white">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-sm mt-1" style={{ color: '#A1A1AA' }}>
            {isLogin ? 'Sign in to continue' : 'Join TalentSift today'}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex rounded-xl p-1 mb-6" style={{ background: 'rgba(18, 24, 38, 0.8)' }}>
          <button
            onClick={() => setIsLogin(true)}
            className="flex-1 py-2.5 rounded-lg text-sm font-medium transition-all"
            style={isLogin
              ? { background: 'linear-gradient(135deg, #7F56D9, #3B82F6)', color: '#FFFFFF', boxShadow: '0 4px 16px rgba(127, 86, 217, 0.25)' }
              : { color: '#A1A1AA' }
            }
          >
            Login
          </button>
          <button
            onClick={() => setIsLogin(false)}
            className="flex-1 py-2.5 rounded-lg text-sm font-medium transition-all"
            style={!isLogin
              ? { background: 'linear-gradient(135deg, #7F56D9, #3B82F6)', color: '#FFFFFF', boxShadow: '0 4px 16px rgba(127, 86, 217, 0.25)' }
              : { color: '#A1A1AA' }
            }
          >
            Register
          </button>
        </div>

        {/* Role Selector (Register only) */}
        <AnimatePresence mode="wait">
          {!isLogin && (
            <motion.div
              key="roles"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <p className="text-sm text-center mb-3" style={{ color: '#A1A1AA' }}>I am registering as</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedRole('hr')}
                  className="p-4 rounded-xl border-2 text-center transition-all duration-300"
                  style={{
                    borderColor: selectedRole === 'hr' ? '#7F56D9' : 'rgba(255, 255, 255, 0.08)',
                    background: selectedRole === 'hr' ? 'rgba(127, 86, 217, 0.08)' : 'rgba(18, 24, 38, 0.8)',
                    boxShadow: selectedRole === 'hr' ? '0 0 30px rgba(127, 86, 217, 0.1)' : 'none',
                  }}
                >
                  <HiOutlineBriefcase className="w-8 h-8 mx-auto mb-2" style={{ color: selectedRole === 'hr' ? '#B692F6' : '#6B7280' }} />
                  <p className="font-semibold text-sm" style={{ color: selectedRole === 'hr' ? '#B692F6' : '#A1A1AA' }}>HR / Recruiter</p>
                  <p className="text-xs mt-1" style={{ color: '#6B7280' }}>Post jobs & review candidates</p>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('candidate')}
                  className="p-4 rounded-xl border-2 text-center transition-all duration-300"
                  style={{
                    borderColor: selectedRole === 'candidate' ? '#3B82F6' : 'rgba(255, 255, 255, 0.08)',
                    background: selectedRole === 'candidate' ? 'rgba(59, 130, 246, 0.08)' : 'rgba(18, 24, 38, 0.8)',
                    boxShadow: selectedRole === 'candidate' ? '0 0 30px rgba(59, 130, 246, 0.1)' : 'none',
                  }}
                >
                  <HiOutlineAcademicCap className="w-8 h-8 mx-auto mb-2" style={{ color: selectedRole === 'candidate' ? '#60A5FA' : '#6B7280' }} />
                  <p className="font-semibold text-sm" style={{ color: selectedRole === 'candidate' ? '#60A5FA' : '#A1A1AA' }}>Candidate</p>
                  <p className="text-xs mt-1" style={{ color: '#6B7280' }}>Apply for jobs & track scores</p>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form */}
        <form onSubmit={handleSubmit} className="glass-card p-8 space-y-5">
          <AnimatePresence mode="wait">
            {!isLogin && (
              <motion.div
                key="name"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-5"
              >
                <div>
                  <label className="block text-sm mb-1.5" style={{ color: '#A1A1AA' }}>Full Name</label>
                  <div className="relative">
                    <HiOutlineUser className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: '#6B7280' }} />
                    <input
                      type="text"
                      placeholder="John Doe"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="input-field !pl-11"
                    />
                  </div>
                </div>

                {/* HR-specific: Company */}
                {selectedRole === 'hr' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <label className="block text-sm mb-1.5" style={{ color: '#A1A1AA' }}>Company Name</label>
                    <div className="relative">
                      <HiOutlineOfficeBuilding className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: '#6B7280' }} />
                      <input
                        type="text"
                        placeholder="Acme Corp"
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                        className="input-field !pl-11"
                      />
                    </div>
                  </motion.div>
                )}

                {/* Candidate-specific: Phone */}
                {selectedRole === 'candidate' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <label className="block text-sm mb-1.5" style={{ color: '#A1A1AA' }}>Phone (optional)</label>
                    <div className="relative">
                      <HiOutlinePhone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: '#6B7280' }} />
                      <input
                        type="text"
                        placeholder="555-0123"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="input-field !pl-11"
                      />
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <label className="block text-sm mb-1.5" style={{ color: '#A1A1AA' }}>Email</label>
            <div className="relative">
              <HiOutlineMail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: '#6B7280' }} />
              <input
                type="email"
                placeholder="you@company.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field !pl-11"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm mb-1.5" style={{ color: '#A1A1AA' }}>Password</label>
            <div className="relative">
              <HiOutlineLockClosed className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: '#6B7280' }} />
              <input
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input-field !pl-11"
                required
                minLength={6}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full !py-3.5 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              isLogin ? 'Sign In' : `Register as ${selectedRole === 'hr' ? 'HR' : 'Candidate'}`
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default Login;
