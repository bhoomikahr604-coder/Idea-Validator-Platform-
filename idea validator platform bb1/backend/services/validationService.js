const natural = require('natural');
const https = require('https');

class ValidationService {
  constructor() {
    this.tokenizer = new natural.WordTokenizer();
    this.geminiApiKey = process.env.GEMINI_API_KEY || null;
    this.factorDefinitions = [
      { id: 'tam_sam_som', title: 'TAM, SAM, SOM', focus: 'Estimate total market size, reachable market, and near-term obtainable share.' },
      { id: 'industry_growth', title: 'Industry Growth Rate', focus: 'Assess YoY growth, CAGR, and whether the category is expanding or slowing.' },
      { id: 'problem_solution_fit', title: 'Problem-Solution Fit', focus: 'Check whether the problem is painful, frequent, urgent, and expensive enough to solve.' },
      { id: 'target_customer', title: 'Target Customer Analysis', focus: 'Identify who buys, how they buy, their budget, and what triggers adoption.' },
      { id: 'competition', title: 'Competition & Market Saturation', focus: 'Review direct and indirect competitors, pricing, strengths, and whitespace.' },
      { id: 'unit_economics', title: 'Business Model & Unit Economics', focus: 'Evaluate revenue model, CAC, LTV, margin profile, and break-even potential.' },
      { id: 'market_timing', title: 'Market Trends & Timing', focus: 'Determine if the idea is entering at the right moment given technology and policy shifts.' },
      { id: 'financial_feasibility', title: 'Financial Feasibility', focus: 'Estimate startup cost, operating burn, runway, and time to profitability.' },
      { id: 'regulatory_risk', title: 'Regulatory / Legal Risks', focus: 'Check licensing, compliance, taxes, and policy barriers.' },
      { id: 'scalability', title: 'Scalability & Entry Barriers', focus: 'Assess how defensible and scalable the idea is across regions or segments.' },
      { id: 'founder_fit', title: 'Founder-Market Fit', focus: 'Judge whether the founder likely has enough domain understanding and execution advantage.' },
      { id: 'demand_validation', title: 'Demand Validation', focus: 'Look for evidence from pilots, waitlists, surveys, MVPs, or adjacent demand signals.' },
      { id: 'acquisition_channels', title: 'Customer Acquisition Channels', focus: 'Identify realistic channels to reach customers and whether they are affordable.' },
      { id: 'exit_opportunities', title: 'Exit Opportunities', focus: 'Consider whether the space can support venture-scale outcomes or strategic acquisitions.' },
      { id: 'risk_planning', title: 'Risks & Worst-Case Scenario Planning', focus: 'Outline major downside scenarios and how resilient the idea is under stress.' }
    ];
    this.marketTrends = this.buildMarketTrends();
  }

  buildMarketTrends() {
    return {
      Technology: { growth: 18, investment: '$89B', themes: ['AI software', 'automation', 'security', 'cloud infrastructure', 'quantum computing', 'Web3 identity', 'sustainable computing', 'Industrial IoT', 'Extended Reality (XR)', 'low-code automation', 'private 5G', 'autonomous robotics', 'zero-trust security', 'distributed cloud'] },
      SaaS: { growth: 20, investment: '$95B', themes: ['workflow software', 'vertical SaaS', 'AI copilots', 'compliance tools', 'AI sales', 'vertical AI', 'composable SaaS', 'API-first', 'usage-based billing', 'AI onboarding', 'hyper-automation', 'micro-SaaS', 'product-led growth', 'SaaS security'] },
      'E-commerce': { growth: 14, investment: '$45B', themes: ['social commerce', 'conversion optimization', 'subscriptions', 'retail AI', 'AR try-on', 're-commerce', 'voice commerce', 'DTC analytics', 'sustainable logistics'] },
      Health: { growth: 22, investment: '$56B', themes: ['telehealth', 'wellness', 'digital therapeutics', 'care operations'] },
      Education: { growth: 16, investment: '$38B', themes: ['AI tutoring', 'career upskilling', 'micro-learning', 'assessment tooling'] },
      Finance: { growth: 19, investment: '$72B', themes: ['embedded finance', 'payments', 'risk automation', 'open banking', 'DeFi 2.0', 'ESG fintech', 'WealthTech', 'RegTech', 'B2B payments', 'biometric security', 'creator banking', 'fractional real estate', 'crypto management', 'Zero-Knowledge KYC'] },
      Other: { growth: 12, investment: '$25B', themes: ['sustainability', 'local services digitization', 'remote work', 'ops efficiency'] }
    };
  }

  async validateIdea(ideaData) {
    const startTime = Date.now();

    try {
      if (this.geminiApiKey) {
        try {
          const grounded = await this.validateWithGroundedGemini(ideaData);
          grounded.processingTime = Date.now() - startTime;
          return grounded;
        } catch (error) {
          console.warn('Grounded Gemini validation failed, falling back to heuristic report:', error.message);
        }
      }

      const fallback = this.generateHeuristicReport(ideaData);
      fallback.processingTime = Date.now() - startTime;
      return fallback;
    } catch (error) {
      console.error('Validation error:', error);
      throw new Error('Failed to validate idea');
    }
  }

  async validateWithGroundedGemini(ideaData) {
    const { title, description, category, targetAudience } = ideaData;
    const prompt = [
      'You are a startup market analyst. Use CURRENT internet information through Google Search grounding to evaluate this idea.',
      '',
      `Idea title: ${title}`,
      `Category: ${category}`,
      `Target customer: ${targetAudience}`,
      `Description: ${description}`,
      '',
      'Return valid JSON only. No markdown. No commentary outside JSON.',
      '',
      'Schema:',
      '{',
      '  "overallScore": number,',
      '  "confidence": number,',
      '  "analysisMode": "live_web",',
      '  "executiveSummary": string,',
      '  "recommendation": string,',
      '  "marketSnapshot": [',
      '    { "label": string, "value": string, "context": string }',
      '  ],',
      '  "scores": {',
      '    "marketDemand": number,',
      '    "competition": number,',
      '    "innovation": number,',
      '    "feasibility": number,',
      '    "scalability": number',
      '  },',
      '  "factors": [',
      '    {',
      '      "id": string,',
      '      "title": string,',
      '      "score": number,',
      '      "status": "strong" | "moderate" | "risk",',
      '      "summary": string,',
      '      "evidenceNow": string,',
      '      "whyItMatters": string',
      '    }',
      '  ],',
      '  "strengths": [string],',
      '  "riskFactors": [string],',
      '  "suggestions": [string],',
      '  "recommendedExperiments": [string],',
      '  "strategicAngles": [string],',
      '  "sources": [',
      '    { "title": string, "url": string, "note": string }',
      '  ]',
      '}',
      '',
      `Requirements:`,
      `- Include all 15 factors using these ids exactly: ${this.factorDefinitions.map(item => item.id).join(', ')}.`,
      '- Base the report on current web-backed market information where possible.',
      '- If exact TAM/SAM/SOM numbers are not reliably available, state directional estimates and explain the limitation.',
      '- Keep every summary practical and concise.',
      '- Prefer reputable sources such as industry reports, company filings, government data, and established business publications.'
    ].join('\n');

    const payload = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json'
      }
    };

    const response = await this.postJson(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${this.geminiApiKey}`,
      payload
    );

    const text = response?.candidates?.[0]?.content?.parts
      ?.map(part => part.text || '')
      .join('')
      .trim();

    if (!text) {
      throw new Error('Gemini returned an empty response');
    }

    const parsed = this.parseJson(text);
    const groundedSources = this.extractGroundedSources(response);
    return this.normalizeReport(parsed, ideaData, groundedSources);
  }

  postJson(url, body) {
    return new Promise((resolve, reject) => {
      const request = https.request(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      }, (response) => {
        let data = '';
        response.on('data', chunk => {
          data += chunk;
        });
        response.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            if (response.statusCode >= 400) {
              reject(new Error(parsed?.error?.message || `Gemini request failed with status ${response.statusCode}`));
              return;
            }
            resolve(parsed);
          } catch (error) {
            reject(new Error(`Invalid Gemini response: ${error.message}`));
          }
        });
      });

      request.on('error', reject);
      request.write(JSON.stringify(body));
      request.end();
    });
  }

  parseJson(text) {
    const trimmed = text.trim();
    const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    const content = fencedMatch ? fencedMatch[1] : trimmed;
    return JSON.parse(content);
  }

  extractGroundedSources(response) {
    const metadata = response?.candidates?.[0]?.groundingMetadata;
    const chunks = Array.isArray(metadata?.groundingChunks) ? metadata.groundingChunks : [];
    const sources = [];
    const seen = new Set();

    for (const chunk of chunks) {
      const web = chunk?.web || {};
      if (!web.uri || seen.has(web.uri)) {
        continue;
      }

      seen.add(web.uri);
      sources.push({
        title: web.title || this.cleanUrl(web.uri),
        url: web.uri,
        note: 'Google Search grounded source'
      });
    }

    return sources.slice(0, 10);
  }

  generateHeuristicReport(ideaData) {
    const { title = '', description = '', category = 'Other', targetAudience = '' } = ideaData;
    const text = `${title} ${description}`.toLowerCase();
    const trends = this.marketTrends[category] || this.marketTrends.Other;

    const marketDemand = this.calculateMarketDemand(text, category, targetAudience);
    const competition = this.calculateCompetition(text, category);
    const innovation = this.calculateInnovation(text);
    const feasibility = this.calculateFeasibility(description, targetAudience, category);
    const scalability = this.calculateScalability(description, category);
    const trendImpact = this.calculateHeuristicTrendImpact(text, category);
    const overallScore = this.calculateOverallScore(marketDemand, competition, innovation, feasibility, scalability) + (trendImpact * 0.5);

    const factorScores = {
      tam_sam_som: marketDemand,
      industry_growth: clamp(55 + Math.round(trends.growth), 20, 95),
      problem_solution_fit: clamp(marketDemand + (text.includes('problem') ? 6 : -4), 20, 95),
      target_customer: clamp(targetAudience.length > 15 ? 74 : 52, 20, 95),
      competition,
      unit_economics: clamp(feasibility - 2, 20, 95),
      market_timing: clamp(58 + Math.round(trends.growth / 2), 20, 95),
      financial_feasibility: clamp(feasibility - 4, 20, 95),
      regulatory_risk: clamp(70 - (this.hasRegulatedSignals(text) ? 18 : 2), 15, 90),
      scalability,
      founder_fit: 55,
      demand_validation: clamp(marketDemand - 8, 20, 90),
      acquisition_channels: clamp(marketDemand - 5, 20, 90),
      exit_opportunities: clamp((marketDemand + scalability + innovation) / 3, 20, 95),
      risk_planning: clamp((feasibility + (100 - competition)) / 2, 20, 90)
    };

    const factors = this.factorDefinitions.map(definition => {
      const score = Math.round(factorScores[definition.id] || overallScore);
      return {
        id: definition.id,
        title: definition.title,
        score,
        status: this.toStatus(score),
        summary: this.buildFallbackFactorSummary(definition, score, category, targetAudience),
        evidenceNow: `Heuristic estimate based on the submitted description, category patterns, and ${category} trend profile.`,
        whyItMatters: definition.focus
      };
    });

    return this.normalizeReport({
      overallScore,
      confidence: 62,
      analysisMode: 'heuristic',
      executiveSummary: `This idea shows the strongest signal in ${marketDemand >= innovation ? 'market demand' : 'differentiation'} and the biggest pressure in ${competition >= 65 ? 'competition' : 'execution readiness'}.`,
      recommendation: overallScore >= 70
        ? 'Proceed to customer discovery and a narrow MVP, but verify willingness to pay before scaling.'
        : 'Do not overbuild yet. Validate the core pain point, niche, and channel economics with lightweight experiments.',
      marketSnapshot: [
        { label: 'Category Growth', value: `${trends.growth}%`, context: `${category} directional growth profile` },
        { label: 'VC Interest', value: trends.investment, context: `${category} benchmark capital intensity` },
        { label: 'Core Theme', value: trends.themes[0], context: 'Highest-fit trend signal' },
        { label: 'Model Mode', value: 'Heuristic', context: 'Live web grounding unavailable' }
      ],
      scores: {
        marketDemand,
        competition,
        innovation,
        feasibility,
        scalability,
        trendImpact
      },
      factors,
      strengths: this.generateStrengths(marketDemand, competition, innovation, feasibility, scalability),
      riskFactors: this.generateRiskFactors(marketDemand, competition, innovation, feasibility),
      suggestions: this.generateSuggestions([], ideaData, competition, innovation, marketDemand),
      recommendedExperiments: this.buildRecommendedExperiments(category, targetAudience),
      strategicAngles: [
        `Prioritize ${targetAudience || 'a narrower first customer segment'} instead of a broad launch.`,
        `Lead with a ${innovation >= 70 ? 'differentiated' : 'clearer'} value proposition tied to measurable ROI.`,
        'Stress-test acquisition cost before committing to full development.'
      ],
      sources: []
    }, ideaData, []);
  }

  normalizeReport(report, ideaData, groundedSources) {
    const fallback = this.generateMinimalFallback(ideaData);
    const scores = report?.scores || {};
    const normalizedScores = {
      marketDemand: clamp(Number(scores.marketDemand ?? fallback.scores.marketDemand), 0, 100),
      competition: clamp(Number(scores.competition ?? fallback.scores.competition), 0, 100),
      innovation: clamp(Number(scores.innovation ?? fallback.scores.innovation), 0, 100),
      feasibility: clamp(Number(scores.feasibility ?? fallback.scores.feasibility), 0, 100),
      scalability: clamp(Number(scores.scalability ?? fallback.scores.scalability), 0, 100)
    };
    const trendImpact = clamp(Number(scores.trendImpact ?? fallback.scores.trendImpact ?? 0), 0, 25);

    const overallScore = clamp(
      Number(report?.overallScore ?? this.calculateOverallScore(
        normalizedScores.marketDemand,
        normalizedScores.competition,
        normalizedScores.innovation,
        normalizedScores.feasibility,
        normalizedScores.scalability
      )),
      15,
      99
    );
    const confidence = clamp(Number(report?.confidence ?? 72), 40, 98);
    const factorsById = new Map(
      (Array.isArray(report?.factors) ? report.factors : [])
        .filter(item => item && item.id)
        .map(item => [item.id, item])
    );

    const factors = this.factorDefinitions.map(definition => {
      const item = factorsById.get(definition.id) || {};
      const score = clamp(Number(item.score ?? overallScore), 0, 100);
      return {
        id: definition.id,
        title: definition.title,
        score,
        status: ['strong', 'moderate', 'risk'].includes(item.status) ? item.status : this.toStatus(score),
        summary: item.summary || this.buildFallbackFactorSummary(definition, score, ideaData.category, ideaData.targetAudience),
        evidenceNow: item.evidenceNow || 'No current evidence summary was returned.',
        whyItMatters: item.whyItMatters || definition.focus
      };
    });

    const mergedSources = this.mergeSources(report?.sources, groundedSources);

    return {
      overallScore,
      confidence,
      analysisMode: report?.analysisMode || (mergedSources.length ? 'live_web' : 'heuristic'),
      executiveSummary: report?.executiveSummary || fallback.executiveSummary,
      recommendation: report?.recommendation || fallback.recommendation,
      marketSnapshot: this.normalizeSnapshot(report?.marketSnapshot, mergedSources.length),
      scores: normalizedScores,
      trendImpact,
      factors,
      strengths: this.normalizeStringList(report?.strengths, fallback.strengths, 6),
      weaknesses: [],
      suggestions: this.normalizeStringList(report?.suggestions, fallback.suggestions, 6),
      recommendedExperiments: this.normalizeStringList(report?.recommendedExperiments, fallback.recommendedExperiments, 5),
      strategicAngles: this.normalizeStringList(report?.strategicAngles, fallback.strategicAngles, 5),
      riskFactors: this.normalizeStringList(report?.riskFactors, fallback.riskFactors, 5),
      marketInsights: report?.executiveSummary || fallback.executiveSummary,
      sources: mergedSources
    };
  }

  normalizeSnapshot(snapshot, sourceCount) {
    if (Array.isArray(snapshot) && snapshot.length) {
      return snapshot.slice(0, 4).map(item => ({
        label: item?.label || 'Market Signal',
        value: item?.value || 'N/A',
        context: item?.context || ''
      }));
    }

    return [
      { label: 'Signal Type', value: 'Market Report', context: 'Structured startup validation' },
      { label: 'Coverage', value: '15 Checks', context: 'Opportunity, risk, timing, economics' },
      { label: 'Sources', value: String(sourceCount), context: sourceCount ? 'Grounded live web citations' : 'No live citations available' },
      { label: 'Output', value: 'Decision Memo', context: 'Built for founder prioritization' }
    ];
  }

  mergeSources(primarySources, groundedSources) {
    const combined = [];
    const seen = new Set();

    const addSource = (source) => {
      if (!source?.url || seen.has(source.url)) {
        return;
      }
      seen.add(source.url);
      combined.push({
        title: source.title || this.cleanUrl(source.url),
        url: source.url,
        note: source.note || ''
      });
    };

    if (Array.isArray(primarySources)) {
      primarySources.forEach(addSource);
    }
    groundedSources.forEach(addSource);

    return combined.slice(0, 10);
  }

  normalizeStringList(candidate, fallback, limit) {
    const list = Array.isArray(candidate) && candidate.length ? candidate : fallback;
    return list
      .filter(item => typeof item === 'string' && item.trim())
      .map(item => item.trim())
      .slice(0, limit);
  }

  generateMinimalFallback(ideaData) {
    const { title = '', description = '', category = 'Other', targetAudience = '' } = ideaData || {};
    const text = `${title} ${description}`.toLowerCase();
    const trends = this.marketTrends[category] || this.marketTrends.Other;
    const marketDemand = this.calculateMarketDemand(text, category, targetAudience);
    const competition = this.calculateCompetition(text, category);
    const innovation = this.calculateInnovation(text);
    const feasibility = this.calculateFeasibility(description, targetAudience, category);
    const scalability = this.calculateScalability(description, category);
    const overallScore = this.calculateOverallScore(marketDemand, competition, innovation, feasibility, scalability);

    return {
      overallScore,
      executiveSummary: `This idea shows the strongest signal in ${marketDemand >= innovation ? 'market demand' : 'differentiation'} and the biggest pressure in ${competition >= 65 ? 'competition' : 'execution readiness'}.`,
      recommendation: overallScore >= 70
        ? 'Proceed to customer discovery and a narrow MVP, but verify willingness to pay before scaling.'
        : 'Do not overbuild yet. Validate the core pain point, niche, and channel economics with lightweight experiments.',
      scores: {
        marketDemand,
        competition,
        innovation,
        feasibility,
        scalability
      },
      strengths: this.generateStrengths(marketDemand, competition, innovation, feasibility, scalability),
      suggestions: this.generateSuggestions([], { title, description, category, targetAudience }, competition, innovation, marketDemand),
      recommendedExperiments: this.buildRecommendedExperiments(category, targetAudience),
      strategicAngles: [
        `Prioritize ${targetAudience || 'a narrower first customer segment'} instead of a broad launch.`,
        `Lead with a ${innovation >= 70 ? 'differentiated' : 'clearer'} value proposition tied to measurable ROI.`,
        'Stress-test acquisition cost before committing to full development.'
      ],
      riskFactors: this.generateRiskFactors(marketDemand, competition, innovation, feasibility),
      marketSnapshot: [
        { label: 'Category Growth', value: `${trends.growth}%`, context: `${category} directional growth profile` },
        { label: 'VC Interest', value: trends.investment, context: `${category} benchmark capital intensity` },
        { label: 'Core Theme', value: trends.themes[0], context: 'Highest-fit trend signal' },
        { label: 'Model Mode', value: 'Heuristic', context: 'Live web grounding unavailable' }
      ],
      sources: []
    };
  }

  buildFallbackFactorSummary(definition, score, category, targetAudience) {
    if (score >= 75) {
      return `${definition.title} looks favorable for a ${category || 'target'} launch, assuming the team stays focused on ${targetAudience || 'a specific early buyer segment'}.`;
    }
    if (score >= 55) {
      return `${definition.title} is plausible, but the current concept still needs clearer evidence before this becomes a strong go decision.`;
    }
    return `${definition.title} is a current weak point and should be validated directly before committing meaningful build or marketing spend.`;
  }

  buildRecommendedExperiments(category, targetAudience) {
    return [
      `Run 10 to 15 interviews with ${targetAudience || 'your first buyer segment'} focused on current workflow pain and budget.`,
      'Ship a landing page with a clear value proposition and collect conversion or waitlist data.',
      `Test one paid or outbound acquisition channel relevant to ${category || 'the category'} before building broadly.`,
      'Prototype the narrowest MVP flow and measure whether users complete the critical action without hand-holding.',
      'Pressure-test pricing by asking for a concrete budget range, not just qualitative interest.'
    ];
  }

  calculateHeuristicTrendImpact(text, category) {
    let impact = 0;
    const trendCandidates = [
        { keywords: ["ai", "artificial intelligence", "machine learning", "ml", "llm", "gpt", "generative"], impact: 15 },
        { keywords: ["sustainability", "sustainable", "eco-friendly", "green", "carbon", "climate"], impact: 12 },
        { keywords: ["blockchain", "web3", "crypto", "decentralized", "nft"], impact: 10 },
        { keywords: ["metaverse", "vr", "ar", "spatial"], impact: 8 },
        { keywords: ["saas", "subscription", "cloud native"], impact: 8 },
        { keywords: ["fintech", "payments", "banking", "defi"], impact: 10 },
        { keywords: ["health", "telehealth", "biotech", "mental health"], impact: 9 },
        { keywords: ["automation", "no-code", "rpa"], impact: 7 },
        { keywords: ["security", "cyber", "privacy"], impact: 11 },
        { keywords: ["education", "learning", "edtech"], impact: 7 }
    ];

    trendCandidates.forEach(trend => {
        if (trend.keywords.some(keyword => text.includes(keyword))) {
            impact = Math.max(impact, trend.impact);
        }
    });

    return impact;
  }

  toStatus(score) {
    if (score >= 75) return 'strong';
    if (score >= 55) return 'moderate';
    return 'risk';
  }

  cleanUrl(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch (error) {
      return url;
    }
  }

  calculateMarketDemand(text, category, targetAudience) {
    let score = 62;
    const demandKeywords = ['problem', 'pain', 'demand', 'urgent', 'expensive', 'manual', 'inefficient', 'growing', 'underserved'];
    demandKeywords.forEach(keyword => {
      if (text.includes(keyword)) score += 4;
    });
    if ((targetAudience || '').split(/\s+/).length >= 3) score += 5;
    if (['Technology', 'SaaS', 'Health', 'Finance'].includes(category)) score += 6;
    return clamp(score, 20, 100);
  }

  calculateCompetition(text, category) {
    let score = 55;
    const crowdedKeywords = ['marketplace', 'platform', 'ai', 'assistant', 'automation', 'existing', 'competitor', 'crowded'];
    crowdedKeywords.forEach(keyword => {
      if (text.includes(keyword)) score += 3;
    });
    if (text.includes('niche') || text.includes('specialized')) score -= 8;
    if (['Technology', 'SaaS', 'E-commerce', 'Finance'].includes(category)) score += 6;
    return clamp(score, 15, 95);
  }

  calculateInnovation(text) {
    let score = 60;
    const innovationKeywords = ['ai', 'automation', 'proprietary', 'workflow', 'personalized', 'novel', 'new'];
    innovationKeywords.forEach(keyword => {
      if (text.includes(keyword)) score += 5;
    });
    if (text.includes('like') || text.includes('similar')) score -= 5;
    return clamp(score, 20, 100);
  }

  calculateFeasibility(description, targetAudience, category) {
    let score = 66;
    if ((description || '').length > 180) score += 5;
    if ((targetAudience || '').length > 12) score += 4;
    if (['Health', 'Hardware', 'Finance'].includes(category)) score -= 6;
    if ((description || '').toLowerCase().includes('software') || (description || '').toLowerCase().includes('platform')) score += 5;
    return clamp(score, 25, 100);
  }

  calculateScalability(description, category) {
    let score = 64;
    const text = (description || '').toLowerCase();
    if (text.includes('subscription') || text.includes('saas') || text.includes('platform')) score += 10;
    if (text.includes('local service') || text.includes('consulting')) score -= 10;
    if (['Technology', 'SaaS', 'Finance', 'Education'].includes(category)) score += 7;
    return clamp(score, 20, 100);
  }

  calculateOverallScore(demand, competition, innovation, feasibility, scalability) {
    const competitionScore = 100 - competition;
    return clamp(Math.round(
      (demand * 0.34) +
      (competitionScore * 0.16) +
      (innovation * 0.18) +
      (feasibility * 0.16) +
      (scalability * 0.16)
    ), 20, 99);
  }

  hasRegulatedSignals(text) {
    return ['health', 'medical', 'finance', 'insurance', 'lending', 'compliance', 'license'].some(keyword => text.includes(keyword));
  }

  generateStrengths(demand, competition, innovation, feasibility, scalability) {
    const strengths = [];
    if (demand >= 72) strengths.push('Demand signal appears strong enough to justify immediate customer discovery.');
    if (competition <= 52) strengths.push('Competitive intensity looks manageable if the launch targets a narrow wedge.');
    if (innovation >= 70) strengths.push('The concept appears differentiated enough to avoid pure commodity positioning.');
    if (feasibility >= 70) strengths.push('Execution requirements look relatively achievable for an early-stage build.');
    if (scalability >= 72) strengths.push('The model has credible upside if the initial use case proves repeatable.');
    if (!strengths.length) strengths.push('There is enough signal to justify a structured validation sprint before building broadly.');
    return strengths;
  }

  generateSuggestions(_weaknesses, ideaData, competition, innovation, demand) {
    const suggestions = [
      'Define the first customer segment more narrowly and tie the value proposition to one measurable outcome.',
      'Benchmark the top 5 competing alternatives and write down where your wedge is stronger or cheaper.',
      'Translate the idea into a 2-week MVP test that proves demand before full product build.'
    ];
    if (competition >= 65) suggestions.push('Focus on a vertical, geography, or workflow niche to reduce direct competition.');
    if (innovation < 65) suggestions.push('Strengthen differentiation by removing generic features and emphasizing one proprietary advantage.');
    if (demand < 65) suggestions.push('Run a waitlist, pre-sell, or pilot motion to confirm real urgency and willingness to pay.');
    return [...new Set(suggestions)].slice(0, 6);
  }

  generateRiskFactors(demand, competition, innovation, feasibility) {
    const risks = [];
    if (demand < 60) risks.push('Demand risk: current evidence does not yet prove strong urgency or budget.');
    if (competition > 70) risks.push('Competition risk: the category looks crowded and may require a sharper wedge.');
    if (innovation < 55) risks.push('Differentiation risk: the idea may struggle to stand apart from existing options.');
    if (feasibility < 60) risks.push('Execution risk: the product or go-to-market path may be harder than it first appears.');
    if (!risks.length) risks.push('Execution quality remains the primary risk even if the market story is attractive.');
    return risks;
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Math.round(value)));
}

module.exports = new ValidationService();
