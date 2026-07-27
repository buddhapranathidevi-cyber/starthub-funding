// Populates the database with demo data for the prototype.
// Run with: npm run seed  (make sure MONGO_URI is set in .env)
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');

const User = require('../models/User');
const Startup = require('../models/Startup');
const Investor = require('../models/Investor');
const FundingRound = require('../models/FundingRound');
const Job = require('../models/Job');

const run = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Startup.deleteMany({}),
    Investor.deleteMany({}),
    FundingRound.deleteMany({}),
    Job.deleteMany({}),
  ]);

  console.log('Creating users...');
  const founder1 = await User.create({
    name: 'Asha Rao',
    email: 'asha@demo.dev',
    password: 'password123',
    role: 'founder',
    headline: 'Co-founder & CEO',
    location: 'Bengaluru, India',
    bio: 'Building developer tools for climate-tech teams.',
  });

  const founder2 = await User.create({
    name: 'Marcus Lee',
    email: 'marcus@demo.dev',
    password: 'password123',
    role: 'founder',
    headline: 'Co-founder & CTO',
    location: 'San Francisco, CA',
  });

  const investorUser = await User.create({
    name: 'Priya Nathan',
    email: 'priya@demo.dev',
    password: 'password123',
    role: 'investor',
    headline: 'Partner at Northstar Ventures',
    location: 'New York, NY',
  });

  const jobseeker = await User.create({
    name: 'Diego Fernandez',
    email: 'diego@demo.dev',
    password: 'password123',
    role: 'jobseeker',
    headline: 'Full-stack engineer',
    location: 'Remote',
    skills: ['React', 'Node.js', 'MongoDB'],
  });

  console.log('Creating investors...');
  const northstar = await Investor.create({
    user: investorUser._id,
    firmName: 'Northstar Ventures',
    type: 'vc-firm',
    description: 'Early-stage fund backing climate and dev-tools founders.',
    location: 'New York, NY',
    checkSizeMin: 250000,
    checkSizeMax: 3000000,
    preferredStages: ['pre-seed', 'seed', 'series-a'],
    industries: ['Climate Tech', 'Developer Tools', 'AI'],
    investmentsCount: 0,
  });
  investorUser.investorProfile = northstar._id;
  await investorUser.save();

  const angelCollective = await Investor.create({
    firmName: 'Angel Collective',
    type: 'angel',
    description: 'A syndicate of operator-angels writing first checks.',
    location: 'Remote',
    checkSizeMin: 10000,
    checkSizeMax: 100000,
    preferredStages: ['idea', 'pre-seed'],
    industries: ['Fintech', 'Consumer', 'AI'],
    investmentsCount: 0,
  });

  console.log('Creating startups...');
  const startup1 = await Startup.create({
    name: 'GreenLoop',
    tagline: 'Carbon accounting infrastructure for engineering teams',
    description:
      'GreenLoop gives software teams real-time visibility into the carbon footprint of their cloud infrastructure, with automated reporting for compliance.',
    industry: ['Climate Tech', 'Developer Tools'],
    stage: 'seed',
    location: 'Bengaluru, India',
    remotePolicy: 'remote',
    foundedYear: 2024,
    teamSize: 8,
    owner: founder1._id,
    founders: [founder1._id],
    hiring: true,
    tags: ['climate', 'infra', 'b2b'],
  });
  founder1.startups.push(startup1._id);
  await founder1.save();

  const startup2 = await Startup.create({
    name: 'Ledgerly',
    tagline: 'Automated cap table and equity management for startups',
    description:
      'Ledgerly helps founders manage cap tables, run funding rounds, and stay 409A-compliant without spreadsheets.',
    industry: ['Fintech', 'Legal Tech'],
    stage: 'series-a',
    location: 'San Francisco, CA',
    remotePolicy: 'hybrid',
    foundedYear: 2022,
    teamSize: 24,
    owner: founder2._id,
    founders: [founder2._id],
    hiring: true,
    tags: ['fintech', 'saas', 'b2b'],
  });
  founder2.startups.push(startup2._id);
  await founder2.save();

  console.log('Creating funding rounds...');
  const round1 = await FundingRound.create({
    startup: startup1._id,
    roundType: 'seed',
    amount: 1500000,
    announcedDate: new Date('2025-03-10'),
    investors: [northstar._id, angelCollective._id],
    leadInvestor: northstar._id,
    valuation: 9000000,
  });
  startup1.fundingRounds.push(round1._id);
  startup1.totalRaised = 1500000;
  await startup1.save();

  const round2 = await FundingRound.create({
    startup: startup2._id,
    roundType: 'series-a',
    amount: 8000000,
    announcedDate: new Date('2025-11-02'),
    investors: [northstar._id],
    leadInvestor: northstar._id,
    valuation: 40000000,
  });
  startup2.fundingRounds.push(round2._id);
  startup2.totalRaised = 8000000;
  await startup2.save();

  await Investor.updateMany(
    { _id: { $in: [northstar._id, angelCollective._id] } },
    { $addToSet: { portfolio: startup1._id } }
  );
  await Investor.updateOne({ _id: northstar._id }, { $addToSet: { portfolio: startup2._id } });
  await Investor.updateMany({ _id: { $in: [northstar._id, angelCollective._id] } }, { $inc: { investmentsCount: 1 } });

  console.log('Creating jobs...');
  await Job.create({
    startup: startup1._id,
    title: 'Founding Backend Engineer',
    description: 'Own our carbon-data ingestion pipeline end to end.',
    location: 'Remote',
    remotePolicy: 'remote',
    employmentType: 'full-time',
    salaryMin: 110000,
    salaryMax: 150000,
    equityMin: 0.1,
    equityMax: 0.5,
    tags: ['Node.js', 'MongoDB', 'AWS'],
    postedBy: founder1._id,
  });

  await Job.create({
    startup: startup2._id,
    title: 'Product Designer',
    description: 'Design the next generation of our cap table experience.',
    location: 'San Francisco, CA',
    remotePolicy: 'hybrid',
    employmentType: 'full-time',
    salaryMin: 120000,
    salaryMax: 160000,
    tags: ['Figma', 'Design Systems'],
    postedBy: founder2._id,
  });

  console.log('Seed complete. Demo login: asha@demo.dev / password123');
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
