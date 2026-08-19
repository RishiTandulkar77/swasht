// src/routes/report.js
const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');

router.post('/', async (req, res) => {
  try {
    const { name, age, category, schemes = [], hospitals = [], explanation = '' } = req.body;

    const doc = new PDFDocument({ margin: 50 });
    const buffers = [];
    doc.on('data', chunk => buffers.push(chunk));
    doc.on('end', () => {
      const pdf = Buffer.concat(buffers);
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${name || 'user'}_schemes_report.pdf"`,
        'Content-Length': pdf.length,
      });
      res.send(pdf);
    });

    // ── Header ──────────────────────────────────────────────────────────────
    doc.rect(0, 0, doc.page.width, 80).fill('#1a2e4a');
    doc.fillColor('#ffffff').fontSize(22).font('Helvetica-Bold')
       .text('Government Scheme Eligibility Report', 50, 22, { align: 'center' });
    doc.fillColor('#aaccff').fontSize(11)
       .text('Personalized Report | India', 50, 52, { align: 'center' });

    doc.y = 100;

    // ── User Profile ─────────────────────────────────────────────────────────
    doc.fillColor('#1a2e4a').fontSize(16).font('Helvetica-Bold').text('👤 User Profile');
    doc.moveDown(0.4);
    doc.fillColor('#333333').fontSize(12).font('Helvetica');
    doc.text(`Name     : ${name || 'N/A'}`);
    doc.text(`Age      : ${age || 'N/A'} years`);
    doc.text(`Category : ${category || 'All'}`);
    doc.moveDown(1);

    // ── AI Explanation ───────────────────────────────────────────────────────
    if (explanation) {
      doc.fillColor('#1a2e4a').fontSize(16).font('Helvetica-Bold').text('🤖 AI Advisor Summary');
      doc.moveDown(0.4);
      doc.fillColor('#333333').fontSize(11).font('Helvetica').text(explanation, { lineGap: 3 });
      doc.moveDown(1);
    }

    // ── Eligible Schemes ─────────────────────────────────────────────────────
    doc.fillColor('#1a2e4a').fontSize(16).font('Helvetica-Bold').text('📋 Eligible Government Schemes');
    doc.moveDown(0.4);

    if (schemes.length === 0) {
      doc.fillColor('#666').fontSize(11).text('No schemes found for your profile.');
    } else {
      schemes.forEach((s, i) => {
        const title = s.scheme_name || s.title || `Scheme ${i + 1}`;
        const desc  = s.description || s.details || s.about || 'No description available.';
        const ministry = s.ministry || s.department || '';

        doc.fillColor('#1a2e4a').fontSize(13).font('Helvetica-Bold').text(`${i + 1}. ${title}`);
        if (ministry) {
          doc.fillColor('#555').fontSize(10).font('Helvetica').text(`Ministry/Dept: ${ministry}`);
        }
        doc.fillColor('#444').fontSize(11).font('Helvetica').text(desc.slice(0, 300), { lineGap: 2 });
        doc.moveDown(0.6);
      });
    }

    // ── Nearby Hospitals ─────────────────────────────────────────────────────
    if (hospitals.length > 0) {
      doc.addPage();
      doc.fillColor('#1a2e4a').fontSize(16).font('Helvetica-Bold').text('🏥 Nearby Hospitals');
      doc.moveDown(0.4);
      hospitals.slice(0, 20).forEach((h, i) => {
        doc.fillColor('#333').fontSize(12).font('Helvetica-Bold').text(`${i + 1}. ${h.name}`);
        doc.fillColor('#555').fontSize(11).font('Helvetica').text(`Distance: ${h.distance_km} km`);
        if (h.phone) doc.text(`Phone: ${h.phone}`);
        doc.moveDown(0.5);
      });
    }

    // ── Footer ───────────────────────────────────────────────────────────────
    doc.fillColor('#999').fontSize(9).font('Helvetica')
       .text(`Generated on ${new Date().toLocaleDateString('en-IN')} | Government Scheme Eligibility Checker`,
             50, doc.page.height - 40, { align: 'center' });

    doc.end();
  } catch (err) {
    console.error('Report error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
