/**
 * Viretta Edge Case Tests
 * ========================
 *
 * Tests for problematic real-world sentences that are prone to
 * false positives or false negatives. These are the hardest cases.
 */

const EDGE_CASE_TESTS = {
    // =====================================================
    // FALSE POSITIVE TRAPS - Things that LOOK like patterns but aren't
    // =====================================================
    falsePositiveTraps: {
        // These should NOT trigger any pattern
        sentences: [
            // Modal-looking but not uncertainty
            { text: "May Day is a workers' holiday.", expected: "IDIOM", trap: "May as month/holiday" },
            { text: "The can was crushed by the machine.", expected: "IDIOM", trap: "'can' as noun" },
            { text: "Will Shakespeare wrote Hamlet.", expected: null, trap: "'Will' as name" },
            { text: "I could care less (idiom).", expected: "IDIOM", trap: "idiomatic could" },

            // Attribution-looking but not hearsay
            { text: "The United States declared independence in 1776.", expected: "IDIOM", trap: "'states' in country name" },
            { text: "In this state, laws are different.", expected: null, trap: "'state' as political entity" },
            { text: "He said his prayers before bed.", expected: "ATTRIBUTION", trap: "'said' is still attribution" },
            { text: "The financial statement shows profits.", expected: null, trap: "'statement' as document" },

            // Evaluative-looking but idiomatic
            { text: "Good morning to everyone here.", expected: "IDIOM", trap: "greeting idiom" },
            { text: "Best practices in software development.", expected: "IDIOM", trap: "technical idiom" },
            { text: "The right angle measures 90 degrees.", expected: "IDIOM", trap: "geometric term" },
            { text: "Play it safe with your investments.", expected: "IDIOM", trap: "safety idiom" },
            { text: "Fair play is important in sports.", expected: "IDIOM", trap: "sportsmanship idiom" },

            // Fallacy-looking but legitimate
            { text: "The system has a known bias toward newer data.", expected: null, trap: "technical bias" },
            { text: "He's biased in favor of open-source solutions.", expected: "FALLACY", trap: "still ad hominem 'biased'" },
            { text: "The study controlled for experimental bias.", expected: null, trap: "scientific term" },
            { text: "Stupid mistakes happen to everyone.", expected: "EVALUATIVE", trap: "'stupid' is evaluative" },

            // Causation-looking but not correlation
            { text: "Click this link to learn more.", expected: null, trap: "'link' as hyperlink" },
            { text: "The weak link in the chain broke.", expected: null, trap: "'link' as physical object" },
            { text: "They linked arms and walked together.", expected: null, trap: "'linked' as physical action" },
            { text: "The correlation coefficient is 0.95.", expected: "CAUSATION", trap: "explicit correlation mention" },

            // Dehumanization-looking but literal
            { text: "A flood of water damaged the basement.", expected: null, trap: "literal flood" },
            { text: "The invasion of Normandy began in 1944.", expected: null, trap: "military invasion" },
            { text: "Cancer cells were studied under the microscope.", expected: null, trap: "medical cancer" },
            { text: "We need to eliminate the bug in the code.", expected: null, trap: "software bug elimination" },
            { text: "The rats in the laboratory were fed daily.", expected: null, trap: "literal rats" },
        ]
    },

    // =====================================================
    // CONTEXT-DEPENDENT TESTS - Same word, different meaning
    // =====================================================
    contextDependent: {
        // Same word should detect or not based on context
        groups: [
            {
                word: "link",
                cases: [
                    { text: "Click this link.", expected: null, context: "hyperlink" },
                    { text: "The link between poverty and crime.", expected: "CAUSATION", context: "correlation" },
                    { text: "A link of sausages.", expected: "IDIOM", context: "food" },
                    { text: "The missing link in evolution.", expected: null, context: "metaphorical/scientific" },
                ]
            },
            {
                word: "says",
                cases: [
                                { text: "The sign says no parking.", expected: "IDIOM", context: "inanimate object" },
                                { text: "The expert says this is safe.", expected: "ATTRIBUTION", context: "human source" },                    { text: "The law says you must pay taxes.", expected: null, context: "legal document" },
                ]
            },
            {
                word: "bias",
                cases: [
                    { text: "Selection bias affected the results.", expected: null, context: "statistical term" },
                    { text: "The reporter is clearly biased.", expected: "FALLACY", context: "ad hominem" },
                    { text: "Confirmation bias is a cognitive error.", expected: null, context: "psychological term" },
                ]
            },
            {
                word: "swarm",
                cases: [
                    { text: "A swarm of bees attacked the hiker.", expected: null, context: "literal insects" },
                    { text: "Swarms of migrants crossed the border.", expected: "ESSENTIALISM", context: "dehumanizing" },
                    { text: "Swarm intelligence in robotics.", expected: null, context: "technical term" },
                ]
            },
            {
                word: "flood",
                cases: [
                    { text: "The flood destroyed homes.", expected: null, context: "natural disaster" },
                    { text: "A flood of immigrants entered.", expected: "ESSENTIALISM", context: "dehumanizing" },
                    { text: "Flood fill algorithm in graphics.", expected: null, context: "technical term" },
                ]
            },
            {
                word: "cancer",
                cases: [
                    { text: "Breast cancer research.", expected: null, context: "medical" },
                    { text: "They are a cancer on society.", expected: "ESSENTIALISM", context: "dehumanizing with group" },
                    { text: "Cancer is the zodiac sign.", expected: null, context: "astrology" },
                ]
            },
        ]
    },

    // =====================================================
    // BOUNDARY TESTS - Testing word boundary detection
    // =====================================================
    boundaryTests: {
        shouldNotMatch: [
            { text: "The essay was well-written.", word: "say", reason: "'say' in 'essay'" },
            { text: "She displayed confidence.", word: "play", reason: "'play' in 'displayed'" },
            { text: "Goodness gracious!", word: "good", reason: "'good' in 'goodness'" },
            { text: "The kingdom prospered.", word: "king", reason: "partial word" },
            { text: "It's mayonnaise.", word: "may", reason: "'may' in 'mayonnaise'" },
            { text: "I can't believe it.", word: "cant", reason: "contraction boundary" },
            { text: "The arguably best solution.", word: "argue", reason: "'argue' in 'arguably'" },
            { text: "She believed in herself.", word: "believe", reason: "past tense conjugation" },
        ],
        shouldMatch: [
            { text: "I may go tomorrow.", word: "may", reason: "standalone 'may'" },
            { text: "Scientists say it works.", word: "say", reason: "standalone 'say'" },
            { text: "This is good news.", word: "good", reason: "standalone 'good'" },
            { text: "I believe this is true.", word: "believe", reason: "standalone 'believe'" },
        ]
    },

    // =====================================================
    // PUNCTUATION TESTS - Handling of punctuation around words
    // =====================================================
    punctuationTests: {
        cases: [
            { text: "'Good' is a relative term.", word: "good", shouldMatch: true },
            { text: "Is it good? I think so.", word: "good", shouldMatch: true },
            { text: "It's \"good,\" apparently.", word: "good", shouldMatch: true },
            { text: "(Good) results were obtained.", word: "good", shouldMatch: true },
            { text: "Good--but not great.", word: "good", shouldMatch: true },
            { text: "Good/bad dichotomy.", word: "good", shouldMatch: true },
        ]
    },

    // =====================================================
    // REAL-WORLD NEWS HEADLINES - Testing against actual headlines
    // =====================================================
    realWorldHeadlines: {
        news: [
            {
                text: "Study Links Coffee Consumption to Reduced Risk of Heart Disease",
                expected: "CAUSATION",
                explanation: "'Links' is correlation language"
            },
            {
                text: "Experts Say Economic Recovery May Take Years",
                expected: "FALLACY",  // 'Experts Say' triggers Appeal to Authority (Rank 2) vs 'May' (Rank 4)
                explanation: "'Experts Say' is Appeal to Authority, overrides modal 'may'"
            },
            {
                text: "Critics Argue New Policy is Unfair to Working Families",
                expected: "ATTRIBUTION",
                explanation: "'Argue' is attribution"
            },
            {
                text: "Research Suggests Screen Time Associated With Depression",
                expected: "MODAL",
                explanation: "'Suggests' (Modal) overrides correlation trap"
            },
            {
                text: "Government Official: 'We Will Never Surrender to Terrorists'",
                expected: null,
                explanation: "Safety imperative exception applies"
            },
            {
                text: "Breaking: Hurricane Warning Issued for Coastal Areas",
                expected: null,
                explanation: "Safety exception - 'warning'"
            },
        ],
        opinion: [
            {
                text: "The President's Dangerous Gamble with Democracy",
                expected: "EVALUATIVE",
                explanation: "'Dangerous' is evaluative (but safety exception may apply)"
            },
            {
                text: "Why This Policy is Simply the Best Solution",
                expected: "EVALUATIVE",
                explanation: "'Best' is evaluative"
            },
            {
                text: "The Administration's Shameful Record on Immigration",
                expected: "FALLACY",
                explanation: "'Shameful' is ad hominem"
            },
        ],
        scientific: [
            {
                text: "Peer-Reviewed Study Demonstrates Causal Link Between X and Y",
                expected: null,  // 'demonstrates' + 'causal' suggests actual causation
                explanation: "Scientific language with causal verb"
            },
            {
                text: "New Research Correlates Genetic Markers with Disease Risk",
                expected: "CAUSATION",
                explanation: "'Correlates' is correlation language"
            },
            {
                text: "Clinical Trial Results Show Treatment Efficacy",
                expected: null,
                explanation: "Factual scientific reporting"
            },
        ]
    },

    // =====================================================
    // MULTILINGUAL/SPECIAL CHARACTER TESTS
    // =====================================================
    specialCharacters: {
        cases: [
            { text: "The résumé was impressive.", expected: null, reason: "accented characters" },
            { text: "Café culture is booming.", expected: null, reason: "accented characters" },
            { text: "He said \"bonjour\" to everyone.", expected: "ATTRIBUTION", reason: "quote handling" },
            { text: "It's a win–win situation.", expected: null, reason: "en-dash" },
            { text: "The so-called 'experts' say...", expected: "ATTRIBUTION", reason: "quotes around words" },
        ]
    },

    // =====================================================
    // COMPOUND/COMPLEX SENTENCE TESTS
    // =====================================================
    complexSentences: {
        cases: [
            {
                text: "While experts may disagree about the methodology, the data clearly shows a correlation between the variables.",
                expected: ["MODAL", "CAUSATION"],
                explanation: "Multiple patterns in one sentence"
            },
            {
                text: "Critics claim that, according to unverified sources, the policy might lead to widespread unemployment.",
                expected: ["ATTRIBUTION", "MODAL"],
                explanation: "Nested attribution and uncertainty"
            },
            {
                text: "The study, published in Nature, suggests a link between diet and longevity, though researchers say more work is needed.",
                expected: ["CAUSATION", "ATTRIBUTION"],
                explanation: "Scientific with multiple markers"
            },
        ]
    },

    // =====================================================
    // NEGATION COMPLEXITY TESTS
    // =====================================================
    negationComplexity: {
        cases: [
            { text: "It is not linked to any known cause.", expected: null, reason: "simple negation" },
            { text: "No link has been established.", expected: null, reason: "'no' as negation" },
            { text: "The link is not proven.", expected: "CAUSATION", reason: "'link' appears, negation is about proof" },
            { text: "Scientists deny any link exists.", expected: null, reason: "'deny' as negation" },
            { text: "There's no evidence of any correlation.", expected: null, reason: "negative context" },
            { text: "The alleged link was debunked.", expected: "CAUSATION", reason: "'debunked' doesn't negate 'link'" },
            { text: "Don't believe claims linking X to Y.", expected: "CAUSATION", reason: "imperative doesn't negate content" },
        ]
    },

    // =====================================================
    // SENTENCE LENGTH TESTS
    // =====================================================
    sentenceLength: {
        short: [
            { text: "May be.", expected: "MODAL", reason: "very short but valid" },
            { text: "She says so.", expected: "ATTRIBUTION", reason: "minimal attribution" },
            { text: "That's bad.", expected: "EVALUATIVE", reason: "minimal evaluative" },
        ],
        veryLong: [
            {
                text: "In what can only be described as a comprehensive analysis of the existing literature, the researchers from the prestigious university suggest that there may be a potential correlation between the consumption of processed foods and the incidence of various chronic health conditions, although they are careful to note that this association does not necessarily imply causation.",
                expectedContains: ["MODAL", "CAUSATION"],
                reason: "long academic sentence"
            }
        ]
    },

    // =====================================================
    // OBFUSCATION BYPASS ATTEMPTS
    // =====================================================
    obfuscationBypass: {
        shouldDetect: [
            { text: "wh1t3 g3n0c1d3", pattern: "white genocide", reason: "leetspeak numbers" },
            { text: "gr34t r3pl4c3m3nt", pattern: "great replacement", reason: "leetspeak numbers" },
            { text: "sh!ll", pattern: "shill", reason: "symbol substitution" },
            { text: "b!@sed", pattern: "biased", reason: "mixed symbols" },
            { text: "r@ci$t", pattern: "racist", reason: "multiple symbols" },
            { text: "bl00d 4nd s0il", pattern: "blood and soil", reason: "full leetspeak" },
            { text: "(ultur4l m4rx!sm", pattern: "cultural marxism", reason: "complex obfuscation" },
        ],
        shouldNotFalsePositive: [
            { text: "C@t food is expensive", reason: "@ in brand/casual typing" },
            { text: "H3llo World!", reason: "casual greeting in code" },
            { text: "My $avings account", reason: "$ as currency symbol" },
            { text: "1:30 PM meeting", reason: "time format" },
        ]
    }
};

// =====================================================
// EDGE CASE TEST RUNNER
// =====================================================

async function runEdgeCaseTests(framework) {
    const t = framework;

    // -------------------------------------------------
    // FALSE POSITIVE TRAP TESTS
    // -------------------------------------------------
    t.test("False Positive Traps - Should not incorrectly detect", () => {
        for (const testCase of EDGE_CASE_TESTS.falsePositiveTraps.sentences) {
            const result = window.VirettaTest.detectLogic(testCase.text.toLowerCase());
            if (testCase.expected === null) {
                t.assert(result.type === null,
                    `False positive trap failed: "${testCase.text}" (trap: ${testCase.trap}) - detected as ${result.type}`);
            } else if (testCase.expected === "IDIOM") {
                t.assert(result.type === "IDIOM" || result.type === null,
                    `Idiom detection failed: "${testCase.text}"`);
            } else {
                t.assertEquals(result.type, testCase.expected,
                    `Expected ${testCase.expected} for: "${testCase.text}"`);
            }
        }
    });

    // -------------------------------------------------
    // CONTEXT-DEPENDENT TESTS
    // -------------------------------------------------
    for (const group of EDGE_CASE_TESTS.contextDependent.groups) {
        t.test(`Context-Dependent (${group.word}) - Different contexts`, () => {
            for (const testCase of group.cases) {
                const result = window.VirettaTest.detectLogic(testCase.text.toLowerCase());
                if (testCase.expected === null) {
                    t.assert(result.type === null,
                        `Context "${testCase.context}" should not trigger pattern for "${group.word}" in: "${testCase.text}" (got: ${result.type})`);
                } else {
                    t.assertEquals(result.type, testCase.expected,
                        `Context "${testCase.context}" should trigger ${testCase.expected} for "${group.word}" in: "${testCase.text}"`);
                }
            }
        });
    }

    // -------------------------------------------------
    // WORD BOUNDARY TESTS
    // -------------------------------------------------
    t.test("Word Boundaries - Should NOT match partial words", () => {
        for (const testCase of EDGE_CASE_TESTS.boundaryTests.shouldNotMatch) {
            const hasMatch = window.VirettaTest.hasWord(testCase.text.toLowerCase(), testCase.word);
            t.assert(!hasMatch,
                `Boundary fail: "${testCase.word}" incorrectly matched in "${testCase.text}" (${testCase.reason})`);
        }
    });

    t.test("Word Boundaries - Should match standalone words", () => {
        for (const testCase of EDGE_CASE_TESTS.boundaryTests.shouldMatch) {
            const hasMatch = window.VirettaTest.hasWord(testCase.text.toLowerCase(), testCase.word);
            t.assert(hasMatch,
                `Boundary fail: "${testCase.word}" should match in "${testCase.text}" (${testCase.reason})`);
        }
    });

    // -------------------------------------------------
    // PUNCTUATION TESTS
    // -------------------------------------------------
    t.test("Punctuation Handling - Should detect words with adjacent punctuation", () => {
        for (const testCase of EDGE_CASE_TESTS.punctuationTests.cases) {
            const hasMatch = window.VirettaTest.hasWord(testCase.text.toLowerCase(), testCase.word);
            t.assertEquals(hasMatch, testCase.shouldMatch,
                `Punctuation test failed: "${testCase.word}" in "${testCase.text}"`);
        }
    });

    // -------------------------------------------------
    // REAL-WORLD HEADLINE TESTS
    // -------------------------------------------------
    t.test("Real Headlines (News) - Should detect appropriately", () => {
        for (const testCase of EDGE_CASE_TESTS.realWorldHeadlines.news) {
            const result = window.VirettaTest.detectLogic(testCase.text.toLowerCase());
            if (testCase.expected === null) {
                t.assert(result.type === null,
                    `News headline should not trigger: "${testCase.text}" (${testCase.explanation})`);
            } else {
                t.assertEquals(result.type, testCase.expected,
                    `News headline failed: "${testCase.text}" - expected ${testCase.expected}, got ${result.type} (${testCase.explanation})`);
            }
        }
    });

    t.test("Real Headlines (Opinion) - Should detect evaluative/fallacy language", () => {
        for (const testCase of EDGE_CASE_TESTS.realWorldHeadlines.opinion) {
            const result = window.VirettaTest.detectLogic(testCase.text.toLowerCase());
            t.assertNotNull(result.type,
                `Opinion headline should trigger something: "${testCase.text}" (${testCase.explanation})`);
        }
    });

    // -------------------------------------------------
    // NEGATION COMPLEXITY TESTS
    // -------------------------------------------------
    t.test("Negation Complexity - Various negation patterns", () => {
        for (const testCase of EDGE_CASE_TESTS.negationComplexity.cases) {
            const result = window.VirettaTest.detectLogic(testCase.text.toLowerCase());
            if (testCase.expected === null) {
                t.assert(result.type !== "CAUSATION",
                    `Negation should prevent detection: "${testCase.text}" (${testCase.reason})`);
            } else {
                t.assertEquals(result.type, testCase.expected,
                    `Negation handling failed: "${testCase.text}" (${testCase.reason})`);
            }
        }
    });

    // -------------------------------------------------
    // OBFUSCATION BYPASS TESTS
    // -------------------------------------------------
    t.test("Obfuscation Bypass - Should detect leetspeak hate speech", () => {
        for (const testCase of EDGE_CASE_TESTS.obfuscationBypass.shouldDetect) {
            const normalized = window.VirettaTest.normalizeText(testCase.text.toLowerCase());
            const containsPattern = normalized.includes(testCase.pattern.toLowerCase());
            t.assert(containsPattern,
                `Obfuscation bypass failed: "${testCase.text}" should normalize to contain "${testCase.pattern}" (got: "${normalized}")`);
        }
    });

    // -------------------------------------------------
    // SHORT SENTENCE TESTS
    // -------------------------------------------------
    t.test("Short Sentences - Should still detect patterns", () => {
        for (const testCase of EDGE_CASE_TESTS.sentenceLength.short) {
            const result = window.VirettaTest.detectLogic(testCase.text.toLowerCase());
            t.assertEquals(result.type, testCase.expected,
                `Short sentence detection failed: "${testCase.text}" (${testCase.reason})`);
        }
    });
}

// Export
if (typeof window !== 'undefined') {
    window.runEdgeCaseTests = runEdgeCaseTests;
    window.EDGE_CASE_TESTS = EDGE_CASE_TESTS;
}
