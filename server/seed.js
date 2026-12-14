import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from './models/User.js';
import Issue from './models/Issue.js';

const DEMO_USERS = [
  {
    name: 'Citizen Demo',
    email: 'citizen@wardpulse.blr',
    password: 'Demo@123',
    role: 'citizen',
    ward: 'Indiranagar',
  },
  {
    name: 'Ward Official One',
    email: 'official@wardpulse.blr',
    password: 'Demo@123',
    role: 'official',
    ward: 'Koramangala',
  },
  {
    name: 'Ward Official Two',
    email: 'official2@wardpulse.blr',
    password: 'Demo@123',
    role: 'official',
    ward: 'Whitefield',
  },
  {
    name: 'Admin User',
    email: 'admin@wardpulse.blr',
    password: 'Demo@123',
    role: 'admin',
    ward: 'Central HQ',
  },
];

const DEMO_ISSUES = [
  {
    title: 'Large pothole on 8th Main Road damaging vehicles',
    description:
      'A large pothole near the BDA complex junction is causing frequent two-wheeler accidents and vehicle damage.',
    category: 'Potholes',
    ward: 'Koramangala',
    landmark: 'Near BDA Complex, 8th Main Road',
    severity: 'High',
    status: 'Open',
  },
  {
    title: 'Garbage blackspots piled up near 100 Feet Road',
    description:
      'Uncollected garbage has accumulated for over a week near the bus stop, attracting stray dogs and creating a health hazard.',
    category: 'Garbage Blackspot',
    ward: 'Indiranagar',
    landmark: 'Bus stop near 100 Feet Road',
    severity: 'Medium',
    status: 'In Progress',
  },
  {
    title: 'Water supply disruption in Whitefield',
    description:
      'No water supply for three days in several apartments. BWSSB tankers not reaching the area.',
    category: 'Water Supply',
    ward: 'Whitefield',
    landmark: 'Whitefield Main Road apartments',
    severity: 'High',
    status: 'Resolved',
  },
  {
    title: 'Streetlights not working near Yelahanka lake',
    description:
      'Streetlights along the lake walking track have been non-functional for two weeks, making evenings unsafe.',
    category: 'Streetlights',
    ward: 'Yelahanka',
    landmark: 'Yelahanka Lake walking track',
    severity: 'Low',
    status: 'Open',
  },
  {
    title: 'Lake pollution from sewage inflow',
    description:
      'Visible sewage inflow and foam on the lake surface. Dead fish reported near the outlet.',
    category: 'Lake Pollution',
    ward: 'Bellandur',
    landmark: 'Bellandur Lake outlet area',
    severity: 'High',
    status: 'In Progress',
  },
  {
    title: 'Potholes on Jayanagar 4th Block',
    description:
      'Multiple potholes on 4th Block main road causing traffic slowdowns and vehicle damage.',
    category: 'Potholes',
    ward: 'Jayanagar',
    landmark: 'Jayanagar 4th Block main road',
    severity: 'Medium',
    status: 'Open',
  },
  {
    title: 'Garbage not collected in Malleswaram',
    description:
      'Garbage piles at the market corner have not been cleared despite repeated complaints.',
    category: 'Garbage Blackspot',
    ward: 'Malleswaram',
    landmark: 'Malleswaram market corner',
    severity: 'Medium',
    status: 'Resolved',
  },
  {
    title: 'Water logging in HSR Layout after rains',
    description:
      'Stormwater drain choked, causing water logging on Sector 7 main road for hours after rain.',
    category: 'Water Supply',
    ward: 'HSR Layout',
    landmark: 'Sector 7 main road drain',
    severity: 'Medium',
    status: 'Open',
  },
];

const connectDb = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected for seeding');
};

const upsertDemoUsers = async () => {
  for (const demo of DEMO_USERS) {
    let user = await User.findOne({ email: demo.email });
    if (user) {
      user.name = demo.name;
      user.role = demo.role;
      user.ward = demo.ward;
      user.passwordHash = demo.password; // pre('save') hashes it
      await user.save();
      console.log(`Updated demo user: ${demo.email} (${demo.role})`);
    } else {
      user = await User.create({
        name: demo.name,
        email: demo.email,
        passwordHash: demo.password,
        role: demo.role,
        ward: demo.ward,
      });
      console.log(`Created demo user: ${demo.email} (${demo.role})`);
    }
  }
};

const seedIssues = async (citizen, official1, official2) => {
  const existingCount = await Issue.countDocuments();
  if (existingCount > 0) {
    console.log(`Issues collection already has ${existingCount} docs — skipping seed`);
    return;
  }

  const reports = [
    { ...DEMO_ISSUES[0], reportedBy: citizen._id },
    {
      ...DEMO_ISSUES[1],
      reportedBy: citizen._id,
      assignedTo: official1._id,
      status: 'In Progress',
      statusHistory: [
        { status: 'Open', note: 'Issue reported', updatedBy: citizen._id },
        { status: 'In Progress', note: 'Assigned to ward official', updatedBy: official1._id },
      ],
    },
    { ...DEMO_ISSUES[2], reportedBy: citizen._id, assignedTo: official2._id },
    { ...DEMO_ISSUES[3], reportedBy: citizen._id },
    {
      ...DEMO_ISSUES[4],
      reportedBy: citizen._id,
      assignedTo: official1._id,
      status: 'In Progress',
      statusHistory: [
        { status: 'Open', note: 'Issue reported', updatedBy: citizen._id },
        { status: 'In Progress', note: 'Assigned for cleanup', updatedBy: official1._id },
      ],
    },
    { ...DEMO_ISSUES[5], reportedBy: citizen._id },
    { ...DEMO_ISSUES[6], reportedBy: citizen._id, assignedTo: official2._id },
    { ...DEMO_ISSUES[7], reportedBy: citizen._id },
  ];

  const created = await Issue.create(reports);
  console.log(`Seeded ${created.length} demo issues`);
  return created;
};

const run = async () => {
  try {
    await connectDb();
    await upsertDemoUsers();

    const citizen = await User.findOne({ email: 'citizen@wardpulse.blr' });
    const official1 = await User.findOne({ email: 'official@wardpulse.blr' });
    const official2 = await User.findOne({ email: 'official2@wardpulse.blr' });

    await seedIssues(citizen, official1, official2);

    console.log('Seed complete');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

run();
