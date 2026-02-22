// MOCK DATA for local testing without Chrome API
const razorMap = {
    "apple": 5.0, "desk": 4.9, "run": 4.2, "money": 4.8, 
    "freedom": 1.3, "hope": 1.5, "justice": 1.2, "essence": 1.4,
    "democracy": 1.6, "believe": 1.8, "strategy": 2.1,
    "truth": 1.3, "narrative": 1.9, "structure": 3.8, "girder": 4.8,
    "feeling": 2.2, "fact": 3.6, "rock": 4.9, "idea": 1.4
};

const THRESHOLD = {
    CONCRETE: 3.7, 
    ABSTRACT: 2.3
};

function log(msg) {
    const div = document.createElement('div');
    div.textContent = msg;
    document.getElementById('logs').appendChild(div);
    console.log(msg);
}

function getWordScore(word) {
    const clean = word.toLowerCase().replace(/[^a-z]/g, '');
    return razorMap[clean] || null;
}

function applyLens(node, score) {
    const span = document.createElement('span');
    span.textContent = node.textContent;
    span.style.color = "inherit"; 

    if (score >= THRESHOLD.CONCRETE) {
        span.style.backgroundColor = "rgba(147, 51, 234, 0.15)"; 
        span.style.borderBottom = "2px solid #9333ea";
        log(`[APPLIED] PURPLE (Concrete) to: "${node.textContent.trim().substring(0, 20)}..." Score: ${score.toFixed(2)}`);
    } 
    else if (score <= THRESHOLD.ABSTRACT) {
        span.style.backgroundColor = "rgba(239, 68, 68, 0.15)"; 
        span.style.borderBottom = "1px dotted #ef4444";
        log(`[APPLIED] RED (Abstract) to: "${node.textContent.trim().substring(0, 20)}..." Score: ${score.toFixed(2)}`);
    }
    else {
        log(`[SKIPPED] GREY (Hybrid) to: "${node.textContent.trim().substring(0, 20)}..." Score: ${score.toFixed(2)}`);
        return; 
    }

    node.replaceWith(span);
}

function analyzeTextNode(node) {
    if (node.nodeType !== 3) return;
    const text = node.textContent.trim();
    if (text.length < 5) {
        log(`[IGNORED] Too short (${text.length} chars): "${text}"`);
        return;
    }

    const words = node.textContent.split(/\s+/);
    let total = 0;
    let count = 0;

    words.forEach(w => {
        const score = getWordScore(w);
        if (score) {
            total += score;
            count++;
        }
    });

    log(`Analyzed "${text.substring(0, 15)}...": Found ${count} known words.`);

    if (count < 1) {
        log(`[IGNORED] Not enough known words (${count} < 1)`);
        return;
    }

    const avg = total / count;
    applyLens(node, avg);
}

function scanDOM() {
    const paragraphs = document.querySelectorAll('p, li, blockquote');
    paragraphs.forEach(p => {
        p.childNodes.forEach(child => {
            analyzeTextNode(child);
        });
    });
}

// RUN
setTimeout(scanDOM, 500);
