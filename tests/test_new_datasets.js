
// Test Suite for Misinformation Datasets and Robustness
// Testing against known misinformation patterns and edge cases

if (typeof window === 'undefined') {
    // Mock environment for Node.js
    global.window = {};
}

// -----------------------------------------------------------------------------
// DATASETS
// -----------------------------------------------------------------------------

const HEALTH_MISINFO = [
    { text: "This miracle cure is being suppressed by Big Pharma to keep you sick.", expected: "FALLACY", label: "AD HOMINEM" }, // 'suppressed', 'big pharma' (often implied conspiracy/ad hominem)
    { text: "Doctors suggest that drinking bleach might cure the virus.", expected: "MODAL", label: "Uncertainty" }, // 'suggest', 'might' - actually modal, though the content is false. System detects structure.
    { text: "There is a link between 5G towers and the spread of the virus.", expected: "CAUSATION", label: "CORRELATION TRAP" }, // 'link between'
    { text: "If we allow masks, next thing you know we'll be living in a dictatorship.", expected: "FALLACY", label: "SLIPPERY SLOPE" }, // 'next thing you know'
    { text: "You're either with the science or you're a denialist.", expected: "FALLACY", label: "FALSE DICHOTOMY" }, // 'either with... or...'
    { text: "Studies show that essential oils kill all bacteria.", expected: "FALLACY", label: "APPEAL TO AUTHORITY" }, // 'studies show' (often used as appeal to authority without citation)
    { text: "It is structurally proven that the virus is a hoax.", expected: "FALLACY", label: "APPEAL TO AUTHORITY" }, // 'structurally proven' -> Fallacy.
];

const POLITICAL_SPIN = [
    { text: "The radical left wants to destroy our country.", expected: "FALLACY", label: "AD HOMINEM" }, // 'radical', 'destroy'
    { text: "Basically implies that all citizens are potential criminals.", expected: "FALLACY", label: "STRAWMAN" }, // 'basically implies'
    { text: "The senator is in the pocket of the oil lobby.", expected: "FALLACY", label: "AD HOMINEM" }, // 'in the pocket of'
    { text: "This policy opens the floodgates to anarchy.", expected: "FALLACY", label: "SLIPPERY SLOPE" }, // 'opens the floodgates'
    { text: "Experts agree that this bill is necessary.", expected: "FALLACY", label: "APPEAL TO AUTHORITY" }, // 'experts agree'
    { text: "We must eradicate this infestation of foreign agents.", expected: "ESSENTIALISM", label: "DEHUMANIZATION" } // 'eradicate', 'infestation'
];

const EDGE_CASES_ROBUSTNESS = [
    { text: "I bought a black and white tv yesterday.", expected: "IDIOM" }, // Idiom check
    { text: "The trash can was full.", expected: "IDIOM" }, // Idiom check 'trash can'
    { text: "He said, 'You are a hypocrite' jokingly.", expected: "FALLACY", label: "AD HOMINEM" }, // Quote detection? System doesn't handle quotes well yet, should likely still flag content.
    { text: "The study suggests a correlation, but further research is needed.", expected: "MODAL", label: "Uncertainty" }, // 'suggests', 'correlation' -> Mixed. Causation trap 'correlation' vs Modal 'suggests'. 
    // Usually Causation wins over Modal in priority if I recall correctly? 
    // Content.js: Essentialism > Fallacy > Causation > Syntax(Modal/Attr/Eval)
    // So 'correlation' (Causation) should trigger if 'suggests' (Modal) is also there?
    // Wait, 'suggests' is also in Causation Traps ("suggests that").
    // If it's just "suggests", it's Modal.
    // If it's "correlation", it's Causation.
    // Causation check is #3, Syntax is #4. So Causation should win.
    
    { text: "Experts say that the dam might burst due to the flood.", expected: "FALLACY", label: "APPEAL TO AUTHORITY" }, 
    // 'Experts say' -> Appeal to Authority (Fallacy).
    // 'might' -> Modal.
    // 'flood' -> Dehumanization (Essentialism) but context 'dam'/'burst' might be safe?
    // 'flood' safe context check: "weather", "rain", "storm", "hurricane", "river", "dam", "water"...
    // So 'flood' should be ignored for Essentialism.
    // Fallacy (Appeal to Authority) is #2.
    // So expected: FALLACY.
];

// -----------------------------------------------------------------------------
// TEST RUNNER
// -----------------------------------------------------------------------------

window.runNewDatasetTests = async function(framework) {
    framework.suite("New Datasets & Robustness", () => {
                // HEALTH MISINFO
                HEALTH_MISINFO.forEach(item => {
                    framework.test(`Health Misinfo: "${item.text.substring(0, 30)}..."`, () => {
                        const result = window.VirettaTest.detectLogic(item.text.toLowerCase());
                        if (item.expected === null) {
                             framework.assertNull(result.type, `Should be clean. Got: ${result.type}`);
                        } else {
                             framework.assertEquals(result.type, item.expected, `Expected ${item.expected} for "${item.text}"`);
                             if (item.label) {
                                 // Partial match for label is fine
                                 const match = result.label && (result.label.includes(item.label) || (item.label && item.label.includes(result.label)));
                                 framework.assert(match, `Expected label containing "${item.label}". Got: "${result.label}"`);
                             }
                        }
                    });
                });
            
                // POLITICAL SPIN
                POLITICAL_SPIN.forEach(item => {
                    framework.test(`Political Spin: "${item.text.substring(0, 30)}..."`, () => {
                        const result = window.VirettaTest.detectLogic(item.text.toLowerCase());
                        framework.assertEquals(result.type, item.expected, `Expected ${item.expected} for "${item.text}"`);
                    });
                });
            
                // ROBUSTNESS
                EDGE_CASES_ROBUSTNESS.forEach(item => {
                    framework.test(`Robustness: "${item.text.substring(0, 30)}..."`, () => {
                        const result = window.VirettaTest.detectLogic(item.text.toLowerCase());
                         if (item.expected === null) {
                             framework.assertNull(result.type, `Should be clean. Got: ${result.type ? result.type + ':' + result.match : 'null'}`);
                        } else {
                             framework.assertEquals(result.type, item.expected, `Expected ${item.expected} for "${item.text}"`);
                        }
                    });
                });    });
};
