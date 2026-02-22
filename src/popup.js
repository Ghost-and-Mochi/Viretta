document.addEventListener('DOMContentLoaded', () => {
    restoreOptions();
    updateLogo();

    // Reload button click handler
    document.getElementById('reload-btn').addEventListener('click', reloadPage);
});

// All possible toggles
const toggles = ['syntax', 'citation', 'fallacy', 'causation', 'essentialism', 'ncs', 'summary'];

// Global hide toggle
const globalToggle = document.getElementById('toggle-global-hide');

// Toggles that require a page reload to take full effect
const reloadRequiredToggles = ['citation', 'ncs', 'summary'];

// Track if we have pending changes that need reload
let pendingReload = false;

globalToggle.addEventListener('change', () => {
    saveOptions();
    updateUIState();
});

toggles.forEach(id => {
    document.getElementById(`toggle-${id}`).addEventListener('change', () => {
        saveOptions();
        updateLogo();

        // Show reload button if this toggle requires reload
        if (reloadRequiredToggles.includes(id)) {
            showReloadButton();
        }
    });
});

function updateUIState() {
    const isHidden = globalToggle.checked;
    const rack = document.querySelector('.lens-rack');
    const controls = document.querySelectorAll('.lens-control:not(.global-sleep)');
    
    controls.forEach(ctrl => {
        if (isHidden) {
            ctrl.style.opacity = '0.3';
            ctrl.style.pointerEvents = 'none';
        } else {
            ctrl.style.opacity = '1';
            ctrl.style.pointerEvents = 'auto';
        }
    });

    const status = document.getElementById('system-status');
    if (isHidden) {
        status.innerText = 'SLEEPING';
        status.style.color = '#64748b';
    } else {
        status.innerText = 'ACTIVE';
        status.style.color = '#34d399';
    }
}

function showReloadButton() {
    pendingReload = true;
    const btn = document.getElementById('reload-btn');
    btn.classList.remove('hidden');
}

function hideReloadButton() {
    pendingReload = false;
    const btn = document.getElementById('reload-btn');
    btn.classList.add('hidden');
}

function reloadPage() {
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
        if (tabs[0]) {
            chrome.tabs.reload(tabs[0].id);
            hideReloadButton();
        }
    });
}

function updateLogo() {
    toggles.forEach(id => {
        // Skip NCS and Summary for logo as they have no SVG part
        if (id === 'ncs' || id === 'summary') return;

        const toggle = document.getElementById(`toggle-${id}`);
        if (!toggle) return;
        const isChecked = toggle.checked;
        const lensPart = document.getElementById(`lens-${id}`);
        if (lensPart) {
            if (isChecked) {
                lensPart.classList.add('active');
            } else {
                lensPart.classList.remove('active');
            }
        }
    });
}

function saveOptions() {
    const options = {};
    toggles.forEach(id => {
        const toggle = document.getElementById(`toggle-${id}`);
        if (toggle) {
            options[`v_${id}`] = toggle.checked;
        }
    });
    options['v_global_hide'] = globalToggle.checked;

    chrome.storage.local.set(options, () => {
        // Notify content script - Need to send internal names
        const internalSettings = {};
        toggles.forEach(id => {
            internalSettings[id] = options[`v_${id}`];
        });

        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: "update_lenses",
                    settings: internalSettings,
                    globalHide: options['v_global_hide']
                });
            }
        });
    });
}

function restoreOptions() {
    const defaults = {
        v_syntax: true,
        v_citation: true,
        v_fallacy: true,
        v_causation: true,
        v_essentialism: true,
        v_ncs: true,
        v_summary: false,
        v_global_hide: false
    };

    chrome.storage.local.get(defaults, (items) => {
        toggles.forEach(id => {
            const toggle = document.getElementById(`toggle-${id}`);
            if (!toggle) return;
            toggle.checked = items[`v_${id}`];
        });
        
        globalToggle.checked = items.v_global_hide;

        updateLogo();
        updateUIState();
    });
}
