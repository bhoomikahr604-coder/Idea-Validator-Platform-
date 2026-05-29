require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_DIR = path.resolve(__dirname, '..', 'Frontend');
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ideaValidator';

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.static(FRONTEND_DIR));

const ideaSchema = new mongoose.Schema({
  id: Number,
  title: String,
  category: String,
  description: String,
  audience: String,
  targetAudience: String,
  score: Number,
  demand: Number,
  innovation: Number,
  competition: Number,
  date: { type: String, default: () => new Date().toLocaleDateString() }
});

const Idea = mongoose.model('Idea', ideaSchema);

let useDatabase = false;
let memoryIdeas = [];

mongoose.connect(MONGODB_URI)
  .then(() => {
    useDatabase = true;
    console.log(`Successfully connected to MongoDB at ${MONGODB_URI}`);
  })
  .catch((err) => {
    console.error('MongoDB unavailable, using in-memory storage for localhost.');
    console.error(err.message);
  });

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function calculateScores(title, description, category, audience) {
  const text = `${title} ${description} ${audience}`.toLowerCase();
  let demand = 65;
  let competition = 55;
  let innovation = 70;
  let feasibility = 68;
  let scalability = 66;

  if (text.includes('ai') || text.includes('machine learning')) {
    innovation += 15;
    scalability += 6;
  }
  if (text.includes('sustainable') || text.includes('green')) {
    demand += 12;
    innovation += 4;
  }
  if (text.includes('marketplace') || text.includes('platform')) {
    scalability += 8;
    competition += 5;
  }
  if (text.includes('automation') || text.includes('workflow')) {
    feasibility += 6;
  }
  if (category === 'Technology') {
    demand += 5;
    competition += 8;
    innovation += 5;
  }
  if (category === 'Health') {
    demand += 10;
    feasibility -= 2;
  }
  if (category === 'Finance') {
    demand += 6;
    competition += 6;
  }
  if (category === 'E-commerce') {
    demand += 8;
    competition += 10;
  }
  if (audience.toLowerCase().includes('small business')) {
    demand += 8;
    feasibility += 4;
  }

  demand = Math.min(98, Math.max(35, Math.round(demand)));
  competition = Math.min(92, Math.max(25, Math.round(competition)));
  innovation = Math.min(99, Math.max(40, Math.round(innovation)));
  feasibility = Math.min(95, Math.max(35, Math.round(feasibility)));
  scalability = Math.min(95, Math.max(35, Math.round(scalability)));

  const competitionAdvantage = 100 - competition;
  const overallScore = Math.min(
    99,
    Math.max(
      20,
      Math.round((demand * 0.32) + (innovation * 0.28) + (competitionAdvantage * 0.2) + (feasibility * 0.1) + (scalability * 0.1))
    )
  );

  const strengths = [];
  const weaknesses = [];
  const suggestions = [];
  const riskFactors = [];

  if (demand >= 75) strengths.push('Strong market demand potential');
  else weaknesses.push('Demand signal is moderate and needs external validation');

  if (competition <= 50) strengths.push('Competition pressure is manageable');
  else weaknesses.push('Crowded market requires sharper differentiation');

  if (innovation >= 78) strengths.push('Concept shows above-average innovation');
  else weaknesses.push('Innovation is limited compared with similar concepts');

  if (feasibility >= 72) strengths.push('Execution path looks realistic for an MVP');
  else riskFactors.push('Execution may require more technical or operational effort');

  if (scalability >= 72) strengths.push('Business model can scale beyond an initial niche');
  else suggestions.push('Clarify expansion path after the first customer segment');

  if (weaknesses.some((item) => item.includes('Demand'))) {
    suggestions.push('Run customer interviews or pre-orders before building');
  }
  if (weaknesses.some((item) => item.includes('differentiation'))) {
    suggestions.push('Define a narrower audience and a clearer unique value proposition');
  }
  if (weaknesses.some((item) => item.includes('Innovation'))) {
    suggestions.push('Add one standout feature, workflow, or technology advantage');
  }
  if (suggestions.length === 0) {
    suggestions.push('Build a lightweight MVP and validate with early adopters');
  }
  if (!riskFactors.length) {
    riskFactors.push('Standard early-stage adoption and execution risk');
  }

  const recommendation = overallScore >= 75
    ? 'Promising idea. Proceed to MVP scoping and customer validation.'
    : '';

  return {
    overallScore,
    scores: {
      marketDemand: demand,
      competition,
      innovation,
      feasibility,
      scalability
    },
    strengths,
    weaknesses,
    suggestions,
    riskFactors,
    marketInsights: `Current signals suggest ${category || 'this category'} has ${demand >= 70 ? 'healthy' : 'uncertain'} demand, while competition remains ${competition >= 60 ? 'intense' : 'workable'} for a focused entrant.`,
    recommendation,
    confidence: 82
  };
}

async function listIdeas() {
  if (useDatabase) {
    return Idea.find().sort({ _id: -1 }).lean();
  }
  return [...memoryIdeas].sort((a, b) => b.id - a.id);
}

async function createIdea(payload) {
  if (useDatabase) {
    const idea = new Idea(payload);
    const saved = await idea.save();
    return saved.toObject();
  }
  const saved = { ...payload };
  memoryIdeas.unshift(saved);
  return saved;
}

async function deleteIdea(id) {
  if (useDatabase) {
    return Idea.findOneAndDelete({ id });
  }
  const index = memoryIdeas.findIndex((idea) => idea.id === id);
  if (index === -1) return null;
  const [removed] = memoryIdeas.splice(index, 1);
  return removed;
}

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: useDatabase && mongoose.connection.readyState === 1 ? 'Connected' : 'Memory fallback',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.get('/api/validations', async (req, res) => {
  try {
    const ideas = await listIdeas();
    res.json(ideas);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/validations', async (req, res) => {
  try {
    const title = normalizeText(req.body.title);
    const description = normalizeText(req.body.description);
    const category = normalizeText(req.body.category);
    const audience = normalizeText(req.body.targetAudience || req.body.audience);

    if (!title) {
      return res.status(400).json({ message: 'Title is required.' });
    }

    const id = Number(req.body.id) || Date.now();
    const date = req.body.date || new Date().toLocaleDateString();

    let storedIdea;
    let validationResult;

    if (typeof req.body.score === 'number' && typeof req.body.demand === 'number') {
      storedIdea = await createIdea({
        id,
        date,
        title,
        category,
        description,
        audience,
        targetAudience: audience,
        score: req.body.score,
        demand: req.body.demand,
        innovation: req.body.innovation,
        competition: req.body.competition
      });
    } else {
      validationResult = calculateScores(title, description, category, audience);
      storedIdea = await createIdea({
        id,
        date,
        title,
        category,
        description,
        audience,
        targetAudience: audience,
        score: validationResult.overallScore,
        demand: validationResult.scores.marketDemand,
        innovation: validationResult.scores.innovation,
        competition: validationResult.scores.competition
      });
    }

    res.status(201).json({
      success: true,
      data: {
        idea: storedIdea,
        validationResult: validationResult || {
          overallScore: storedIdea.score,
          scores: {
            marketDemand: storedIdea.demand,
            competition: storedIdea.competition,
            innovation: storedIdea.innovation,
            feasibility: 70,
            scalability: 65
          },
          strengths: [],
          weaknesses: [],
          suggestions: [],
          riskFactors: ['Standard early-stage adoption and execution risk'],
          marketInsights: 'Validation saved successfully.',
          recommendation: 'Validation recorded successfully.',
          confidence: 80
        }
      }
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.delete('/api/validations/:id', async (req, res) => {
  try {
    const result = await deleteIdea(Number(req.params.id));
    if (!result) {
      return res.status(404).json({ message: `Idea with ID ${req.params.id} not found` });
    }
    res.json({ message: 'Idea deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
