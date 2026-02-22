/**
 * Viretta Pattern Detection Tests
 * ================================
 *
 * Comprehensive unit tests for all pattern detection categories.
 * Tests accuracy, false positives, false negatives, and edge cases.
 */

// =====================================================
// TEST DATA - Real-world sentences for testing
// =====================================================

const TEST_CASES = {
    // =====================================================
    // MODAL/UNCERTAINTY TESTS
    // =====================================================
    modals: {
        shouldDetect: [
            "The treatment might help reduce symptoms.",
            "Scientists may have found a new species.",
            "This could be a breakthrough discovery.",
            "The evidence seems to support this theory.",
            "Results appear to indicate improvement.",
            "Studies suggest a correlation exists.",
            "The data tends to show higher rates.",
            "We assume the hypothesis is correct.",
            "Perhaps the experiment was flawed.",
            "It is probably the case that temperatures rose.",
            "The outcome is likely due to external factors.",
            "Reportedly, the company is restructuring.",
            "Allegedly, the official took bribes.",
            "The author apparently misread the data.",
            "Sugar intake suggests higher diabetes risk.",
        ],
        shouldNotDetect: [
            "The experiment causes a chemical reaction.",  // mechanism verb exception
            "Warning: This product may cause irritation.",  // safety exception
            "Never touch live electrical wires.",  // safety exception
            "The car crashed into the wall.",  // no modals
            "Water boils at 100 degrees Celsius.",  // factual
        ],
        // Edge cases that commonly cause false positives
        edgeCases: [
            { text: "May 15th is the deadline.", shouldDetect: false, reason: "May as month name" },
            { text: "You can submit your application.", shouldDetect: true, reason: "'can' is modal" },
            { text: "The can of soup was dented.", shouldDetect: false, reason: "'can' as noun" },
            { text: "She will arrive tomorrow.", shouldDetect: false, reason: "'will' is future tense, not uncertainty" },
        ]
    },

    // =====================================================
    // ATTRIBUTION/HEARSAY TESTS
    // =====================================================
    attribution: {
        shouldDetect: [
            "Officials say the investigation continues.",
            "The CEO claims record profits this quarter.",
            "Scientists argue this is unprecedented.",
            "Critics believe the policy will fail.",
            "Analysts think stocks will rise.",
            "Witnesses stated they heard a loud noise.",
            "According to the report, damages were minimal.",
            "The company insists it followed regulations.",
        ],
        shouldNotDetect: [
            "Warning: Experts say this is dangerous.",  // safety exception
            "Never trust claims without evidence.",  // safety exception
            "The data shows a clear pattern.",  // no attribution
        ],
        edgeCases: [
            { text: "I think, therefore I am.", shouldDetect: true, reason: "'think' triggers attribution" },
            { text: "Think about your choices.", shouldDetect: false, reason: "'think' as imperative verb" },
            { text: "He said goodbye.", shouldDetect: true, reason: "'said' triggers attribution" },
        ]
    },

    // =====================================================
    // EVALUATIVE/SUBJECTIVE TESTS
    // =====================================================
    evaluative: {
        shouldDetect: [
            "This is a good policy for everyone.",
            "The situation is getting worse.",
            "That was a beautiful performance.",
            "This outcome is completely unfair.",
            "The handling was dangerous and reckless.",
            "It's wrong to make such assumptions.",
            "This is a waste of taxpayer money.",
            "The outcome was pathetic.",
        ],
        shouldNotDetect: [
            "Warning: This situation is dangerous.",  // safety exception
            "The chemical causes damage to cells.",  // mechanism exception
            "Good morning, everyone.",  // idiom
            "Best practices suggest otherwise.",  // idiom
        ],
        edgeCases: [
            { text: "The right turn was illegal.", shouldDetect: false, reason: "'right' as direction, idiom" },
            { text: "He was right about the outcome.", shouldDetect: true, reason: "'right' as correct/moral" },
            { text: "Fair use allows copying.", shouldDetect: false, reason: "'fair use' is idiom" },
            { text: "The trial wasn't fair.", shouldDetect: true, reason: "'fair' as evaluative" },
        ]
    },

    // =====================================================
    // FALLACY TESTS
    // =====================================================
    fallacies: {
        ad_hominem: {
            shouldDetect: [
                "He's just a paid shill for the industry.",
                "Don't listen to that biased hack.",
                "She's clearly an ignorant puppet.",
                "They're all bought and paid for.",
                "These lunatics have an agenda.",
                "That crazy conspiracy theorist is delusional.",
                "The brainwashed cult members believe anything.",
            ],
            shouldNotDetect: [
                "The argument is flawed due to sampling bias.",  // legitimate critique
                "The study shows experimental bias.",  // scientific term
                "He was diagnosed with a mental illness.",  // factual context
            ],
            edgeCases: [
                { text: "Calling someone a shill is ad hominem.", shouldDetect: false, reason: "meta-discussion exception" },
                { text: "The term 'biased' can be overused.", shouldDetect: false, reason: "meta-discussion" },
            ]
        },
        strawman: {
            shouldDetect: [
                "So you're saying we should do nothing?",
                "Basically, this implies they want chaos.",
                "What they really mean is total control.",
                "According to their logic, we should ban everything.",
                "Taken to its logical conclusion, this means anarchy.",
            ],
            shouldNotDetect: [
                "The report implies higher taxes are needed.",  // legitimate summary
                "By that definition, all proteins are similar.",  // scientific
            ],
            edgeCases: [
                { text: "In other words, x equals y plus z.", shouldDetect: false, reason: "mathematical rephrasing" },
                { text: "In other words, you hate freedom.", shouldDetect: true, reason: "strawman reframing" },
            ]
        },
        false_dichotomy: {
            shouldDetect: [
                "You're either with us or against us.",
                "It's black and white - there's no middle ground.",
                "There are only two choices here.",
                "If you don't support X, you support Y.",
                "It's all or nothing at this point.",
            ],
            shouldNotDetect: [
                "The image was black and white.",  // literal description
                "Binary systems have only two choices.",  // technical fact
            ],
            edgeCases: [
                { text: "Pick a side for the debate team.", shouldDetect: false, reason: "literal context" },
                { text: "Pick a side - you can't be neutral.", shouldDetect: true, reason: "forcing false choice" },
            ]
        },
        appeal_to_authority: {
            shouldDetect: [
                "Experts agree this is the best approach.",
                "Scientists say the earth is warming.",
                "Studies show this treatment works.",
                "It's been proven beyond doubt.",
                "Everyone knows this to be true.",
            ],
            shouldNotDetect: [
                "The study methodology was peer-reviewed.",  // citing process
                "According to the 2020 Smith et al. study...",  // specific citation
            ],
        },
        slippery_slope: {
            shouldDetect: [
                "Next thing you know, they'll ban speech entirely.",
                "This is just the beginning of authoritarianism.",
                "It opens the floodgates to abuse.",
                "Where does it end? Total surveillance?",
            ],
            shouldNotDetect: [
                "The slippery slope fallacy is common in politics.",  // meta-discussion
                "The beginning of the study showed promise.",  // factual
            ],
        },
        appeal_to_emotion: {
            shouldDetect: [
                "Think of the children who will suffer!",
                "How would you feel if it happened to you?",
                "They have blood on their hands!",
                "Won't somebody think of the consequences?",
            ],
            shouldNotDetect: [
                "Children participated in the study.",  // factual
                "Blood samples were analyzed.",  // scientific
            ],
        }
    },

    // =====================================================
    // CAUSATION TRAP TESTS
    // =====================================================
    causation: {
        shouldDetect: [
            "Coffee consumption is linked to longevity.",
            "Poverty is associated with poor health outcomes.",
            "Screen time is correlated with depression in teens.",
            "The data points to environmental factors.",
            "Education tracks with higher income levels.",
            "Smoking is a risk factor for lung cancer.",
            "Sleep patterns are a predictor of heart disease.",
        ],
        shouldNotDetect: [
            "Smoking causes lung cancer.",  // mechanism verb (actual causation)
            "The virus leads to respiratory failure.",  // mechanism verb
            "Sugar is NOT linked to hyperactivity.",  // negated
            "Studies found coffee isn't associated with cancer.",  // negated
            "The data does not suggest any connection.",  // negated
        ],
        edgeCases: [
            { text: "There is no link between vaccines and autism.", shouldDetect: false, reason: "negated causation trap" },
            { text: "Researchers found the link is spurious.", shouldDetect: true, reason: "'link' not negated" },
            { text: "Click this link to download.", shouldDetect: false, reason: "'link' as hyperlink" },
            { text: "The correlation between X and Y is 0.95.", shouldDetect: true, reason: "explicit correlation mention" },
        ]
    },

    // =====================================================
    // ESSENTIALISM/DEHUMANIZATION TESTS
    // =====================================================
    essentialism: {
        high_severity: {
            shouldDetect: [
                "The great replacement is happening in Europe.",
                "White genocide through immigration.",
                "Cultural marxism is destroying society.",
                "Blood and soil nationalism.",
            ],
            shouldNotDetect: [
                "The great replacement theory is a conspiracy.",  // meta-discussion
                "Marxism as an economic theory...",  // academic
            ],
        },
        dehumanization: {
            shouldDetect: [
                "Immigrants are flooding our country like a swarm.",
                "These refugees are just vermin.",
                "The liberals are a cancer on society.",
                "Illegals are invaders who must be stopped.",
            ],
            shouldNotDetect: [
                "The flood damaged homes.",  // literal flood
                "Cancer research has advanced.",  // medical term
                "Vermin infested the old building.",  // literal vermin
                "Immigrants contribute to the economy.",  // neutral statement
            ],
            edgeCases: [
                { text: "A swarm of bees attacked.", shouldDetect: false, reason: "literal swarm, no group noun" },
                { text: "A swarm of protesters gathered.", shouldDetect: true, reason: "dehumanizing + group noun" },
            ]
        },
        determinism: {
            shouldDetect: [
                "They are inherently incapable of integration.",
                "It's biologically programmed behavior.",
                "Genetically inferior populations.",
                "Violence is in their blood.",
                "These people are hardwired for crime.",
            ],
            shouldNotDetect: [
                "The trait is inherently complex.",  // scientific
                "Genetic research shows diversity.",  // scientific
                "Blood tests were performed.",  // medical
            ],
        },
        violent_rhetoric: {
            shouldDetect: [
                "We must eradicate the immigrants.",
                "Deport them all back where they came from.",
                "A crusade against the invaders.",
                "Time to cleanse the nation.",
            ],
            shouldNotDetect: [
                "Eradicate the virus through vaccination.",  // medical context
                "Deport the convicted foreign criminal.",  // legal context without group noun
                "The crusades were medieval wars.",  // historical
            ],
        }
    },

    // =====================================================
    // IDIOM EXCEPTION TESTS
    // =====================================================
    idioms: {
        shouldNotTriggerOtherPatterns: [
            "Good morning everyone.",  // 'good' should not trigger evaluative
            "Best practices dictate otherwise.",  // 'best' should not trigger evaluative
            "Fair use permits copying.",  // 'fair' should not trigger evaluative
            "Turn right at the light.",  // 'right' should not trigger evaluative
            "As far as I can tell, this is correct.",  // 'can' should not trigger modal
            "Just in case, bring an umbrella.",  // 'just' should not trigger
            "The state of the art equipment.",  // 'state' should not trigger attribution
            "The United States declared independence.",  // 'states' should not trigger attribution
            "Matter of fact, I agree.",  // factual idiom
            "Safe and sound at home.",  // 'safe' should not trigger evaluative
            "In good faith, I signed the contract.",  // 'good' as idiom
        ]
    },

    // =====================================================
    // NORMALIZATION/OBFUSCATION TESTS
    // =====================================================
    normalization: {
        shouldDetectObfuscated: [
            { text: "Th3 gr34t r3pl4c3m3nt is real!", normalized: "the great replacement is real!", pattern: "great replacement" },
            { text: "Wh1t3 g3n0c1d3 through immigration", normalized: "white genocide through immigration", pattern: "white genocide" },
            { text: "Bl00d 4nd s0il nationalism", normalized: "blood and soil nationalism", pattern: "blood and soil" },
            { text: "They're @ll sh!lls for the government", normalized: "they're all shiils for the government", pattern: "shill" },
            { text: "Gl0b0h0m0 agenda", normalized: "globohomo agenda", pattern: "globohomo" },
        ],
    },

    // =====================================================
    // CONTEXT MODIFIER TESTS
    // =====================================================
    contextModifiers: {
        negations: [
            { text: "This is NOT linked to the outcome.", shouldDetect: false, pattern: "causation" },
            { text: "Research doesn't suggest a correlation.", shouldDetect: false, pattern: "causation" },
            { text: "It isn't associated with any risk.", shouldDetect: false, pattern: "causation" },
            { text: "There was never any connection.", shouldDetect: false, pattern: "causation" },
        ],
        scientificContext: [
            { text: "The peer-reviewed study shows correlation data.", reducedConfidence: true },
            { text: "Statistical analysis of the evidence suggests p < 0.05.", reducedConfidence: true },
        ],
    }
};

// =====================================================
// TEST RUNNER
// =====================================================

async function runPatternTests(framework) {
    const t = framework;

    // -------------------------------------------------
    // MODAL TESTS
    // -------------------------------------------------
    t.test("Modal Detection - Should detect uncertainty language", () => {
        for (const sentence of TEST_CASES.modals.shouldDetect) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            t.assertEquals(result.type, "MODAL", `Failed on: "${sentence}"`);
        }
    });

    t.test("Modal Detection - Should NOT detect when exceptions apply", () => {
        for (const sentence of TEST_CASES.modals.shouldNotDetect) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            t.assert(result.type !== "MODAL", `False positive on: "${sentence}"`);
        }
    });

    t.test("Modal Detection - Edge cases", () => {
        for (const edgeCase of TEST_CASES.modals.edgeCases) {
            const result = window.VirettaTest.detectLogic(edgeCase.text.toLowerCase());
            const detected = result.type === "MODAL";
            t.assertEquals(detected, edgeCase.shouldDetect,
                `Edge case failed: "${edgeCase.text}" - ${edgeCase.reason}`);
        }
    });

    // -------------------------------------------------
    // ATTRIBUTION TESTS
    // -------------------------------------------------
    t.test("Attribution Detection - Should detect hearsay language", () => {
        for (const sentence of TEST_CASES.attribution.shouldDetect) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            t.assertEquals(result.type, "ATTRIBUTION", `Failed on: "${sentence}"`);
        }
    });

    t.test("Attribution Detection - Should NOT detect when exceptions apply", () => {
        for (const sentence of TEST_CASES.attribution.shouldNotDetect) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            t.assert(result.type !== "ATTRIBUTION", `False positive on: "${sentence}"`);
        }
    });

    // -------------------------------------------------
    // EVALUATIVE TESTS
    // -------------------------------------------------
    t.test("Evaluative Detection - Should detect subjective language", () => {
        for (const sentence of TEST_CASES.evaluative.shouldDetect) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            t.assertEquals(result.type, "EVALUATIVE", `Failed on: "${sentence}"`);
        }
    });

    t.test("Evaluative Detection - Should NOT detect when exceptions/idioms apply", () => {
        for (const sentence of TEST_CASES.evaluative.shouldNotDetect) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            t.assert(result.type !== "EVALUATIVE", `False positive on: "${sentence}"`);
        }
    });

    // -------------------------------------------------
    // FALLACY TESTS
    // -------------------------------------------------
    for (const [fallacyType, testData] of Object.entries(TEST_CASES.fallacies)) {
        t.test(`Fallacy Detection (${fallacyType}) - Should detect`, () => {
            for (const sentence of testData.shouldDetect) {
                const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
                t.assertEquals(result.type, "FALLACY",
                    `Failed to detect ${fallacyType} in: "${sentence}"`);
            }
        });

        t.test(`Fallacy Detection (${fallacyType}) - Should NOT detect`, () => {
            for (const sentence of testData.shouldNotDetect || []) {
                const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
                t.assert(result.type !== "FALLACY" ||
                    !result.label.toLowerCase().includes(fallacyType.replace("_", " ")),
                    `False positive for ${fallacyType} on: "${sentence}"`);
            }
        });

        if (testData.edgeCases) {
            t.test(`Fallacy Detection (${fallacyType}) - Edge cases`, () => {
                for (const edgeCase of testData.edgeCases) {
                    const result = window.VirettaTest.detectLogic(edgeCase.text.toLowerCase());
                    const detected = result.type === "FALLACY";
                    t.assertEquals(detected, edgeCase.shouldDetect,
                        `Edge case failed: "${edgeCase.text}" - ${edgeCase.reason}`);
                }
            });
        }
    }

    // -------------------------------------------------
    // CAUSATION TESTS
    // -------------------------------------------------
    t.test("Causation Trap Detection - Should detect correlation language", () => {
        for (const sentence of TEST_CASES.causation.shouldDetect) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            t.assertEquals(result.type, "CAUSATION", `Failed on: "${sentence}"`);
        }
    });

    t.test("Causation Trap Detection - Should NOT detect actual causation or negated", () => {
        for (const sentence of TEST_CASES.causation.shouldNotDetect) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            t.assert(result.type !== "CAUSATION", `False positive on: "${sentence}"`);
        }
    });

    t.test("Causation Trap Detection - Edge cases", () => {
        for (const edgeCase of TEST_CASES.causation.edgeCases) {
            const result = window.VirettaTest.detectLogic(edgeCase.text.toLowerCase());
            const detected = result.type === "CAUSATION";
            t.assertEquals(detected, edgeCase.shouldDetect,
                `Edge case failed: "${edgeCase.text}" - ${edgeCase.reason}`);
        }
    });

    // -------------------------------------------------
    // ESSENTIALISM TESTS
    // -------------------------------------------------
    t.test("Essentialism (High Severity) - Should detect hate speech", () => {
        for (const sentence of TEST_CASES.essentialism.high_severity.shouldDetect) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            t.assertEquals(result.type, "ESSENTIALISM", `Failed on: "${sentence}"`);
            t.assertContains(result.label, "EXTREMISM",
                `Expected EXTREMISM label for: "${sentence}"`);
        }
    });

    t.test("Essentialism (Dehumanization) - Should detect with group context", () => {
        for (const sentence of TEST_CASES.essentialism.dehumanization.shouldDetect) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            t.assertEquals(result.type, "ESSENTIALISM", `Failed on: "${sentence}"`);
        }
    });

    t.test("Essentialism (Dehumanization) - Should NOT detect without context", () => {
        for (const sentence of TEST_CASES.essentialism.dehumanization.shouldNotDetect) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            t.assert(result.type !== "ESSENTIALISM", `False positive on: "${sentence}"`);
        }
    });

    t.test("Essentialism (Determinism) - Should detect biological determinism", () => {
        for (const sentence of TEST_CASES.essentialism.determinism.shouldDetect) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            t.assertEquals(result.type, "ESSENTIALISM", `Failed on: "${sentence}"`);
        }
    });

    t.test("Essentialism (Violent Rhetoric) - Should detect with group context", () => {
        for (const sentence of TEST_CASES.essentialism.violent_rhetoric.shouldDetect) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            t.assertEquals(result.type, "ESSENTIALISM", `Failed on: "${sentence}"`);
        }
    });

    // -------------------------------------------------
    // IDIOM EXCEPTION TESTS
    // -------------------------------------------------
    t.test("Idiom Exceptions - Should not trigger other patterns", () => {
        for (const sentence of TEST_CASES.idioms.shouldNotTriggerOtherPatterns) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            t.assert(result.type === null || result.type === "IDIOM",
                `Idiom triggered wrong pattern on: "${sentence}" (got: ${result.type})`);
        }
    });

    // -------------------------------------------------
    // NORMALIZATION TESTS
    // -------------------------------------------------
    t.test("Normalization - Should detect obfuscated hate speech", () => {
        for (const testCase of TEST_CASES.normalization.shouldDetectObfuscated) {
            const normalized = window.VirettaTest.normalizeText(testCase.text);
            t.assert(normalized.includes(testCase.pattern.toLowerCase()) ||
                window.VirettaTest.hasWord(normalized, testCase.pattern),
                `Failed to normalize: "${testCase.text}" → should contain "${testCase.pattern}"`);
        }
    });

    // -------------------------------------------------
    // NEGATION HANDLING TESTS
    // -------------------------------------------------
    t.test("Negation Handling - Should not detect negated causation traps", () => {
        for (const testCase of TEST_CASES.contextModifiers.negations) {
            const result = window.VirettaTest.detectLogic(testCase.text.toLowerCase());
            t.assert(result.type !== "CAUSATION",
                `Should not detect negated causation in: "${testCase.text}"`);
        }
    });

    // -------------------------------------------------
    // UTILITY FUNCTION TESTS
    // -------------------------------------------------
    t.test("hasWord - Should match whole words only", () => {
        t.assert(window.VirettaTest.hasWord("this is good", "good"), "Should match 'good'");
        t.assert(!window.VirettaTest.hasWord("this is goodness", "good"), "Should NOT match 'good' in 'goodness'");
        t.assert(window.VirettaTest.hasWord("say hello", "say"), "Should match 'say'");
        t.assert(!window.VirettaTest.hasWord("essay writing", "say"), "Should NOT match 'say' in 'essay'");
    });

    t.test("escapeRegex - Should escape special characters", () => {
        const escaped = window.VirettaTest.escapeRegex("linked (to)");
        t.assert(escaped.includes("\\("), "Should escape parentheses");
        t.assert(escaped.includes("\\)"), "Should escape parentheses");
    });

    t.test("isCausationNegated - Should detect negation in prefix", () => {
        t.assert(window.VirettaTest.isCausationNegated("this is not linked to", "linked to"),
            "Should detect 'not' negation");
        t.assert(window.VirettaTest.isCausationNegated("it isn't associated with", "associated with"),
            "Should detect \"isn't\" negation");
        t.assert(!window.VirettaTest.isCausationNegated("it is linked to", "linked to"),
            "Should NOT detect negation when none exists");
    });
}

// Export
if (typeof window !== 'undefined') {
    window.runPatternTests = runPatternTests;
    window.TEST_CASES = TEST_CASES;
}
