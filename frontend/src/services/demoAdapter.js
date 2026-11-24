// In-browser mock fallback for standalone cloud preview (Vercel / Netlify)
// Automatically activates when the backend is not reachable or returns static HTML

const MOCK_USERS = [
  {
    _id: 'usr_admin_001',
    name: 'Alex Mercer (Admin)',
    email: 'admin@passhub.com',
    role: 'admin',
    department: 'Security & Operations',
    organization: 'Nexus Global Tech HQ',
    location: 'HQ Campus - Executive Wing',
    phone: '+1 (555) 019-2831',
    avatar: '',
    token: 'mock_jwt_token_admin_001'
  },
  {
    _id: 'usr_security_002',
    name: 'Marcus Vance (Security)',
    email: 'security@passhub.com',
    role: 'security',
    department: 'Frontdesk & Gate Control',
    organization: 'Nexus Global Tech HQ',
    location: 'Main Lobby - Gate 1',
    phone: '+1 (555) 014-9988',
    avatar: '',
    token: 'mock_jwt_token_security_002'
  },
  {
    _id: 'usr_host_003',
    name: 'Dr. Sarah Chen (Host)',
    email: 'host.tech@passhub.com',
    role: 'host',
    department: 'Engineering',
    organization: 'Nexus Global Tech HQ',
    location: 'Tower A - Floor 4',
    phone: '+1 (555) 017-4411',
    avatar: '',
    token: 'mock_jwt_token_host_003'
  },
  {
    _id: 'usr_host_004',
    name: 'David Miller (Host)',
    email: 'host.hr@passhub.com',
    role: 'host',
    department: 'Human Resources',
    organization: 'Nexus Global Tech HQ',
    location: 'Tower B - Floor 2',
    phone: '+1 (555) 018-7722',
    avatar: '',
    token: 'mock_jwt_token_host_004'
  },
  {
    _id: 'usr_visitor_005',
    name: 'Elena Rostova (Visitor)',
    email: 'visitor@passhub.com',
    role: 'visitor',
    department: 'External Consultant',
    organization: 'Apex Dynamics Inc',
    location: 'Visitor Lounge',
    phone: '+1 (555) 012-3344',
    avatar: '',
    token: 'mock_jwt_token_visitor_005'
  }
];

const MOCK_PASSES = [
  {
    _id: 'pass_001',
    passNumber: 'VP-20261124-1001',
    status: 'active',
    validFrom: new Date(Date.now() - 3600000).toISOString(),
    validUntil: new Date(Date.now() + 14400000).toISOString(),
    accessZones: ['Main Lobby', 'Engineering Wing', 'Conf Room 402', 'Cafeteria'],
    qrCodeImage: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=VP-20261124-1001',
    qrCodeData: JSON.stringify({ passNumber: 'VP-20261124-1001', visitor: 'Elena Rostova' }),
    visitor: {
      _id: 'vis_001',
      name: 'Elena Rostova',
      email: 'visitor@passhub.com',
      phone: '+1 (555) 012-3344',
      company: 'Apex Dynamics Inc',
      idProofType: 'Passport',
      idProofNumber: 'US-98231456A',
      photo: ''
    },
    host: {
      _id: 'usr_host_003',
      name: 'Dr. Sarah Chen (Host)',
      email: 'host.tech@passhub.com',
      department: 'Engineering',
      location: 'Tower A - Floor 4'
    },
    appointment: {
      _id: 'appt_001',
      purpose: 'Business Meeting',
      department: 'Engineering',
      location: 'Tower A - Floor 4, Conf Room 402',
      status: 'approved'
    }
  },
  {
    _id: 'pass_002',
    passNumber: 'VP-20261124-1002',
    status: 'checked_in',
    validFrom: new Date(Date.now() - 7200000).toISOString(),
    validUntil: new Date(Date.now() + 7200000).toISOString(),
    accessZones: ['Main Lobby', 'Human Resources', 'Room 210'],
    qrCodeImage: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=VP-20261124-1002',
    qrCodeData: JSON.stringify({ passNumber: 'VP-20261124-1002', visitor: 'Robert Taylor' }),
    visitor: {
      _id: 'vis_002',
      name: 'Robert Taylor',
      email: 'robert.taylor@globallogistics.com',
      phone: '+1 (555) 019-8765',
      company: 'Global Logistics Corp',
      idProofType: 'Driving License',
      idProofNumber: 'DL-WA-8812903',
      photo: ''
    },
    host: {
      _id: 'usr_host_004',
      name: 'David Miller (Host)',
      email: 'host.hr@passhub.com',
      department: 'Human Resources',
      location: 'Tower B - Floor 2'
    },
    appointment: {
      _id: 'appt_002',
      purpose: 'Vendor / Supplier Visit',
      department: 'Human Resources',
      location: 'Tower B - Floor 2, Room 210',
      status: 'approved'
    }
  }
];

const MOCK_APPOINTMENTS = [
  {
    _id: 'appt_001',
    visitor: {
      _id: 'vis_001',
      name: 'Elena Rostova',
      email: 'visitor@passhub.com',
      phone: '+1 (555) 012-3344',
      company: 'Apex Dynamics Inc'
    },
    host: {
      _id: 'usr_host_003',
      name: 'Dr. Sarah Chen (Host)',
      department: 'Engineering'
    },
    purpose: 'Business Meeting',
    department: 'Engineering',
    location: 'Tower A - Floor 4, Conf Room 402',
    visitDate: new Date().toISOString(),
    expectedCheckIn: new Date(Date.now() - 3600000).toISOString(),
    expectedCheckOut: new Date(Date.now() + 14400000).toISOString(),
    status: 'approved',
    inviteType: 'host_invited',
    notes: 'Q4 AI Architecture Integration Review',
    pass: MOCK_PASSES[0]
  },
  {
    _id: 'appt_002',
    visitor: {
      _id: 'vis_002',
      name: 'Robert Taylor',
      email: 'robert.taylor@globallogistics.com',
      phone: '+1 (555) 019-8765',
      company: 'Global Logistics Corp'
    },
    host: {
      _id: 'usr_host_004',
      name: 'David Miller (Host)',
      department: 'Human Resources'
    },
    purpose: 'Vendor / Supplier Visit',
    department: 'Human Resources',
    location: 'Tower B - Floor 2, Room 210',
    visitDate: new Date().toISOString(),
    expectedCheckIn: new Date(Date.now() - 7200000).toISOString(),
    expectedCheckOut: new Date(Date.now() - 900000).toISOString(),
    status: 'approved',
    inviteType: 'walk_in',
    notes: 'Supply chain hardware vendor',
    pass: MOCK_PASSES[1]
  },
  {
    _id: 'appt_003',
    visitor: {
      _id: 'vis_003',
      name: 'Priya Sharma',
      email: 'priya.sharma@gmail.com',
      phone: '+1 (555) 016-5544',
      company: 'Candidate'
    },
    host: {
      _id: 'usr_host_003',
      name: 'Dr. Sarah Chen (Host)',
      department: 'Engineering'
    },
    purpose: 'Interview',
    department: 'Engineering',
    location: 'Tower A - Floor 4',
    visitDate: new Date(Date.now() + 86400000).toISOString(),
    expectedCheckIn: new Date(Date.now() + 86400000).toISOString(),
    expectedCheckOut: new Date(Date.now() + 93600000).toISOString(),
    status: 'pending',
    inviteType: 'visitor_requested',
    notes: 'Frontend Lead Technical Interview'
  }
];

const MOCK_ON_PREMISES = [
  {
    _id: 'chk_001',
    visitor: {
      _id: 'vis_002',
      name: 'Robert Taylor',
      company: 'Global Logistics Corp',
      phone: '+1 (555) 019-8765',
      photo: ''
    },
    host: {
      name: 'David Miller (Host)',
      department: 'Human Resources'
    },
    pass: {
      passNumber: 'VP-20261124-1002',
      accessZones: ['Main Lobby', 'Human Resources']
    },
    checkInTime: new Date(Date.now() - 5400000).toISOString(),
    gate: 'Gate 1 (Main Entrance)',
    status: 'checked_in',
    isOverstayed: true,
    overstayMinutes: 15
  }
];

const MOCK_CHECK_LOGS = [
  {
    _id: 'log_001',
    visitor: {
      name: 'Robert Taylor',
      company: 'Global Logistics Corp'
    },
    host: {
      name: 'David Miller (Host)'
    },
    pass: {
      passNumber: 'VP-20261124-1002'
    },
    type: 'check_in',
    gate: 'Gate 1 (Main Entrance)',
    timestamp: new Date(Date.now() - 5400000).toISOString(),
    scannedBy: {
      name: 'Marcus Vance (Security)'
    }
  },
  {
    _id: 'log_002',
    visitor: {
      name: 'Samantha Reed',
      company: 'SpeedEx Express'
    },
    host: {
      name: 'Alex Mercer (Admin)'
    },
    pass: {
      passNumber: 'VP-20261124-0994'
    },
    type: 'check_out',
    gate: 'Gate 2 (Deliveries)',
    timestamp: new Date(Date.now() - 10800000).toISOString(),
    scannedBy: {
      name: 'Marcus Vance (Security)'
    }
  }
];

const MOCK_ANALYTICS = {
  kpi: {
    totalVisitors: 28,
    activeOnPremises: 1,
    pendingApprovals: 1,
    overstayCount: 1,
    todayCheckIns: 5,
    todayCheckOuts: 4,
    approvalRate: 94
  },
  visitorTrend: [
    { date: 'Nov 18', count: 12 },
    { date: 'Nov 19', count: 15 },
    { date: 'Nov 20', count: 22 },
    { date: 'Nov 21', count: 18 },
    { date: 'Nov 22', count: 25 },
    { date: 'Nov 23', count: 19 },
    { date: 'Nov 24', count: 28 }
  ],
  departmentDistribution: [
    { name: 'Engineering', value: 12 },
    { name: 'Human Resources', value: 8 },
    { name: 'Security & Operations', value: 5 },
    { name: 'Finance & Legal', value: 3 }
  ],
  purposeDistribution: [
    { name: 'Business Meeting', value: 14 },
    { name: 'Vendor / Delivery', value: 7 },
    { name: 'Job Interview', value: 5 },
    { name: 'Audit & Compliance', value: 2 }
  ],
  gateActivity: [
    { gate: 'Gate 1 (Main Entrance)', checkIns: 18, checkOuts: 16 },
    { gate: 'Gate 2 (Deliveries)', checkIns: 7, checkOuts: 7 },
    { gate: 'VIP / Exec Gate', checkIns: 3, checkOuts: 2 }
  ]
};

const MOCK_AUDIT_LOGS = [
  {
    _id: 'audit_001',
    action: 'CHECK_IN',
    category: 'GATE_CONTROL',
    details: 'Visitor Robert Taylor checked in at Gate 1 (Main Entrance)',
    user: { name: 'Marcus Vance (Security)', role: 'security' },
    ipAddress: '10.88.234.31',
    createdAt: new Date(Date.now() - 5400000).toISOString()
  },
  {
    _id: 'audit_002',
    action: 'PASS_ISSUED',
    category: 'PASS_MANAGEMENT',
    details: 'Digital Pass VP-20261124-1001 issued for Elena Rostova',
    user: { name: 'Dr. Sarah Chen (Host)', role: 'host' },
    ipAddress: '10.88.234.31',
    createdAt: new Date(Date.now() - 7200000).toISOString()
  },
  {
    _id: 'audit_003',
    action: 'USER_LOGIN',
    category: 'AUTH',
    details: 'User admin@passhub.com logged in successfully',
    user: { name: 'Alex Mercer (Admin)', role: 'admin' },
    ipAddress: '10.88.234.31',
    createdAt: new Date(Date.now() - 14400000).toISOString()
  }
];

export function handleMockRequest(config) {
  const url = config.url || '';
  const method = (config.method || 'get').toLowerCase();
  let body = {};
  if (config.data) {
    try {
      body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    } catch (e) {
      body = config.data;
    }
  }

  // 1. Auth Login
  if (url.includes('/auth/login') && method === 'post') {
    const email = (body.email || '').trim().toLowerCase();
    const user = MOCK_USERS.find(u => u.email.toLowerCase() === email) || {
      _id: 'usr_' + Date.now(),
      name: email.split('@')[0],
      email: email,
      role: email.includes('admin') ? 'admin' : email.includes('security') ? 'security' : email.includes('host') ? 'host' : 'visitor',
      department: 'General Staff',
      organization: 'Nexus Global Tech HQ',
      location: 'Main Facility',
      phone: '+1 (555) 000-1122',
      token: 'mock_jwt_token_' + Date.now()
    };
    return { success: true, data: user };
  }

  // 2. Auth Register
  if (url.includes('/auth/register') && method === 'post') {
    const newUser = {
      _id: 'usr_' + Date.now(),
      name: body.name || 'Demo Registered User',
      email: body.email,
      role: body.role || 'visitor',
      department: body.department || 'General',
      organization: body.organization || 'PassHub Organization',
      location: body.location || 'Main Office',
      phone: body.phone || '+1 555-000-0000',
      avatar: '',
      token: 'mock_jwt_token_' + Date.now()
    };
    return { success: true, data: newUser };
  }

  // 3. Auth Me
  if (url.includes('/auth/me')) {
    const saved = localStorage.getItem('passhub_user');
    const u = saved ? JSON.parse(saved) : MOCK_USERS[0];
    return { success: true, data: u };
  }

  // 4. Auth Hosts
  if (url.includes('/auth/hosts')) {
    return { success: true, data: MOCK_USERS.filter(u => u.role === 'host' || u.role === 'admin') };
  }

  // 5. Admin Analytics
  if (url.includes('/admin/analytics')) {
    return { success: true, data: MOCK_ANALYTICS };
  }

  // 6. Admin Users
  if (url.includes('/admin/users')) {
    if (method === 'post') {
      const created = {
        _id: 'usr_' + Date.now(),
        ...body,
        avatar: '',
        isActive: true,
        createdAt: new Date().toISOString()
      };
      return { success: true, data: created };
    }
    return { success: true, data: MOCK_USERS };
  }

  // 7. Admin Audit Logs
  if (url.includes('/admin/audit-logs')) {
    return { success: true, data: { logs: MOCK_AUDIT_LOGS, total: MOCK_AUDIT_LOGS.length, pages: 1 } };
  }

  // 8. Security - On Premises
  if (url.includes('/checklogs/on-premises')) {
    return { success: true, data: MOCK_ON_PREMISES };
  }

  // 9. Security - Logs
  if (url.includes('/checklogs/logs')) {
    return { success: true, data: { logs: MOCK_CHECK_LOGS, total: MOCK_CHECK_LOGS.length, pages: 1 } };
  }

  // 10. Security - Checkin / Checkout
  if (url.includes('/checklogs/checkin')) {
    return {
      success: true,
      message: 'Visitor checked in successfully',
      data: {
        _id: 'chk_' + Date.now(),
        status: 'checked_in',
        gate: body.gate || 'Gate 1 (Main Entrance)',
        timestamp: new Date().toISOString()
      }
    };
  }

  if (url.includes('/checklogs/checkout')) {
    return {
      success: true,
      message: 'Visitor checked out successfully',
      data: {
        _id: 'chk_' + Date.now(),
        status: 'checked_out',
        gate: body.gate || 'Gate 1 (Main Entrance)',
        timestamp: new Date().toISOString()
      }
    };
  }

  // 11. Passes
  if (url.includes('/passes/verify/')) {
    return { success: true, data: MOCK_PASSES[0] };
  }

  if (url.includes('/passes')) {
    return { success: true, data: MOCK_PASSES };
  }

  // 12. Appointments
  if (url.includes('/appointments')) {
    if (method === 'put') {
      return { success: true, message: 'Appointment status updated' };
    }
    if (method === 'post') {
      return {
        success: true,
        message: 'Appointment created successfully',
        data: {
          _id: 'appt_' + Date.now(),
          ...body,
          status: 'pending',
          visitDate: new Date().toISOString()
        }
      };
    }
    return { success: true, data: MOCK_APPOINTMENTS };
  }

  // 13. Pre-register
  if (url.includes('/visitors/pre-register')) {
    return {
      success: true,
      message: 'Pre-registration submitted successfully',
      data: {
        visitor: { _id: 'vis_' + Date.now(), name: body.name },
        appointment: { _id: 'appt_' + Date.now(), status: 'pending' },
        pass: MOCK_PASSES[0]
      }
    };
  }

  // 14. Notifications
  if (url.includes('/notifications')) {
    return {
      success: true,
      data: [
        {
          _id: 'notif_001',
          title: 'Pass Issued',
          message: 'Digital pass VP-20261124-1001 is active and ready for check-in.',
          type: 'pass_issued',
          isRead: false,
          createdAt: new Date(Date.now() - 1800000).toISOString()
        },
        {
          _id: 'notif_002',
          title: 'Welcome to PassHub',
          message: 'Facility security check-in protocols are active today.',
          type: 'general',
          isRead: true,
          createdAt: new Date(Date.now() - 86400000).toISOString()
        }
      ],
      unreadCount: 1
    };
  }

  return { success: true, data: {} };
}
