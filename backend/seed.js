require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('./config/db');
const User = require('./models/User');
const Visitor = require('./models/Visitor');
const Appointment = require('./models/Appointment');
const Pass = require('./models/Pass');
const CheckLog = require('./models/CheckLog');
const AuditLog = require('./models/AuditLog');
const Notification = require('./models/Notification');
const { generateQRCodeDataURL } = require('./services/qrService');

const seedData = async (isStandalone = true) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      console.log('[Seed] Connecting to MongoDB...');
      await connectDB();
    }

    console.log('[Seed] Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Visitor.deleteMany({}),
      Appointment.deleteMany({}),
      Pass.deleteMany({}),
      CheckLog.deleteMany({}),
      AuditLog.deleteMany({}),
      Notification.deleteMany({}),
    ]);

    console.log('[Seed] Creating demo Users with varied roles...');
    // Note: User.pre('save') hashes password automatically
    const adminUser = await User.create({
      name: 'Alex Mercer (Admin)',
      email: 'admin@passhub.com',
      password: 'password123',
      role: 'admin',
      phone: '+1 (555) 019-2831',
      department: 'Security & Operations',
      organization: 'Nexus Global Tech HQ',
      location: 'HQ Campus - Executive Wing',
    });

    const securityUser = await User.create({
      name: 'Marcus Vance (Security)',
      email: 'security@passhub.com',
      password: 'password123',
      role: 'security',
      phone: '+1 (555) 014-9988',
      department: 'Frontdesk & Gate Control',
      organization: 'Nexus Global Tech HQ',
      location: 'Main Lobby - Gate 1',
    });

    const hostTech = await User.create({
      name: 'Dr. Sarah Chen (Host)',
      email: 'host.tech@passhub.com',
      password: 'password123',
      role: 'host',
      phone: '+1 (555) 017-4411',
      department: 'Engineering',
      organization: 'Nexus Global Tech HQ',
      location: 'Tower A - Floor 4',
    });

    const hostHR = await User.create({
      name: 'David Miller (Host)',
      email: 'host.hr@passhub.com',
      password: 'password123',
      role: 'host',
      phone: '+1 (555) 018-7722',
      department: 'Human Resources',
      organization: 'Nexus Global Tech HQ',
      location: 'Tower B - Floor 2',
    });

    const visitorUser = await User.create({
      name: 'Elena Rostova (Visitor)',
      email: 'visitor@passhub.com',
      password: 'password123',
      role: 'visitor',
      phone: '+1 (555) 012-3344',
      department: 'External Consultant',
      organization: 'Apex Dynamics Inc',
    });

    console.log('[Seed] Creating demo Visitors...');
    const visitor1 = await Visitor.create({
      name: 'Elena Rostova',
      email: 'visitor@passhub.com',
      phone: '+1 (555) 012-3344',
      company: 'Apex Dynamics Inc',
      idProofType: 'Passport',
      idProofNumber: 'US-98231456A',
      address: '742 Evergreen Terrace, Springfield',
      isOtpVerified: true,
      registeredUser: visitorUser._id,
      notes: 'Lead AI Architecture Consultant',
    });

    const visitor2 = await Visitor.create({
      name: 'Robert Taylor',
      email: 'robert.taylor@globallogistics.com',
      phone: '+1 (555) 019-8765',
      company: 'Global Logistics Corp',
      idProofType: 'Driving License',
      idProofNumber: 'DL-WA-8812903',
      address: '100 Industrial Parkway, Seattle, WA',
      isOtpVerified: true,
      notes: 'Supply chain hardware vendor',
    });

    const visitor3 = await Visitor.create({
      name: 'Priya Sharma',
      email: 'priya.sharma@gmail.com',
      phone: '+1 (555) 016-5544',
      company: 'Self-employed / Candidate',
      idProofType: 'National ID / Aadhaar',
      idProofNumber: 'NID-7729-1092',
      isOtpVerified: true,
      notes: 'Candidate for Staff Frontend Engineer',
    });

    const visitor4 = await Visitor.create({
      name: 'Michael Chang',
      email: 'm.chang@isocertified.org',
      phone: '+1 (555) 011-2299',
      company: 'ISO Global Standards',
      idProofType: 'Employee ID',
      idProofNumber: 'ISO-AUD-4421',
      isOtpVerified: false,
      notes: 'Annual security compliance auditor',
    });

    const visitor5 = await Visitor.create({
      name: 'Samantha Reed',
      email: 'samantha@speedex.com',
      phone: '+1 (555) 013-4488',
      company: 'SpeedEx Express Courier',
      idProofType: 'Driving License',
      idProofNumber: 'DL-990812-C',
      isOtpVerified: true,
      notes: 'Urgent hardware delivery',
    });

    console.log('[Seed] Creating Appointments & Passes...');
    const now = new Date();
    const todayMorning = new Date(now.getTime() - 2 * 60 * 60 * 1000);
    const todayEvening = new Date(now.getTime() + 4 * 60 * 60 * 1000);

    // 1. Elena Rostova - Approved, Active Pass
    const appt1 = await Appointment.create({
      visitor: visitor1._id,
      host: hostTech._id,
      purpose: 'Business Meeting',
      department: 'Engineering',
      location: 'Tower A - Floor 4, Conf Room 402',
      visitDate: now,
      expectedCheckIn: todayMorning,
      expectedCheckOut: todayEvening,
      status: 'approved',
      inviteType: 'host_invited',
      notes: 'Q4 AI Architecture Integration Review',
    });

    const pass1Qr = await generateQRCodeDataURL({
      passNumber: 'VP-20261124-1001',
      token: 'tok_elena_apex_9823',
      visitorName: visitor1.name,
      hostName: hostTech.name,
      validUntil: todayEvening.toISOString(),
    });

    const pass1 = await Pass.create({
      passNumber: 'VP-20261124-1001',
      appointment: appt1._id,
      visitor: visitor1._id,
      host: hostTech._id,
      qrCodeData: JSON.stringify({ passNumber: 'VP-20261124-1001', token: 'tok_elena_apex_9823' }),
      qrCodeImage: pass1Qr,
      status: 'active',
      validFrom: todayMorning,
      validUntil: todayEvening,
      accessZones: ['Main Lobby', 'Engineering Wing', 'Conf Room 402', 'Cafeteria'],
      verificationToken: 'tok_elena_apex_9823',
    });
    appt1.pass = pass1._id;
    await appt1.save();

    // 2. Robert Taylor - Checked In On Premises right now!
    const appt2 = await Appointment.create({
      visitor: visitor2._id,
      host: hostHR._id,
      purpose: 'Vendor / Supplier Visit',
      department: 'Human Resources',
      location: 'Tower B - Floor 2, Room 210',
      visitDate: now,
      expectedCheckIn: new Date(now.getTime() - 90 * 60 * 1000), // Checked in 90 mins ago
      expectedCheckOut: new Date(now.getTime() - 15 * 60 * 1000), // Overstayed by 15 mins!
      status: 'approved',
      inviteType: 'visitor_requested',
      notes: 'Ergonomic workplace equipment demonstration',
    });

    const pass2Qr = await generateQRCodeDataURL({
      passNumber: 'VP-20261124-1002',
      token: 'tok_robert_logistics_4412',
      visitorName: visitor2.name,
      hostName: hostHR.name,
      validUntil: todayEvening.toISOString(),
    });

    const pass2 = await Pass.create({
      passNumber: 'VP-20261124-1002',
      appointment: appt2._id,
      visitor: visitor2._id,
      host: hostHR._id,
      qrCodeData: JSON.stringify({ passNumber: 'VP-20261124-1002', token: 'tok_robert_logistics_4412' }),
      qrCodeImage: pass2Qr,
      status: 'active',
      validFrom: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      validUntil: todayEvening,
      accessZones: ['Main Lobby', 'Tower B - Floor 2'],
      verificationToken: 'tok_robert_logistics_4412',
    });
    appt2.pass = pass2._id;
    await appt2.save();

    // CheckLog for Robert Taylor (Currently Checked In / Overstay Alert!)
    await CheckLog.create({
      pass: pass2._id,
      visitor: visitor2._id,
      host: hostHR._id,
      appointment: appt2._id,
      checkInTime: new Date(now.getTime() - 90 * 60 * 1000),
      checkOutTime: null,
      checkedInBy: securityUser._id,
      gate: 'Main Entrance - Gate 1',
      status: 'checked_in',
      notes: 'Visitor carrying 2 display equipment demo cases',
    });

    // 3. Priya Sharma - Interview, Approved
    const appt3 = await Appointment.create({
      visitor: visitor3._id,
      host: hostTech._id,
      purpose: 'Interview / Recruitment',
      department: 'Engineering',
      location: 'Tower A - Floor 4',
      visitDate: now,
      expectedCheckIn: new Date(now.getTime() + 60 * 60 * 1000),
      expectedCheckOut: new Date(now.getTime() + 180 * 60 * 1000),
      status: 'approved',
      inviteType: 'host_invited',
      notes: 'Final technical round with Engineering VP',
    });

    const pass3Qr = await generateQRCodeDataURL({
      passNumber: 'VP-20261124-1003',
      token: 'tok_priya_frontend_7721',
      visitorName: visitor3.name,
      hostName: hostTech.name,
      validUntil: new Date(now.getTime() + 240 * 60 * 1000).toISOString(),
    });

    const pass3 = await Pass.create({
      passNumber: 'VP-20261124-1003',
      appointment: appt3._id,
      visitor: visitor3._id,
      host: hostTech._id,
      qrCodeData: JSON.stringify({ passNumber: 'VP-20261124-1003', token: 'tok_priya_frontend_7721' }),
      qrCodeImage: pass3Qr,
      status: 'active',
      validFrom: new Date(now.getTime() + 30 * 60 * 1000),
      validUntil: new Date(now.getTime() + 240 * 60 * 1000),
      accessZones: ['Main Lobby', 'Engineering Wing', 'Interview Pod 3'],
      verificationToken: 'tok_priya_frontend_7721',
    });
    appt3.pass = pass3._id;
    await appt3.save();

    // 4. Michael Chang - Pending approval
    await Appointment.create({
      visitor: visitor4._id,
      host: adminUser._id,
      purpose: 'Audit / Inspection',
      department: 'Security & Operations',
      location: 'Executive Conference Room',
      visitDate: new Date(now.getTime() + 24 * 60 * 60 * 1000),
      expectedCheckIn: new Date(now.getTime() + 24 * 60 * 60 * 1000),
      expectedCheckOut: new Date(now.getTime() + 28 * 60 * 60 * 1000),
      status: 'pending',
      inviteType: 'visitor_requested',
      notes: 'Annual ISO 27001 Surveillance Audit',
    });

    // 5. Samantha Reed - Completed / Checked Out
    const appt5 = await Appointment.create({
      visitor: visitor5._id,
      host: hostHR._id,
      purpose: 'Delivery / Courier',
      department: 'Human Resources',
      location: 'Receiving Dock / Gate 3',
      visitDate: now,
      expectedCheckIn: new Date(now.getTime() - 180 * 60 * 1000),
      expectedCheckOut: new Date(now.getTime() - 150 * 60 * 1000),
      status: 'completed',
      inviteType: 'walk_in',
      notes: 'Confidential HR documents delivery',
    });

    const pass5Qr = await generateQRCodeDataURL({
      passNumber: 'VP-20261124-1005',
      token: 'tok_samantha_speedex_1109',
      visitorName: visitor5.name,
      hostName: hostHR.name,
      validUntil: new Date(now.getTime() - 120 * 60 * 1000).toISOString(),
    });

    const pass5 = await Pass.create({
      passNumber: 'VP-20261124-1005',
      appointment: appt5._id,
      visitor: visitor5._id,
      host: hostHR._id,
      qrCodeData: JSON.stringify({ passNumber: 'VP-20261124-1005', token: 'tok_samantha_speedex_1109' }),
      qrCodeImage: pass5Qr,
      status: 'used',
      validFrom: new Date(now.getTime() - 190 * 60 * 1000),
      validUntil: new Date(now.getTime() - 120 * 60 * 1000),
      accessZones: ['Goods Receiving Dock', 'Ground Floor'],
      verificationToken: 'tok_samantha_speedex_1109',
    });
    appt5.pass = pass5._id;
    await appt5.save();

    await CheckLog.create({
      pass: pass5._id,
      visitor: visitor5._id,
      host: hostHR._id,
      appointment: appt5._id,
      checkInTime: new Date(now.getTime() - 180 * 60 * 1000),
      checkOutTime: new Date(now.getTime() - 145 * 60 * 1000),
      checkedInBy: securityUser._id,
      checkedOutBy: securityUser._id,
      gate: 'Goods & Service Gate 3',
      status: 'checked_out',
      durationMinutes: 35,
      notes: 'Package signed by HR front coordinator',
    });

    // Create Audit Logs
    await AuditLog.create([
      {
        user: adminUser._id,
        action: 'SYSTEM_INITIALIZED',
        category: 'SYSTEM',
        details: { message: 'PassHub Seed completed successfully' },
        ipAddress: '127.0.0.1',
      },
      {
        user: hostTech._id,
        action: 'APPOINTMENT_APPROVED',
        category: 'APPOINTMENT',
        targetType: 'Appointment',
        targetId: appt1._id.toString(),
        details: { visitor: 'Elena Rostova', passNumber: 'VP-20261124-1001' },
        ipAddress: '192.168.1.42',
      },
      {
        user: securityUser._id,
        action: 'VISITOR_CHECKED_IN',
        category: 'CHECK_IN_OUT',
        targetType: 'CheckLog',
        details: { visitor: 'Robert Taylor', passNumber: 'VP-20261124-1002', gate: 'Main Entrance - Gate 1' },
        ipAddress: '192.168.1.10',
      },
    ]);

    // Create Notifications
    await Notification.create([
      {
        recipient: hostHR._id,
        title: 'Visitor Arrived at Gate',
        message: 'Robert Taylor (Global Logistics Corp) has checked in at Main Entrance - Gate 1.',
        type: 'visitor_arrived',
        read: false,
        link: '/security/on-premises',
      },
      {
        recipient: adminUser._id,
        title: 'New Visit Request Pending',
        message: 'Michael Chang (ISO Global Standards) requested an appointment for Audit / Inspection.',
        type: 'approval_request',
        read: false,
        link: '/host/approvals',
      },
      {
        recipient: visitorUser._id,
        title: 'Digital Pass Issued',
        message: 'Your pass VP-20261124-1001 has been approved and is ready for use.',
        type: 'pass_issued',
        read: false,
        link: `/pass/${pass1._id}`,
      },
    ]);

    console.log('\n=============================================================');
    console.log('  PassHub Seed Data Created Successfully!');
    console.log('=============================================================');
    console.log('  DEMO ACCOUNTS (Password for all: password123)');
    console.log('  -----------------------------------------------------------');
    console.log('  1. ADMIN:    admin@passhub.com        / password123');
    console.log('  2. SECURITY: security@passhub.com     / password123');
    console.log('  3. HOST 1:   host.tech@passhub.com    / password123');
    console.log('  4. HOST 2:   host.hr@passhub.com      / password123');
    console.log('  5. VISITOR:  visitor@passhub.com     / password123');
    console.log('=============================================================\n');

    if (isStandalone) {
      process.exit(0);
    }
  } catch (err) {
    console.error('[Seed Error] Failed to seed database:', err);
    if (isStandalone) {
      process.exit(1);
    }
    throw err;
  }
};

if (require.main === module) {
  seedData(true);
}

module.exports = { seedData };

