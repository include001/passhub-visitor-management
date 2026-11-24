import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  QrCode,
  Users,
  ShieldCheck,
  FileText,
  Clock,
  UserPlus,
  CheckSquare,
  History,
  Ticket,
  AlertTriangle,
  Building2,
  ExternalLink,
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();
  if (!user) return null;

  const role = user.role;

  const adminLinks = [
    { to: '/admin', label: 'Analytics Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'User & Staff Mgmt', icon: Users },
    { to: '/admin/passes', label: 'All Digital Passes', icon: Ticket },
    { to: '/admin/reports', label: 'Visitor Reports & Logs', icon: FileText },
    { to: '/admin/audit-logs', label: 'Security Audit Trail', icon: ShieldCheck },
  ];

  const securityLinks = [
    { to: '/security', label: 'Security Terminal', icon: LayoutDashboard },
    { to: '/security/scan', label: 'QR Scanner Gate', icon: QrCode },
    { to: '/security/on-premises', label: 'Live On-Premises', icon: Users },
    { to: '/security/walk-in', label: 'Issue Walk-In Pass', icon: UserPlus },
    { to: '/security/logs', label: 'Check-In/Out Logs', icon: History },
  ];

  const hostLinks = [
    { to: '/host', label: 'Host Overview', icon: LayoutDashboard },
    { to: '/host/approvals', label: 'Pending Approvals', icon: CheckSquare },
    { to: '/host/invite', label: 'Invite Visitor', icon: UserPlus },
    { to: '/host/visitors', label: 'My Visitors Log', icon: History },
  ];

  const visitorLinks = [
    { to: '/visitor', label: 'My Active Passes', icon: Ticket },
    { to: '/public/pre-register', label: 'Pre-Register Visit', icon: UserPlus },
  ];

  let links = [];
  if (role === 'admin') links = adminLinks;
  else if (role === 'security') links = securityLinks;
  else if (role === 'host') links = hostLinks;
  else links = visitorLinks;

  return (
    <aside className="w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between hidden md:flex shrink-0">
      <div className="space-y-6">
        {/* User Card */}
        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Current Workspace
          </div>
          <div className="text-xs font-bold text-slate-800 truncate mt-0.5">
            {user.organization || 'Nexus Global Tech HQ'}
          </div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 truncate">
            <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
            <span>{user.location || 'Main Campus'}</span>
          </div>
        </div>

        {/* Navigation Section */}
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">
            Navigation
          </div>
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/admin' || link.to === '/security' || link.to === '/host' || link.to === '/visitor'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Quick Links Section */}
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">
            Quick Actions
          </div>
          <div className="space-y-1">
            <NavLink
              to="/public/pre-register"
              className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
            >
              <div className="flex items-center gap-2">
                <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
                <span>Public Pre-Reg Form</span>
              </div>
            </NavLink>
            {role !== 'security' && (
              <NavLink
                to="/security/scan"
                className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
              >
                <div className="flex items-center gap-2">
                  <QrCode className="w-3.5 h-3.5 text-blue-600" />
                  <span>Open Scanner Gate</span>
                </div>
              </NavLink>
            )}
          </div>
        </div>
      </div>

      {/* System Status footer */}
      <div className="pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between text-[11px] text-slate-500 px-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Gate System Active</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">v1.0.0</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
