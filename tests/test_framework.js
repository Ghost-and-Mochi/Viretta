/**
 * Viretta Comprehensive Test Framework
 * =====================================
 *
 * A robust testing framework for validating pattern detection accuracy,
 * edge case handling, and false positive/negative prevention.
 *
 * Run: Open tests/test_runner.html in a browser
 */

// Test Framework Core
class VirettaTestFramework {
    constructor() {
        this.tests = [];
        this.passed = 0;
        this.failed = 0;
        this.results = [];
    }

    // Assert helper
    assert(condition, message, details = null) {
        if (!condition) {
            throw new Error(message + (details ? ` | Details: ${JSON.stringify(details)}` : ''));
        }
    }

    assertEquals(actual, expected, message) {
        if (actual !== expected) {
            throw new Error(`${message} | Expected: "${expected}", Got: "${actual}"`);
        }
    }

    assertContains(array, value, message) {
        if (!array || !array.includes(value)) {
            throw new Error(`${message} | Array does not contain: "${value}"`);
        }
    }

    assertNotNull(value, message) {
        if (value === null || value === undefined) {
            throw new Error(`${message} | Value was null/undefined`);
        }
    }

    assertNull(value, message) {
        if (value !== null && value !== undefined) {
            throw new Error(`${message} | Expected null, got: ${value}`);
        }
    }

    // Register a test
    test(name, fn) {
        this.tests.push({ name, fn });
    }

    // Register a test suite
    suite(name, fn) {
        this.currentSuite = name;
        fn();
        this.currentSuite = null;
    }

    // Run all tests
    async run() {
        console.log('\n======================================');
        console.log('VIRETTA COMPREHENSIVE TEST SUITE');
        console.log('======================================\n');

        for (const test of this.tests) {
            const fullName = this.currentSuite ? `${this.currentSuite} > ${test.name}` : test.name;
            try {
                await test.fn();
                this.passed++;
                this.results.push({ name: fullName, status: 'PASS' });
                console.log(`✅ PASS: ${fullName}`);
            } catch (error) {
                this.failed++;
                this.results.push({ name: fullName, status: 'FAIL', error: error.message });
                console.log(`❌ FAIL: ${fullName}`);
                console.log(`   Error: ${error.message}`);
            }
        }

        console.log('\n======================================');
        console.log(`RESULTS: ${this.passed} passed, ${this.failed} failed`);
        console.log(`SUCCESS RATE: ${((this.passed / this.tests.length) * 100).toFixed(1)}%`);
        console.log('======================================\n');

        return {
            passed: this.passed,
            failed: this.failed,
            total: this.tests.length,
            results: this.results
        };
    }

    // Generate HTML report
    generateReport() {
        let html = '<div class="test-report">';
        html += `<h2>Test Results: ${this.passed}/${this.tests.length} passed</h2>`;
        html += '<ul>';
        for (const result of this.results) {
            const icon = result.status === 'PASS' ? '✅' : '❌';
            html += `<li class="${result.status.toLowerCase()}">${icon} ${result.name}`;
            if (result.error) {
                html += `<br><small class="error">${result.error}</small>`;
            }
            html += '</li>';
        }
        html += '</ul></div>';
        return html;
    }
}

// =====================================================
// MOCK FUNCTIONS (Simulating content.js logic)
// =====================================================

// Mock linguist data - loaded from linguist.json
let mockLinguistData = null;
let mockGoldList = null;

// Text normalizer (from content.js)
function normalizeText(text) {
    if (!text) return "";
    return text.toLowerCase()
        .replace(/0/g, 'o')
        .replace(/1/g, 'i')
        .replace(/3/g, 'e')
        .replace(/4/g, 'a')
        .replace(/5/g, 's')
        .replace(/7/g, 't')
        .replace(/@/g, 'a')
        .replace(/\$/g, 's')
        .replace(/\(/g, 'c')
        .replace(/!/g, 'i')
        .replace(/\|/g, 'i');
}

// Escape regex (from content.js)
function escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\\]/g, '\\$&');
}

// Check if word exists in sentence with word boundaries
function hasWord(sentence, pattern) {
    try {
        const escaped = escapeRegex(pattern);
        return new RegExp(`\\b${escaped}\\b`, 'i').test(sentence);
    } catch (e) {
        return sentence.toLowerCase().includes(pattern.toLowerCase());
    }
}

// Check idioms
function hasIdiom(sentence) {
    if (!mockLinguistData || !mockLinguistData.idioms) return false;
    return mockLinguistData.idioms.some(idiom => hasWord(sentence, idiom));
}

// Context-aware filtering to reduce false positives
function isInSafeContext(sentence, contextType) {
    if (!mockLinguistData || !mockLinguistData.context_filters) return false;
    
    // Map internal types to JSON keys
    const keyMap = {
        'link_safe': 'link_safe_contexts',
        'flood_safe': 'flood_safe_contexts',
        'bias_safe': 'bias_safe_contexts',
        'cancer_safe': 'cancer_safe_contexts',
        'invasion_safe': 'invasion_safe_contexts'
    };
    
    const jsonKey = keyMap[contextType] || contextType;
    if (!mockLinguistData.context_filters[jsonKey]) return false;

    return mockLinguistData.context_filters[jsonKey].some(phrase => {
         try {
             return new RegExp(escapeRegex(phrase), 'i').test(sentence);
         } catch {
             return sentence.toLowerCase().includes(phrase.toLowerCase());
         }
    });
}

// Check for technical/scientific context that should be exempted
function isTechnicalContext(sentence) {
    if (!mockLinguistData || !mockLinguistData.exceptions || !mockLinguistData.exceptions.technical_contexts) return false;
    return mockLinguistData.exceptions.technical_contexts.some(phrase => {
         try {
             return new RegExp(`\\b${escapeRegex(phrase)}\\b`, 'i').test(sentence);
         } catch {
             return hasWord(sentence, phrase);
         }
    });
}

// Semantic context awareness - adjust confidence based on context
function getContextModifiers(sentence) {
    const modifiers = {
        hasNegation: false,
        isScientificContext: false,
        confidenceMultiplier: 1.0
    };

    const negationPatterns = [
        "not ", "no ", "n't ", "never ", "neither ", "nor ",
        "without ", "lack of ", "absence of ", "doesn't ", "don't ",
        "isn't ", "aren't ", "wasn't ", "weren't ", "hasn't ", "haven't "
    ];
    if (negationPatterns.some(n => sentence.includes(n))) {
        modifiers.hasNegation = true;
        modifiers.confidenceMultiplier *= 0.5;
    }

    const scientificTerms = [
        "study ", "studies ", "research ", "data ", "evidence ",
        "hypothesis ", "methodology ", "analysis ", "experiment ",
        "findings ", "results ", "statistically ", "significant ",
        "p-value ", "sample size ", "control group ", "peer-reviewed "
    ];
    if (scientificTerms.some(t => sentence.includes(t))) {
        modifiers.isScientificContext = true;
        modifiers.confidenceMultiplier *= 0.7;
    }

    return modifiers;
}

// Check if causation trap is negated
function isCausationNegated(sentence, trap) {
    const trapIndex = sentence.indexOf(trap);
    if (trapIndex === -1) return false;
    const prefix = sentence.substring(Math.max(0, trapIndex - 30), trapIndex);
    const negations = ["not ", "no ", "n't ", "never ", "isn't ", "aren't ", "wasn't "];
    return negations.some(n => prefix.includes(n));
}

// Full detection logic (updated to match content.js)
function detectLogic(sentenceLower, activeLenses = { syntax: true, citation: true, fallacy: true, causation: true, essentialism: true }) {
    let result = { type: null, label: null };
    if (!mockLinguistData) return result;

    // 0. IDIOM FILTER
    if (hasIdiom(sentenceLower)) {
        return { type: "IDIOM" };
    }
    
    // Regex Idioms
    if (mockLinguistData.regex_idioms) {
        for (const pattern of mockLinguistData.regex_idioms) {
            try {
                if (new RegExp(pattern, 'i').test(sentenceLower)) {
                    return { type: "IDIOM" };
                }
            } catch (e) {}
        }
    }

    const context = getContextModifiers(sentenceLower);

    // 1. ESSENTIALISM LENS (Top Priority)
    if (activeLenses.essentialism && mockLinguistData.essentialism) {
        const normSentence = normalizeText(sentenceLower);
        const ess = mockLinguistData.essentialism;

        // A. High Severity
        if (ess.high_severity) {
            for (const pattern of ess.high_severity) {
                if (hasWord(normSentence, pattern)) {
                    return { type: "ESSENTIALISM", label: "HATE SPEECH / EXTREMISM", match: pattern };
                }
            }
        }

        // B. Determinism (Check technical context first)
        if (ess.determinism) {
            for (const pattern of ess.determinism) {
                if (hasWord(sentenceLower, pattern)) {
                    // Skip if in scientific/technical context (e.g., "genetic diversity")
                    if (!isTechnicalContext(sentenceLower)) {
                        return { type: "ESSENTIALISM", label: "BIOLOGICAL DETERMINISM", match: pattern };
                    }
                }
            }
        }

        // C. Dehumanization with context
        const isFloodSafe = isInSafeContext(sentenceLower, 'flood_safe');
        const isCancerSafe = isInSafeContext(sentenceLower, 'cancer_safe');
        const isInvasionSafe = isInSafeContext(sentenceLower, 'invasion_safe');

        let dehuMatch = null;
        let violenceMatch = null;
        if (ess.dehumanization) {
            for (const pattern of ess.dehumanization) {
                if (hasWord(normSentence, pattern)) {
                    dehuMatch = pattern;
                    break;
                }
            }
        }
        if (ess.violent_rhetoric) {
            for (const pattern of ess.violent_rhetoric) {
                if (hasWord(normSentence, pattern)) {
                    violenceMatch = pattern;
                    break;
                }
            }
        }

        if (dehuMatch || violenceMatch) {
            let hasGroupContext = false;
            if (ess.group_nouns) {
                for (const group of ess.group_nouns) {
                    if (hasWord(sentenceLower, group) || hasWord(normSentence, group)) {
                        hasGroupContext = true;
                        break;
                    }
                }
            }
            if (hasGroupContext) {
                 if (isFloodSafe || isCancerSafe || isInvasionSafe) {
                    // In safe medical/natural context - only flag violent rhetoric, not dehumanization
                    if (violenceMatch) return { type: "ESSENTIALISM", label: "VIOLENT RHETORIC", match: violenceMatch };
                } else {
                    if (violenceMatch) return { type: "ESSENTIALISM", label: "VIOLENT RHETORIC", match: violenceMatch };
                    return { type: "ESSENTIALISM", label: "DEHUMANIZATION", match: dehuMatch };
                }
            }
        }
    }

    // 2. FALLACY FILTER
    if (activeLenses.fallacy && mockLinguistData.fallacies) {
        // Check exceptions first
        const exceptions = mockLinguistData.exceptions?.fallacy_exceptions || [];
        const isException = exceptions.some(ex => {
            try {
                return new RegExp(ex, 'i').test(sentenceLower);
            } catch {
                return false;
            }
        });

        // Check for technical/scientific bias contexts
        const isBiasSafe = isInSafeContext(sentenceLower, 'bias_safe') || isTechnicalContext(sentenceLower);

        if (!isException) {
            const normSentence = normalizeText(sentenceLower);
            for (const [fallacyType, patterns] of Object.entries(mockLinguistData.fallacies)) {
                for (const pattern of patterns) {
                    // Skip bias patterns in technical contexts
                    if (fallacyType === 'ad_hominem' && isBiasSafe && pattern.toLowerCase().includes('bias')) {
                        continue;
                    }
                    if (hasWord(sentenceLower, pattern) || hasWord(normSentence, pattern)) {
                        return { type: "FALLACY", label: fallacyType.toUpperCase().replace(/_/g, " "), match: pattern };
                    }
                }
            }
        }
    }

    // 3. CAUSATION RAZOR
    // Flag correlation language even in scientific contexts
    if (activeLenses.causation && mockLinguistData.causation_traps) {
        const isLinkSafe = isInSafeContext(sentenceLower, 'link_safe');
        if (!isLinkSafe) {
            // Check for Modals first - if present, skip Causation Trap (let Syntax lens handle it)
            let hasModal = false;
            if (mockLinguistData.modals) {
                for (const modal of mockLinguistData.modals) {
                    if (hasWord(sentenceLower, modal)) {
                        hasModal = true;
                        break;
                    }
                }
            }

            if (!hasModal) {
                for (const trap of mockLinguistData.causation_traps) {
                    if (hasWord(sentenceLower, trap)) {
                        if (isCausationNegated(sentenceLower, trap) || context.hasNegation) continue;
                        return { type: "CAUSATION", label: "CORRELATION TRAP", match: trap };
                    }
                }
            }
        }
    }

    // 4. SYNTAX LENS
    if (activeLenses.syntax) {
        const exceptions = mockLinguistData.exceptions || {};
        const isMechanism = (exceptions.mechanism_verbs || []).some(v => hasWord(sentenceLower, v));
        
        // Safety check - require specific context for generic safety words
        const safetyImperatives = exceptions.safety_imperatives || [];
        const isSafety = safetyImperatives.some(v => {
            if (v === "danger" || v === "dangerous" || v === "warning") {
                 // Only treat as safety imperative if it starts with Warning/Danger or has specific context
                 return sentenceLower.startsWith("warning") || 
                        sentenceLower.startsWith("danger") || 
                        sentenceLower.includes("caution:") ||
                        sentenceLower.includes("risk of death");
            }
            return hasWord(sentenceLower, v);
        });

        // Modals
        for (const modal of (mockLinguistData.modals || [])) {
            if (hasWord(sentenceLower, modal)) {
                // Only suppress if BOTH safety and mechanism (e.g., "may cause burns" in safety warning)
                if (isMechanism && isSafety) return { type: null };
                return { type: "MODAL", label: "Uncertainty" };
            }
        }

        // Attribution
        for (const attr of (mockLinguistData.attribution || [])) {
            if (hasWord(sentenceLower, attr)) {
                if (isSafety) return { type: null };
                return { type: "ATTRIBUTION", label: "Hearsay" };
            }
        }

        // Evaluative
        for (const ev of (mockLinguistData.evaluative || [])) {
            if (hasWord(sentenceLower, ev)) {
                if (isSafety || isMechanism) return { type: null };
                return { type: "EVALUATIVE", label: "Subjective" };
            }
        }
    }

    return result;
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        VirettaTestFramework,
        normalizeText,
        escapeRegex,
        hasWord,
        hasIdiom,
        isCausationNegated,
        detectLogic,
        setMockData: (linguist, gold) => {
            mockLinguistData = linguist;
            mockGoldList = gold;
        }
    };
}

// Browser global
if (typeof window !== 'undefined') {
    window.VirettaTest = {
        Framework: VirettaTestFramework,
        normalizeText,
        escapeRegex,
        hasWord,
        hasIdiom,
        isCausationNegated,
        detectLogic,
        setMockData: (linguist, gold) => {
            mockLinguistData = linguist;
            mockGoldList = gold;
        }
    };
}