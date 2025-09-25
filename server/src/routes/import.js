import { Router } from 'express';
import multer from 'multer';
import { parse } from 'csv-parse';
import { requireAuth } from '../middleware/auth.js';
import { Customer } from '../models/Customer.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } });

export const importRouter = Router();

importRouter.post('/csv', requireAuth, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const rows = [];
  await new Promise((resolve, reject) => {
    parse(req.file.buffer, { columns: true, skip_empty_lines: true }, (err, records) => {
      if (err) return reject(err);
      records.forEach(r => rows.push(r));
      resolve();
    });
  });
  const toInsert = rows.map(r => ({
    name: r.Name || r.name,
    phone: r.Phone || r.phone,
    email: r.Email || r.email,
    company: r.Company || r.company,
    notes: r.Notes || r.notes,
    leadStatus: r.Status || r.status || 'Cold'
  }));
  const result = await Customer.insertMany(toInsert, { ordered: false });
  res.json({ inserted: result.length });
});


