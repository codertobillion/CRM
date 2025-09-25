import { Router } from 'express';
import PDFDocument from 'pdfkit';
import { requireAuth } from '../middleware/auth.js';
import { Customer } from '../models/Customer.js';

export const exportRouter = Router();

// CSV template: columns with headers only
exportRouter.get('/template', requireAuth, async (req, res) => {
  const header = 'Name,Phone,Email,Company,Notes,Status\n';
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="leads_template.csv"');
  res.send(header);
});

exportRouter.get('/csv', requireAuth, async (req, res) => {
  const { status, q } = req.query;
  const filter = {};
  if (status) filter.leadStatus = status;
  if (q) filter.$or = [
    { name: new RegExp(q, 'i') },
    { email: new RegExp(q, 'i') },
    { phone: new RegExp(q, 'i') },
    { company: new RegExp(q, 'i') }
  ];
  const customers = await Customer.find(filter).lean();
  const header = 'Name,Phone,Email,Company,Notes,Status\n';
  const rows = customers.map(c => `${escapeCsv(c.name)},${escapeCsv(c.phone||'')},${escapeCsv(c.email||'')},${escapeCsv(c.company||'')},${escapeCsv(c.notes||'')},${escapeCsv(c.leadStatus)}`).join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="leads.csv"');
  res.send(header + rows + '\n');
});

exportRouter.get('/pdf', requireAuth, async (req, res) => {
  const { status, q } = req.query;
  const filter = {};
  if (status) filter.leadStatus = status;
  if (q) filter.$or = [
    { name: new RegExp(q, 'i') },
    { email: new RegExp(q, 'i') },
    { phone: new RegExp(q, 'i') },
    { company: new RegExp(q, 'i') }
  ];
  const customers = await Customer.find(filter).limit(500).lean();
  const doc = new PDFDocument({ size: 'A4', margin: 36 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="leads.pdf"');
  doc.pipe(res);

  doc.fontSize(18).text('Leads Export', { align: 'center' });
  doc.moveDown();

  // Simple table header
  doc.fontSize(12).text('Name', 36, doc.y, { continued: true, width: 150 });
  doc.text('Email', { continued: true, width: 160 });
  doc.text('Phone', { continued: true, width: 100 });
  doc.text('Status', { width: 80 });
  doc.moveTo(36, doc.y + 2).lineTo(559, doc.y + 2).stroke();

  customers.forEach(c => {
    doc.moveDown(0.4);
    doc.text(c.name || '', 36, doc.y, { continued: true, width: 150 });
    doc.text(c.email || '', { continued: true, width: 160 });
    doc.text(c.phone || '', { continued: true, width: 100 });
    doc.text(c.leadStatus || '');
  });

  doc.end();
});

function escapeCsv(val) {
  const v = String(val).replace(/"/g, '""');
  return /[",\n]/.test(v) ? `"${v}"` : v;
}


