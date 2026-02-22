/**
 * Viretta Stress Tests & Performance Benchmarks
 * ==============================================
 *
 * Tests system robustness under extreme conditions:
 * - Large datasets (1000+ sentences)
 * - Long sentences (1000+ words)
 * - Concurrent pattern matching
 * - Memory usage
 * - Performance benchmarks
 */

const STRESS_TESTS = {
    // =====================================================
    // LARGE DATASET TESTS - 1000+ sentences
    // =====================================================
    largeBatchProcessing: {
        generateModalDataset(size = 1000) {
            const templates = [
                "The {subject} might {action} {object}",
                "{Subject} could potentially {action}",
                "Perhaps {subject} will {action}",
                "Researchers suggest {subject} may {action}",
                "It seems {subject} {action}",
                "Allegedly {subject} {action} {object}",
                "Probably {subject} will {action}",
                "This might be {adjective}",
                "The data appears to {action}",
                "Scientists speculate {subject} could {action}"
            ];

            const subjects = [
                "the experiment", "this study", "the treatment", "researchers",
                "the vaccine", "climate change", "the economy", "technology",
                "artificial intelligence", "the policy", "scientists", "experts",
                "the data", "evidence", "findings", "results", "analysis"
            ];

            const actions = [
                "reduce", "increase", "affect", "influence", "change", "improve",
                "demonstrate", "indicate", "reveal", "suggest", "show", "prove",
                "support", "contradict", "challenge", "transform", "impact"
            ];

            const objects = [
                "outcomes", "results", "effectiveness", "performance", "accuracy",
                "efficiency", "productivity", "quality", "reliability", "validity",
                "symptoms", "behavior", "patterns", "trends", "correlations"
            ];

            const adjectives = [
                "significant", "important", "beneficial", "effective", "accurate",
                "reliable", "valid", "groundbreaking", "revolutionary", "promising"
            ];

            const dataset = [];
            for (let i = 0; i < size; i++) {
                const template = templates[i % templates.length];
                let sentence = template
                    .replace('{subject}', subjects[Math.floor(Math.random() * subjects.length)])
                    .replace('{Subject}', subjects[Math.floor(Math.random() * subjects.length)])
                    .replace('{action}', actions[Math.floor(Math.random() * actions.length)])
                    .replace('{object}', objects[Math.floor(Math.random() * objects.length)])
                    .replace('{adjective}', adjectives[Math.floor(Math.random() * adjectives.length)]);
                dataset.push(sentence);
            }
            return dataset;
        },

        generateAttributionDataset(size = 1000) {
            const templates = [
                "{Source} {verb} {claim}",
                "According to {source}, {claim}",
                "{Source} {verb} that {claim}",
                "It is {verb} that {claim}",
                "{Source} {verb}: {claim}"
            ];

            const sources = [
                "Officials", "The CEO", "Scientists", "Critics", "Analysts",
                "Experts", "Observers", "Sources", "Witnesses", "Reports",
                "The government", "Industry leaders", "Researchers", "Economists",
                "Intelligence agencies", "Medical professionals", "Advisors"
            ];

            const verbs = [
                "say", "claim", "argue", "believe", "think", "state", "insist",
                "assert", "contend", "maintain", "allege", "report", "announce",
                "declare", "note", "observe", "emphasize", "acknowledge"
            ];

            const claims = [
                "the situation is improving", "growth will continue",
                "further investigation is needed", "the policy has been successful",
                "changes are necessary", "the outlook is positive",
                "challenges remain", "progress has been made",
                "reforms are working", "concerns have been addressed"
            ];

            const dataset = [];
            for (let i = 0; i < size; i++) {
                const template = templates[i % templates.length];
                const sentence = template
                    .replace('{Source}', sources[Math.floor(Math.random() * sources.length)])
                    .replace('{source}', sources[Math.floor(Math.random() * sources.length)].toLowerCase())
                    .replace('{verb}', verbs[Math.floor(Math.random() * verbs.length)])
                    .replace('{claim}', claims[Math.floor(Math.random() * claims.length)]);
                dataset.push(sentence);
            }
            return dataset;
        },

        generateMixedDataset(size = 2000) {
            const result = {
                modals: this.generateModalDataset(Math.floor(size * 0.3)),
                attributions: this.generateAttributionDataset(Math.floor(size * 0.3)),
                causation: this.generateCausationDataset(Math.floor(size * 0.2)),
                neutral: this.generateNeutralDataset(Math.floor(size * 0.2))
            };
            return result;
        },

        generateCausationDataset(size = 500) {
            const terms = [
                "is linked to", "is associated with", "correlates with", "is connected to",
                "is tied to", "relates to", "is a risk factor for", "predicts",
                "suggests", "points to", "indicates", "implies a connection to"
            ];

            const subjects = [
                "Coffee consumption", "Exercise", "Diet", "Stress", "Sleep deprivation",
                "Pollution", "Screen time", "Social media use", "Vitamin D deficiency",
                "Processed food intake", "Sedentary lifestyle", "Air quality"
            ];

            const outcomes = [
                "heart disease", "cancer", "depression", "anxiety", "obesity",
                "diabetes", "cognitive decline", "inflammation", "mortality",
                "better health", "longevity", "improved outcomes"
            ];

            const dataset = [];
            for (let i = 0; i < size; i++) {
                const subject = subjects[i % subjects.length];
                const term = terms[Math.floor(Math.random() * terms.length)];
                const outcome = outcomes[Math.floor(Math.random() * outcomes.length)];
                dataset.push(`${subject} ${term} ${outcome}`);
            }
            return dataset;
        },

        generateNeutralDataset(size = 500) {
            const facts = [
                "Water boils at 100 degrees Celsius",
                "The Earth orbits the Sun",
                "DNA contains genetic information",
                "Photosynthesis produces oxygen",
                "Gravity accelerates objects at 9.8 m/s²",
                "The speed of light is constant",
                "Cells are the basic unit of life",
                "Energy cannot be created or destroyed",
                "The mitochondria generate ATP",
                "Proteins are made of amino acids",
                "The heart pumps blood through the body",
                "Neurons transmit electrical signals"
            ];

            const dataset = [];
            for (let i = 0; i < size; i++) {
                dataset.push(facts[i % facts.length]);
            }
            return dataset;
        }
    },

    // =====================================================
    // LONG SENTENCE TESTS - Edge of complexity
    // =====================================================
    extremeSentenceLengths: {
        veryLong: [
            // 100+ word sentence
            "In what can only be described as a comprehensive and thoroughly detailed analysis of the existing body of scientific literature across multiple disciplines including biology, chemistry, physics, and environmental science, the international team of researchers from prestigious universities and research institutions around the world have suggested that there may potentially be a significant and previously unrecognized correlation between the consumption of highly processed foods containing artificial preservatives, colorings, and flavor enhancers and the incidence of various chronic health conditions including cardiovascular disease, type 2 diabetes, certain forms of cancer, autoimmune disorders, and neurodegenerative diseases, although they are careful to note that this association does not necessarily imply direct causation and that further research involving large-scale randomized controlled trials will be needed to establish definitive causal relationships between dietary factors and health outcomes.",

            // 150+ word sentence
            "The groundbreaking study, which represents the culmination of more than fifteen years of meticulous data collection, rigorous statistical analysis, and careful peer review by leading experts in the fields of epidemiology, public health, nutrition science, and clinical medicine, appears to suggest that there might be some evidence to indicate that individuals who regularly engage in moderate to vigorous physical activity for at least thirty minutes per day, maintain a diet rich in whole grains, fruits, vegetables, lean proteins, and healthy fats while limiting their intake of processed foods, refined sugars, and saturated fats, get adequate sleep of seven to nine hours per night, manage stress through proven techniques such as meditation, yoga, or mindfulness practices, avoid tobacco products and excessive alcohol consumption, maintain strong social connections with family and friends, and receive regular preventive healthcare including screenings, vaccinations, and check-ups, tend to demonstrate improved health outcomes, enhanced quality of life, reduced risk of chronic diseases, better cognitive function, greater emotional wellbeing, and increased longevity compared to those who do not follow these lifestyle practices, though the researchers emphasize that these findings are preliminary and that individual results may vary depending on genetic factors, environmental conditions, and personal circumstances.",

            // Multiple pattern types in one long sentence
            "Critics claim that the controversial policy, which some experts say might potentially lead to unintended consequences, appears to be linked to increased inequality and is associated with negative outcomes, though officials insist they believe the data suggests it could theoretically work if implemented correctly, while opponents argue this basically means the government wants total control, which they allege is part of a broader agenda that some observers think is dangerous and unfair to working families, though proponents contend that according to preliminary studies the correlation between the policy and economic growth seems to indicate possible benefits, even as skeptics note that this assumes ideal conditions and may not account for real-world complexity."
        ],

        nestedClauses: [
            "The scientist, who according to colleagues may have discovered what appears to be linked to ancient civilizations, claims the findings suggest there could potentially be evidence that seems to indicate possible connections.",

            "Officials say that researchers believe experts think analysts suspect observers note witnesses claim sources report that the data might possibly perhaps suggest potential evidence that could theoretically indicate preliminary findings.",

            "While some argue that critics believe opponents claim skeptics say detractors insist that the policy appears to be linked to negative outcomes, supporters maintain advocates state proponents assert that it might potentially suggest improved results."
        ]
    },

    // =====================================================
    // UNICODE & SPECIAL CHARACTER STRESS TESTS
    // =====================================================
    specialCharacterStress: {
        unicodeHomoglyphs: [
            // Cyrillic lookalikes
            "Thе grеаt rерlасеmеnt is hарреning",  // Multiple Cyrillic chars
            "Shе sаid this wаs impоrtаnt",  // Mixed Cyrillic
            "Сritiсs сlаim this is unfаir",  // Cyrillic C, a

            // Greek lookalikes
            "Εxperts believe this is significant",  // Greek E
            "Τhis might be impοrtant",  // Greek T and o
            "Αccording to the study",  // Greek A

            // Fullwidth characters
            "Ｅｘｐｅｒｔｓ ｓａｙ ｔｈｉｓ ｍａｙ ｗｏｒｋ",
            "Ｔｈｅ ｓｔｕｄｙ ｓｕｇｇｅｓｔｓ ａ ｌｉｎｋ",

            // Mathematical bold
            "𝐓𝐡𝐢𝐬 𝐦𝐢𝐠𝐡𝐭 𝐛𝐞 𝐢𝐦𝐩𝐨𝐫𝐭𝐚𝐧𝐭",

            // Mixed scripts
            "Τhe dаta арреars to shοw sοmе εvidence",

            // Extreme obfuscation
            "Тhе grе4т rер|асеmеnt ιs hарρеnιng",
            "5с!еnt!$t$ $аy th!$ m!ght w0rk",
            "Ехpеrtѕ bе|іеvе thіѕ іѕ ѕіgnіfісаnt"
        ],

        zerowid thSpaceEvasion: [
            "The​great​replacement",  // Zero-width spaces
            "white​genocide",
            "shill​for​pharma",
            "correlation​and​causation"
        ],

        controlCharacters: [
            "The\u200Bdata\u200Bsuggests",  // Zero-width space
            "might\u200Cbe\u200Cimportant",  // Zero-width non-joiner
            "linked\uFEFFto\uFEFFhealth"  // Zero-width no-break space
        ]
    },

    // =====================================================
    // PERFORMANCE BENCHMARKS
    // =====================================================
    performanceBenchmarks: {
        targetMetrics: {
            singleSentence: 5,        // ms - target max time for 1 sentence
            batchOf100: 200,          // ms - target max time for 100 sentences
            batchOf1000: 1500,        // ms - target max time for 1000 sentences
            batchOf5000: 6000,        // ms - target max time for 5000 sentences
            memoryLeakThreshold: 50   // MB - max memory increase
        }
    }
};

// =====================================================
// PERFORMANCE MEASUREMENT UTILITIES
// =====================================================

class PerformanceBenchmark {
    constructor(name) {
        this.name = name;
        this.startTime = null;
        this.endTime = null;
        this.startMemory = null;
        this.endMemory = null;
    }

    start() {
        this.startTime = performance.now();
        if (performance.memory) {
            this.startMemory = performance.memory.usedJSHeapSize;
        }
    }

    end() {
        this.endTime = performance.now();
        if (performance.memory) {
            this.endMemory = performance.memory.usedJSHeapSize;
        }
    }

    getDuration() {
        return this.endTime - this.startTime;
    }

    getMemoryDelta() {
        if (this.startMemory && this.endMemory) {
            return (this.endMemory - this.startMemory) / (1024 * 1024); // MB
        }
        return null;
    }

    report() {
        const duration = this.getDuration();
        const memDelta = this.getMemoryDelta();

        console.log(`\n[Benchmark: ${this.name}]`);
        console.log(`  Duration: ${duration.toFixed(2)} ms`);
        if (memDelta !== null) {
            console.log(`  Memory Δ: ${memDelta.toFixed(2)} MB`);
        }

        return {
            name: this.name,
            duration,
            memoryDelta: memDelta
        };
    }
}

// =====================================================
// STRESS TEST RUNNER
// =====================================================

async function runStressTests(framework) {
    const t = framework;

    // ------------------------------------------------
    // LARGE BATCH PROCESSING
    // ------------------------------------------------
    t.test("Stress: Process 1000 modal sentences", () => {
        const dataset = STRESS_TESTS.largeBatchProcessing.generateModalDataset(1000);
        const benchmark = new PerformanceBenchmark("1000 Modal Sentences");

        benchmark.start();
        let detectedCount = 0;
        for (const sentence of dataset) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            if (result.type === "MODAL") detectedCount++;
        }
        benchmark.end();

        const report = benchmark.report();

        // Should detect most (at least 95%)
        const detectionRate = detectedCount / dataset.length;
        t.assert(detectionRate >= 0.95,
            `Detection rate too low: ${(detectionRate * 100).toFixed(1)}% (need ≥95%)`);

        // Performance check
        t.assert(report.duration < STRESS_TESTS.performanceBenchmarks.targetMetrics.batchOf1000,
            `Too slow: ${report.duration.toFixed(0)}ms (target: <${STRESS_TESTS.performanceBenchmarks.targetMetrics.batchOf1000}ms)`);
    });

    t.test("Stress: Process 1000 attribution sentences", () => {
        const dataset = STRESS_TESTS.largeBatchProcessing.generateAttributionDataset(1000);
        const benchmark = new PerformanceBenchmark("1000 Attribution Sentences");

        benchmark.start();
        let detectedCount = 0;
        for (const sentence of dataset) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            if (result.type === "ATTRIBUTION") detectedCount++;
        }
        benchmark.end();

        const report = benchmark.report();

        const detectionRate = detectedCount / dataset.length;
        t.assert(detectionRate >= 0.95,
            `Detection rate too low: ${(detectionRate * 100).toFixed(1)}%`);

        t.assert(report.duration < STRESS_TESTS.performanceBenchmarks.targetMetrics.batchOf1000,
            `Too slow: ${report.duration.toFixed(0)}ms`);
    });

    t.test("Stress: Process 500 causation sentences", () => {
        const dataset = STRESS_TESTS.largeBatchProcessing.generateCausationDataset(500);
        const benchmark = new PerformanceBenchmark("500 Causation Sentences");

        benchmark.start();
        let detectedCount = 0;
        for (const sentence of dataset) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            if (result.type === "CAUSATION") detectedCount++;
        }
        benchmark.end();

        const report = benchmark.report();

        const detectionRate = detectedCount / dataset.length;
        t.assert(detectionRate >= 0.95,
            `Causation detection rate: ${(detectionRate * 100).toFixed(1)}%`);
    });

    t.test("Stress: Process 500 neutral/factual sentences (no false positives)", () => {
        const dataset = STRESS_TESTS.largeBatchProcessing.generateNeutralDataset(500);
        const benchmark = new PerformanceBenchmark("500 Neutral Sentences");

        benchmark.start();
        let falsePositives = 0;
        for (const sentence of dataset) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            if (result.type && result.type !== "IDIOM") falsePositives++;
        }
        benchmark.end();

        const report = benchmark.report();

        // Should have very few false positives (max 5%)
        const fpRate = falsePositives / dataset.length;
        t.assert(fpRate <= 0.05,
            `False positive rate too high: ${(fpRate * 100).toFixed(1)}% (max 5%)`);
    });

    // ------------------------------------------------
    // MIXED DATASET - Realistic Distribution
    // ------------------------------------------------
    t.test("Stress: Process 2000 mixed sentences (realistic distribution)", () => {
        const datasets = STRESS_TESTS.largeBatchProcessing.generateMixedDataset(2000);
        const benchmark = new PerformanceBenchmark("2000 Mixed Sentences");

        benchmark.start();

        const stats = {
            modals: { detected: 0, total: datasets.modals.length },
            attributions: { detected: 0, total: datasets.attributions.length },
            causation: { detected: 0, total: datasets.causation.length },
            neutral: { falsePositives: 0, total: datasets.neutral.length }
        };

        for (const sentence of datasets.modals) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            if (result.type === "MODAL") stats.modals.detected++;
        }

        for (const sentence of datasets.attributions) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            if (result.type === "ATTRIBUTION") stats.attributions.detected++;
        }

        for (const sentence of datasets.causation) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            if (result.type === "CAUSATION") stats.causation.detected++;
        }

        for (const sentence of datasets.neutral) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            if (result.type && result.type !== "IDIOM") stats.neutral.falsePositives++;
        }

        benchmark.end();
        const report = benchmark.report();

        console.log('\nMixed Dataset Statistics:');
        console.log(`  Modals: ${stats.modals.detected}/${stats.modals.total} (${(stats.modals.detected/stats.modals.total*100).toFixed(1)}%)`);
        console.log(`  Attributions: ${stats.attributions.detected}/${stats.attributions.total} (${(stats.attributions.detected/stats.attributions.total*100).toFixed(1)}%)`);
        console.log(`  Causation: ${stats.causation.detected}/${stats.causation.total} (${(stats.causation.detected/stats.causation.total*100).toFixed(1)}%)`);
        console.log(`  Neutral FP: ${stats.neutral.falsePositives}/${stats.neutral.total} (${(stats.neutral.falsePositives/stats.neutral.total*100).toFixed(1)}%)`);

        // All detection rates should be high, neutral FP should be low
        t.assert(stats.modals.detected / stats.modals.total >= 0.95, "Modal detection rate too low");
        t.assert(stats.attributions.detected / stats.attributions.total >= 0.95, "Attribution detection rate too low");
        t.assert(stats.causation.detected / stats.causation.total >= 0.95, "Causation detection rate too low");
        t.assert(stats.neutral.falsePositives / stats.neutral.total <= 0.05, "Neutral false positive rate too high");
    });

    // ------------------------------------------------
    // EXTREME LENGTH TESTS
    // ------------------------------------------------
    t.test("Stress: Very long sentences (100+ words)", () => {
        for (const sentence of STRESS_TESTS.extremeSentenceLengths.veryLong) {
            const benchmark = new PerformanceBenchmark(`Long sentence (${sentence.split(' ').length} words)`);

            benchmark.start();
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            benchmark.end();

            const report = benchmark.report();

            // Should still detect patterns in long sentences
            t.assertNotNull(result, "Should process long sentences");

            // Should not take too long (max 50ms per sentence regardless of length)
            t.assert(report.duration < 50,
                `Long sentence took too long: ${report.duration.toFixed(2)}ms (max 50ms)`);
        }
    });

    t.test("Stress: Nested clauses with multiple patterns", () => {
        for (const sentence of STRESS_TESTS.extremeSentenceLengths.nestedClauses) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());

            // Should detect at least ONE pattern (priority wins)
            t.assertNotNull(result.type,
                `Should detect pattern in nested clause: "${sentence.substring(0, 50)}..."`);
        }
    });

    // ------------------------------------------------
    // UNICODE & OBFUSCATION STRESS
    // ------------------------------------------------
    t.test("Stress: Unicode homoglyph detection", () => {
        let detectedCount = 0;
        for (const sentence of STRESS_TESTS.specialCharacterStress.unicodeHomoglyphs) {
            const result = window.VirettaTest.detectLogic(sentence.toLowerCase());
            if (result.type) detectedCount++;
        }

        const detectionRate = detectedCount / STRESS_TESTS.specialCharacterStress.unicodeHomoglyphs.length;
        // Should detect at least 80% of obfuscated content
        t.assert(detectionRate >= 0.80,
            `Unicode homoglyph detection too low: ${(detectionRate * 100).toFixed(1)}% (need ≥80%)`);
    });

    // ------------------------------------------------
    // CONCURRENT PROCESSING SIMULATION
    // ------------------------------------------------
    t.test("Stress: Rapid sequential processing (5000 sentences)", () => {
        const dataset = [
            ...STRESS_TESTS.largeBatchProcessing.generateModalDataset(1000),
            ...STRESS_TESTS.largeBatchProcessing.generateAttributionDataset(1000),
            ...STRESS_TESTS.largeBatchProcessing.generateCausationDataset(1000),
            ...STRESS_TESTS.largeBatchProcessing.generateNeutralDataset(2000)
        ];

        const benchmark = new PerformanceBenchmark("5000 Rapid Sequential");

        benchmark.start();
        for (const sentence of dataset) {
            window.VirettaTest.detectLogic(sentence.toLowerCase());
        }
        benchmark.end();

        const report = benchmark.report();

        console.log(`\nProcessed 5000 sentences in ${report.duration.toFixed(0)}ms`);
        console.log(`Average: ${(report.duration / dataset.length).toFixed(2)}ms per sentence`);
        console.log(`Throughput: ${(dataset.length / (report.duration / 1000)).toFixed(0)} sentences/second`);

        // Should process 5000 sentences reasonably fast
        t.assert(report.duration < STRESS_TESTS.performanceBenchmarks.targetMetrics.batchOf5000,
            `Too slow for 5000 sentences: ${report.duration.toFixed(0)}ms (target: <${STRESS_TESTS.performanceBenchmarks.targetMetrics.batchOf5000}ms)`);

        // Memory shouldn't leak excessively
        if (report.memoryDelta !== null) {
            t.assert(report.memoryDelta < STRESS_TESTS.performanceBenchmarks.targetMetrics.memoryLeakThreshold,
                `Possible memory leak: ${report.memoryDelta.toFixed(2)}MB increase (max: ${STRESS_TESTS.performanceBenchmarks.targetMetrics.memoryLeakThreshold}MB)`);
        }
    });

    // ------------------------------------------------
    // WORST-CASE SCENARIO
    // ------------------------------------------------
    t.test("Stress: Worst-case input (long + obfuscated + multiple patterns)", () => {
        const worstCase = "Тhе ехpеrtѕ сl41m th4t ассоrding tο $с1еnt1$t$ whο bе|іеvе th3 d4t4 $ееmѕ tο іndісаtе рοѕѕіblе еvіdеnсе, th!$ m!ght роtеntіа||у bе |іnkеd tο іnсrеа$еd r!$k f4сtοr$ whісh аrе а$$οс!аtеd w!th nеgаt!vе οutсοmе$ іn сеrt4іn рοрu|аt!οn$, а|thοugh $οmе $kерt!с$ аrguе th4t th!$ сοrrе|аt!οn dοе$n't nесе$$аr!|у іmр|у саu$аt!οn 4nd th4t furthеr rе$е4rсh !$ nееdеd tο ехр|οrе thе$е f!nd!ng$ whісh $uggе$t4 соmр|ех іntеrасt!οn$ bеtwееn mu|t!р|е vаr!аb|е$ th4t mау іnf|uеnсе thе f!n4| rе$u|t$ аnd аrе th0ught tο bе сr!t!с4| fοr undеr$t4nd!ng thе brο4dеr !mр|!с4t!οn$ οf th!$ rе$е4rсh.";

        const benchmark = new PerformanceBenchmark("Worst-case input");

        benchmark.start();
        const result = window.VirettaTest.detectLogic(worstCase.toLowerCase());
        benchmark.end();

        const report = benchmark.report();

        // Should still process and detect SOMETHING
        t.assertNotNull(result, "Should handle worst-case input");

        // Should not crash or hang (max 100ms even for worst case)
        t.assert(report.duration < 100,
            `Worst-case took too long: ${report.duration.toFixed(2)}ms (max 100ms)`);

        console.log(`Worst-case processed in ${report.duration.toFixed(2)}ms`);
    });
}

// Export
if (typeof window !== 'undefined') {
    window.runStressTests = runStressTests;
    window.STRESS_TESTS = STRESS_TESTS;
    window.PerformanceBenchmark = PerformanceBenchmark;
}
