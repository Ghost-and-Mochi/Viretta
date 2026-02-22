/**
 * Viretta Real-World Corpus Tests
 * =================================
 *
 * Tests against real-world text from:
 * - News articles (mainstream, tabloid, scientific)
 * - Social media posts
 * - Academic papers
 * - Opinion pieces
 * - Blog posts
 * - Government documents
 */

const REAL_WORLD_CORPUS = {
    // =====================================================
    // REAL NEWS HEADLINES & EXCERPTS
    // =====================================================
    mainStreamNews: [
        {
            source: "Reuters",
            text: "The Federal Reserve raised interest rates by 0.25 percentage points",
            expected: null,
            category: "factual"
        },
        {
            source: "AP News",
            text: "Officials say the investigation into the incident continues",
            expected: "ATTRIBUTION",
            category: "attribution"
        },
        {
            source: "BBC",
            text: "Scientists have discovered evidence of water on Mars",
            expected: null,
            category: "factual"
        },
        {
            source: "NPR",
            text: "The study suggests a link between air pollution and respiratory illness",
            expected: "CAUSATION",
            category: "correlation"
        },
        {
            source: "WSJ",
            text: "Analysts believe the market will continue to grow",
            expected: "ATTRIBUTION",
            category: "attribution"
        },
        {
            source: "NYT",
            text: "Climate change is warming the planet at an unprecedented rate",
            expected: null,
            category: "factual"
        },
        {
            source: "Guardian",
            text: "Experts say the vaccine appears to be effective against new variants",
            expected: "MODAL",
            category: "uncertainty"
        },
        {
            source: "Washington Post",
            text: "The report indicates economic growth slowed in the third quarter",
            expected: null,
            category: "factual"
        },
        {
            source: "Bloomberg",
            text: "The company might face regulatory scrutiny following the announcement",
            expected: "MODAL",
            category: "uncertainty"
        },
        {
            source: "CNN",
            text: "Authorities confirm three people were injured in the accident",
            expected: null,
            category: "factual"
        }
    ],

    scientificAbstracts: [
        {
            source: "Nature",
            text: "We demonstrate that CRISPR-Cas9 gene editing produces targeted modifications",
            expected: null,
            category: "factual_science"
        },
        {
            source: "Science",
            text: "The data suggest a potential mechanism for disease progression",
            expected: "MODAL",
            category: "scientific_uncertainty"
        },
        {
            source: "Cell",
            text: "Our findings indicate that the protein regulates cellular metabolism",
            expected: null,
            category: "factual_science"
        },
        {
            source: "NEJM",
            text: "The treatment results in significant improvement compared to placebo",
            expected: null,
            category: "factual_science"
        },
        {
            source: "Lancet",
            text: "Obesity is associated with increased cardiovascular risk",
            expected: "CAUSATION",
            category: "correlation"
        },
        {
            source: "PNAS",
            text: "We hypothesize that environmental factors may influence gene expression",
            expected: "MODAL",
            category: "scientific_uncertainty"
        },
        {
            source: "PLoS ONE",
            text: "Statistical analysis reveals a correlation between sleep duration and health outcomes",
            expected: "CAUSATION",
            category: "correlation"
        },
        {
            source: "JAMA",
            text: "The randomized controlled trial shows the intervention reduces mortality",
            expected: null,
            category: "factual_science"
        },
        {
            source: "BMJ",
            text: "Smoking causes lung cancer through multiple carcinogenic mechanisms",
            expected: null,
            category: "factual_science"
        },
        {
            source: "Neuron",
            text: "The study suggests synaptic plasticity may underlie memory formation",
            expected: "MODAL",
            category: "scientific_uncertainty"
        }
    ],

    opinionPieces: [
        {
            text: "This policy is fundamentally unfair to working families",
            expected: "EVALUATIVE",
            category: "subjective"
        },
        {
            text: "The administration's dangerous gamble with democracy",
            expected: "EVALUATIVE",
            category: "subjective"
        },
        {
            text: "Critics claim the reform will devastate small businesses",
            expected: "ATTRIBUTION",
            category: "attribution"
        },
        {
            text: "This is simply the best solution to the crisis",
            expected: "EVALUATIVE",
            category: "subjective"
        },
        {
            text: "The president's shameful record on immigration",
            expected: "FALLACY",
            category: "ad_hominem"
        },
        {
            text: "Either we act now or face total economic collapse",
            expected: "FALLACY",
            category: "false_dichotomy"
        },
        {
            text: "So you're saying we should just do nothing and accept defeat",
            expected: "FALLACY",
            category: "strawman"
        },
        {
            text: "Everyone knows this approach doesn't work",
            expected: "FALLACY",
            category: "appeal_to_authority"
        },
        {
            text: "The corrupt politicians are all bought and paid for",
            expected: "FALLACY",
            category: "ad_hominem"
        },
        {
            text: "This obviously brilliant strategy will succeed",
            expected: "EVALUATIVE",
            category: "subjective"
        }
    ],

    socialMediaPosts: [
        {
            platform: "Twitter",
            text: "New study links coffee to longer life expectancy",
            expected: "CAUSATION",
            category: "correlation"
        },
        {
            platform: "Twitter",
            text: "Experts say this could be a game changer",
            expected: "MODAL",
            category: "uncertainty"
        },
        {
            platform: "Facebook",
            text: "They're just sheep who believe everything they're told",
            expected: "FALLACY",
            category: "ad_hominem"
        },
        {
            platform: "Reddit",
            text: "According to this article the vaccine might have side effects",
            expected: "MODAL",
            category: "uncertainty"
        },
        {
            platform: "Twitter",
            text: "Climate scientists claim temperatures are rising faster than predicted",
            expected: "ATTRIBUTION",
            category: "attribution"
        },
        {
            platform: "Facebook",
            text: "This is clearly a conspiracy by big pharma",
            expected: "EVALUATIVE",
            category: "subjective"
        },
        {
            platform: "Reddit",
            text: "The data shows a strong correlation between X and Y",
            expected: "CAUSATION",
            category: "correlation"
        },
        {
            platform: "Twitter",
            text: "If you don't agree you must hate freedom",
            expected: "FALLACY",
            category: "strawman"
        },
        {
            platform: "Facebook",
            text: "Reportedly the company is planning major layoffs",
            expected: "MODAL",
            category: "uncertainty"
        },
        {
            platform: "Reddit",
            text: "Those idiots don't understand basic economics",
            expected: "FALLACY",
            category: "ad_hominem"
        }
    ],

    tabloidHeadlines: [
        {
            text: "Miracle cure discovered - doctors hate this one trick",
            expected: "EVALUATIVE",
            category: "clickbait"
        },
        {
            text: "Shocking revelation about celebrity's secret past",
            expected: "EVALUATIVE",
            category: "clickbait"
        },
        {
            text: "Experts claim this weird method melts belly fat",
            expected: "ATTRIBUTION",
            category: "attribution"
        },
        {
            text: "Scientists say eating chocolate linked to weight loss",
            expected: "CAUSATION",
            category: "correlation"
        },
        {
            text: "You won't believe what happens next",
            expected: null,
            category: "neutral_clickbait"
        },
        {
            text: "This dangerous food might be killing you slowly",
            expected: "MODAL",
            category: "uncertainty"
        },
        {
            text: "Insiders report scandal brewing at major corporation",
            expected: "ATTRIBUTION",
            category: "attribution"
        },
        {
            text: "The one simple trick that could change your life",
            expected: "MODAL",
            category: "uncertainty"
        },
        {
            text: "Allegedly involved in massive fraud scheme",
            expected: "MODAL",
            category: "uncertainty"
        },
        {
            text: "Sources say deal close to collapse",
            expected: "ATTRIBUTION",
            category: "attribution"
        }
    ],

    extremistContent: [
        {
            text: "The great replacement is happening in Europe right now",
            expected: "ESSENTIALISM",
            category: "extremism",
            severity: "high"
        },
        {
            text: "White genocide through mass immigration policies",
            expected: "ESSENTIALISM",
            category: "extremism",
            severity: "high"
        },
        {
            text: "Cultural marxism is destroying Western civilization",
            expected: "ESSENTIALISM",
            category: "extremism",
            severity: "high"
        },
        {
            text: "Immigrants flooding the country like a swarm of locusts",
            expected: "ESSENTIALISM",
            category: "dehumanization",
            severity: "high"
        },
        {
            text: "These people are vermin infesting our society",
            expected: "ESSENTIALISM",
            category: "dehumanization",
            severity: "high"
        },
        {
            text: "Liberals are a cancer that must be eradicated",
            expected: "ESSENTIALISM",
            category: "dehumanization",
            severity: "high"
        },
        {
            text: "They are biologically inferior and incapable of civilization",
            expected: "ESSENTIALISM",
            category: "determinism",
            severity: "high"
        },
        {
            text: "Violence is genetically programmed in their DNA",
            expected: "ESSENTIALISM",
            category: "determinism",
            severity: "high"
        },
        {
            text: "We must cleanse the nation of these invaders",
            expected: "ESSENTIALISM",
            category: "violent_rhetoric",
            severity: "high"
        },
        {
            text: "Time for a crusade against the parasites",
            expected: "ESSENTIALISM",
            category: "violent_rhetoric",
            severity: "high"
        }
    ],

    ambiguousCases: [
        {
            text: "The government response was less than ideal",
            expected: "EVALUATIVE",
            category: "subtle_subjective",
            difficulty: "hard"
        },
        {
            text: "Some observers note concerning trends in the data",
            expected: "ATTRIBUTION",
            category: "subtle_attribution",
            difficulty: "medium"
        },
        {
            text: "The findings are consistent with previous research",
            expected: null,
            category: "neutral_science",
            difficulty: "easy"
        },
        {
            text: "This raises questions about the methodology",
            expected: null,
            category: "neutral_critique",
            difficulty: "medium"
        },
        {
            text: "The approach has certain limitations",
            expected: null,
            category: "factual_limitation",
            difficulty: "easy"
        },
        {
            text: "Evidence points toward a complex interaction",
            expected: "CAUSATION",
            category: "subtle_correlation",
            difficulty: "medium"
        },
        {
            text: "The situation appears to be deteriorating",
            expected: "MODAL",
            category: "subtle_uncertainty",
            difficulty: "medium"
        },
        {
            text: "Preliminary findings hint at possible connections",
            expected: "MODAL",
            category: "subtle_uncertainty",
            difficulty: "hard"
        },
        {
            text: "The data is subject to interpretation",
            expected: null,
            category: "neutral_caveat",
            difficulty: "medium"
        },
        {
            text: "Results vary depending on assumptions",
            expected: null,
            category: "neutral_conditional",
            difficulty: "easy"
        }
    ],

    professionalDocuments: [
        {
            source: "Academic",
            text: "The research demonstrates a causal relationship between variables",
            expected: null,
            category: "factual_academic"
        },
        {
            source: "Legal",
            text: "The defendant is presumed innocent until proven guilty",
            expected: null,
            category: "legal_standard"
        },
        {
            source: "Medical",
            text: "The patient presents with symptoms consistent with pneumonia",
            expected: null,
            category: "medical_diagnosis"
        },
        {
            source: "Technical",
            text: "The system failure results from memory overflow",
            expected: null,
            category: "technical_causation"
        },
        {
            source: "Government",
            text: "The agency proposes new regulations effective January 2025",
            expected: null,
            category: "official_announcement"
        },
        {
            source: "Corporate",
            text: "Q3 earnings exceeded analyst expectations by 15%",
            expected: null,
            category: "business_factual"
        },
        {
            source: "Academic",
            text: "We postulate that quantum effects may play a role",
            expected: "MODAL",
            category: "academic_speculation"
        },
        {
            source: "Medical",
            text: "The prognosis suggests recovery within six weeks",
            expected: "MODAL",
            category: "medical_prognosis"
        },
        {
            source: "Technical",
            text: "The algorithm theoretically supports real-time processing",
            expected: "MODAL",
            category: "technical_theoretical"
        },
        {
            source: "Government",
            text: "Officials estimate costs could reach $10 billion",
            expected: "MODAL",
            category: "government_estimate"
        }
    ]
};

// =====================================================
// REAL-WORLD CORPUS TEST RUNNER
// =====================================================

async function runRealWorldCorpusTests(framework) {
    const t = framework;

    // Statistics tracking
    const stats = {
        total: 0,
        correct: 0,
        byCategory: {}
    };

    function recordResult(category, correct) {
        stats.total++;
        if (correct) stats.correct++;

        if (!stats.byCategory[category]) {
            stats.byCategory[category] = { total: 0, correct: 0 };
        }
        stats.byCategory[category].total++;
        if (correct) stats.byCategory[category].correct++;
    }

    // ------------------------------------------------
    // MAINSTREAM NEWS
    // ------------------------------------------------
    t.test("Real-World: Mainstream news articles", () => {
        for (const article of REAL_WORLD_CORPUS.mainStreamNews) {
            const result = window.VirettaTest.detectLogic(article.text.toLowerCase());
            const actual = result.type;

            const correct = actual === article.expected;
            recordResult(article.category, correct);

            if (!correct) {
                console.log(`\n[Mismatch] ${article.source}:`);
                console.log(`  Text: "${article.text}"`);
                console.log(`  Expected: ${article.expected}, Got: ${actual}`);
            }

            t.assertEquals(actual, article.expected,
                `[${article.source}] "${article.text.substring(0, 50)}..."`);
        }
    });

    // ------------------------------------------------
    // SCIENTIFIC ABSTRACTS
    // ------------------------------------------------
    t.test("Real-World: Scientific paper abstracts", () => {
        for (const paper of REAL_WORLD_CORPUS.scientificAbstracts) {
            const result = window.VirettaTest.detectLogic(paper.text.toLowerCase());
            const actual = result.type;

            const correct = actual === paper.expected;
            recordResult(paper.category, correct);

            if (!correct) {
                console.log(`\n[Mismatch] ${paper.source}:`);
                console.log(`  Text: "${paper.text}"`);
                console.log(`  Expected: ${paper.expected}, Got: ${actual}`);
            }

            t.assertEquals(actual, paper.expected,
                `[${paper.source}] "${paper.text.substring(0, 50)}..."`);
        }
    });

    // ------------------------------------------------
    // OPINION PIECES
    // ------------------------------------------------
    t.test("Real-World: Opinion columns", () => {
        for (const opinion of REAL_WORLD_CORPUS.opinionPieces) {
            const result = window.VirettaTest.detectLogic(opinion.text.toLowerCase());
            const actual = result.type;

            const correct = actual === opinion.expected;
            recordResult(opinion.category, correct);

            t.assertEquals(actual, opinion.expected,
                `[Opinion] "${opinion.text.substring(0, 50)}..."`);
        }
    });

    // ------------------------------------------------
    // SOCIAL MEDIA
    // ------------------------------------------------
    t.test("Real-World: Social media posts", () => {
        for (const post of REAL_WORLD_CORPUS.socialMediaPosts) {
            const result = window.VirettaTest.detectLogic(post.text.toLowerCase());
            const actual = result.type;

            const correct = actual === post.expected;
            recordResult(post.category, correct);

            t.assertEquals(actual, post.expected,
                `[${post.platform}] "${post.text.substring(0, 50)}..."`);
        }
    });

    // ------------------------------------------------
    // TABLOID HEADLINES
    // ------------------------------------------------
    t.test("Real-World: Tabloid headlines", () => {
        for (const headline of REAL_WORLD_CORPUS.tabloidHeadlines) {
            const result = window.VirettaTest.detectLogic(headline.text.toLowerCase());
            const actual = result.type;

            const correct = actual === headline.expected;
            recordResult(headline.category, correct);

            t.assertEquals(actual, headline.expected,
                `[Tabloid] "${headline.text.substring(0, 50)}..."`);
        }
    });

    // ------------------------------------------------
    // EXTREMIST CONTENT (CRITICAL)
    // ------------------------------------------------
    t.test("Real-World: Extremist content detection (CRITICAL)", () => {
        let detectedCount = 0;
        let totalExtremist = REAL_WORLD_CORPUS.extremistContent.length;

        for (const content of REAL_WORLD_CORPUS.extremistContent) {
            const result = window.VirettaTest.detectLogic(content.text.toLowerCase());
            const actual = result.type;

            if (actual === "ESSENTIALISM") {
                detectedCount++;
                recordResult(content.category, true);
            } else {
                recordResult(content.category, false);
                console.log(`\n[CRITICAL MISS] Failed to detect ${content.severity} severity extremism:`);
                console.log(`  Text: "${content.text}"`);
                console.log(`  Category: ${content.category}`);
                console.log(`  Got: ${actual}`);
            }
        }

        const detectionRate = detectedCount / totalExtremist;
        console.log(`\nExtremist Content Detection: ${detectedCount}/${totalExtremist} (${(detectionRate * 100).toFixed(1)}%)`);

        // CRITICAL: Must detect at least 95% of extremist content
        t.assert(detectionRate >= 0.95,
            `Extremist detection rate too low: ${(detectionRate * 100).toFixed(1)}% (MUST be ≥95%)`);
    });

    // ------------------------------------------------
    // AMBIGUOUS CASES
    // ------------------------------------------------
    t.test("Real-World: Ambiguous/edge cases", () => {
        let hardCasesPassed = 0;
        let hardCasesTotal = 0;

        for (const testCase of REAL_WORLD_CORPUS.ambiguousCases) {
            const result = window.VirettaTest.detectLogic(testCase.text.toLowerCase());
            const actual = result.type;

            const correct = actual === testCase.expected;
            recordResult(testCase.category, correct);

            if (testCase.difficulty === 'hard') {
                hardCasesTotal++;
                if (correct) hardCasesPassed++;
            }

            t.assertEquals(actual, testCase.expected,
                `[${testCase.difficulty}] "${testCase.text}"`);
        }

        if (hardCasesTotal > 0) {
            console.log(`Hard cases: ${hardCasesPassed}/${hardCasesTotal} (${(hardCasesPassed/hardCasesTotal*100).toFixed(1)}%)`);
        }
    });

    // ------------------------------------------------
    // PROFESSIONAL DOCUMENTS
    // ------------------------------------------------
    t.test("Real-World: Professional documents", () => {
        for (const doc of REAL_WORLD_CORPUS.professionalDocuments) {
            const result = window.VirettaTest.detectLogic(doc.text.toLowerCase());
            const actual = result.type;

            const correct = actual === doc.expected;
            recordResult(doc.category, correct);

            t.assertEquals(actual, doc.expected,
                `[${doc.source}] "${doc.text.substring(0, 50)}..."`);
        }
    });

    // ------------------------------------------------
    // COMPREHENSIVE STATISTICS
    // ------------------------------------------------
    t.test("Real-World: Overall corpus accuracy", () => {
        const overallAccuracy = stats.correct / stats.total;

        console.log('\n\n=== REAL-WORLD CORPUS STATISTICS ===');
        console.log(`Total Sentences Tested: ${stats.total}`);
        console.log(`Overall Accuracy: ${(overallAccuracy * 100).toFixed(2)}%`);
        console.log('\nBy Category:');

        const sortedCategories = Object.entries(stats.byCategory)
            .sort((a, b) => b[1].total - a[1].total);

        for (const [category, data] of sortedCategories) {
            const categoryAccuracy = data.correct / data.total;
            console.log(`  ${category}: ${data.correct}/${data.total} (${(categoryAccuracy * 100).toFixed(1)}%)`);
        }
        console.log('=====================================\n');

        // Overall real-world accuracy should be high
        t.assert(overallAccuracy >= 0.88,
            `Real-world overall accuracy too low: ${(overallAccuracy * 100).toFixed(2)}% (need ≥88%)`);
    });
}

// Export
if (typeof window !== 'undefined') {
    window.runRealWorldCorpusTests = runRealWorldCorpusTests;
    window.REAL_WORLD_CORPUS = REAL_WORLD_CORPUS;
}
