// content.js
/*
 * Copyright (c) 2026 Khansa Noh
 * 
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
// STATE
let linguistData = null;
let goldList = null;
let domainList = null; // New Domain List
let observer = null;
let compiledPatterns = null; // Pre-compiled regex patterns for performance
let globalHide = false;
let userSettings = null;
let activeLenses = {
    syntax: true,
    citation: true,
    fallacy: true,
    causation: true,
    essentialism: true,
    ncs: true,
    summary: false
};

// TRUSTED INTERMEDIARIES
const HIGH_REP_DOMAINS = [
    "reuters.com", "apnews.com", "bbc.com", "bbc.co.uk", "npr.org", 
    "pbs.org", "economist.com", "bloomberg.com", "wsj.com", "ft.com",
    "nytimes.com", "washingtonpost.com", "theguardian.com",
    "abcnews.go.com", "abc.net.au", "cbsnews.com", "nbcnews.com", "cnn.com", "usatoday.com"
];

// Cache version - bump this when linguist.json or gold_list.json changes
const CACHE_VERSION = '3.2.0';

// Load resources with caching for better performance
async function loadResourcesWithCache() {
    const cached = await chrome.storage.local.get([
        'cachedLinguist', 'cachedGoldList', 'cachedDomainList', 'cacheVersion'
    ]);

    // Use cache if version matches
    if (cached.cacheVersion === CACHE_VERSION && cached.cachedLinguist && cached.cachedGoldList && cached.cachedDomainList) {
        console.log('👁️ Viretta: Using cached resources');
        return {
            linguistData: cached.cachedLinguist,
            goldList: cached.cachedGoldList,
            domainList: cached.cachedDomainList
        };
    }

    // Fetch fresh and cache
    console.log('👁️ Viretta: Fetching fresh resources');
    const linguistUrl = chrome.runtime.getURL('data/linguist.json');
    const goldUrl = chrome.runtime.getURL('data/gold_list.json');
    const domainUrl = chrome.runtime.getURL('data/domains.json');

    const [freshLinguist, freshGold, freshDomain] = await Promise.all([
        fetch(linguistUrl).then(r => r.json()),
        fetch(goldUrl).then(r => r.json()),
        fetch(domainUrl).then(r => r.json())
    ]);

    // Cache for next time
    await chrome.storage.local.set({
        cachedLinguist: freshLinguist,
        cachedGoldList: freshGold,
        cachedDomainList: freshDomain,
        cacheVersion: CACHE_VERSION
    });

    return {
        linguistData: freshLinguist,
        goldList: freshGold,
        domainList: freshDomain
    };
}

function updateActiveLenses() {
    if (globalHide) {
        activeLenses = {
            syntax: false, citation: false, fallacy: false, 
            causation: false, essentialism: false, ncs: false, summary: false
        };
    } else {
        activeLenses = { ...userSettings };
    }
}

// 1. INITIALIZATION
(async function bootViretta() {
  console.log("👁️ Viretta: Initializing Cognitive Optometry...");
  try {
    // Small delay to let background.js onInstalled handler run first
    await new Promise(resolve => setTimeout(resolve, 50));

    const settings = await chrome.storage.local.get({
        v_syntax: true,
        v_citation: true,
        v_fallacy: false,
        causation: false,
        essentialism: false,
        v_ncs: true,
        v_summary: false,
        v_global_hide: false
    });
    
    globalHide = settings.v_global_hide;
    userSettings = {
        syntax: settings.v_syntax,
        citation: settings.v_citation,
        fallacy: settings.v_fallacy,
        causation: settings.v_causation,
        essentialism: settings.v_essentialism,
        ncs: settings.v_ncs,
        summary: settings.v_summary
    };

    updateActiveLenses();

    // Load resources with caching
    const resources = await loadResourcesWithCache();
    linguistData = resources.linguistData;
    goldList = resources.goldList;
    domainList = resources.domainList;

    // Pre-compile patterns for better performance
    compilePatterns();

    console.log(`👁️ Viretta: Resources Loaded.`);
    
    if (!globalHide) {
        document.body.style.borderTop = "4px solid #9333ea";
        scanDOM(document.body);
        if(activeLenses.citation) initTruthGauge();
        if(activeLenses.ncs) initChomskyBadge(); // Initialize Narrative Control Score Badge
        if(activeLenses.summary) initSummaryPanel(); // Initialize Summary Panel
    }
    
    observeChanges();
    initLazyScan(); // Initialize lazy scanning for long pages

    // Delayed re-scan to ensure proper initialization
    // This catches race conditions and ensures all content is scanned
    setTimeout(async () => {
        const freshSettings = await chrome.storage.local.get({
            v_syntax: true, v_citation: true, v_fallacy: true,
            v_causation: true, v_essentialism: true, v_ncs: true, v_summary: false, v_global_hide: false
        });
        globalHide = freshSettings.v_global_hide;
        userSettings = {
            syntax: freshSettings.v_syntax,
            citation: freshSettings.v_citation,
            fallacy: freshSettings.v_fallacy,
            causation: freshSettings.v_causation,
            essentialism: freshSettings.v_essentialism,
            ncs: freshSettings.v_ncs,
            summary: freshSettings.v_summary
        };
        updateActiveLenses();
        
        console.log("👁️ Viretta: Performing verification re-scan...");
        clearAllVirettaMarkers();
        if (!globalHide) scanDOM(document.body);
    }, 500);

  } catch (err) {
    console.error("Viretta Critical Failure: Could not load resources.", err);
  }
})();

// ... (existing code) ...

// ======================================================
// PART C: CHOMSKY BADGE (Narrative Control Score)
// ======================================================

function initChomskyBadge() {
    if (!domainList) return;
    if (window !== window.top) return; // Only top frame

    const hostname = window.location.hostname;
    
    // Find matching domain key
    // Check strict match first, then partial match
    let match = null;
    let matchKey = null;

    // Direct lookup
    if (domainList[hostname]) {
        match = domainList[hostname];
        matchKey = hostname;
    } else {
        // Suffix check (e.g. www.nytimes.com matches nytimes.com)
        const keys = Object.keys(domainList);
        for (const key of keys) {
            if (hostname.endsWith(key) || hostname.includes(key)) {
                // Heuristic: prefer longer matches (e.g. avoid matching 'co.uk' generic if exists)
                if (!matchKey || key.length > matchKey.length) {
                    match = domainList[key];
                    matchKey = key;
                }
            }
        }
    }

    if (match) {
        renderChomskyBadge(match);
    }
}

function renderChomskyBadge(data) {
    let host = document.getElementById('viretta-host');
    if (!host) {
        host = document.createElement('div');
        host.id = 'viretta-host';
        host.style.position = 'fixed';
        host.style.bottom = '20px';
        host.style.right = '20px';
        host.style.zIndex = '2147483647';
        host.style.pointerEvents = 'none';
        host.style.display = 'flex';
        host.style.flexDirection = 'column-reverse'; // Stack upwards
        host.style.gap = '10px';
        host.style.alignItems = 'stretch'; // Stretch to match widest badge
        document.body.appendChild(host);
    }

    let shadow = host.shadowRoot;
    if (!shadow) {
        shadow = host.attachShadow({ mode: 'open' });
        // Add style for shadow root content layout
        const style = document.createElement('style');
        style.textContent = `
            :host {
                display: flex;
                flex-direction: column-reverse;
                gap: 10px;
                align-items: stretch;
            }
        `;
        shadow.appendChild(style);
    }

    // Determine color based on NCS
    let color = '#3b82f6'; // Blue default
    if (data.ncs >= 7) color = '#ef4444'; // Red
    else if (data.ncs >= 4) color = '#eab308'; // Yellow

    // Remove existing Chomsky badge if any
    const existingBadge = shadow.getElementById('viretta-chomsky-badge');
    if (existingBadge) existingBadge.remove();

    const container = document.createElement('div');
    container.id = 'viretta-chomsky-badge';
    container.style.backgroundColor = '#1f2937';
    container.style.color = '#fff';
    container.style.padding = '12px 15px';
    container.style.borderRadius = '8px';
    container.style.fontFamily = 'monospace';
    container.style.boxShadow = '0 4px 6px rgba(0,0,0,0.3)';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '2px';
    container.style.pointerEvents = 'auto';
    container.style.border = `1px solid ${color}`;
    container.title = data.bias || "No bias data";

    // Top Row: Score + Main Info
    const topRow = document.createElement('div');
    topRow.style.display = 'flex';
    topRow.style.alignItems = 'center';
    topRow.style.gap = '12px';

    // Score Number
    const number = document.createElement('div');
    number.innerText = data.ncs.toFixed(1);
    number.style.fontSize = '24px';
    number.style.fontWeight = 'bold';
    number.style.color = color;
    number.style.lineHeight = '1';

    // Text Info Column
    const textCol = document.createElement('div');
    textCol.style.display = 'flex';
    textCol.style.flexDirection = 'column';
    textCol.style.lineHeight = '1.2';

    // 1. Title
    const title = document.createElement('span');
    title.innerText = "WHO PAYS THE BILLS";
    title.style.fontSize = '9px';
    title.style.opacity = '0.7';
    title.style.letterSpacing = '0.5px';

    // 2. Owner (Main Result)
    const ownerLabel = document.createElement('span');
    ownerLabel.innerText = data.owner;
    ownerLabel.style.fontSize = '12px';
    ownerLabel.style.fontWeight = 'bold';
    ownerLabel.style.color = '#fff';
    ownerLabel.style.whiteSpace = 'nowrap';

    // 3. Explainer (Category)
    const explainer = document.createElement('span');
    explainer.innerText = data.category;
    explainer.style.fontSize = '10px';
    explainer.style.fontWeight = 'bold';
    explainer.style.color = color;
    explainer.style.marginTop = '2px';

    textCol.appendChild(title);
    textCol.appendChild(ownerLabel);
    textCol.appendChild(explainer);

    topRow.appendChild(number);
    topRow.appendChild(textCol);

    // 4. Subtext (Detailed description across bottom)
    const subtext = document.createElement('div');
    let subtextStr = "";
    if (data.category === "MANUFACTURED") subtextStr = "A room of shareholders influence what you see here.";
    else if (data.category === "CURATED") subtextStr = "Real events, possibly cherry-picked angles.";
    else if (data.category === "VOLATILE") subtextStr = "The \"Wild Web\". Unstable. Could be truth, could be a psy-op.";
    
    subtext.innerText = subtextStr;
    subtext.style.fontSize = '9px';
    subtext.style.opacity = '0.8';
    subtext.style.color = '#fff';
    subtext.style.borderTop = '1px solid rgba(255,255,255,0.1)';
    subtext.style.paddingTop = '4px';
    subtext.style.marginTop = '0px';
    subtext.style.lineHeight = '1.2';

    container.appendChild(topRow);
    container.appendChild(subtext);

    // If Citation badge exists, NCS goes BELOW it (Visual Bottom in column-reverse)
    shadow.prepend(container);
}

function removeChomskyBadge() {
    const host = document.getElementById('viretta-host');
    if (host && host.shadowRoot) {
        const badge = host.shadowRoot.getElementById('viretta-chomsky-badge');
        if (badge) badge.remove();

        // Remove host if no badges remain (ignoring style tag)
        const hasBadges = host.shadowRoot.querySelector('div');
        if (!hasBadges) host.remove();
    }
}

// ======================================================
// PART D: SUMMARY PANEL (TextRank + Fallacy Report)
// ======================================================

// Helper: Remove phrases (2+ words) that repeat more than maxCount times
function removeRepeatedPhrases(text, maxCount) {
    if (!text || typeof text !== 'string') return text || '';
    const words = text.split(/\s+/).filter(w => w.length > 0);
    if (words.length < 4) return text;

    // Count 2-word and 3-word phrases
    const phraseCounts = {};
    for (let i = 0; i < words.length - 1; i++) {
        // 2-word phrase
        const p2 = words.slice(i, i + 2).join(' ').toLowerCase();
        if (p2.length > 4) phraseCounts[p2] = (phraseCounts[p2] || 0) + 1;
        // 3-word phrase
        if (i < words.length - 2) {
            const p3 = words.slice(i, i + 3).join(' ').toLowerCase();
            if (p3.length > 6) phraseCounts[p3] = (phraseCounts[p3] || 0) + 1;
        }
    }

    // Find phrases that exceed maxCount
    const junkPhrases = Object.entries(phraseCounts)
        .filter(([_, count]) => count >= maxCount)
        .map(([phrase, _]) => phrase);

    if (junkPhrases.length === 0) return text;

    // Remove all occurrences of junk phrases
    let cleaned = text;
    for (const phrase of junkPhrases) {
        const regex = new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
        cleaned = cleaned.replace(regex, ' ');
    }
    // Clean up extra whitespace
    return cleaned.replace(/\s+/g, ' ').trim();
}

function initSummaryPanel() {
    if (window !== window.top) return; // Only top frame
    console.log("👁️ Viretta: Initializing Summary Panel...");

    // Wait for DOM to be fully scanned before generating summary
    setTimeout(() => {
        try {
            console.log("👁️ Viretta: Step 1 - Generating summary...");
            const summary = generateExtractedSummary();
            console.log("👁️ Viretta: Step 2 - Summary result:", summary);
            const fallacies = collectFallacies();
            console.log("👁️ Viretta: Step 3 - Fallacies result:", fallacies);
            renderSummaryPanel(summary, fallacies);
            console.log("👁️ Viretta: Step 4 - Panel rendered successfully");
        } catch (err) {
            console.error("👁️ Viretta: Summary panel error:", err.message, err.stack);
        }
    }, 1500);
}

function removeSummaryPanel() {
    const panel = document.getElementById('viretta-summary-panel');
    if (panel) panel.remove();
}

// Simple TextRank-inspired extractive summarization
function generateExtractedSummary() {
    // Get main content text, excluding scripts, styles, nav, etc.
    const contentSelectors = 'article, main, .content, .post, .entry, [role="main"]';
    let contentArea = document.querySelector(contentSelectors);
    if (!contentArea) contentArea = document.body;

    // Common UI junk phrases to filter out
    const junkPatterns = [
        /^(more replies|reply|replies|load more|show more|see more|read more|view more|expand|collapse)/i,
        /^(share|save|report|hide|block|follow|subscribe|like|upvote|downvote|award)/i,
        /^(sign in|sign up|log in|log out|register|join|create account)/i,
        /^(next|previous|back|forward|continue|skip|close|cancel|submit)/i,
        /^(loading|please wait|processing)/i,
        /^(cookie|privacy|terms|accept|decline|allow|deny)/i,
        /^\d+\s*(comments?|replies|points?|votes?|views?|likes?|shares?)/i,
        /^(posted|submitted|published|edited|updated)\s*(by)?\s*\d*/i,
        /^[^a-zA-Z]*$/, // No letters at all
    ];

    // Get text content, clean it up
    const walker = document.createTreeWalker(
        contentArea,
        NodeFilter.SHOW_TEXT,
        {
            acceptNode: function(node) {
                const parent = node.parentElement;
                if (!parent) return NodeFilter.FILTER_REJECT;
                const tag = parent.tagName.toLowerCase();
                if (['script', 'style', 'noscript', 'nav', 'header', 'footer', 'aside', 'button', 'input', 'select', 'textarea'].includes(tag)) {
                    return NodeFilter.FILTER_REJECT;
                }
                // Skip elements that look like UI controls
                // Use getAttribute for SVG compatibility (className can be SVGAnimatedString)
                const className = (parent.getAttribute('class') || '').toLowerCase();
                const id = (parent.id || '').toLowerCase();
                if (/button|btn|nav|menu|sidebar|widget|ad|promo|banner|modal|popup|tooltip/i.test(className + id)) {
                    return NodeFilter.FILTER_REJECT;
                }
                if (node.textContent.trim().length < 10) return NodeFilter.FILTER_REJECT;
                return NodeFilter.FILTER_ACCEPT;
            }
        }
    );

    let fullText = '';
    while (walker.nextNode()) {
        fullText += walker.currentNode.textContent + ' ';
    }

    // Failsafe: Remove repeated phrases (2+ words appearing 20+ times)
    fullText = removeRepeatedPhrases(fullText, 20);

    // Split into sentences and filter
    const sentences = fullText
        .replace(/\s+/g, ' ')
        .split(/(?<=[.!?])\s+/)
        .map(s => s.trim())
        .filter(s => {
            // Basic length check
            if (s.length < 40 || s.length > 500) return false;
            // Must have enough real words (not just UI text)
            const wordCount = (s.match(/\b[a-zA-Z]{4,}\b/g) || []).length;
            if (wordCount < 5) return false;
            // Check against junk patterns
            if (junkPatterns.some(p => p.test(s))) return false;
            // Filter repetitive text (same word 3+ times)
            const words = s.toLowerCase().split(/\s+/);
            const wordCounts = {};
            for (const w of words) {
                wordCounts[w] = (wordCounts[w] || 0) + 1;
                if (wordCounts[w] >= 3 && w.length > 3) return false;
            }
            return true;
        });

    if (sentences.length === 0) return [];

    // Build word frequency map (simple TF)
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
        'of', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
        'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
        'may', 'might', 'must', 'shall', 'can', 'need', 'dare', 'ought', 'used',
        'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they',
        'what', 'which', 'who', 'whom', 'whose', 'where', 'when', 'why', 'how',
        'all', 'each', 'every', 'both', 'few', 'more', 'most', 'other', 'some', 'such',
        'no', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just', 'also']);

    const wordFreq = {};
    const allWords = fullText.toLowerCase().match(/\b[a-z]{3,}\b/g) || [];
    allWords.forEach(word => {
        if (!stopWords.has(word)) {
            wordFreq[word] = (wordFreq[word] || 0) + 1;
        }
    });

    // Score sentences by sum of word frequencies
    const scoredSentences = sentences.map((sentence, index) => {
        const words = sentence.toLowerCase().match(/\b[a-z]{3,}\b/g) || [];
        let score = 0;
        words.forEach(word => {
            if (wordFreq[word]) score += wordFreq[word];
        });
        // Normalize by sentence length to avoid bias toward long sentences
        score = score / Math.max(words.length, 1);
        // Boost sentences near the beginning (often contain key info)
        if (index < 3) score *= 1.2;
        return { sentence, score, index };
    });

    // Sort by score and take top 3
    scoredSentences.sort((a, b) => b.score - a.score);
    const top3 = scoredSentences.slice(0, 3);

    // Re-sort by original position for coherent reading
    top3.sort((a, b) => a.index - b.index);

    return top3.map(item => item.sentence);
}

// Collect all fallacies that Viretta has highlighted
function collectFallacies() {
    const fallacySpans = document.querySelectorAll('span[data-viretta-scanned][style*="background"]');
    const fallacies = [];

    fallacySpans.forEach(span => {
        const text = span.textContent.trim();
        const title = span.title || '';
        // Extract category from title (format: "Category: explanation")
        const category = title.split(':')[0] || 'Flagged';

        if (text && !fallacies.some(f => f.text === text)) {
            fallacies.push({ text, category, title });
        }
    });

    return fallacies;
}

function renderSummaryPanel(summary, fallacies) {
    // Remove existing panel if any
    removeSummaryPanel();

    const panel = document.createElement('div');
    panel.id = 'viretta-summary-panel';
    panel.style.cssText = `
        position: fixed;
        top: 60px;
        right: 20px;
        width: 350px;
        max-height: 70vh;
        background: #1f2937;
        color: #fff;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.4);
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        z-index: 2147483646;
        overflow: hidden;
        border: 1px solid #374151;
    `;

    // Header
    const header = document.createElement('div');
    header.style.cssText = `
        background: linear-gradient(135deg, #9333ea, #6366f1);
        padding: 12px 16px;
        display: flex;
        justify-content: space-between;
        align-items: center;
    `;

    const title = document.createElement('span');
    title.textContent = 'VIRETTA SUMMARY';
    title.style.cssText = 'font-weight: bold; font-size: 13px; letter-spacing: 1px;';

    const closeBtn = document.createElement('button');
    closeBtn.textContent = '×';
    closeBtn.style.cssText = `
        background: none;
        border: none;
        color: #fff;
        font-size: 20px;
        cursor: pointer;
        padding: 0;
        line-height: 1;
        opacity: 0.8;
    `;
    closeBtn.onclick = removeSummaryPanel;

    header.appendChild(title);
    header.appendChild(closeBtn);
    panel.appendChild(header);

    // Content area
    const content = document.createElement('div');
    content.style.cssText = 'padding: 16px; overflow-y: auto; max-height: calc(70vh - 50px);';

    // Key Sentences Section
    const summarySection = document.createElement('div');
    summarySection.style.marginBottom = '16px';

    const summaryTitle = document.createElement('div');
    summaryTitle.textContent = 'KEY SENTENCES';
    summaryTitle.style.cssText = `
        font-size: 10px;
        color: #9ca3af;
        letter-spacing: 1px;
        margin-bottom: 8px;
        font-weight: bold;
    `;
    summarySection.appendChild(summaryTitle);

    if (summary.length > 0) {
        summary.forEach((sentence, i) => {
            const item = document.createElement('div');
            item.style.cssText = `
                background: #374151;
                padding: 10px 12px;
                border-radius: 6px;
                margin-bottom: 8px;
                font-size: 12px;
                line-height: 1.5;
                border-left: 3px solid #9333ea;
            `;
            item.textContent = sentence;
            summarySection.appendChild(item);
        });
    } else {
        const noData = document.createElement('div');
        noData.textContent = 'Not enough content to summarize.';
        noData.style.cssText = 'color: #6b7280; font-size: 12px; font-style: italic;';
        summarySection.appendChild(noData);
    }

    content.appendChild(summarySection);

    // Fallacy Report Section
    const fallacySection = document.createElement('div');

    const fallacyTitle = document.createElement('div');
    fallacyTitle.textContent = `FALLACIES DETECTED (${fallacies.length})`;
    fallacyTitle.style.cssText = `
        font-size: 10px;
        color: #9ca3af;
        letter-spacing: 1px;
        margin-bottom: 8px;
        font-weight: bold;
    `;
    fallacySection.appendChild(fallacyTitle);

    if (fallacies.length > 0) {
        // Group by category
        const grouped = {};
        fallacies.forEach(f => {
            if (!grouped[f.category]) grouped[f.category] = [];
            grouped[f.category].push(f);
        });

        Object.keys(grouped).forEach(category => {
            const catContainer = document.createElement('div');
            catContainer.style.marginBottom = '10px';

            const catLabel = document.createElement('div');
            catLabel.textContent = category;
            catLabel.style.cssText = `
                font-size: 11px;
                color: #f97316;
                font-weight: bold;
                margin-bottom: 4px;
            `;
            catContainer.appendChild(catLabel);

            grouped[category].forEach(f => {
                const item = document.createElement('div');
                item.style.cssText = `
                    background: #292524;
                    padding: 8px 10px;
                    border-radius: 4px;
                    margin-bottom: 4px;
                    font-size: 11px;
                    color: #fbbf24;
                    border-left: 2px solid #f97316;
                `;
                item.textContent = f.text.length > 80 ? f.text.substring(0, 80) + '...' : f.text;
                item.title = f.title;
                catContainer.appendChild(item);
            });

            fallacySection.appendChild(catContainer);
        });
    } else {
        const noFallacies = document.createElement('div');
        noFallacies.textContent = 'No fallacies detected on this page.';
        noFallacies.style.cssText = 'color: #34d399; font-size: 12px;';
        fallacySection.appendChild(noFallacies);
    }

    content.appendChild(fallacySection);
    panel.appendChild(content);

    document.body.appendChild(panel);
}


chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "update_lenses") {
        userSettings = request.settings;
        if (request.globalHide !== undefined) globalHide = request.globalHide;
        updateActiveLenses();

        // Clear existing highlights and re-scan text
        clearAllVirettaMarkers();
        
        if (globalHide) {
            document.body.style.borderTop = "";
            removeTruthGauge();
            removeChomskyBadge();
            removeSummaryPanel();
        } else {
            document.body.style.borderTop = "4px solid #9333ea";
            scanDOM(document.body);
        }

        // Check current UI state to ensure robust toggling
        const host = document.getElementById('viretta-host');
        const shadow = host ? host.shadowRoot : null;
        
        const hasCitation = shadow && shadow.getElementById('viretta-badge');
        const hasNcs = shadow && shadow.getElementById('viretta-chomsky-badge');

        if (!globalHide) {
            // Enforce Citation Gauge State based on DOM reality
            if (activeLenses.citation && !hasCitation) {
                initTruthGauge();
            } else if (!activeLenses.citation && hasCitation) {
                removeTruthGauge();
            }

            // Enforce NCS Badge State based on DOM reality
            if (activeLenses.ncs && !hasNcs) {
                initChomskyBadge();
            } else if (!activeLenses.ncs && hasNcs) {
                removeChomskyBadge();
            }

            // Enforce Summary Panel State
            const hasSummary = document.getElementById('viretta-summary-panel');
            if (activeLenses.summary && !hasSummary) {
                initSummaryPanel();
            } else if (!activeLenses.summary && hasSummary) {
                removeSummaryPanel();
            }
        }

        sendResponse({ success: true });
    }
    return true;
});

function clearAllVirettaMarkers() {
    // Remove scanned flags from parent elements
    document.querySelectorAll('[data-viretta-scanned]').forEach(el => {
        delete el.dataset.virettaScanned;
    });
    // Remove styled spans and restore original text
    document.querySelectorAll('span[data-viretta-scanned]').forEach(span => {
        const text = document.createTextNode(span.textContent);
        span.replaceWith(text);
    });
}

function removeTruthGauge() {
    const host = document.getElementById('viretta-host');
    if (host && host.shadowRoot) {
        const badge = host.shadowRoot.getElementById('viretta-badge');
        if (badge) badge.remove();
        
        // Remove host if no badges remain (ignoring style tag)
        const hasBadges = host.shadowRoot.querySelector('div');
        if (!hasBadges) host.remove();
    }
}

function removeChomskyBadge() {
    const host = document.getElementById('viretta-host');
    if (host && host.shadowRoot) {
        const badge = host.shadowRoot.getElementById('viretta-chomsky-badge');
        if (badge) badge.remove();
        
        // Remove host if empty
        if (!host.shadowRoot.hasChildNodes()) host.remove();
    }
}

// ======================================================
// PART A: THE LINGUIST (Text Scanning)
// ======================================================

// Escape special regex characters to prevent injection
function escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// TEXT NORMALIZER (De-obfuscation)
// Handles leetspeak, character substitution, and Unicode homoglyphs
function normalizeText(text) {
    if (!text) return "";

    // Unicode homoglyph normalization (Cyrillic, Greek, etc. that look like Latin)
    const homoglyphs = {
        // Cyrillic homoglyphs
        'а': 'a', 'А': 'a', 'е': 'e', 'Е': 'e', 'о': 'o', 'О': 'o',
        'р': 'p', 'Р': 'p', 'с': 'c', 'С': 'c', 'у': 'y', 'У': 'y',
        'х': 'x', 'Х': 'x', 'В': 'b', 'Н': 'h', 'К': 'k', 'М': 'm',
        'Т': 't', 'і': 'i', 'І': 'i', 'ј': 'j', 'һ': 'h', 'ԁ': 'd',
        'ɑ': 'a', 'ɡ': 'g',
        // Greek homoglyphs
        'α': 'a', 'Α': 'a', 'β': 'b', 'Β': 'b', 'ε': 'e', 'Ε': 'e',
        'η': 'n', 'Η': 'h', 'ι': 'i', 'Ι': 'i', 'κ': 'k', 'Κ': 'k',
        'ν': 'v', 'Ν': 'n', 'ο': 'o', 'Ο': 'o', 'ρ': 'p', 'Ρ': 'p',
        'τ': 't', 'Τ': 't', 'υ': 'u', 'Υ': 'y', 'χ': 'x', 'Χ': 'x',
        // Special characters and lookalikes
        'ℎ': 'h', 'ⅰ': 'i', 'ⅼ': 'l', 'ℓ': 'l', '𝐚': 'a', '𝐛': 'b',
        '𝐜': 'c', '𝐝': 'd', '𝐞': 'e', '𝐟': 'f', '𝐠': 'g', '𝐡': 'h',
        'ɪ': 'i', 'ı': 'i', 'ⱼ': 'j', 'ĸ': 'k', 'ℒ': 'l', 'ⅿ': 'm',
        'ո': 'n', 'ơ': 'o', 'ṕ': 'p', 'ɋ': 'q', 'ṙ': 'r', 'ṡ': 's',
        'ṫ': 't', 'ư': 'u', 'ṿ': 'v', 'ẁ': 'w', 'ẋ': 'x', 'ỳ': 'y',
        'ẑ': 'z', 'ꮪ': 's', 'ꭺ': 'a', 'ꮯ': 'c', 'ꮎ': 'o', 'ᴀ': 'a',
        'ʙ': 'b', 'ᴄ': 'c', 'ᴅ': 'd', 'ᴇ': 'e', 'ғ': 'f', 'ɢ': 'g',
        'ʜ': 'h', 'ɪ': 'i', 'ᴊ': 'j', 'ᴋ': 'k', 'ʟ': 'l', 'ᴍ': 'm',
        'ɴ': 'n', 'ᴏ': 'o', 'ᴘ': 'p', 'ǫ': 'q', 'ʀ': 'r', 'ꜱ': 's',
        'ᴛ': 't', 'ᴜ': 'u', 'ᴠ': 'v', 'ᴡ': 'w', 'x': 'x', 'ʏ': 'y',
        'ᴢ': 'z', '℀': 'a/c', '℁': 'a/s', 'ℂ': 'c', 'ℇ': 'e',
        'ℊ': 'g', 'ℋ': 'h', 'ℌ': 'h', 'ℍ': 'h', 'ℐ': 'i', 'ℑ': 'i',
        'ℒ': 'l', 'ℕ': 'n', 'ℙ': 'p', 'ℚ': 'q', 'ℛ': 'r', 'ℜ': 'r',
        'ℝ': 'r', 'ℤ': 'z', 'Ω': 'o', 'ℨ': 'z', 'Ⅽ': 'c', 'Ⅾ': 'd',
        'Ⅿ': 'm', 'ⅰ': 'i', 'ⅱ': 'ii', 'ⅲ': 'iii', 'ⅳ': 'iv', 'ⅴ': 'v',
        'ⅵ': 'vi', 'ⅶ': 'vii', 'ⅷ': 'viii', 'ⅸ': 'ix', 'ⅹ': 'x',
        'ⅺ': 'xi', 'ⅻ': 'xii', 'ⅼ': 'l', 'ⅽ': 'c', 'ⅾ': 'd', 'ⅿ': 'm',
        // Fullwidth characters
        'Ａ': 'a', 'Ｂ': 'b', 'Ｃ': 'c', 'Ｄ': 'd', 'Ｅ': 'e', 'Ｆ': 'f',
        'Ｇ': 'g', 'Ｈ': 'h', 'Ｉ': 'i', 'Ｊ': 'j', 'Ｋ': 'k', 'Ｌ': 'l',
        'Ｍ': 'm', 'Ｎ': 'n', 'Ｏ': 'o', 'Ｐ': 'p', 'Ｑ': 'q', 'Ｒ': 'r',
        'Ｓ': 's', 'Ｔ': 't', 'Ｕ': 'u', 'Ｖ': 'v', 'Ｗ': 'w', 'Ｘ': 'x',
        'Ｙ': 'y', 'Ｚ': 'z', 'ａ': 'a', 'ｂ': 'b', 'ｃ': 'c', 'ｄ': 'd',
        'ｅ': 'e', 'ｆ': 'f', 'ｇ': 'g', 'ｈ': 'h', 'ｉ': 'i', 'ｊ': 'j',
        'ｋ': 'k', 'ｌ': 'l', 'ｍ': 'm', 'ｎ': 'n', 'ｏ': 'o', 'ｐ': 'p',
        'ｑ': 'q', 'ｒ': 'r', 'ｓ': 's', 'ｔ': 't', 'ｕ': 'u', 'ｖ': 'v',
        'ｗ': 'w', 'ｘ': 'x', 'ｙ': 'y', 'ｚ': 'z'
    };

    let normalized = text.toLowerCase();

    // Apply homoglyph normalization
    for (const [homoglyph, replacement] of Object.entries(homoglyphs)) {
        normalized = normalized.split(homoglyph).join(replacement);
    }

    // Leetspeak and symbol substitution
    return normalized
        .replace(/0/g, 'o')
        .replace(/1/g, 'i')
        .replace(/3/g, 'e')
        .replace(/4/g, 'a')
        .replace(/5/g, 's')
        .replace(/7/g, 't')
        .replace(/8/g, 'b')
        .replace(/9/g, 'g')
        .replace(/@/g, 'a')
        .replace(/\$/g, 's')
        .replace(/\(/g, 'c')
        .replace(/!/g, 'i')
        .replace(/\|/g, 'i')
        .replace(/\+/g, 't')
        .replace(/&/g, 'and')
        .replace(/</g, 'c')
        .replace(/>/g, '')
        .replace(/\[/g, 'c')
        .replace(/\]/g, '')
        .replace(/\{/g, 'c')
        .replace(/\}/g, '')
        .replace(/\^/g, 'a')
        .replace(/\*/g, '')
        .replace(/_/g, ' ')
        .replace(/\./g, '')
        .replace(/-/g, ' ')
        .replace(/~/g, '')
        .replace(/`/g, '')
        .replace(/'/g, '')
        .replace(/"/g, '');
}

// Pre-compile all regex patterns at initialization for better performance
function compilePatterns() {
    if (!linguistData) return;

    try {
        compiledPatterns = {
            modals: (linguistData.modals || []).map(p => ({
                pattern: p,
                regex: new RegExp(`\\b${escapeRegex(p)}\\b`, 'i')
            })),
            indicative_markers: (linguistData.indicative_markers || []).map(p => ({
                pattern: p,
                regex: new RegExp(`\\b${escapeRegex(p.trim())}\\b`, 'i')
            })),
            attribution: (linguistData.attribution || []).map(p => ({
                pattern: p,
                regex: new RegExp(`\\b${escapeRegex(p)}\\b`, 'i')
            })),
            evaluative: (linguistData.evaluative || []).map(p => ({
                pattern: p,
                regex: new RegExp(`\\b${escapeRegex(p)}\\b`, 'i')
            })),
            causation_traps: (linguistData.causation_traps || []).map(p => ({
                pattern: p,
                regex: new RegExp(`\\b${escapeRegex(p)}\\b`, 'i')
            })),
            fallacies: {},
            exceptions: {
                mechanism_verbs: ((linguistData.exceptions || {}).mechanism_verbs || []).map(p =>
                    new RegExp(`\\b${escapeRegex(p)}\\b`, 'i')
                ),
                safety_imperatives: ((linguistData.exceptions || {}).safety_imperatives || []).map(p =>
                    new RegExp(`\\b${escapeRegex(p)}\\b`, 'i')
                ),
                fallacy_exceptions: ((linguistData.exceptions || {}).fallacy_exceptions || []).map(p =>
                    new RegExp(p, 'i') // Full regexes from JSON
                ),
                technical_contexts: ((linguistData.exceptions || {}).technical_contexts || []).map(p =>
                    new RegExp(`\\b${escapeRegex(p)}\\b`, 'i')
                )
            },
            idioms: (linguistData.idioms || []).map(p =>
                new RegExp(`\\b${escapeRegex(p)}\\b`, 'i')
            ),
            // Context filters for reducing false positives
            context_filters: {
                link_safe: ((linguistData.context_filters || {}).link_safe_contexts || []).map(p =>
                    new RegExp(escapeRegex(p), 'i')
                ),
                flood_safe: ((linguistData.context_filters || {}).flood_safe_contexts || []).map(p =>
                    new RegExp(escapeRegex(p), 'i')
                ),
                bias_safe: ((linguistData.context_filters || {}).bias_safe_contexts || []).map(p =>
                    new RegExp(escapeRegex(p), 'i')
                ),
                cancer_safe: ((linguistData.context_filters || {}).cancer_safe_contexts || []).map(p =>
                    new RegExp(escapeRegex(p), 'i')
                ),
                invasion_safe: ((linguistData.context_filters || {}).invasion_safe_contexts || []).map(p =>
                    new RegExp(escapeRegex(p), 'i')
                )
            },
            essentialism: {
                dehumanization: ((linguistData.essentialism || {}).dehumanization || []).map(p => ({
                    pattern: p,
                    regex: new RegExp(`\\b${escapeRegex(p)}\\b`, 'i')
                })),
                determinism: ((linguistData.essentialism || {}).determinism || []).map(p => ({
                    pattern: p,
                    regex: new RegExp(`\\b${escapeRegex(p)}\\b`, 'i')
                })),
                group_nouns: ((linguistData.essentialism || {}).group_nouns || []).map(p =>
                    new RegExp(`\\b${escapeRegex(p)}\\b`, 'i')
                ),
                violent_rhetoric: ((linguistData.essentialism || {}).violent_rhetoric || []).map(p => ({
                    pattern: p,
                    regex: new RegExp(`\\b${escapeRegex(p)}\\b`, 'i')
                })),
                high_severity: ((linguistData.essentialism || {}).high_severity || []).map(p => ({
                    pattern: p,
                    regex: new RegExp(`\\b${escapeRegex(p)}\\b`, 'i')
                }))
            }
        };

        // Compile fallacy patterns
        if (linguistData.fallacies) {
            for (const [type, patterns] of Object.entries(linguistData.fallacies)) {
                compiledPatterns.fallacies[type] = patterns.map(p => ({
                    pattern: p,
                    regex: new RegExp(`\\b${escapeRegex(p)}\\b`, 'i')
                }));
            }
        }

        console.log(`👁️ Viretta: Compiled patterns successfully.`);
    } catch (e) {
        console.error("👁️ Viretta: Pattern compilation failed", e);
    }
}

// Fast pattern matching using pre-compiled regex
function hasCompiledPattern(sentence, compiledArray) {
    if (!compiledArray) return null;
    for (const item of compiledArray) {
        if (!item || !item.regex) continue; // Skip malformed items
        if (item.regex.test(sentence)) {
            return item.pattern;
        }
    }
    return null;
}

// Check if sentence matches any compiled exception pattern
function hasCompiledException(sentence, listName) {
    if (!compiledPatterns || !compiledPatterns.exceptions || !compiledPatterns.exceptions[listName]) return false;
    return compiledPatterns.exceptions[listName].some(regex => regex.test(sentence));
}

function hasWord(sentence, pattern) {
    try {
        const escaped = escapeRegex(pattern);
        return new RegExp(`\\b${escaped}\\b`, 'i').test(sentence);
    } catch (e) {
        return sentence.toLowerCase().includes(pattern.toLowerCase());
    }
}

// Check if the sentence contains any word from the exception list
function hasException(sentence, listName) {
    if (!linguistData || !linguistData.exceptions || !linguistData.exceptions[listName]) return false;
    return linguistData.exceptions[listName].some(word => hasWord(sentence, word));
}

function hasIdiom(sentence) {
    if (!compiledPatterns || !compiledPatterns.idioms) return false;
    return compiledPatterns.idioms.some(regex => regex.test(sentence));
}

// Context-aware filtering to reduce false positives
function isInSafeContext(sentence, contextType) {
    if (!compiledPatterns || !compiledPatterns.context_filters) return false;
    const filters = compiledPatterns.context_filters[contextType];
    if (!filters) return false;
    return filters.some(regex => regex.test(sentence));
}

// Check for technical/scientific context that should be exempted
function isTechnicalContext(sentence) {
    if (!compiledPatterns || !compiledPatterns.exceptions || !compiledPatterns.exceptions.technical_contexts) return false;
    return compiledPatterns.exceptions.technical_contexts.some(regex => regex.test(sentence));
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

// Check if a causation trap is negated (e.g., "is NOT linked to")
function isCausationNegated(sentence, trap) {
    const trapIndex = sentence.indexOf(trap);
    if (trapIndex === -1) return false;

    const prefix = sentence.substring(Math.max(0, trapIndex - 30), trapIndex);
    const negations = ["not ", "no ", "n't ", "never ", "isn't ", "aren't ", "wasn't "];
    return negations.some(n => prefix.includes(n));
}

function detectLogic(sentenceLower) {
    let result = { type: null, label: null };

    // Use compiled patterns if available, fall back to hasWord
    const useCompiled = compiledPatterns !== null;

    // 0. IDIOM FILTER (Global Neutralizer)
    if (useCompiled && hasIdiom(sentenceLower)) {
        return { type: "IDIOM" }; // Return a specific type to ignore in further checks
    }

    // 0.5. CONTEXT ANALYSIS
    const context = getContextModifiers(sentenceLower);
    
    // 1. ESSENTIALISM LENS (Top Priority - Override)
    if (activeLenses.essentialism && compiledPatterns && compiledPatterns.essentialism) {
        const normSentence = normalizeText(sentenceLower);

        // A. High Severity (No Context Required)
        const highSevMatch = hasCompiledPattern(normSentence, compiledPatterns.essentialism.high_severity);
        if (highSevMatch) {
            return { type: "ESSENTIALISM", label: "HATE SPEECH / EXTREMISM", match: highSevMatch };
        }

        // B. Determinism (Check technical context first)
        const detMatch = hasCompiledPattern(sentenceLower, compiledPatterns.essentialism.determinism);
        if (detMatch) {
             // Skip if in scientific/technical context (e.g., "genetic diversity", "genetic research")
             if (!isTechnicalContext(sentenceLower)) {
                 return { type: "ESSENTIALISM", label: "BIOLOGICAL DETERMINISM", match: detMatch };
             }
        }

        // C. Dehumanization & Violent Rhetoric (Context Required)
        // Check for safe contexts first (medical, natural disasters, technical)
        const isFloodSafe = isInSafeContext(sentenceLower, 'flood_safe');
        const isCancerSafe = isInSafeContext(sentenceLower, 'cancer_safe');
        const isInvasionSafe = isInSafeContext(sentenceLower, 'invasion_safe');

        const dehuMatch = hasCompiledPattern(normSentence, compiledPatterns.essentialism.dehumanization);
        const violenceMatch = hasCompiledPattern(normSentence, compiledPatterns.essentialism.violent_rhetoric);

        if (dehuMatch || violenceMatch) {
            // Skip if in safe context (medical, weather, military history)
            if (isFloodSafe || isCancerSafe || isInvasionSafe) {
                // Continue to check for group context before skipping entirely
                // Some safe contexts can still be dehumanizing if combined with group nouns
            }

            let hasGroupContext = false;
            // Check original sentence AND normalized sentence for group nouns
            for (const groupRegex of compiledPatterns.essentialism.group_nouns) {
                if (groupRegex.test(sentenceLower) || groupRegex.test(normSentence)) {
                    hasGroupContext = true;
                    break;
                }
            }

            // Only flag if there's group context AND it's not in a safe context
            // Exception: if it's violent rhetoric with group context, always flag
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

    // 2. FALLACY FILTER (Medium Priority)
    if (activeLenses.fallacy) {
        // Check Exceptions first (e.g. "calling someone a shill")
        const isException = useCompiled
            ? hasCompiledException(sentenceLower, "fallacy_exceptions")
            : hasException(sentenceLower, "fallacy_exceptions"); // Fallback not fully implemented for regex list but safe enough

        // Check for technical/scientific bias contexts (selection bias, confirmation bias, etc.)
        const isBiasSafe = isInSafeContext(sentenceLower, 'bias_safe') || isTechnicalContext(sentenceLower);

        if (!isException) {
            const normSentence = normalizeText(sentenceLower); // Normalize for obfuscation check
            
            if (useCompiled && compiledPatterns.fallacies) {
                for (const [fallacyType, compiledArray] of Object.entries(compiledPatterns.fallacies)) {
                    // Skip "bias" detection if in technical context
                    if (fallacyType === 'ad_hominem' && isBiasSafe) {
                        // Filter out bias-related matches in technical contexts
                        const nonBiasArray = compiledArray.filter(item =>
                            !item.pattern.toLowerCase().includes('bias')
                        );
                        // Check both raw and normalized
                        const match = hasCompiledPattern(sentenceLower, nonBiasArray) || hasCompiledPattern(normSentence, nonBiasArray);
                        if (match) {
                            return { type: "FALLACY", label: fallacyType.toUpperCase().replace("_", " "), match };
                        }
                    } else {
                        const match = hasCompiledPattern(sentenceLower, compiledArray) || hasCompiledPattern(normSentence, compiledArray);
                        if (match) {
                            return { type: "FALLACY", label: fallacyType.toUpperCase().replace("_", " "), match };
                        }
                    }
                }
            } else if (linguistData && linguistData.fallacies) {
                for (const [fallacyType, patterns] of Object.entries(linguistData.fallacies)) {
                    for (const pattern of patterns) {
                        // Skip bias patterns in technical contexts
                        if (fallacyType === 'ad_hominem' && isBiasSafe && pattern.toLowerCase().includes('bias')) {
                            continue;
                        }
                        // Check both raw and normalized
                        if (hasWord(sentenceLower, pattern) || hasWord(normSentence, pattern)) {
                            return { type: "FALLACY", label: fallacyType.toUpperCase().replace("_", " "), match: pattern };
                        }
                    }
                }
            }
        }
    }

    // 3. CAUSATION RAZOR
    // Flag correlation language even in scientific contexts ("study links X to Y" is still correlation, not causation)
    if (activeLenses.causation) {
        // Check for safe "link" contexts (hyperlinks, chain links, etc.)
        const isLinkSafe = isInSafeContext(sentenceLower, 'link_safe');

        if (!isLinkSafe) {
            // Check for Modals (Uncertainty) - IF present, they mitigate the Causation Trap
            // e.g. "Studies suggest a correlation" -> 'suggest' (Modal) makes 'correlation' (Trap) acceptable/uncertain.
            // We prioritize MODAL detection here to avoid false positive traps.
            const modalMatch = useCompiled
                ? hasCompiledPattern(sentenceLower, compiledPatterns.modals)
                : (linguistData && linguistData.modals ? linguistData.modals.find(w => hasWord(sentenceLower, w)) : null);
            
            if (modalMatch) {
                 // Return MODAL immediately (Syntax lens usually handles this, but we need to preempt Causation)
                 // Or we can just 'continue' to Syntax lens?
                 // If we continue, Syntax lens will pick it up.
                 // But we are in an 'if' block. We can just NOT return Causation.
                 // However, we want to ensure it gets tagged as MODAL.
                 // Syntax lens is #4. So if we skip return here, it falls through to #4.
            } else {
                if (useCompiled) {
                    const match = hasCompiledPattern(sentenceLower, compiledPatterns.causation_traps);
                    if (match) {
                         // Check negation using both specific function and general context
                         if (!isCausationNegated(sentenceLower, match) && !context.hasNegation) {
                            return { type: "CAUSATION", label: "CORRELATION TRAP", match };
                         }
                    }
                } else {
                    const traps = linguistData ? (linguistData.causation_traps || []) : [];
                    for (const trap of traps) {
                        if (hasWord(sentenceLower, trap)) {
                            if (isCausationNegated(sentenceLower, trap) || context.hasNegation) continue;
                            return { type: "CAUSATION", label: "CORRELATION TRAP", match: trap };
                        }
                    }
                }
            }
        }
    }

    // 4. SYNTAX / EPISTEMIC (Lowest Priority)
    if (activeLenses.syntax && linguistData) {
        const isMechanism = useCompiled
            ? hasCompiledException(sentenceLower, "mechanism_verbs")
            : hasException(sentenceLower, "mechanism_verbs");
        const isSafety = useCompiled
            ? hasCompiledException(sentenceLower, "safety_imperatives")
            : hasException(sentenceLower, "safety_imperatives");

        const modalMatch = useCompiled
            ? hasCompiledPattern(sentenceLower, compiledPatterns.modals)
            : (linguistData.modals || []).find(w => hasWord(sentenceLower, w));
        if (modalMatch) {
            // Safety imperatives override modals (e.g., "This chemical may cause burns" with explicit warning context)
            // But mechanism verbs alone don't override uncertainty ("vaccine might reduce" is still uncertain)
            if (isSafety && isMechanism) return { type: null };
            return { type: "MODAL", label: "Uncertainty" };
        }

        const attrMatch = useCompiled
            ? hasCompiledPattern(sentenceLower, compiledPatterns.attribution)
            : (linguistData.attribution || []).find(w => hasWord(sentenceLower, w));
        if (attrMatch) {
            if (isSafety) return { type: null };
            return { type: "ATTRIBUTION", label: "Possibly Hearsay" };
        }

        const evalMatch = useCompiled
            ? hasCompiledPattern(sentenceLower, compiledPatterns.evaluative)
            : (linguistData.evaluative || []).find(w => hasWord(sentenceLower, w));
        if (evalMatch) {
            if (isSafety || isMechanism) return { type: null };
            return { type: "EVALUATIVE", label: "Subjective" };
        }
    }

    return result;
}

function processNode(node) {
    if (node.parentElement && node.parentElement.dataset.virettaScanned) return;
    const text = node.textContent;
    if (!text || text.trim().length < 15) return; 

    const sentences = text.split(/([.!?]+)/);
    const fragment = document.createDocumentFragment();
    let modified = false;

    for (let i = 0; i < sentences.length; i++) {
        const segment = sentences[i];
        if (!segment || !segment.trim().match(/[a-z]/i)) {
            fragment.appendChild(document.createTextNode(segment || ""));
            continue;
        }

        const logic = detectLogic(segment.toLowerCase());

        const span = document.createElement('span');
        span.textContent = segment;
        span.style.color = "inherit"; 
        span.dataset.virettaScanned = "true";

        if (logic.type === "CAUSATION") {
            span.style.backgroundColor = "rgba(234, 179, 8, 0.2)"; 
            span.style.borderBottom = "2px solid #eab308";
            span.title = `[HYPE FILTER] Pattern: "${logic.match}"`;
            span.style.cursor = "help";
            modified = true;
        }
        else if (logic.type === "FALLACY") {
            span.style.textDecoration = "underline wavy #f97316";
            span.style.textDecorationThickness = "2px";
            span.title = `[FALLACY FILTER] Possible ${logic.label}: "${logic.match}"`;
            span.style.cursor = "help";
            modified = true;
        }
        else if (logic.type === "ESSENTIALISM") {
            span.style.backgroundColor = "rgba(236, 72, 153, 0.2)"; 
            span.style.borderBottom = "2px solid #ec4899"; 
            span.title = `[GENERALIZATION] ${logic.label}: "${logic.match}"`;
            span.style.cursor = "help";
            modified = true;
        }
        else if (logic.type === "MODAL" || logic.type === "ATTRIBUTION" || logic.type === "EVALUATIVE") {
            span.style.borderBottom = "2px dotted #9333ea"; // Purple dotted border
            span.style.textDecoration = "none";
            if (logic.type === "MODAL") {
                span.title = "Unsure";
            } else if (logic.type === "EVALUATIVE") {
                span.title = "Unsure";
            }
            else { // ATTRIBUTION
                span.title = `Subjective: ${logic.label}`;
            }
            modified = true;
        } 
        else if (logic.type !== "IDIOM" && activeLenses.syntax && segment.split(/\s+/).length > 3) {
            // Check for Indicative Markers (Positive indicator for Structural Fact)
            const isIndicative = compiledPatterns
                ? hasCompiledPattern(segment.toLowerCase(), compiledPatterns.indicative_markers)
                : (linguistData.indicative_markers || []).some(m => hasWord(segment.toLowerCase(), m.trim()));

            if (isIndicative) {
                // Syntax Layer (Lowest Priority) - Proxy for High Concreteness (Brysbaert > 4.0)
                span.style.borderBottom = "2px solid #9333ea";
                span.style.textDecoration = "none";
                span.title = "Categorical Claim (Structurally Sound)";
                modified = true;
            }
        }
        fragment.appendChild(span);
    }

    if (modified) {
        if(node.parentElement) node.parentElement.dataset.virettaScanned = "true";
        node.replaceWith(fragment);
    }
}

function scanDOM(root) {
  if (!root || globalHide) return;

  // Use requestAnimationFrame to batch DOM updates and reduce reflows
  requestAnimationFrame(() => {
    // Expanded selectors to catch text in generic containers (common in SPAs/News sites)
    const selectors = 'p, li, blockquote, h1, h2, h3, article, section, div[class*="content"], div[class*="body"], div[data-test-id="post-content"], div.md';
    
    // Convert NodeList to Array and include the root itself if it matches
    let elements = root.querySelectorAll ? Array.from(root.querySelectorAll(selectors)) : [];
    if (root.matches && root.matches(selectors)) {
        elements.push(root);
    }

    elements.forEach(el => {
      // Don't re-scan the container itself, but we might need to scan new children
      if (el.dataset.virettaScanned === "true") return;

      // TREEWALKER: The "Nuclear Option" for finding text.
      // Penetrates <span>, <b>, <i>, and other formatting tags nested deep inside paragraphs.
      const walker = document.createTreeWalker(
          el, 
          NodeFilter.SHOW_TEXT, 
          {
              acceptNode: function(node) {
                  // Skip scripts, styles, and already scanned nodes
                  if (node.parentElement && ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA'].includes(node.parentElement.tagName)) {
                      return NodeFilter.FILTER_REJECT;
                  }
                  if (node.parentElement && node.parentElement.dataset.virettaScanned) {
                      return NodeFilter.FILTER_REJECT;
                  }
                  return NodeFilter.FILTER_ACCEPT;
              }
          },
          false
      );

      let node;
      const nodesToProcess = [];
      while(node = walker.nextNode()) {
          nodesToProcess.push(node);
      }

      // Process safely outside the walker loop to avoid invalidation issues
      nodesToProcess.forEach(textNode => processNode(textNode));

      // Mark container as scanned to prevent redundant TreeWalks
      el.dataset.virettaScanned = "true";
    });
  });
}

// Mutation queue for proper debouncing (don't drop mutations)
let pendingMutations = [];
let scanTimeout = null;

function observeChanges() {
    observer = new MutationObserver((mutations) => {
        // Queue mutations instead of dropping them
        pendingMutations.push(...mutations);

        // Debounce: reset timer on each batch
        if (scanTimeout) clearTimeout(scanTimeout);

        scanTimeout = setTimeout(() => {
            const toProcess = pendingMutations;
            pendingMutations = [];
            scanTimeout = null;

            // Process all queued mutations
            toProcess.forEach(mutation => {
                mutation.addedNodes.forEach(node => {
                    if (node.nodeType === 1 && !node.dataset.virettaScanned) {
                        scanDOM(node);
                    }
                });
            });
        }, 500); // Reduced from 1000ms for better responsiveness
    });

    observer.observe(document.body, { childList: true, subtree: true });
}

// Lazy scanning with IntersectionObserver for long pages
let intersectionObserver = null;

function initLazyScan() {
    // Skip if IntersectionObserver not supported
    if (!('IntersectionObserver' in window)) return;

    intersectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.dataset.virettaScanned) {
                scanDOM(entry.target);
                // Stop observing once scanned
                intersectionObserver.unobserve(entry.target);
            }
        });
    }, {
        rootMargin: '200px' // Start scanning 200px before element becomes visible
    });

    // Observe major content containers for lazy loading
    const containers = document.querySelectorAll('article, section, main, .content, .post, .entry');
    containers.forEach(container => {
        if (!container.dataset.virettaScanned) {
            intersectionObserver.observe(container);
        }
    });
}

// Cleanup on page unload to prevent memory leaks
function cleanup() {
    if (observer) {
        observer.disconnect();
        observer = null;
    }
    if (intersectionObserver) {
        intersectionObserver.disconnect();
        intersectionObserver = null;
    }
    if (scanTimeout) {
        clearTimeout(scanTimeout);
        scanTimeout = null;
    }
    pendingMutations = [];
    removeTruthGauge();
}

window.addEventListener('beforeunload', cleanup);
window.addEventListener('pagehide', cleanup);

// ======================================================
// PART B: THE TRUTH GAUGE (Shadow DOM Implementation)
// ======================================================

function removeLegacyBadges() {
    const legacy = document.getElementById('viretta-gauge');
    if (legacy) legacy.remove();
}

// "Antibody" function to suppress zombie scripts from previous extension reloads
function startZombieEater() {
    // 1. Immediate cleanup
    removeLegacyBadges();

    // 2. Watch for re-insertion
    const zombieObserver = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
            for (const node of mutation.addedNodes) {
                if (node.nodeType === 1 && node.id === 'viretta-gauge') {
                    console.log('👁️ Viretta: Zapped zombie badge');
                    node.remove();
                }
            }
        }
    });

    zombieObserver.observe(document.body, { childList: true });
}

function initTruthGauge() {
    // UI BADGE RESTRICTION: Only render the badge in the top-level frame.
    // This prevents iframes (ads, comments) from spawning their own badges,
    // which causes the "stacking boxes" visual glitch.
    if (window !== window.top) return;

    removeTruthGauge();
    startZombieEater(); // Start the antibody
    if (document.getElementById('viretta-host')) return;
    setTimeout(runTruthScan, 2000);
}

function removeTruthGauge() {
    const host = document.getElementById('viretta-host');
    if (host) host.remove();
    removeLegacyBadges();
}

function renderBadge(data) {
    // removeLegacyBadges(); // Ensure legacy badge is gone before rendering new one

    let host = document.getElementById('viretta-host');
    let shadow, container;

    if (!host) {
        host = document.createElement('div');
        host.id = 'viretta-host';
        host.style.position = 'fixed';
        host.style.bottom = '20px';
        host.style.right = '20px';
        host.style.zIndex = '2147483647';
        host.style.pointerEvents = 'none';
        host.style.display = 'flex';
        host.style.flexDirection = 'column-reverse'; // Stack upwards
        host.style.gap = '10px';
        host.style.alignItems = 'stretch'; // Stretch to match widest badge
        document.body.appendChild(host);
    }

    shadow = host.shadowRoot;
    if (!shadow) {
        shadow = host.attachShadow({ mode: 'open' });
        // Add style for shadow root content layout
        const style = document.createElement('style');
        style.textContent = `
            :host {
                display: flex;
                flex-direction: column-reverse;
                gap: 10px;
                align-items: stretch;
            }
        `;
        shadow.appendChild(style);
    }

    container = shadow.getElementById('viretta-badge');
    if (!container) {
        container = document.createElement('div');
        container.id = 'viretta-badge';
        container.setAttribute('role', 'status');
        container.setAttribute('aria-live', 'polite');
        container.style.backgroundColor = '#1f2937';
        container.style.color = '#fff';
        container.style.padding = '10px 15px';
        container.style.borderRadius = '8px';
        container.style.fontFamily = 'monospace';
        container.style.boxShadow = '0 4px 6px rgba(0,0,0,0.3)';
        container.style.display = 'flex';
        container.style.alignItems = 'center';
        container.style.gap = '10px';
        container.style.pointerEvents = 'auto';
        container.style.transition = 'all 0.3s ease';
        // Removed min-width to allow natural hugging, relying on stretch
        shadow.appendChild(container);
    }

    // Safety check for data
    const color = data && data.color ? data.color : '#3b82f6';
    const score = data && data.score !== undefined ? data.score : 0.0;
    const labelText = data && data.label ? data.label : 'LOADING...';
    const url = data && data.url ? data.url : null;

    container.style.border = `1px solid ${color}`;
    container.innerHTML = '';

    const number = document.createElement('div');
    number.innerText = score.toFixed(1);
    number.style.fontSize = '24px';
    number.style.fontWeight = 'bold';
    number.style.color = color;
    number.style.lineHeight = '1';

    const text = document.createElement('div');
    text.style.display = 'flex';
    text.style.flexDirection = 'column';
    text.style.lineHeight = '1.2';
    
    const title = document.createElement('span');
    title.innerText = "CITATION PROXIMITY";
    title.style.fontSize = '9px';
    title.style.opacity = '0.7';
    title.style.letterSpacing = '0.5px';
    
    const label = document.createElement(url ? 'a' : 'span');
    label.innerText = labelText;
    label.style.fontSize = '12px';
    label.style.fontWeight = 'bold';
    label.style.whiteSpace = 'nowrap';
    // Removed maxWidth, overflow, and textOverflow to allow full expansion
    
    if (url) {
        label.href = url;
        label.target = '_blank';
        label.style.color = color;
        label.style.textDecoration = 'underline';
        label.style.cursor = 'pointer';
    } else {
        label.style.color = color;
    }
    
    text.appendChild(title);
    text.appendChild(label);
    container.appendChild(number);
    container.appendChild(text);

    // Always append to END (Visual Top in column-reverse)
    // If NCS exists (prepended), this will stack above it.
    shadow.appendChild(container);
}

function checkPageMetadata() {
    // 1. Check Meta Tags for DOI
    const metaDoi = document.querySelector('meta[name="citation_doi"], meta[name="dc.identifier"], meta[property="citation_doi"]');
    if (metaDoi && metaDoi.content) {
        return { score: 10.0, label: "ORIGINAL PROOF (META)", color: "#c084fc", url: `https://doi.org/${metaDoi.content}` };
    }
    
    // 2. Check for DOI in text (more robust)
    // Only look in the first 2000 chars to avoid false positives in footer references
    const introText = document.body.innerText.substring(0, 2000);
    const doiMatch = introText.match(/10\.\d{4,9}\/[-._;()/:A-Z0-9]+/i);
    if (doiMatch && window.location.hostname.includes("doi.org")) {
        return { score: 10.0, label: "ORIGINAL PROOF", color: "#c084fc", url: null };
    }

    return null;
}

function checkJsonLd() {
    const scripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (const script of scripts) {
        try {
            const data = JSON.parse(script.textContent);
            // Schema.org/MedicalStudy or ScholarlyArticle
            if (data['@type'] === 'MedicalStudy' || data['@type'] === 'ScholarlyArticle') {
                return { score: 10.0, label: "ORIGINAL PROOF (SCHEMA)", color: "#c084fc", url: null };
            }
            // Check for citation links in NewsArticle
            if (data['@type'] === 'NewsArticle' && data.citation) {
                // data.citation can be a URL or object
                 const citeUrl = typeof data.citation === 'string' ? data.citation : (data.citation.url || null);
                 if (citeUrl) {
                     return { score: 9.0, label: "DIRECT LINK TO PROOF", color: "#d8b4fe", url: citeUrl };
                 }
            }
        } catch (e) {}
    }
    return null;
}

function runTruthScan() {
    if (!goldList) return;

    // 0. Metadata Check (Fastest & Most Accurate)
    const metaResult = checkPageMetadata();
    if (metaResult) {
        renderBadge(metaResult);
        return;
    }

    // 1. JSON-LD Check (Structured Data)
    const jsonResult = checkJsonLd();
    if (jsonResult) {
        renderBadge(jsonResult);
        return;
    }

    const currentHost = window.location.hostname;
    // Limit to first 100 links for performance on link-heavy pages
    const allLinks = Array.from(document.querySelectorAll('a')).slice(0, 100);

    if (goldList.some(d => currentHost.includes(d))) {
        renderBadge({ score: 10.0, label: "ORIGINAL PROOF", color: "#c084fc", url: null });
        return;
    }

    for (let link of allLinks) {
        try {
            const href = link.href;
            if (goldList.some(d => href.includes(d)) || href.includes("doi.org")) {
                renderBadge({
                    score: 9.0, 
                    label: `PROOF AT: ${new URL(href).hostname}`, 
                    color: "#d8b4fe", 
                    url: href 
                });
                return;
            }
        } catch(e) {}
    }

    let foundRepUrl = null;
    let foundRepHost = null;
    for (let link of allLinks) {
        try {
            const href = link.href;
            const host = new URL(href).hostname;
            if (HIGH_REP_DOMAINS.some(d => host.includes(d))) {
                foundRepUrl = href;
                foundRepHost = host;
                break;
            }
        } catch(e) {}
    }

    if (foundRepUrl) {
        renderBadge({ score: 0.0, label: "SEARCHING FOR PROOF...", color: "#facc15", url: null }); 
        
        chrome.runtime.sendMessage({ action: "verify_chain", url: foundRepUrl }, (response) => {
            if (response && response.verified) {
                renderBadge({
                    score: 5.0, 
                    label: `VERIFIED PROOF: ${response.source || foundRepHost}`, 
                    color: "#34d399", 
                    url: foundRepUrl 
                });
            } else {
                renderBadge({
                    score: 2.0, 
                    label: `NO PROOF FOUND: ${foundRepHost}`, 
                    color: "#f87171", 
                    url: null
                });
            }
        });
        return;
    }

    renderBadge({ score: 1.0, label: "NO PROOF LINKS", color: "#fca5a5", url: null });
}