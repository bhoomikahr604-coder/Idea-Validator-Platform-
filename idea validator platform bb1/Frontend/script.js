// ========================================
// Global Variables & Configuration
// ========================================
const API_URL = window.location.protocol === 'file:' ? 'http://localhost:5002/api' : `${window.location.origin}/api`;
let currentStep = 1;
let validationChart = null;
let trendChart = null;
let authToken = localStorage.getItem('authToken');

// ========================================
// DOM Elements
// ========================================
const elements = {
    // Navigation
    navbar: document.getElementById('navbar'),
    mobileToggle: document.getElementById('mobileToggle'),
    navMenu: document.getElementById('navMenu'),
    themeToggle: document.getElementById('themeToggle'),
    backToTop: document.getElementById('backToTop'),

    // Form
    ideaForm: document.getElementById('ideaForm'),
    title: document.getElementById('title'),
    description: document.getElementById('description'),
    category: document.getElementById('category'),
    targetAudience: document.getElementById('targetAudience'),
    submitBtn: document.getElementById('submitBtn'),
    nextBtn: document.getElementById('nextBtn'),
    prevBtn: document.getElementById('prevBtn'),

    // Results
    resultsPanel: document.getElementById('resultsPanel'),
    resultsContent: document.getElementById('resultsContent'),
    resultsData: document.getElementById('resultsData'),
    resultsClose: document.getElementById('resultsClose'),

    // Terms Modal
    termsModal: document.getElementById('termsModal'),
    termsLink: document.getElementById('termsLink'),

    // Loading
    loadingOverlay: document.getElementById('loadingOverlay'),
    progressBar: document.getElementById('progressBar'),
};

// ========================================
// Utility Functions
// ========================================
function showToast(message, type = 'info', title = '') {
    let toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toastContainer';
        toastContainer.style.position = 'fixed';
        toastContainer.style.top = '80px';
        toastContainer.style.right = '20px';
        toastContainer.style.zIndex = '9999';
        toastContainer.style.display = 'flex';
        toastContainer.style.flexDirection = 'column';
        toastContainer.style.gap = '0.5rem';
        document.body.appendChild(toastContainer);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.style.background = 'white';
    toast.style.padding = '0.75rem 1.25rem';
    toast.style.borderRadius = '12px';
    toast.style.boxShadow = '0 10px 25px -5px rgba(0,0,0,0.1)';
    toast.style.display = 'flex';
    toast.style.alignItems = 'center';
    toast.style.gap = '0.75rem';
    toast.style.minWidth = '280px';
    toast.style.animation = 'slideInRight 0.3s ease';
    toast.style.borderLeft = '3px solid';

    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };

    const colors = {
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#3b82f6'
    };

    toast.style.borderLeftColor = colors[type];

    toast.innerHTML = `
        <i class="fas ${icons[type]}" style="color: ${colors[type]};"></i>
        <div style="flex: 1;">
            <div style="font-weight: 600; font-size: 0.875rem;">${title || (type.charAt(0).toUpperCase() + type.slice(1))}</div>
            <div style="font-size: 0.75rem; color: #64748b;">${message}</div>
        </div>
    `;

    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 5000);
}

function showLoading() {
    if (elements.loadingOverlay) {
        elements.loadingOverlay.classList.add('active');
        animateProgressBar();
    }
}

function hideLoading() {
    if (elements.loadingOverlay) {
        elements.loadingOverlay.classList.remove('active');
    }
}

function animateProgressBar() {
    let width = 0;
    const interval = setInterval(() => {
        if (width >= 100) {
            clearInterval(interval);
        } else {
            width += 10;
            if (elements.progressBar) {
                elements.progressBar.style.width = width + '%';
            }
        }
    }, 300);
}

function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function (m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// ========================================
// Character Counters
// ========================================
function setupCharacterCounters() {
    const titleInput = elements.title;
    const descTextarea = elements.description;
    const titleCount = document.getElementById('titleCount');
    const descCount = document.getElementById('descCount');

    if (titleInput && titleCount) {
        titleInput.addEventListener('input', () => {
            titleCount.textContent = titleInput.value.length;
        });
    }

    if (descTextarea && descCount) {
        descTextarea.addEventListener('input', () => {
            descCount.textContent = descTextarea.value.length;
        });
    }
}

// ========================================
// Form Steps Navigation
// ========================================
function setupFormSteps() {
    const steps = document.querySelectorAll('.form-step');
    const stepIndicators = document.querySelectorAll('.step');

    function updateSteps() {
        steps.forEach((step, index) => {
            step.classList.toggle('active', index + 1 === currentStep);
        });

        stepIndicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index + 1 === currentStep);
        });

        if (elements.prevBtn) {
            elements.prevBtn.style.display = currentStep === 1 ? 'none' : 'inline-flex';
        }

        if (elements.nextBtn && elements.submitBtn) {
            if (currentStep === steps.length) {
                elements.nextBtn.style.display = 'none';
                elements.submitBtn.style.display = 'inline-flex';
            } else {
                elements.nextBtn.style.display = 'inline-flex';
                elements.submitBtn.style.display = 'none';
            }
        }
    }

    if (elements.nextBtn) {
        elements.nextBtn.addEventListener('click', () => {
            if (validateCurrentStep()) {
                if (currentStep < steps.length) {
                    currentStep++;
                    updateSteps();
                }
            }
        });
    }

    if (elements.prevBtn) {
        elements.prevBtn.addEventListener('click', () => {
            if (currentStep > 1) {
                currentStep--;
                updateSteps();
            }
        });
    }

    updateSteps();
}

function validateCurrentStep() {
    if (currentStep === 1) {
        const title = elements.title?.value.trim();
        const description = elements.description?.value.trim();

        if (!title || title.length < 5) {
            showToast('Please enter a title with at least 5 characters', 'error');
            elements.title?.focus();
            return false;
        }

        if (!description || description.length < 20) {
            showToast('Please enter a description with at least 20 characters', 'error');
            elements.description?.focus();
            return false;
        }

        if (!elements.category?.value) {
            showToast('Please select a category', 'error');
            elements.category?.focus();
            return false;
        }
    }

    return true;
}

// ========================================
// Local Validation (Fallback)
// ========================================
function validateLocally(title, desc, category, audience) {
    const text = (title + " " + desc).toLowerCase();
    let demand = 65, competition = 55, innovation = 70;

    if (text.includes("ai") || text.includes("machine learning")) innovation += 15;
    if (text.includes("sustainable") || text.includes("green")) demand += 12;
    if (category === "Technology") { demand += 5; competition += 8; }
    if (category === "Health") demand += 10;
    if (audience.toLowerCase().includes("small business")) demand += 8;

    // Introduce minor variability to the scores
    demand += Math.floor(Math.random() * 7) - 3;
    competition += Math.floor(Math.random() * 5) - 2;
    innovation += Math.floor(Math.random() * 7) - 3;

    demand = Math.min(98, Math.max(35, demand));
    competition = Math.min(92, Math.max(25, competition));
    innovation = Math.min(99, Math.max(40, innovation));

    const compAdjusted = 100 - competition;
    let overall = (demand * 0.4) + (compAdjusted * 0.25) + (innovation * 0.35);
    overall = Math.min(99, Math.max(20, Math.round(overall)));

    const strengths = [];
    const weaknesses = [];

    if (demand > 70) strengths.push("High market demand potential");
    else weaknesses.push("Market demand moderate — niche targeting recommended");
    if (competition < 50) strengths.push("Low competition — great opportunity");
    else weaknesses.push("High competition — differentiate your USP");
    if (innovation > 75) strengths.push("Highly innovative concept");
    else weaknesses.push("Innovation could be stronger — add unique features");

    const suggestions = [];
    if (weaknesses.some(w => w.includes("competition"))) suggestions.push("Identify an underserved sub-niche");
    if (weaknesses.some(w => w.includes("Innovation"))) suggestions.push("Add a technology edge or sustainable angle");
    if (demand < 65) suggestions.push("Validate demand with surveys or pre-orders");
    if (suggestions.length === 0) suggestions.push("Build MVP and test with early adopters");

    let recommendation = overall >= 75 ? "✅ Promising idea! Proceed with detailed planning." : "";

    return {
        overallScore: overall,
        scores: {
            marketDemand: Math.round(demand),
            competition: Math.round(competition),
            innovation: Math.round(innovation),
            feasibility: 70,
            scalability: 65
        },
        strengths: strengths,
        weaknesses: weaknesses,
        suggestions: suggestions,
        riskFactors: ["Standard business risks"],
        marketInsights: "Based on current market trends, this idea shows potential in the selected category.",
        recommendation: recommendation,
        confidence: 75
    };
}

// ========================================
// Form Submission
// ========================================
async function submitIdea(event) {
    event.preventDefault();

    const formData = {
        title: elements.title?.value.trim(),
        category: elements.category?.value,
        targetAudience: elements.targetAudience?.value.trim(),
        description: elements.description?.value.trim()
    };

    const businessModels = Array.from(document.querySelectorAll('input[name="businessModel"]:checked'))
        .map(cb => cb.value);

    if (businessModels.length > 0) {
        formData.businessModel = businessModels;
    }

    if (!formData.title || formData.title.length < 5) {
        showToast('Please enter a valid title (min 5 characters)', 'error');
        return;
    }

    if (!formData.description || formData.description.length < 20) {
        showToast('Please enter a valid description (min 20 characters)', 'error');
        return;
    }

    showLoading();

    try {
        let result;
        let usedAPI = false;

        try {
            const response = await fetch(`${API_URL}/validations`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(authToken && { 'Authorization': `Bearer ${authToken}` })
                },
                body: JSON.stringify({
                    title: formData.title,
                    description: formData.description,
                    category: formData.category,
                    targetAudience: formData.targetAudience,
                    businessModel: formData.businessModel || [],
                    saveIdea: false
                })
            });

            if (response.ok) {
                const data = await response.json();
                result = data.data.validationResult;
                usedAPI = true;
                showToast('Idea validated successfully!', 'success');
            } else {
                throw new Error('API validation failed');
            }
        } catch (apiError) {
            console.warn('API failed, using local validation:', apiError);
            result = validateLocally(formData.title, formData.description, formData.category, formData.targetAudience);
            showToast('Using local validation (server offline)', 'warning');
        }

        displayResults(result);
        elements.resultsPanel?.scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
        console.error('Submission error:', error);
        showToast('Validation failed. Please try again.', 'error');
    } finally {
        hideLoading();
        if (elements.progressBar) {
            setTimeout(() => {
                elements.progressBar.style.width = '0%';
            }, 500);
        }
    }
}

// ========================================
// Display Results
// ========================================
function displayResults(data) {
    const { overallScore, scores, strengths, weaknesses, suggestions, riskFactors, marketInsights, recommendation, confidence } = data;

    const scoreClass = overallScore >= 80 ? 'score-excellent' : overallScore >= 65 ? 'score-good' : overallScore >= 50 ? 'score-moderate' : 'score-poor';
    const scoreText = overallScore >= 80 ? 'Excellent' : overallScore >= 65 ? 'Good' : overallScore >= 50 ? 'Moderate' : 'Needs Refinement';

    const html = `
        <div class="score-card" style="text-align: center; padding: 1.5rem; background: linear-gradient(135deg, var(--gray-50), var(--gray-100)); border-radius: 16px; margin-bottom: 1.5rem;">
            <div style="font-size: 3.5rem; font-weight: 800; color: #2563eb;">${overallScore}%</div>
            <div style="font-weight: 600;">Overall Validation Score</div>
            <span style="display: inline-block; padding: 0.25rem 0.75rem; border-radius: 100px; font-size: 0.75rem; font-weight: 600; margin-top: 0.5rem; background: rgba(37,99,235,0.1); color: #2563eb;">${scoreText}</span>
            <div style="margin-top: 0.5rem; font-size: 0.875rem; color: #64748b;">
                <i class="fas fa-chart-line"></i> Confidence Level: ${confidence || 85}%
            </div>
        </div>
        
        <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.75rem; margin-bottom: 1.5rem;">
            <div style="text-align: center; padding: 0.75rem; background: #f8fafc; border-radius: 12px;">
                <div style="font-size: 0.7rem; color: #64748b;">Demand</div>
                <div style="font-size: 1.25rem; font-weight: 700; color: #2563eb;">${scores.marketDemand}%</div>
            </div>
            <div style="text-align: center; padding: 0.75rem; background: #f8fafc; border-radius: 12px;">
                <div style="font-size: 0.7rem; color: #64748b;">Competition</div>
                <div style="font-size: 1.25rem; font-weight: 700; color: #2563eb;">${scores.competition}%</div>
            </div>
            <div style="text-align: center; padding: 0.75rem; background: #f8fafc; border-radius: 12px;">
                <div style="font-size: 0.7rem; color: #64748b;">Innovation</div>
                <div style="font-size: 1.25rem; font-weight: 700; color: #2563eb;">${scores.innovation}%</div>
            </div>
            <div style="text-align: center; padding: 0.75rem; background: #f8fafc; border-radius: 12px;">
                <div style="font-size: 0.7rem; color: #64748b;">Feasibility</div>
                <div style="font-size: 1.25rem; font-weight: 700; color: #2563eb;">${scores.feasibility || 70}%</div>
            </div>
            <div style="text-align: center; padding: 0.75rem; background: #f8fafc; border-radius: 12px;">
                <div style="font-size: 0.7rem; color: #64748b;">Scalability</div>
                <div style="font-size: 1.25rem; font-weight: 700; color: #2563eb;">${scores.scalability || 65}%</div>
            </div>
        </div>
        
        <div style="margin-bottom: 1rem; padding: 1rem; background: #f8fafc; border-radius: 12px;">
            <h4 style="margin-bottom: 0.5rem;"><i class="fas fa-fist-raised"></i> Strengths</h4>
            <ul style="margin-left: 1.2rem;">
                ${strengths.map(s => `<li style="margin-bottom: 0.25rem;"><i class="fas fa-check-circle" style="color: #10b981;"></i> ${escapeHtml(s)}</li>`).join('')}
                ${strengths.length === 0 ? '<li>No specific strengths identified</li>' : ''}
            </ul>
        </div>
        
        <div style="margin-bottom: 1rem; padding: 1rem; background: #f8fafc; border-radius: 12px;">
            <h4 style="margin-bottom: 0.5rem;"><i class="fas fa-exclamation-triangle"></i> Areas for Improvement</h4>
            <ul style="margin-left: 1.2rem;">
                ${weaknesses.map(w => `<li style="margin-bottom: 0.25rem;"><i class="fas fa-times-circle" style="color: #ef4444;"></i> ${escapeHtml(w)}</li>`).join('')}
                ${weaknesses.length === 0 ? '<li>No major weaknesses identified</li>' : ''}
            </ul>
        </div>
        
        <div style="margin-bottom: 1rem; padding: 1rem; background: #f8fafc; border-radius: 12px;">
            <h4 style="margin-bottom: 0.5rem;"><i class="fas fa-lightbulb"></i> Recommendations</h4>
            <ul style="margin-left: 1.2rem;">
                ${suggestions.map(s => `<li style="margin-bottom: 0.25rem;"><i class="fas fa-arrow-right" style="color: #2563eb;"></i> ${escapeHtml(s)}</li>`).join('')}
            </ul>
        </div>
        
        <div style="margin-bottom: 1rem; padding: 1rem; background: #f8fafc; border-radius: 12px;">
            <h4 style="margin-bottom: 0.5rem;"><i class="fas fa-shield-alt"></i> Risk Factors</h4>
            <ul style="margin-left: 1.2rem;">
                ${riskFactors.map(r => `<li style="margin-bottom: 0.25rem;">${escapeHtml(r)}</li>`).join('')}
            </ul>
        </div>
        
        <div style="margin-bottom: 1rem; padding: 1rem; background: #f8fafc; border-radius: 12px;">
            <h4 style="margin-bottom: 0.5rem;"><i class="fas fa-chart-line"></i> Market Insights</h4>
            <p>${escapeHtml(marketInsights)}</p>
        </div>
        
        <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
            <button class="btn btn-secondary" onclick="window.print()" style="padding: 0.5rem 1rem; background: #e2e8f0; border: none; border-radius: 40px; cursor: pointer;">
                <i class="fas fa-print"></i> Print Report
            </button>
            <button class="btn btn-primary" id="downloadPdfBtn" style="padding: 0.5rem 1rem; background: #2563eb; border: none; border-radius: 40px; cursor: pointer; color: white;">
                <i class="fas fa-file-pdf"></i> Download PDF
            </button>
            <button class="btn btn-outline" id="shareResultsBtn" style="padding: 0.5rem 1rem; background: transparent; border: 1px solid #2563eb; border-radius: 40px; cursor: pointer; color: #2563eb;">
                <i class="fas fa-share-alt"></i> Share Results
            </button>
        </div>
    `;

    if (elements.resultsData) {
        elements.resultsData.innerHTML = html;
    }

    if (elements.resultsContent) {
        elements.resultsContent.style.display = 'block';
    }

    const placeholder = document.querySelector('.results-placeholder');
    if (placeholder) {
        placeholder.style.display = 'none';
    }

    const shareBtn = document.getElementById('shareResultsBtn');
    if (shareBtn) {
        shareBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(window.location.href);
            showToast('Link copied to clipboard!', 'success');
        });
    }

    const pdfBtn = document.getElementById('downloadPdfBtn');
    if (pdfBtn) {
        pdfBtn.addEventListener('click', () => {
            const element = elements.resultsData;
            const title = elements.title?.value || 'Idea';

            const opt = {
                margin: 0.5,
                filename: `${title.replace(/[^a-z0-9]/gi, '_')}_Report.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true },
                jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
            };

            if (typeof html2pdf !== 'undefined') {
                html2pdf().set(opt).from(element).save();
            } else {
                showToast('PDF library not available', 'error');
            }
        });
    }
}

// ========================================
// Navigation & UI Functions
// ========================================
function setupNavigation() {
    if (elements.mobileToggle && elements.navMenu) {
        elements.mobileToggle.addEventListener('click', () => {
            elements.navMenu.classList.toggle('active');
        });
    }

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            elements.navMenu?.classList.remove('active');
        });
    });

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            elements.navbar?.classList.add('scrolled');
        } else {
            elements.navbar?.classList.remove('scrolled');
        }

        if (elements.backToTop) {
            if (window.scrollY > 300) {
                elements.backToTop.classList.add('visible');
            } else {
                elements.backToTop.classList.remove('visible');
            }
        }
    });

    if (elements.backToTop) {
        elements.backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (elements.resultsContent && elements.resultsContent.style.display === 'block' && elements.resultsClose) {
                elements.resultsClose.click();
            }
            if (elements.termsModal && elements.termsModal.classList.contains('active')) {
                elements.termsModal.classList.remove('active');
            }
        }
    });

    if (elements.termsLink) {
        elements.termsLink.addEventListener('click', () => {
            elements.termsModal?.classList.add('active');
        });
    }

    const closeTermsBtn = document.getElementById('closeTermsModal');
    const acceptTermsBtn = document.getElementById('acceptTermsBtn');
    [closeTermsBtn, acceptTermsBtn].forEach(btn => {
        btn?.addEventListener('click', () => {
            elements.termsModal?.classList.remove('active');
        });
    });

    if (elements.themeToggle) {
        elements.themeToggle.addEventListener('click', () => {
            const html = document.documentElement;
            const currentTheme = html.getAttribute('data-theme');

            if (currentTheme === 'dark') {
                html.removeAttribute('data-theme');
                localStorage.setItem('theme', 'light');
                elements.themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
            } else {
                html.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
                elements.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
            }
        });

        const savedTheme = localStorage.getItem('theme') || 'light';
        if (savedTheme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            elements.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            document.documentElement.removeAttribute('data-theme');
            elements.themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
    }

    if (elements.resultsClose) {
        elements.resultsClose.addEventListener('click', () => {
            if (elements.resultsContent) {
                elements.resultsContent.style.display = 'none';
            }
            const placeholder = document.querySelector('.results-placeholder');
            if (placeholder) {
                placeholder.style.display = 'block';
            }
        });
    }
}

function setupFAQs() {
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        if (question) {
            question.addEventListener('click', () => {
                item.classList.toggle('active');
            });
        }
    });
}

function setupScrollReveal() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.validator-form-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s ease';
        observer.observe(el);
    });
}

// ========================================
// Newsletter Form
// ========================================
function setupNewsletter() {
    const newsletterForm = document.getElementById('newsletterForm');

    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = newsletterForm.querySelector('input[type="email"]')?.value;

            if (email) {
                showToast('Thanks for subscribing!', 'success');
                newsletterForm.reset();
            }
        });
    }
}

function setupPasswordToggles() {
    const toggles = document.querySelectorAll('.password-toggle');
    toggles.forEach(toggle => {
        toggle.addEventListener('click', function () {
            const input = this.parentElement?.querySelector('input');
            if (input) {
                if (input.type === 'password') {
                    input.type = 'text';
                    this.classList.remove('fa-eye');
                    this.classList.add('fa-eye-slash');
                } else {
                    input.type = 'password';
                    this.classList.remove('fa-eye-slash');
                    this.classList.add('fa-eye');
                }
            }
        });
    });
}

// ========================================
// Initialize Application
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    setupCharacterCounters();
    setupFormSteps();

    if (elements.ideaForm) {
        elements.ideaForm.addEventListener('submit', submitIdea);
    }

    setupNavigation();
    setupFAQs();
    setupNewsletter();
    setupScrollReveal();
    setupPasswordToggles();

    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { opacity: 0; transform: translateX(50px); }
            to { opacity: 1; transform: translateX(0); }
        }
        @keyframes slideOutRight {
            from { opacity: 1; transform: translateX(0); }
            to { opacity: 0; transform: translateX(100px); }
        }
    `;
    document.head.appendChild(style);
});

// ========================================
// Export functions for global use
// ========================================
window.showToast = showToast;
window.displayResults = displayResults;
window.escapeHtml = escapeHtml;
