const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { generateQRCodeBuffer } = require('./qrService');

/**
 * Generate a printable visitor badge PDF
 * @param {Object} pass - Populated Pass document
 * @returns {Promise<Buffer>}
 */
const generateVisitorBadgePDF = async (pass) => {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: [320, 500], // Badge card dimensions (portrait)
        margins: { top: 15, bottom: 15, left: 20, right: 20 },
      });

      const buffers = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });
      doc.on('error', (err) => reject(err));

      const visitor = pass.visitor || {};
      const host = pass.host || {};
      const appointment = pass.appointment || {};

      // Background card styling
      doc.roundedRect(10, 10, 300, 480, 12).fillAndStroke('#ffffff', '#e2e8f0');

      // Top Header Ribbon
      doc.roundedRect(10, 10, 300, 65, 12).fill('#1e293b');
      // Fix bottom curve of top ribbon
      doc.rect(10, 50, 300, 25).fill('#1e293b');

      doc.fillColor('#38bdf8').fontSize(14).font('Helvetica-Bold')
        .text('NEXUS CORP', 20, 22, { align: 'center', width: 280 });
      doc.fillColor('#94a3b8').fontSize(9).font('Helvetica')
        .text('VISITOR IDENTIFICATION PASS', 20, 40, { align: 'center', width: 280 });

      // Pass Status Badge
      const statusColor = pass.status === 'active' ? '#16a34a' : '#dc2626';
      doc.roundedRect(105, 80, 110, 20, 10).fill(statusColor);
      doc.fillColor('#ffffff').fontSize(9).font('Helvetica-Bold')
        .text(pass.status.toUpperCase(), 105, 85, { align: 'center', width: 110 });

      // Visitor Name
      doc.fillColor('#0f172a').fontSize(17).font('Helvetica-Bold')
        .text(visitor.name || 'Visitor', 20, 110, { align: 'center', width: 280 });

      // Company
      doc.fillColor('#64748b').fontSize(10).font('Helvetica')
        .text(visitor.company || 'Guest', 20, 132, { align: 'center', width: 280 });

      // Generate and embed QR code
      const qrPayload = JSON.stringify({
        passNumber: pass.passNumber,
        token: pass.verificationToken,
        visitorName: visitor.name,
        validUntil: pass.validUntil,
      });
      const qrBuffer = await generateQRCodeBuffer(qrPayload);
      doc.image(qrBuffer, 90, 155, { width: 140, height: 140 });

      // Pass ID pill
      doc.fillColor('#475569').fontSize(10).font('Helvetica-Bold')
        .text(`PASS ID: ${pass.passNumber}`, 20, 302, { align: 'center', width: 280 });

      // Details Table / Key-Values
      const startY = 325;
      const col1 = 30;
      const col2 = 160;

      // Host Info
      doc.fillColor('#94a3b8').fontSize(8).font('Helvetica')
        .text('HOST / EMPLOYEE', col1, startY);
      doc.fillColor('#1e293b').fontSize(9).font('Helvetica-Bold')
        .text(host.name || 'Frontdesk', col1, startY + 11, { width: 120, lineBreak: false });

      // Department
      doc.fillColor('#94a3b8').fontSize(8).font('Helvetica')
        .text('DEPARTMENT', col2, startY);
      doc.fillColor('#1e293b').fontSize(9).font('Helvetica-Bold')
        .text(host.department || appointment.department || 'General', col2, startY + 11, { width: 125, lineBreak: false });

      // Valid From
      const validFromStr = new Date(pass.validFrom).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date(pass.validFrom).toLocaleDateString();
      const validUntilStr = new Date(pass.validUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date(pass.validUntil).toLocaleDateString();

      doc.fillColor('#94a3b8').fontSize(8).font('Helvetica')
        .text('VALID FROM', col1, startY + 30);
      doc.fillColor('#1e293b').fontSize(9).font('Helvetica')
        .text(validFromStr, col1, startY + 41, { width: 125 });

      doc.fillColor('#94a3b8').fontSize(8).font('Helvetica')
        .text('EXPIRES AT', col2, startY + 30);
      doc.fillColor('#1e293b').fontSize(9).font('Helvetica')
        .text(validUntilStr, col2, startY + 41, { width: 125 });

      // Allowed Zones
      doc.fillColor('#94a3b8').fontSize(8).font('Helvetica')
        .text('ACCESS ZONES:', 30, startY + 62);
      doc.fillColor('#0369a1').fontSize(8).font('Helvetica-Bold')
        .text((pass.accessZones || ['Main Lobby']).join(', '), 100, startY + 62, { width: 185 });

      // Footer divider & instructions
      doc.moveTo(30, 425).lineTo(290, 425).strokeColor('#e2e8f0').stroke();
      doc.fillColor('#94a3b8').fontSize(7.5).font('Helvetica')
        .text('Must be displayed visibly at all times. Return pass to front desk upon exit.', 25, 435, { align: 'center', width: 270 });
      doc.fillColor('#64748b').fontSize(7).font('Helvetica-Bold')
        .text('Emergency Security Hotline: +1 (800) 555-SAFE', 25, 455, { align: 'center', width: 270 });

      doc.end();
    } catch (err) {
      console.error('Error generating PDF badge:', err);
      reject(err);
    }
  });
};

module.exports = {
  generateVisitorBadgePDF,
};
