const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('../models/User');
const Resource = require('../models/Resource');
const BusinessIdea = require('../models/BusinessIdea');
const businessIdeasData = require('../data/businessIdeas');

const resourcesData = [
  { title: "How to Find Product Market Fit", type: "article", category: "Strategy", description: "Step-by-step framework for achieving product-market fit.", url: "https://a16z.com/product-market-fit-what-it-really-means/", readTime: "20 min", author: "Marc Andreessen", level: "Advanced" },
/*  */  { title: "Mastering Customer Discovery", type: "article", category: "Validation", description: "Learn how to conduct effective customer interviews to validate your problem-solution fit.", url: "https://steveblank.com/category/customer-development/", readTime: "10 min", author: "Steve Blank", level: "Beginner" },
  { title: "The Lean Startup Methodology", type: "article", category: "Methodology", description: "Complete guide to building MVPs and validating ideas quickly.", url: "https://hbr.org/2013/05/why-the-lean-start-up-changes-everything", readTime: "15 min", author: "Eric Ries", level: "Beginner" },
  { title: "sThe Mom Test: How to Talk to Customers", type: "article", category: "Validation", description: "Stop asking leading questions and get honest feedback from your users.", url: "https://www.momtestbook.com/", readTime: "12 min", author: "Rob Fitzpatrick", level: "Beginner" },
  { title: "Startup Metrics for Pirates (AARRR!)", type: "article", category: "Growth", description: "Understand the 5 key metrics every startup must track for growth.", url: "https://500hats.typepad.com/500blogs/2007/09/startup-metrics.html", readTime: "18 min", author: "Dave McClure", level: "Intermediate" },
  { title: "How to Validate Your SaaS Idea", type: "video", category: "SaaS", description: "Step-by-step video guide for SaaS idea validation.", url: "#", duration: "32 min", author: "Rob Walling", level: "Intermediate" },
  { title: "Business Model Canvas Tool", type: "tool", category: "Planning", description: "Interactive tool for mapping out business models.", url: "#", rating: "4.8", users: "10k+" },
  { title: "Typeform Survey Tool", type: "tool", category: "Research", description: "Gather customer feedback with beautiful surveys.", url: "https://www.typeform.com/", rating: "4.7", users: "50k+" },
  { title: "Mixpanel Analytics", type: "tool", category: "Analytics", description: "Track user behavior and optimize conversion.", url: "https://mixpanel.com/", rating: "4.9", users: "20k+" },
  { title: "Pitch Deck Template", type: "template", category: "Funding", description: "Professional pitch deck template for investors.", url: "#", downloads: "8.1k", format: "PPT" },
  { title: "Value Proposition Canvas", type: "template", category: "Strategy", description: "Visualize and analyze the fit between your product's value proposition and customer jobs, pains, and gains.", url: "https://www.strategyzer.com/", downloads: "12k", format: "PDF" },
  { title: "SaaS Financial Model", type: "template", category: "Finance", description: "Advanced model to track MRR, churn, LTV/CAC ratios, and burn rate for recurring revenue businesses.", url: "#", downloads: "5k", format: "XLSX" },
  { title: "Startup Financial Modeling", type: "course", category: "Finance", description: "Master the mechanics of startup finance. Covers bottom-up revenue models, OpEx projections, and break-even analysis for technical founders.", url: "#", duration: "6 hours", level: "Intermediate" },
  { title: "YC Startup School", type: "course", category: "General", description: "The definitive curriculum for early-stage founders. Learn the fundamentals of product-market fit and the mechanics of rapid iteration from YC partners.", url: "https://www.startupschool.org/", duration: "10 weeks", level: "Beginner" },
  { title: "Product-Led Growth", type: "course", category: "Product", description: "Engineer growth loops directly into your codebase. Focus on self-service onboarding and data-driven conversion strategies.", url: "#", duration: "4 hours", level: "Intermediate" },
  { title: "Zero to One", type: "ebook", category: "Strategy", description: "Peter Thiel's classic on building breakthrough startups.", url: "https://www.goodreads.com/book/show/18050143-zero-to-one", pages: "210", author: "Peter Thiel", downloads: "15k" },
  { title: "Lean Analytics", type: "ebook", category: "Data", description: "Using data to build a faster startup.", url: "#", pages: "440", author: "Alistair Croll", downloads: "9k" },
  { title: "The Hard Thing About Hard Things", type: "ebook", category: "Management", description: "Advice on building a business when things get tough.", url: "#", pages: "304", author: "Ben Horowitz", downloads: "18k" },
  { title: "Minimum Viable Product (MVP) Explained", type: "video", category: "Methodology", description: "Understanding the core concept of MVP and how to build one effectively.", url: "#", duration: "15 min", author: "Eric Ries", level: "Beginner" },
  { title: "The Art of the Pitch", type: "video", category: "Funding", description: "Master the techniques of pitching your validated idea to investors.", url: "#", duration: "25 min", author: "Guy Kawasaki", level: "Intermediate" },
  { title: "Customer Development Deep Dive", type: "video", category: "Strategy", description: "A comprehensive look into the customer development process.", url: "#", duration: "45 min", author: "Steve Blank", level: "Advanced" },
  { title: "Validate your Startup Idea", type: "article", category: "Validation", description: "How to test your hypothesis before building.", url: "https://leanstack.com/books/runninglean", readTime: "15 min", author: "Ash Maurya", level: "Beginner" },
  { title: "Blue Ocean Strategy", type: "article", category: "Strategy", description: "Creating uncontested market space and making the competition irrelevant.", url: "https://www.blueoceanstrategy.com/", readTime: "25 min", author: "W. Chan Kim", level: "Intermediate" },
  { title: "Hooked: How to Build Habit-Forming Products", type: "article", category: "Product", description: "Understanding the Hook Model to increase user engagement.", url: "https://www.nirandfar.com/hooked/", readTime: "20 min", author: "Nir Eyal", level: "Intermediate" },
  { title: "Growth Loops over Funnels", type: "article", category: "Growth", description: "Why loops are the engine of sustainable growth for modern companies.", url: "https://reforge.com/blog/growth-loops", readTime: "18 min", author: "Brian Balfour", level: "Advanced" },
  { title: "The 15 Metrics for Startups", type: "article", category: "Analytics", description: "A guide on what metrics to track at different stages of your startup.", url: "https://www.heavybit.com/library/blog/the-15-metrics-for-startups/", readTime: "12 min", author: "Alistair Croll", level: "Intermediate" },
  { title: "Jobs to be Done Framework", type: "article", category: "Strategy", description: "Understanding the underlying customer needs that drive product purchase.", url: "https://hbr.org/2016/09/know-your-customers-jobs-to-be-done", readTime: "15 min", author: "Clayton Christensen", level: "Intermediate" },
  { title: "Pretotyping vs Prototyping", type: "article", category: "Validation", description: "Testing the market desirability before investing in technical feasibility.", url: "https://www.pretotyping.org/", readTime: "10 min", author: "Alberto Savoia", level: "Beginner" },
  { title: "The First 1000 Users", type: "article", category: "Growth", description: "Tactics and case studies on how to get initial traction for your idea.", url: "https://www.lennysnewsletter.com/p/how-the-biggest-consumer-apps-got", readTime: "30 min", author: "Lenny Rachitsky", level: "Intermediate" },
  { title: "Scaling Lean", type: "article", category: "Methodology", description: "Mastering the metrics that matter for scaling a validated business model.", url: "https://leanstack.com/books/scalinglean", readTime: "22 min", author: "Ash Maurya", level: "Advanced" },
  { title: "Design Thinking 101", type: "article", category: "Product", description: "A primer on human-centered approach to innovation and problem solving.", url: "https://www.nngroup.com/articles/design-thinking/", readTime: "12 min", author: "Nielsen Norman Group", level: "Beginner" },
  { title: "How to Build a Product Users Love", type: "video", category: "Product", description: "Kevin Hale on product design.", url: "https://www.youtube.com/watch?v=C277V_mIDos", duration: "45 min", author: "Kevin Hale", level: "Beginner" },
  { title: "How to Talk to Users", type: "video", category: "Validation", description: "Eric Migicovsky on customer interviews.", url: "https://www.youtube.com/watch?v=MT4Ih_6jK0s", duration: "20 min", author: "Eric Migicovsky", level: "Beginner" },
  { title: "Startup Pricing 101", type: "video", category: "Strategy", description: "Kevin Hale on monetization strategies.", url: "https://www.youtube.com/watch?v=z6mG286-9Lw", duration: "35 min", author: "Kevin Hale", level: "Intermediate" },
  { title: "Finding Product-Market Fit", type: "video", category: "Strategy", description: "Rahul Vohra's framework for PMF.", url: "https://www.youtube.com/watch?v=0Lz8Ua769iU", duration: "40 min", author: "Rahul Vohra", level: "Advanced" },
  { title: "Growth Frameworks", type: "video", category: "Growth", description: "Brian Balfour on scaling startups.", url: "https://www.youtube.com/watch?v=r0f_09x-XW0", duration: "50 min", author: "Brian Balfour", level: "Advanced" },
  { title: "The Psychology of Product Design", type: "video", category: "Product", description: "Nir Eyal on the Hook Model.", url: "https://www.youtube.com/watch?v=N_S9pC9oRkg", duration: "30 min", author: "Nir Eyal", level: "Intermediate" },
  { title: "How to Pitch to Investors", type: "video", category: "Funding", description: "Kevin Hale on the YC pitch deck.", url: "https://www.youtube.com/watch?v=fXUvqu-BAtY", duration: "25 min", author: "Kevin Hale", level: "Intermediate" },
  { title: "The 10/20/30 Rule of Pitching", type: "video", category: "Funding", description: "Guy Kawasaki on presentation skills.", url: "https://www.youtube.com/watch?v=liQLdRk0Ziw", duration: "25 min", author: "Guy Kawasaki", level: "Intermediate" },
  { title: "Lean Startup Lessons", type: "video", category: "Methodology", description: "Eric Ries on continuous innovation.", url: "https://www.youtube.com/watch?v=1hJQ-H-Xm3w", duration: "15 min", author: "Eric Ries", level: "Beginner" },
  { title: "Customer Discovery Masterclass", type: "video", category: "Strategy", description: "Steve Blank on building the right product.", url: "https://www.youtube.com/watch?v=gp_6vI6K6P8", duration: "45 min", author: "Steve Blank", level: "Advanced" },
  { title: "Google Analytics", type: "tool", category: "Analytics", description: "Track website traffic and user behavior.", url: "https://analytics.google.com/", rating: "4.5", users: "1M+" },
  { title: "Hotjar", type: "tool", category: "Analytics", description: "Heatmaps, recordings, and surveys for user insights.", url: "https://www.hotjar.com/", rating: "4.7", users: "500k+" },
  { title: "Mailchimp", type: "tool", category: "Marketing", description: "Email marketing and automation platform.", url: "https://mailchimp.com/", rating: "4.4", users: "1M+" },
  { title: "Slack", type: "tool", category: "Productivity", description: "Team communication and collaboration.", url: "https://slack.com/", rating: "4.6", users: "10M+" },
  { title: "Trello", type: "tool", category: "Project Management", description: "Visual project management and task tracking.", url: "https://trello.com/", rating: "4.4", users: "5M+" },
  { title: "Zoom", type: "tool", category: "Communication", description: "Video conferencing and webinars.", url: "https://zoom.us/", rating: "4.6", users: "100M+" },
  { title: "Airtable", type: "tool", category: "Database", description: "Flexible database-spreadsheet hybrid.", url: "https://airtable.com/", rating: "4.7", users: "200k+" },
  { title: "Stripe", type: "tool", category: "Finance", description: "Online payment processing for businesses.", url: "https://stripe.com/", rating: "4.8", users: "1M+" },
  { title: "Intercom", type: "tool", category: "Customer Engagement", description: "Customer messaging platform for sales, marketing, and support.", url: "https://www.intercom.com/", rating: "4.5", users: "100k+" },
  { title: "Miro", type: "tool", category: "Collaboration", description: "Online collaborative whiteboard platform.", url: "https://miro.com/", rating: "4.7", users: "5M+" },
  { title: "Product Management for Founders", type: "course", category: "Product", description: "Master the art of product strategy and roadmapping for early-stage startups.", url: "https://www.udemy.com/topic/product-management/", duration: "8 hours", level: "Intermediate" },
  { title: "Digital Marketing Mastery", type: "course", category: "Marketing", description: "Acquire users through effective SEO, SEM, and social media channels.", url: "https://digitalgarage.withgoogle.com/", duration: "12 hours", level: "Beginner" },
  { title: "Financial Modeling for Startups", type: "course", category: "Finance", description: "Build robust financial projections and understand unit economics.", url: "https://www.forentrepreneurs.com/financial-modelling/", duration: "6 hours", level: "Intermediate" },
  { title: "Growth Hacking 101", type: "course", category: "Growth", description: "Rapid experimentation across marketing channels and product development.", url: "https://growthtools.com/", duration: "5 hours", level: "Intermediate" },
  { title: "UX Design Fundamentals", type: "course", category: "Design", description: "Create intuitive and engaging user experiences based on user research.", url: "https://www.interaction-design.org/courses/ux-design-fundamentals", duration: "10 hours", level: "Beginner" },
  { title: "Scaling Your SaaS", type: "course", category: "SaaS", description: "Strategies for growing from initial traction to a sustainable business.", url: "https://www.saastr.com/blog/", duration: "7 hours", level: "Advanced" },
  { title: "Data Analytics for Business", type: "course", category: "Data", description: "Turn raw data into actionable insights for business growth.", url: "https://www.coursera.org/learn/data-analytics-business", duration: "8 hours", level: "Intermediate" },
  { title: "IP for Tech Startups", type: "course", category: "Legal", description: "Learn how to protect your innovations, patents, and trademarks.", url: "https://www.uspto.gov/learning-and-resources/startup-resources", duration: "4 hours", level: "Beginner" },
  { title: "Fundraising Masterclass", type: "course", category: "Funding", description: "Everything you need to know about raising seed and Series A capital.", url: "https://www.ycombinator.com/library/4A-fundraising-process", duration: "10 hours", level: "Intermediate" }
  , // New SaaS trends
  { title: "How to Plan an MVP", type: "video", category: "Methodology", description: "Michael Seibel on building the first version of your product.", url: "https://www.youtube.com/watch?v=ZRQDqf89_yE", duration: "25 min", author: "Michael Seibel", level: "Beginner" },
  { title: "The Guide to Startup Metrics", type: "video", category: "Analytics", description: "Understanding North Star metrics and growth levers.", url: "https://www.youtube.com/watch?v=C78pMsk1W98", duration: "35 min", author: "a16z", level: "Intermediate" },
  { title: "How to Design for Product-Market Fit", type: "video", category: "Product", description: "Dan Olsen's lean product process for finding PMF.", url: "https://www.youtube.com/watch?v=P7tS_vE9D6U", duration: "45 min", author: "Dan Olsen", level: "Advanced" },
  { title: "The Secret to Sales for Founders", type: "video", category: "Strategy", description: "Steli Efti on early-stage selling and customer acquisition.", url: "https://www.youtube.com/watch?v=GkS8vJ64UHE", duration: "30 min", author: "Steli Efti", level: "Beginner" },
  { title: "AI Sales Enablement Platforms", type: "tool", category: "SaaS", description: "Tools using AI to automate sales tasks, personalize outreach, and predict deal outcomes.", url: "https://www.salesforce.com/products/ai/sales-cloud/", rating: "4.6", users: "500k+" },
  { title: "Vertical AI for SMBs", type: "tool", category: "SaaS", description: "AI solutions tailored for specific small and medium business industries (e.g., AI for local restaurants).", url: "https://www.g2.com/categories/vertical-ai", rating: "4.5", users: "200k+" },
  { title: "Composable SaaS Platforms", type: "tool", category: "SaaS", description: "Modular SaaS components that can be assembled and reassembled to create custom business applications.", url: "https://www.machalliance.org/composable-commerce", rating: "4.7", users: "100k+" },
  { title: "API-First Business Process Automation", type: "tool", category: "SaaS", description: "SaaS tools providing robust APIs for integrating and automating complex business workflows across different systems.", url: "https://zapier.com/blog/api-first-automation/", rating: "4.8", users: "1M+" },
  { title: "Embedded Analytics in SaaS", type: "tool", category: "SaaS", description: "Integrating powerful data analytics and visualization directly into SaaS applications for end-users.", url: "https://www.sisense.com/solutions/embedded-analytics/", rating: "4.6", users: "750k+" },
  // Existing book data
  { title: "Crossing the Chasm", type: "book", category: "Marketing", description: "Marketing and selling disruptive products to mainstream customers.", url: "https://www.amazon.com/Crossing-Chasm-Marketing-Disruptive-Mainstream/dp/0060517123", pages: "256", author: "Geoffrey A. Moore", level: "Advanced" },
  { title: "The Innovator's Dilemma", type: "book", category: "Strategy", description: "Explores why successful companies can fail by not embracing disruptive innovations.", url: "https://www.amazon.com/Innovators-Dilemma-When-New-Technologies/dp/1633691780", pages: "288", author: "Clayton M. Christensen", level: "Advanced" },
  { title: "Good to Great", type: "book", category: "Management", description: "Research-based insights into how companies transition from good performance to great performance.", url: "https://www.amazon.com/Good-Great-Some-Companies-Others/dp/0066620996", pages: "320", author: "Jim Collins", level: "Intermediate" },
  { title: "Start with Why", type: "book", category: "Leadership", description: "Inspiring leaders and organizations to act by understanding their core purpose.", url: "https://www.amazon.com/Start-Why-Leaders-Inspire-Everyone/dp/1591846447", pages: "256", author: "Simon Sinek", level: "Beginner" },
  { title: "The Lean Product Playbook", type: "book", category: "Product", description: "A practical guide to building products that customers love using Lean Startup principles.", url: "https://www.amazon.com/Lean-Product-Playbook-Innovate-Customers/dp/1118960874", pages: "336", author: "Dan Olsen", level: "Intermediate" },
  { title: "Inspired: How to Create Products Customers Love", type: "book", category: "Product", description: "Insights into how leading tech companies build successful products.", url: "https://www.amazon.com/Inspired-Create-Products-Customers-Love/dp/1119387507", pages: "368", author: "Marty Cagan", level: "Advanced" },
  { title: "Contagious: How to Build Word of Mouth in the Digital Age", type: "book", category: "Marketing", description: "Explains the science behind why things catch on and how to apply it.", url: "https://www.amazon.com/Contagious-Things-Catch-Joseph-Berger/dp/1451686579", pages: "256", author: "Jonah Berger", level: "Intermediate" },
  { title: "Blitzscaling", type: "book", category: "Growth", description: "Strategies for rapid growth and scaling a startup to a massive size.", url: "https://www.amazon.com/Blitzscaling-Lightning-Fast-Building-Massively-Valuable/dp/1524761416", pages: "352", author: "Reid Hoffman, Chris Yeh", level: "Advanced" },
  { title: "The Hard Thing About Hard Things", type: "book", category: "Management", description: "Ben Horowitz's candid advice on building and running a startup.", url: "https://www.amazon.com/Hard-Thing-About-Things-Building/dp/0062273205", pages: "304", author: "Ben Horowitz", level: "Intermediate" },
  { title: "Traction: How Any Startup Can Achieve Explosive Customer Growth", type: "book", category: "Growth", description: "A practical guide to 19 channels for acquiring customers.", url: "https://www.amazon.com/Traction-Startup-Achieve-Explosive-Customer/dp/0976339609", pages: "256", author: "Gabriel Weinberg, Justin Mares", level: "Intermediate" }
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Resource.deleteMany({});
    await BusinessIdea.deleteMany({});
    console.log('Cleared existing data');

    const hashedPassword = await bcrypt.hash('Test123!@#', 10);
    const testUser = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: hashedPassword,
      emailVerified: true,
      stats: { totalValidations: 0, savedIdeas: 0, averageScore: 0, highestScore: 0 }
    });
    console.log('Created test user');

    for (const resource of resourcesData) {
      await Resource.create({ ...resource, status: 'approved', isActive: true });
    }
    console.log('Added sample resources');

    await BusinessIdea.insertMany(businessIdeasData);
    console.log('Added sample business ideas');

    console.log('Database seeded successfully!');
    console.log('Test user credentials:');
    console.log('Email: test@example.com');
    console.log('Password: Test123!@#');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();
