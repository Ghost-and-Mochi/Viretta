// background.js

// Gold domains loaded from gold_list.json (single source of truth)
let GOLD_DOMAINS = [];

// Fallback list in case gold_list.json fails to load
const FALLBACK_GOLD_DOMAINS = [
    "jstor.org", "arxiv.org", "nih.gov", "doi.org", "pubmed",
    "nature.com", "science.org", "biorxiv.org", "medrxiv.org"
];

// Load gold list on startup
(async function loadGoldList() {
    try {
        const url = chrome.runtime.getURL('data/gold_list.json');
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        GOLD_DOMAINS = await response.json();
        console.log(`[Viretta] Loaded ${GOLD_DOMAINS.length} gold domains`);
    } catch (error) {
        console.error('[Viretta] Failed to load gold_list.json, using fallback:', error);
        GOLD_DOMAINS = FALLBACK_GOLD_DOMAINS;
    }
})();

// Force defaults on installation/update to ensure "All On" experience
chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === "install" || details.reason === "update") {
        const defaults = {
            v_syntax: true,
            v_citation: true,
            v_fallacy: true,
            v_causation: true,
            v_essentialism: true,
            v_ncs: true
        };

        chrome.storage.local.set(defaults, () => {
            console.log("[Viretta] Defaults reset (all features enabled).");
        });
    }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "verify_chain") {
        checkUrlForSources(request.url).then(sendResponse);
        return true; // Keep channel open for async response
    }
});

async function checkUrlForSources(url) {
    try {
        console.log(`[Viretta] Deep Scanning: ${url}`);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

        const response = await fetch(url, {
            method: 'GET',
            headers: { 'Accept': 'text/html' },
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        // Check HTTP status
        if (!response.ok) {
            console.warn(`[Viretta] HTTP ${response.status} for: ${url}`);
            return { verified: false, error: true, status: response.status };
        }

        // Validate content type
        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('text/html') && !contentType.includes('text/plain')) {
            console.warn(`[Viretta] Non-HTML response: ${contentType}`);
            return { verified: false, error: true, reason: 'non-html' };
        }

        const text = await response.text();

        // 1. Check for DOI Pattern (Strict)
        const hasDOI = /10\.\d{4,9}\/[-._;()/:A-Z0-9]+/i.test(text);
        if (hasDOI) return { verified: true, source: "DOI Detected" };

        // 2. Check for Gold Domains
        for (const domain of GOLD_DOMAINS) {
            if (text.includes(domain)) {
                return { verified: true, source: domain };
            }
        }

        return { verified: false };

    } catch (error) {
        if (error.name === 'AbortError') {
            console.error('[Viretta] Scan Timeout:', url);
            return { verified: false, error: true, reason: 'timeout' };
        }
        console.error("Scan Failed:", error);
        return { verified: false, error: true };
    }
}