// MOCK LOGIC for standalone testing (matches content.js)
/*
 * Copyright (c) 2026 Khansa Noh
 * All Rights Reserved.
 *
 * This source code is licensed under the proprietary license found in the
 * LICENSE file in the root directory of this source tree.
 */
const linguistData = {
    "modals": ["might", "may", "could"],
    "attribution": ["say", "says", "critics"],
    "evaluative": ["unfair", "good"],
    "fallacies": {
        "ad_hominem": ["shill", "idiot"],
        "strawman": ["so you're saying"],
        "false_dichotomy": ["either", "or", "with us or against us"]
    },
    "causation_traps": ["links to", "linked to", "correlated with", "suggests that"]
};

const activeLenses = { syntax: true, fallacy: true, causation: true };

function detectLogic(sentenceLower) {
    if (activeLenses.causation) {
        for (const trap of linguistData.causation_traps) {
            if (sentenceLower.includes(` ${trap} `)) return { type: "CAUSATION", label: "CORRELATION TRAP", match: trap };
        }
    }
    if (activeLenses.fallacy) {
        for (const [type, patterns] of Object.entries(linguistData.fallacies)) {
            for (const pattern of patterns) {
                if (sentenceLower.includes(pattern)) return { type: "FALLACY", label: type.toUpperCase(), match: pattern };
            }
        }
    }
    if (activeLenses.syntax) {
        if (linguistData.modals.some(w => sentenceLower.includes(` ${w} `))) return { type: "MODAL" };
    }
    return { type: null };
}

// Simple scanner for demo
setTimeout(() => {
    document.querySelectorAll('p').forEach(p => {
        const text = p.textContent;
        const logic = detectLogic(" " + text.toLowerCase() + " ");
        
        const span = document.createElement('span');
        span.textContent = text;
        
        if (logic.type === "CAUSATION") {
            span.style.backgroundColor = "rgba(234, 179, 8, 0.2)"; 
            span.style.borderBottom = "2px solid #eab308";
        } else if (logic.type === "FALLACY") {
            span.style.textDecoration = "underline wavy #f97316";
            span.style.textDecorationThickness = "2px";
        } else if (logic.type === "MODAL") {
            span.style.borderBottom = "2px dotted #ef4444"; 
            span.style.textDecoration = "none";
        }
        
        p.innerHTML = '';
        p.appendChild(span);
    });
}, 500);
