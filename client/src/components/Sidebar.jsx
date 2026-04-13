import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineHome,
  HiOutlineBriefcase,
  HiOutlineCloudUpload,
  HiOutlineChartBar,
  HiOutlineLogout,
  HiOutlineMenu,
  HiOutlineX,
  HiOutlineSun,
  HiOutlineMoon,
  HiOutlineClipboardList,
  HiOutlineDocumentAdd,
} from 'react-icons/hi';

// HR navigation items
const hrNavItems = [
  { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
  { to: '/jobs', icon: HiOutlineBriefcase, label: 'Job Postings' },
  { to: '/upload', icon: HiOutlineCloudUpload, label: 'Upload Resume' },
  { to: '/ranking', icon: HiOutlineChartBar, label: 'Rankings' },
];

// Candidate navigation items
const candidateNavItems = [
  { to: '/my-applications', icon: HiOutlineClipboardList, label: 'My Applications' },
  { to: '/apply', icon: HiOutlineDocumentAdd, label: 'Apply for Job' },
  { to: '/jobs', icon: HiOutlineBriefcase, label: 'Browse Jobs' },
];

/**
 * Sidebar navigation component with role-based nav items,
 * collapsible mobile menu, dark/light toggle, and animated active indicators.
 */
const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(document.documentElement.classList.contains('dark'));
  const { user, logout, isHR } = useAuth();
  const navigate = useNavigate();

  // Show different nav items based on role
  const navItems = isHR ? hrNavItems : candidateNavItems;

  const toggleTheme = () => {
    const isDark = !darkMode;
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-6 border-b border-white/[0.06]">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center font-heading font-bold text-lg text-white"
          style={{ background: 'linear-gradient(135deg, #7F56D9, #3B82F6)' }}>
          T
        </div>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-heading font-bold text-xl gradient-text"
          >
            TalentSift
          </motion.span>
        )}
      </div>

      {/* Role badge */}
      {!collapsed && user && (
        <div className="px-4 pt-4">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full
            ${isHR
              ? 'text-violet-300 border border-violet-500/20'
              : 'text-azure-400 border border-azure-500/20'
            }`}
            style={{
              background: isHR
                ? 'rgba(127, 86, 217, 0.12)'
                : 'rgba(59, 130, 246, 0.12)'
            }}
          >
            {isHR ? '🏢 HR Dashboard' : '👤 Candidate Portal'}
          </span>
        </div>
      )}

      {/* Nav Links */}
      <nav className="flex-1 py-6 space-y-1 px-3">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative
              ${isActive
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/[0.04]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute inset-0 rounded-xl"
                    style={{
                      background: 'rgba(127, 86, 217, 0.12)',
                      border: '1px solid rgba(127, 86, 217, 0.2)',
                    }}
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <item.icon className={`w-5 h-5 flex-shrink-0 relative z-10 ${isActive ? 'text-violet-400' : ''}`} />
                {!collapsed && (
                  <span className="text-sm font-medium relative z-10">{item.label}</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="px-3 py-4 border-t border-slate-200 dark:border-white/[0.06] space-y-2">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/[0.04] transition-all"
        >
          {darkMode ? (
            <HiOutlineSun className="w-5 h-5" />
          ) : (
            <HiOutlineMoon className="w-5 h-5" />
          )}
          {!collapsed && (
            <span className="text-sm">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          )}
        </button>

        {/* User info */}
        {user && !collapsed && (
          <div className="px-4 py-2">
            <p className="text-sm font-medium text-slate-800 dark:text-white truncate">{user.name}</p>
            <p className="text-xs text-slate-500 dark:text-gray-500 truncate">{user.email}</p>
          </div>
        )}

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
        >
          <HiOutlineLogout className="w-5 h-5" />
          {!collapsed && <span className="text-sm">Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl border border-white/10 text-white"
        style={{ background: 'rgba(26, 34, 56, 0.9)' }}
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <HiOutlineX className="w-6 h-6" /> : <HiOutlineMenu className="w-6 h-6" />}
      </button>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="lg:hidden fixed left-0 top-0 bottom-0 z-50 w-[260px] border-r border-white/[0.06]"
            style={{ background: 'rgba(18, 24, 38, 0.95)', backdropFilter: 'blur(24px)' }}
          >
            <SidebarContent />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col fixed left-0 top-0 bottom-0 z-40 border-r border-white/[0.06] transition-all duration-300
        ${collapsed ? 'w-[72px]' : 'w-[260px]'}`}
        style={{ background: 'rgba(18, 24, 38, 0.9)', backdropFilter: 'blur(24px)' }}
      >
        <SidebarContent />
        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-8 w-6 h-6 border border-white/10 rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-all"
          style={{ background: '#1A2238' }}
        >
          <span className="text-xs">{collapsed ? '→' : '←'}</span>
        </button>
      </aside>
    </>
  );
};

export default Sidebar;
