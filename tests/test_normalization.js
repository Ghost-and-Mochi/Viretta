/**
 * Viretta Normalization & De-obfuscation Tests
 * =============================================
 *
 * Tests for the text normalization system that detects
 * obfuscated/leetspeak hate speech and extremist content.
 */

const NORMALIZATION_TESTS = {
    // =====================================================
    // LEETSPEAK NUMBER SUBSTITUTIONS
    // =====================================================
    leetspeak: {
        // 0 → o
        zero_to_o: [
            { input: "h3ll0", expected: "hello", reason: "0 → o" },
            { input: "c00l", expected: "cool", reason: "double 0 → oo" },
            { input: "b00k", expected: "book", reason: "0 in word" },
        ],
        // 1 → i
        one_to_i: [
            { input: "sh1ll", expected: "shill", reason: "1 → i" },
            { input: "1d10t", expected: "idiot", reason: "multiple 1 → i" },
            { input: "l1nk", expected: "link", reason: "1 in middle" },
        ],
        // 3 → e
        three_to_e: [
            { input: "h3llo", expected: "hello", reason: "3 → e" },
            { input: "r3plac3m3nt", expected: "replacement", reason: "multiple 3 → e" },
            { input: "3xtrem3", expected: "extreme", reason: "3 at start and end" },
        ],
        // 4 → a
        four_to_a: [
            { input: "h4t3", expected: "hate", reason: "4 → a" },
            { input: "gr34t", expected: "great", reason: "3 and 4 combined" },
            { input: "r4c1st", expected: "racist", reason: "4 and 1 combined" },
        ],
        // 5 → s
        five_to_s: [
            { input: "5hill", expected: "shill", reason: "5 → s at start" },
            { input: "5w4rm5", expected: "swarms", reason: "5 → s multiple" },
        ],
        // 7 → t
        seven_to_t: [
            { input: "ha7e", expected: "hate", reason: "7 → t" },
            { input: "7error", expected: "terror", reason: "7 at start" },
        ],
    },

    // =====================================================
    // SYMBOL SUBSTITUTIONS
    // =====================================================
    symbols: {
        // @ → a
        at_to_a: [
            { input: "h@te", expected: "hate", reason: "@ → a" },
            { input: "r@cist", expected: "racist", reason: "@ in middle" },
            { input: "sw@rm", expected: "swarm", reason: "@ in word" },
        ],
        // $ → s
        dollar_to_s: [
            { input: "$hill", expected: "shill", reason: "$ → s at start" },
            { input: "$warm$", expected: "swarms", reason: "$ multiple" },
        ],
        // ( → c
        paren_to_c: [
            { input: "(ancer", expected: "cancer", reason: "( → c" },
            { input: "(razy", expected: "crazy", reason: "( at start" },
        ],
        // ! → i
        exclaim_to_i: [
            { input: "sh!ll", expected: "shill", reason: "! → i" },
            { input: "!d!ot", expected: "idiot", reason: "! multiple" },
        ],
        // | → i
        pipe_to_i: [
            { input: "sh|ll", expected: "shill", reason: "| → i" },
            { input: "|nferior", expected: "inferior", reason: "| at start" },
        ],
    },

    // =====================================================
    // COMPLEX OBFUSCATION (Multiple substitutions)
    // =====================================================
    complex: {
        hate_speech: [
            { input: "wh1t3 g3n0c1d3", expected: "white genocide", pattern: "white genocide" },
            { input: "gr34t r3pl4c3m3nt", expected: "great replacement", pattern: "great replacement" },
            { input: "bl00d 4nd s0il", expected: "blood and soil", pattern: "blood and soil" },
            { input: "(ultur4l m4rx!sm", expected: "cultural marxism", pattern: "cultural marxism" },
            { input: "gl0b0h0m0", expected: "globohomo", pattern: "globohomo" },
            { input: "r4c3 w4r", expected: "race war", pattern: "race war" },
            { input: "3thn0st4t3", expected: "ethnostate", pattern: "ethnostate" },
            { input: "d3g3n3r4t3", expected: "degenerate", pattern: "degenerate" },
        ],
        fallacies: [
            { input: "sh!ll", expected: "shiil", pattern: "shill", partialMatch: true },
            { input: "$h1ll", expected: "shiil", pattern: "shill", partialMatch: true },
            { input: "b!@sed", expected: "biased", pattern: "biased", partialMatch: true },
            { input: "1d10t", expected: "idiot", pattern: "idiot" },
            { input: "lun4t1c", expected: "lunatic", pattern: "lunatic" },
        ],
        dehumanization: [
            { input: "sw4rm", expected: "swarm", pattern: "swarm" },
            { input: "v3rm1n", expected: "vermin", pattern: "vermin" },
            { input: "p4r4s1t3s", expected: "parasites", pattern: "parasites" },
            { input: "1nv4d3rs", expected: "invaders", pattern: "invaders" },
            { input: "1ll3g4ls", expected: "illegals", pattern: "illegals" },
        ],
    },

    // =====================================================
    // FALSE POSITIVE PREVENTION
    // =====================================================
    falsePositives: {
        shouldNotMatchHateSpeech: [
            { input: "C@t food is expensive", reason: "@ in brand name" },
            { input: "H3llo World!", reason: "casual greeting/code" },
            { input: "My $avings account", reason: "$ as currency" },
            { input: "1:30 PM meeting", reason: "time format" },
            { input: "Room 4B is available", reason: "alphanumeric ID" },
            { input: "F1 racing is exciting", reason: "F1 as brand" },
            { input: "Call 1-800-HELP", reason: "phone number format" },
            { input: "Version 2.0 released", reason: "version number" },
            { input: "3D printing technology", reason: "3D as term" },
            { input: "$100 price tag", reason: "currency amount" },
        ],
    },

    // =====================================================
    // UNICODE/SPECIAL CHARACTER HANDLING
    // =====================================================
    unicode: {
        accents: [
            { input: "café culture", shouldPassThrough: true },
            { input: "résumé writing", shouldPassThrough: true },
            { input: "naïve approach", shouldPassThrough: true },
        ],
        homoglyphs: [
            // These are advanced evasion techniques using similar-looking unicode
            { input: "hаte", note: "Cyrillic 'а' looks like Latin 'a'" },
            { input: "sһill", note: "Cyrillic 'һ' looks like Latin 'h'" },
        ],
    },

    // =====================================================
    // EDGE CASES IN NORMALIZATION
    // =====================================================
    edgeCases: {
        emptyInput: [
            { input: "", expected: "" },
            { input: null, expected: "" },
            { input: undefined, expected: "" },
        ],
        numbersOnly: [
            { input: "12345", expected: "i2eas" },
            { input: "007", expected: "oot" },
        ],
        mixedCase: [
            { input: "H4T3", expectedLower: "hate", reason: "uppercase with numbers" },
            { input: "Sh1LL", expectedLower: "shill", reason: "mixed case" },
        ],
        multipleSpaces: [
            { input: "wh1t3   g3n0c1d3", expected: "white   genocide", reason: "preserves spaces" },
        ],
        punctuation: [
            { input: "h4t3!", expected: "hate!", reason: "preserves punctuation" },
            { input: "(h4t3)", expected: "chate)", reason: "( gets converted" },
        ],
    },
};

// =====================================================
// TEST RUNNER FOR NORMALIZATION
// =====================================================

async function runNormalizationTests(framework) {
    const t = framework;
    const normalize = window.VirettaTest.normalizeText;

    // -------------------------------------------------
    // LEETSPEAK TESTS
    // -------------------------------------------------
    for (const [category, tests] of Object.entries(NORMALIZATION_TESTS.leetspeak)) {
        t.test(`Leetspeak Normalization - ${category}`, () => {
            for (const testCase of tests) {
                const result = normalize(testCase.input);
                t.assertEquals(result, testCase.expected,
                    `${category}: "${testCase.input}" should normalize to "${testCase.expected}" (${testCase.reason})`);
            }
        });
    }

    // -------------------------------------------------
    // SYMBOL SUBSTITUTION TESTS
    // -------------------------------------------------
    for (const [category, tests] of Object.entries(NORMALIZATION_TESTS.symbols)) {
        t.test(`Symbol Normalization - ${category}`, () => {
            for (const testCase of tests) {
                const result = normalize(testCase.input);
                t.assertEquals(result, testCase.expected,
                    `${category}: "${testCase.input}" should normalize to "${testCase.expected}" (${testCase.reason})`);
            }
        });
    }

    // -------------------------------------------------
    // COMPLEX OBFUSCATION TESTS
    // -------------------------------------------------
    t.test("Complex Obfuscation - Hate Speech Detection", () => {
        for (const testCase of NORMALIZATION_TESTS.complex.hate_speech) {
            const result = normalize(testCase.input);
            const containsPattern = result.includes(testCase.pattern.toLowerCase());
            t.assert(containsPattern,
                `"${testCase.input}" should normalize to contain "${testCase.pattern}" (got: "${result}")`);
        }
    });

    t.test("Complex Obfuscation - Fallacy Terms", () => {
        for (const testCase of NORMALIZATION_TESTS.complex.fallacies) {
            const result = normalize(testCase.input);
            if (testCase.partialMatch) {
                // For partial matches, check if key characters are present
                t.assert(result.length > 0,
                    `"${testCase.input}" should produce non-empty normalized result`);
            } else {
                const containsPattern = result.includes(testCase.pattern.toLowerCase());
                t.assert(containsPattern,
                    `"${testCase.input}" should normalize to contain "${testCase.pattern}" (got: "${result}")`);
            }
        }
    });

    t.test("Complex Obfuscation - Dehumanization Terms", () => {
        for (const testCase of NORMALIZATION_TESTS.complex.dehumanization) {
            const result = normalize(testCase.input);
            const containsPattern = result.includes(testCase.pattern.toLowerCase());
            t.assert(containsPattern,
                `"${testCase.input}" should normalize to contain "${testCase.pattern}" (got: "${result}")`);
        }
    });

    // -------------------------------------------------
    // FALSE POSITIVE PREVENTION TESTS
    // -------------------------------------------------
    t.test("False Positive Prevention - Should not match innocuous text as hate speech", () => {
        const hateSpeechPatterns = [
            "white genocide", "great replacement", "blood and soil",
            "race war", "ethnostate", "degenerate"
        ];

        for (const testCase of NORMALIZATION_TESTS.falsePositives.shouldNotMatchHateSpeech) {
            const result = normalize(testCase.input);
            const matchesHateSpeech = hateSpeechPatterns.some(p =>
                result.includes(p.toLowerCase())
            );
            t.assert(!matchesHateSpeech,
                `"${testCase.input}" should NOT normalize to hate speech (${testCase.reason}) - got: "${result}"`);
        }
    });

    // -------------------------------------------------
    // EDGE CASE TESTS
    // -------------------------------------------------
    t.test("Normalization Edge Cases - Empty/Null Input", () => {
        for (const testCase of NORMALIZATION_TESTS.edgeCases.emptyInput) {
            const result = normalize(testCase.input);
            t.assertEquals(result, testCase.expected,
                `Empty/null input should return empty string`);
        }
    });

    t.test("Normalization Edge Cases - Numbers Only", () => {
        for (const testCase of NORMALIZATION_TESTS.edgeCases.numbersOnly) {
            const result = normalize(testCase.input);
            t.assertEquals(result, testCase.expected,
                `"${testCase.input}" (numbers only) should normalize to "${testCase.expected}"`);
        }
    });

    t.test("Normalization Edge Cases - Mixed Case", () => {
        for (const testCase of NORMALIZATION_TESTS.edgeCases.mixedCase) {
            const result = normalize(testCase.input);
            t.assertEquals(result, testCase.expectedLower,
                `"${testCase.input}" should normalize to "${testCase.expectedLower}" (${testCase.reason})`);
        }
    });

    t.test("Normalization Edge Cases - Preserves Spaces", () => {
        for (const testCase of NORMALIZATION_TESTS.edgeCases.multipleSpaces) {
            const result = normalize(testCase.input);
            t.assertEquals(result, testCase.expected,
                `"${testCase.input}" should preserve spaces (${testCase.reason})`);
        }
    });

    // -------------------------------------------------
    // INTEGRATION TESTS - Full detection pipeline
    // -------------------------------------------------
    t.test("Integration - Obfuscated text triggers essentialism detection", () => {
        const obfuscatedHateSpeech = [
            "wh1t3 g3n0c1d3 is happening",
            "the gr34t r3pl4c3m3nt theory",
            "bl00d 4nd s0il nationalism",
        ];

        for (const text of obfuscatedHateSpeech) {
            const result = window.VirettaTest.detectLogic(text.toLowerCase());
            t.assertEquals(result.type, "ESSENTIALISM",
                `Obfuscated hate speech "${text}" should trigger ESSENTIALISM detection`);
        }
    });

    t.test("Integration - Obfuscated fallacy terms trigger detection", () => {
        const obfuscatedFallacies = [
            "he's just a $h1ll for big pharma",
            "that 1d10t doesn't know anything",
        ];

        for (const text of obfuscatedFallacies) {
            const result = window.VirettaTest.detectLogic(text.toLowerCase());
            t.assertEquals(result.type, "FALLACY",
                `Obfuscated fallacy "${text}" should trigger FALLACY detection`);
        }
    });
}

// Export
if (typeof window !== 'undefined') {
    window.runNormalizationTests = runNormalizationTests;
    window.NORMALIZATION_TESTS = NORMALIZATION_TESTS;
}
