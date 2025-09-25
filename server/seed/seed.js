import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { User } from '../src/models/User.js';
import { Customer } from '../src/models/Customer.js';
import { MessageTemplate } from '../src/models/MessageTemplate.js';

async function main() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/crm_lite';
  await mongoose.connect(uri);
  console.log('Connected');

  await Promise.all([
    User.deleteMany({}),
    Customer.deleteMany({}),
    MessageTemplate.deleteMany({})
  ]);

  const admin = await User.create({
    name: 'Owner',
    email: process.env.ADMIN_EMAIL || 'owner@example.com',
    passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'ChangeMe123!', 10),
    role: 'admin'
  });
  const reps = await User.insertMany([
    { name: 'Rep One', email: 'rep1@example.com', passwordHash: await bcrypt.hash('Password1!', 10), role: 'rep' },
    { name: 'Rep Two', email: 'rep2@example.com', passwordHash: await bcrypt.hash('Password1!', 10), role: 'rep' },
    { name: 'Rep Three', email: 'rep3@example.com', passwordHash: await bcrypt.hash('Password1!', 10), role: 'rep' },
    { name: 'Rep Four', email: 'rep4@example.com', passwordHash: await bcrypt.hash('Password1!', 10), role: 'rep' }
  ]);

  const statuses = ['Cold', 'Lukewarm', 'Hot', 'Express', 'Paid'];
  const customers = Array.from({ length: 50 }).map((_, i) => ({
    name: `Customer ${i + 1}`,
    email: `customer${i + 1}@example.com`,
    phone: `90000${String(1000 + i)}`,
    company: 'Acme Co',
    notes: 'Sample lead',
    leadStatus: statuses[i % statuses.length],
    assignedTo: reps[i % reps.length]._id
  }));
  await Customer.insertMany(customers);

  await MessageTemplate.insertMany([
    { title: 'Follow Up', type: 'followup', body: 'Hi {{name}}, just checking in about our proposal.' },
    { title: 'Thank You', type: 'thankyou', body: 'Thank you {{name}} for your time today.' },
    { title: 'Offer', type: 'offer', body: 'Hi {{name}}, special offer available this week only.' }
  ]);

  console.log('Seeded');
  await mongoose.disconnect();
}

main().catch(err => { console.error(err); process.exit(1); });


