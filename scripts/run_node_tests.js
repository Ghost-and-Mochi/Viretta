const fs = require('fs');
const path = require('path');

// Updated paths for organized structure
const testsDir = path.join(__dirname, '..', 'tests');
const dataDir = path.join(__dirname, '..', 'src', 'data');

// Load framework
const frameworkContent = fs.readFileSync(path.join(testsDir, 'test_framework.js'), 'utf8');
const frameworkModule = {};
(function() {
    const module = { exports: {} };
    eval(frameworkContent);
    frameworkModule.VirettaTestFramework = module.exports.VirettaTestFramework;
    Object.assign(frameworkModule, module.exports);
})();

// Setup global mock window
global.window = {
    VirettaTest: {
        Framework: frameworkModule.VirettaTestFramework,
        ...frameworkModule
    }
};

// Helper to eval file content
function loadTestFile(filename) {
    const content = fs.readFileSync(path.join(testsDir, filename), 'utf8');
    eval(content);
}

// Load test data
const linguistData = JSON.parse(fs.readFileSync(path.join(dataDir, 'linguist.json'), 'utf8'));
const goldList = JSON.parse(fs.readFileSync(path.join(dataDir, 'gold_list.json'), 'utf8'));

// Initialize framework with data
global.window.VirettaTest.setMockData(linguistData, goldList);

// Load test suites
const testFiles = [
    'test_patterns.js',
    'test_edge_cases.js',
    'test_normalization.js',
    'test_accuracy_metrics.js',
    'test_new_datasets.js'
];

testFiles.forEach(file => {
    try {
        console.log(`Loading ${file}...`);
        loadTestFile(file);
    } catch (e) {
        console.error(`Error loading ${file}:`, e);
    }
});

async function runTests() {
    console.log('Starting tests...');
    const testFramework = new window.VirettaTest.Framework();
    
    // Register tests from loaded files
    if (global.window.runPatternTests) {
        console.log('Registering Pattern Tests...');
        await global.window.runPatternTests(testFramework);
    }
    if (global.window.runEdgeCaseTests) {
        console.log('Registering Edge Case Tests...');
        await global.window.runEdgeCaseTests(testFramework);
    }
    if (global.window.runNormalizationTests) {
        console.log('Registering Normalization Tests...');
        await global.window.runNormalizationTests(testFramework);
    }
    if (global.window.runAccuracyTests) {
        console.log('Registering Accuracy Tests...');
        await global.window.runAccuracyTests(testFramework);
    }
    if (global.window.runNewDatasetTests) {
        console.log('Registering New Dataset Tests...');
        await global.window.runNewDatasetTests(testFramework);
    }

    // Run all tests
    await testFramework.run();
}

runTests().catch(err => console.error(err));
