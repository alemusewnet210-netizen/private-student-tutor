require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Student = require('./models/Student');
const Tutor = require('./models/Tutor');
const TrainingCenter = require('./models/TrainingCenter');
const Admin = require('./models/Admin');
const Listing = require('./models/Listing');
const Booking = require('./models/Booking');
const ContactInquiry = require('./models/ContactInquiry');
const Conversation = require('./models/Conversation');
const Review = require('./models/Review');

const actorModels = { student: Student, tutor: Tutor, center: TrainingCenter, admin: Admin };
const app = express();
const allowedClientOrigins = new Set((process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((origin) => origin.trim()));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedClientOrigins.has(origin)) return callback(null, true);
    try {
      const { hostname, protocol } = new URL(origin);
      const isLocalDevelopmentOrigin = process.env.NODE_ENV !== 'production'
        && protocol === 'http:'
        && ['localhost', '127.0.0.1'].includes(hostname);
      return callback(null, isLocalDevelopmentOrigin);
    } catch {
      return callback(null, false);
    }
  },
}));
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/scholarbridge';
const MONGO_DB_NAME = process.env.MONGO_DB_NAME || 'student-tutor_db';
const JWT_SECRET = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'scholarbridge_dev_secret_key');
const contactTopics = ['finding_learning', 'provider_profile', 'account_help', 'other'];

if (!JWT_SECRET) throw new Error('JWT_SECRET must be set in production.');

function splitList(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  return String(value || '').split(',').map((item) => item.trim()).filter(Boolean);
}

function publicActor(actor, role) {
  const data = actor.toObject();
  delete data.passwordHash;
  return { ...data, id: String(data._id), role };
}

function publicContactInquiry(inquiry) {
  const data = inquiry.toObject();
  return { ...data, id: String(data._id) };
}

function publicConversation(conversation, viewerEmail) {
  const data = conversation.toObject();
  delete data.providerEmail;
  delete data.studentEmail;
  return {
    ...data,
    id: String(data._id),
    listingId: String(data.listingId),
    messages: data.messages.map((message) => ({
      id: String(message._id),
      senderName: message.senderName,
      body: message.body,
      createdAt: message.createdAt,
      isMine: message.senderEmail === viewerEmail,
    })),
  };
}

function publicReview(review) {
  const data = review.toObject();
  delete data.providerEmail;
  delete data.studentEmail;
  return { ...data, id: String(data._id), bookingId: String(data.bookingId), listingId: String(data.listingId) };
}

async function findActorById(id, role) {
  const Model = actorModels[role];
  return Model ? Model.findById(id) : null;
}

async function findActorByEmail(email, role) {
  const models = role && actorModels[role] ? [[role, actorModels[role]]] : Object.entries(actorModels);
  for (const [actorRole, Model] of models) {
    const actor = await Model.findOne({ email: email.toLowerCase() });
    if (actor) return { actor, role: actorRole };
  }
  return null;
}

async function restoreBookingSeat(listingId) {
  const listing = await Listing.findById(listingId);
  if (!listing) return;
  listing.seatsAvailable = Math.min(listing.seatsTotal, listing.seatsAvailable + 1);
  await listing.save();
}

function actorProfile(role, body) {
  if (role === 'student') {
    return {
      phone: body.phone,
      city: body.city,
      gradeLevel: body.gradeLevel,
      subjectsInterested: splitList(body.subjectsInterested),
      learningMode: body.learningMode,
      learningGoals: body.learningGoals,
    };
  }
  if (role === 'tutor') {
    return {
      phone: body.phone,
      city: body.city,
      bio: body.bio,
      subjects: splitList(body.subjects),
      qualifications: splitList(body.qualifications),
      experienceYears: body.experienceYears,
      hourlyRate: body.hourlyRate,
      learningModes: splitList(body.learningModes),
      availability: splitList(body.availability),
    };
  }
  if (role === 'center') {
    return {
      phone: body.phone,
      city: body.city,
      address: body.address,
      description: body.description,
      accreditation: body.accreditation,
      programs: Array.isArray(body.programs) ? body.programs : [],
      instructors: splitList(body.instructors),
    };
  }
  return {};
}

async function seedActor(Model, role, data) {
  let actor = await Model.findOne({ email: data.email });
  if (actor) return actor;
  if ((await Model.countDocuments()) === 0) {
    actor = await Model.create(data);
    console.log(`Seeded ${role} example in ${Model.collection.collectionName}`);
  }
  return actor || Model.findOne();
}

function requireAuth(allowedRoles = []) {
  return (req, res, next) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ message: 'Missing authentication token.' });
    }
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      if (allowedRoles.length > 0 && !allowedRoles.includes(payload.role)) {
        return res.status(403).json({ message: 'Access denied for this role.' });
      }
      req.user = payload;
      next();
    } catch {
      return res.status(401).json({ message: 'Invalid or expired token.' });
    }
  };
}

async function seedDefaultData() {
  const passwordHash = await bcrypt.hash('Password123!', 10);
  const student = await seedActor(Student, 'student', {
    name: 'Abebe Kebede',
    email: 'student@scholarbridge.edu',
    passwordHash,
    gradeLevel: 'Grade 11',
    subjectsInterested: ['Mathematics', 'Physics'],
    learningMode: 'hybrid',
    city: 'Addis Ababa',
    isVerified: true,
  });
  const tutor = await seedActor(Tutor, 'tutor', {
    name: 'Dr. Hanna Tesfaye',
    email: 'tutor@scholarbridge.edu',
    passwordHash,
    bio: 'Experienced mathematics and physics tutor.',
    subjects: ['Mathematics', 'Physics'],
    qualifications: ['MSc Applied Mathematics'],
    experienceYears: 8,
    hourlyRate: 25,
    learningModes: ['online', 'in-person'],
    availability: ['Weekday afternoons'],
    city: 'Addis Ababa',
    rating: 4.9,
    isVerified: true,
  });
  const center = await seedActor(TrainingCenter, 'center', {
    name: 'Addis STEM Academy',
    email: 'center@scholarbridge.edu',
    passwordHash,
    phone: '+251911000001',
    city: 'Addis Ababa',
    address: 'Bole, Addis Ababa',
    description: 'Practical technology and science training.',
    accreditation: 'Accreditation review pending',
    programs: [
      { title: 'Python and Web Development', subject: 'Computer Science', fee: 120, capacity: 20, enrolled: 6 },
    ],
    instructors: ['Dr. Hanna Tesfaye'],
    rating: 4.8,
    isVerified: true,
  });
  await seedActor(Admin, 'admin', {
    name: 'System Admin',
    email: 'admin@scholarbridge.edu',
    passwordHash,
    accessLevel: 'superadmin',
    isVerified: true,
  });

  if ((await Listing.countDocuments()) === 0) {
    await Listing.insertMany([
      {
        ownerEmail: tutor.email,
        providerName: tutor.name,
        providerType: 'tutor',
        title: '1-on-1 Calculus & Physics Mastery',
        subjects: ['Mathematics', 'Physics'],
        mode: 'hybrid',
        city: 'Addis Ababa',
        price: 25,
        rating: 4.9,
        seatsTotal: 5,
        seatsAvailable: 5,
        kycStatus: 'approved',
      },
      {
        ownerEmail: center.email,
        providerName: center.name,
        providerType: 'center',
        title: 'Full-Stack Web & Python Bootcamp Cohort',
        subjects: ['Computer Science', 'Python', 'React'],
        mode: 'in-person',
        city: 'Bole, Addis Ababa',
        price: 120,
        rating: 4.8,
        seatsTotal: 20,
        seatsAvailable: 14,
        kycStatus: 'approved',
      },
      {
        ownerEmail: tutor.email,
        providerName: tutor.name,
        providerType: 'tutor',
        title: 'Organic Chemistry Exam Prep',
        subjects: ['Chemistry', 'Biology'],
        mode: 'online',
        city: 'Remote',
        price: 18,
        rating: 4.7,
        seatsTotal: 3,
        seatsAvailable: 3,
        kycStatus: 'pending',
      },
    ]);
    console.log('Seeded sample tutor & training center listings in MongoDB');
  }
}

mongoose
  .connect(MONGO_URI, { dbName: MONGO_DB_NAME })
  .then(async () => {
    console.log('MongoDB connected successfully');
    if (process.env.NODE_ENV !== 'production') await seedDefaultData();
  })
  .catch((err) => console.error('MongoDB connection error:', err.message));

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    database: MONGO_DB_NAME,
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.post('/api/contact', async (req, res) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const topic = req.body.topic;
    const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
    if (!name || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return res.status(400).json({ message: 'Enter a valid name and email address.' });
    }
    if (!contactTopics.includes(topic)) {
      return res.status(400).json({ message: 'Choose a valid inquiry topic.' });
    }
    if (!message || message.length > 4000) {
      return res.status(400).json({ message: 'Write a message up to 4,000 characters.' });
    }
    const inquiry = await ContactInquiry.create({ name, email, topic, message });
    return res.status(201).json(publicContactInquiry(inquiry));
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.get('/api/contact/inquiries', requireAuth(['admin']), async (req, res) => {
  try {
    const inquiries = await ContactInquiry.find().sort({ createdAt: -1 });
    res.json(inquiries.map(publicContactInquiry));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.patch('/api/contact/inquiries/:id/status', requireAuth(['admin']), async (req, res) => {
  try {
    if (!['open', 'resolved'].includes(req.body.status)) {
      return res.status(400).json({ message: 'Status must be open or resolved.' });
    }
    const inquiry = await ContactInquiry.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!inquiry) return res.status(404).json({ message: 'Contact inquiry not found.' });
    return res.json(publicContactInquiry(inquiry));
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

app.get('/api/conversations', requireAuth(['student', 'tutor', 'center']), async (req, res) => {
  try {
    const actor = await findActorById(req.user.id, req.user.role);
    if (!actor) return res.status(404).json({ message: 'Account not found.' });
    const filter = req.user.role === 'student'
      ? { studentEmail: actor.email }
      : { providerEmail: actor.email };
    const conversations = await Conversation.find(filter).sort({ updatedAt: -1 });
    res.json(conversations.map((conversation) => publicConversation(conversation, actor.email)));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/conversations', requireAuth(['student', 'tutor', 'center']), async (req, res) => {
  try {
    const actor = await findActorById(req.user.id, req.user.role);
    if (!actor) return res.status(404).json({ message: 'Account not found.' });
    const body = typeof req.body.body === 'string' ? req.body.body.trim() : '';
    if (!body || body.length > 2000) {
      return res.status(400).json({ message: 'Write a message up to 2,000 characters.' });
    }

    let conversation;
    if (req.user.role === 'student') {
      if (!req.body.listingId) return res.status(400).json({ message: 'Choose a listing to start the conversation.' });
      const listing = await Listing.findOne({ _id: req.body.listingId, kycStatus: 'approved' });
      if (!listing) return res.status(404).json({ message: 'Approved listing not found.' });
      if (listing.ownerEmail === actor.email) return res.status(403).json({ message: 'You cannot message your own listing.' });
      conversation = await Conversation.findOne({ listingId: listing._id, studentEmail: actor.email });
      if (!conversation) {
        conversation = new Conversation({
          listingId: listing._id,
          listingTitle: listing.title,
          providerEmail: listing.ownerEmail,
          providerName: listing.providerName,
          providerRole: listing.providerType,
          studentEmail: actor.email,
          studentName: actor.name,
          messages: [],
        });
      }
    } else if (req.body.bookingId) {
      const booking = await Booking.findOne({
        _id: req.body.bookingId,
        providerEmail: actor.email,
        status: { $in: ['pending', 'accepted', 'completed'] },
      });
      if (!booking) return res.status(404).json({ message: 'Active booking not found.' });
      const listing = await Listing.findById(booking.listingId);
      if (!listing || listing.providerType !== req.user.role) {
        return res.status(403).json({ message: 'You cannot message this learner.' });
      }
      conversation = await Conversation.findOne({ listingId: booking.listingId, studentEmail: booking.studentEmail });
      if (!conversation) {
        conversation = new Conversation({
          listingId: booking.listingId,
          listingTitle: booking.listingTitle,
          providerEmail: actor.email,
          providerName: actor.name,
          providerRole: req.user.role,
          studentEmail: booking.studentEmail,
          studentName: booking.studentName,
          messages: [],
        });
      }
    } else {
      if (!req.body.conversationId) return res.status(400).json({ message: 'Choose a conversation or active booking to reply to.' });
      conversation = await Conversation.findById(req.body.conversationId);
      if (!conversation) return res.status(404).json({ message: 'Conversation not found.' });
      if (conversation.providerEmail !== actor.email || conversation.providerRole !== req.user.role) {
        return res.status(403).json({ message: 'You cannot reply to this conversation.' });
      }
    }

    conversation.messages.push({ senderEmail: actor.email, senderName: actor.name, body });
    conversation.updatedAt = new Date();
    await conversation.save();
    return res.status(201).json(publicConversation(conversation, actor.email));
  } catch (err) {
    const status = err.code === 11000 ? 409 : ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500;
    return res.status(status).json({ message: err.message });
  }
});

app.get('/api/reviews', requireAuth(['student', 'tutor', 'center']), async (req, res) => {
  try {
    const actor = await findActorById(req.user.id, req.user.role);
    if (!actor) return res.status(404).json({ message: 'Account not found.' });
    const filter = req.user.role === 'student'
      ? { studentEmail: actor.email }
      : { providerEmail: actor.email };
    const reviews = await Review.find(filter).sort({ createdAt: -1 });
    res.json(reviews.map(publicReview));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/reviews', requireAuth(['student']), async (req, res) => {
  try {
    const student = await findActorById(req.user.id, req.user.role);
    if (!student) return res.status(404).json({ message: 'Student account not found.' });
    const rating = Number(req.body.rating);
    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !text || text.length > 1500) {
      return res.status(400).json({ message: 'Choose a 1–5 star rating and write a review up to 1,500 characters.' });
    }
    const booking = await Booking.findOne({ _id: req.body.bookingId, studentEmail: student.email });
    if (!booking) return res.status(404).json({ message: 'Your booking was not found.' });
    if (booking.status !== 'completed') {
      return res.status(409).json({ message: 'You can review a booking after it is completed.' });
    }
    const review = await Review.create({
      bookingId: booking._id,
      listingId: booking.listingId,
      providerEmail: booking.providerEmail,
      providerName: booking.providerName,
      studentEmail: student.email,
      studentName: student.name,
      listingTitle: booking.listingTitle,
      rating,
      text,
    });
    const average = await Review.aggregate([
      { $match: { listingId: booking.listingId } },
      { $group: { _id: '$listingId', rating: { $avg: '$rating' } } },
    ]);
    if (average.length) {
      await Listing.updateOne({ _id: booking.listingId }, { $set: { rating: Math.round(average[0].rating * 10) / 10 } });
    }
    return res.status(201).json(publicReview(review));
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'A review has already been submitted for this booking.' });
    return res.status(['ValidationError', 'CastError'].includes(err.name) ? 400 : 500).json({ message: err.message });
  }
});

// ================= AUTH =================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (!['student', 'tutor', 'center'].includes(role)) {
      return res.status(400).json({ message: 'Choose student, tutor, or center to register.' });
    }
    const existing = await findActorByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'Email is already registered.' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const actor = await actorModels[role].create({
      name,
      email,
      passwordHash,
      ...actorProfile(role, req.body),
      isVerified: role === 'student',
    });
    const token = jwt.sign({ id: actor._id, role }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({
      token,
      user: publicActor(actor, role),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const result = await findActorByEmail(email || '', role);
    if (!result || !(await bcrypt.compare(password || '', result.actor.passwordHash))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const token = jwt.sign({ id: result.actor._id, role: result.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: publicActor(result.actor, result.role),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/actors/me', requireAuth(), async (req, res) => {
  try {
    const actor = await findActorById(req.user.id, req.user.role);
    if (!actor) return res.status(404).json({ message: 'Account not found.' });
    res.json(publicActor(actor, req.user.role));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.patch('/api/actors/me', requireAuth(), async (req, res) => {
  try {
    const actor = await findActorById(req.user.id, req.user.role);
    if (!actor) return res.status(404).json({ message: 'Account not found.' });
    const updates = actorProfile(req.user.role, req.body);
    for (const [field, value] of Object.entries(updates)) {
      if (value !== undefined) actor.set(field, value);
    }
    await actor.save();
    res.json(publicActor(actor, req.user.role));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.get('/api/actors', requireAuth(['admin']), async (req, res) => {
  try {
    const actors = await Promise.all(
      Object.entries(actorModels).map(async ([role, Model]) => {
        const records = await Model.find().sort({ createdAt: -1 });
        return records.map((actor) => publicActor(actor, role));
      })
    );
    res.json(actors.flat());
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.patch('/api/actors/:role/:id/status', requireAuth(['admin']), async (req, res) => {
  try {
    const Model = actorModels[req.params.role];
    if (!Model) return res.status(400).json({ message: 'Invalid account role.' });
    if (!['active', 'suspended'].includes(req.body.status)) {
      return res.status(400).json({ message: 'Status must be active or suspended.' });
    }
    if (req.params.id === req.user.id && req.body.status === 'suspended') {
      return res.status(400).json({ message: 'You cannot suspend your own account.' });
    }
    const actor = await Model.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!actor) return res.status(404).json({ message: 'Account not found.' });
    res.json(publicActor(actor, req.params.role));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================= LISTINGS (MATCHING SUPPLY) =================
app.get('/api/listings/admin', requireAuth(['admin']), async (req, res) => {
  try {
    const listings = await Listing.find().sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/listings/mine', requireAuth(['tutor', 'center']), async (req, res) => {
  try {
    const actor = await findActorById(req.user.id, req.user.role);
    if (!actor) return res.status(404).json({ message: 'Provider account not found.' });
    const listings = await Listing.find({ ownerEmail: actor.email }).sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/listings', async (req, res) => {
  try {
    const { q, type } = req.query;
    const filter = { kycStatus: 'approved' };
    if (type === 'tutor' || type === 'center') filter.providerType = type;
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { providerName: { $regex: q, $options: 'i' } },
        { subjects: { $regex: q, $options: 'i' } },
      ];
    }
    const listings = await Listing.find(filter)
      .select('_id providerName providerType title subjects mode city price rating kycStatus createdAt')
      .sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/listings', requireAuth(['tutor', 'center']), async (req, res) => {
  try {
    const user = await findActorById(req.user.id, req.user.role);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    const { title, subjects, mode, city, price, seatsTotal } = req.body;
    if (!title || price === undefined) {
      return res.status(400).json({ message: 'Title and price are required.' });
    }
    const seats = Math.max(1, Number(seatsTotal) || 1);
    const listing = await Listing.create({
      ownerEmail: user.email,
      providerName: user.name,
      providerType: req.user.role,
      title,
      subjects: Array.isArray(subjects)
        ? subjects
        : String(subjects || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
      mode: mode || 'hybrid',
      city: city || 'Addis Ababa',
      price: Number(price),
      seatsTotal: seats,
      seatsAvailable: seats,
      kycStatus: user.isVerified ? 'approved' : 'pending',
    });
    res.status(201).json(listing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.patch('/api/listings/:id', requireAuth(['tutor', 'center']), async (req, res) => {
  try {
    const actor = await findActorById(req.user.id, req.user.role);
    if (!actor) return res.status(404).json({ message: 'Provider account not found.' });
    const listing = await Listing.findOne({ _id: req.params.id, ownerEmail: actor.email });
    if (!listing) return res.status(404).json({ message: 'Your listing was not found.' });
    const { title, subjects, mode, city, price, seatsTotal } = req.body;
    if (title !== undefined) listing.title = title;
    if (subjects !== undefined) listing.subjects = splitList(subjects);
    if (mode !== undefined) listing.mode = mode;
    if (city !== undefined) listing.city = city;
    if (price !== undefined) listing.price = Number(price);
    if (seatsTotal !== undefined) {
      const newTotal = Number(seatsTotal);
      if (!Number.isInteger(newTotal) || newTotal < 1) {
        return res.status(400).json({ message: 'Capacity must be a positive whole number.' });
      }
      const reservedSeats = listing.seatsTotal - listing.seatsAvailable;
      if (newTotal < reservedSeats) {
        return res.status(400).json({ message: 'Capacity cannot be lower than existing bookings.' });
      }
      listing.seatsTotal = newTotal;
      listing.seatsAvailable = newTotal - reservedSeats;
    }
    await listing.save();
    res.json(listing);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.delete('/api/listings/:id', requireAuth(['tutor', 'center']), async (req, res) => {
  try {
    const actor = await findActorById(req.user.id, req.user.role);
    if (!actor) return res.status(404).json({ message: 'Provider account not found.' });
    const listing = await Listing.findOne({ _id: req.params.id, ownerEmail: actor.email });
    if (!listing) return res.status(404).json({ message: 'Your listing was not found.' });
    if (await Booking.exists({ listingId: listing._id })) {
      return res.status(409).json({ message: 'This listing has booking history and cannot be deleted.' });
    }
    await listing.deleteOne();
    res.json({ message: 'Listing deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.patch('/api/listings/:id/kyc', requireAuth(['admin']), async (req, res) => {
  try {
    const { kycStatus } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(kycStatus)) {
      return res.status(400).json({ message: 'Invalid KYC status.' });
    }
    const updated = await Listing.findByIdAndUpdate(
      req.params.id,
      { kycStatus },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'Listing not found.' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================= BOOKINGS & ESCROW =================
app.get('/api/bookings', requireAuth(), async (req, res) => {
  try {
    const user = await findActorById(req.user.id, req.user.role);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    let filter = {};
    if (req.user.role === 'student') filter = { studentEmail: user.email };
    else if (req.user.role === 'tutor' || req.user.role === 'center') filter = { providerEmail: user.email };

    const bookings = await Booking.find(filter).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/bookings', requireAuth(['student']), async (req, res) => {
  try {
    const student = await findActorById(req.user.id, req.user.role);
    if (!student) return res.status(404).json({ message: 'Student not found.' });

    const listing = await Listing.findOneAndUpdate(
      { _id: req.body.listingId, kycStatus: 'approved', seatsAvailable: { $gt: 0 } },
      { $inc: { seatsAvailable: -1 } },
      { new: true }
    );

    if (!listing) {
      return res.status(400).json({ message: 'Listing is unavailable or has no seats left.' });
    }

    const booking = await Booking.create({
      listingId: listing._id,
      listingTitle: listing.title,
      providerName: listing.providerName,
      providerEmail: listing.ownerEmail,
      studentName: student.name,
      studentEmail: student.email,
      amount: listing.price,
      status: 'pending',
      escrowStatus: 'held',
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.patch('/api/bookings/:id', requireAuth(), async (req, res) => {
  try {
    const user = await findActorById(req.user.id, req.user.role);
    const booking = await Booking.findById(req.params.id);
    if (!booking || !user) return res.status(404).json({ message: 'Booking not found.' });

    const { status, escrowStatus } = req.body;
    const previousStatus = booking.status;
    if (req.user.role === 'tutor' || req.user.role === 'center') {
      if (booking.providerEmail !== user.email) return res.status(403).json({ message: 'Forbidden' });
      const transitions = {
        pending: ['accepted', 'cancelled'],
        accepted: ['completed', 'cancelled'],
        completed: [],
        cancelled: [],
      };
      if (!transitions[booking.status]?.includes(status)) {
        return res.status(409).json({ message: 'This booking cannot move to the requested status.' });
      }
      if (booking.escrowStatus === 'disputed') {
        return res.status(409).json({ message: 'This booking is under dispute review.' });
      }
      booking.status = status;
    } else if (req.user.role === 'student') {
      if (booking.studentEmail !== user.email) return res.status(403).json({ message: 'Forbidden' });
      if (status || escrowStatus !== 'disputed') {
        return res.status(400).json({ message: 'Students may report an issue on a held booking.' });
      }
      if (!['accepted', 'completed'].includes(booking.status) || booking.escrowStatus !== 'held') {
        return res.status(409).json({ message: 'Only an active held booking can be reported.' });
      }
      booking.escrowStatus = 'disputed';
    } else if (req.user.role === 'admin') {
      if (status) {
        if (!['pending', 'accepted', 'completed', 'cancelled'].includes(status)) {
          return res.status(400).json({ message: 'Invalid booking status.' });
        }
        booking.status = status;
      }
      if (escrowStatus) {
        if (!['released', 'refunded'].includes(escrowStatus)) {
          return res.status(400).json({ message: 'Choose a release or refund resolution.' });
        }
        if (booking.escrowStatus !== 'disputed') {
          return res.status(409).json({ message: 'Only disputed bookings can be resolved.' });
        }
        booking.escrowStatus = escrowStatus;
        booking.status = escrowStatus === 'refunded' ? 'cancelled' : 'completed';
      }
    }

    await booking.save();
    if (previousStatus !== 'cancelled' && booking.status === 'cancelled') {
      await restoreBookingSeat(booking.listingId);
    }
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});