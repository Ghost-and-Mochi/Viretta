# build_linguist.py
# Copyright (c) 2026 Khansa Noh
# 
# This source code is licensed under the MIT license found in the
# LICENSE file in the root directory of this source tree.
import json
import os

# TARGET: The 'Linguistic Filter' Artifact
OUTPUT_FILE = os.path.join(os.path.dirname(__file__), "..", "src", "data", "linguist.json")

LINGUISTIC_DATA = {
    # 1. EPISTEMIC MODALITY & HEDGING (Red Underline)
    "modals": [
        "might", "may", "could", "can", "would", "should", "ought",
        "perhaps", "maybe", "possibly", "probably", "likely", "unlikely",
        "seem", "seems", "seemed", "appear", "appears", "appeared",
        "suggest", "suggests", "tend", "tends", "assume", "assumes",
        "guess", "speculate", "apparently", "reportedly", "allegedly"
    ],

    # 1.5 INDICATIVE MARKERS (Positive indicators for Structural Facts)
    "indicative_markers": [
        # To Be verbs (as main verbs)
        " is ", " are ", " was ", " were ",
        # Past tense / Definitive verbs
        "demonstrated", "showed", "proven", "proved", "verified", "confirmed",
        "killed", "died", "happened", "occurred", "took place",
        "resulted", "caused"
    ],

    # 2. ATTRIBUTION (Red Underline)
    "attribution": [
        "say", "says", "said", "claim", "claims", "claimed",
        "argue", "argues", "argued", "believe", "believes", "believed",
        "think", "thinks", "thought", "feel", "feels", "felt",
        "state", "states", "stated", "according", "insist", "insists",
        "note", "notes", "noted",
        "question", "questions", "questioned",
        "report", "reports", "reported"
    ],

    # 3. EVALUATIVE / NORMATIVE (Red Underline)
    "evaluative": [
        "unfair", "fair", "good", "bad", "worse", "worst", "better", "best",
        "unsafe", "safe", "dangerous", "beautiful", "ugly", "important",
        "wrong", "right", "moral", "immoral", "justice", "injustice",
        "scary", "terrifying", "wonderful", "impressive", "shocking",
        "typical", "typically", "normal", "abnormal", "strange",
        "waste", "wasting", "lunatic", "lunatics", "crazy", "stupid", "idiot",
        "pathetic", "miracle cure"
    ],

    # 4. FALLACY FILTER (Orange Squiggle)
    "fallacies": {
        "ad_hominem": [
            # Original patterns
            "hypocrite", "hypocritical", "shill", "biased", "hack", "idiot", "idiots", "stupid",
            "ignorant", "puppet", "stooge", "radical", "extremist",
            "clueless", "disgrace", "shameful",
            # Expanded patterns
            "paid off", "bought and paid for", "in the pocket of", "agenda",
            "ulterior motive", "out of touch", "elitist", "establishment",
            "conspiracy theorist", "denier", "apologist", "enabler", "sellout",
            "unqualified", "amateur", "dilettante", "know-nothing",
            # Mental health slurs / Insults
            "lunatic", "lunatics", "crazy", "insane", "unhinged", "deranged",
            "psychotic", "delusional", "madman", "hysterical", "mentally ill",
            "brainwashed", "indoctrinated", "cult member", "cultist",
            "moron", "big pharma", "corrupt"
        ],
        "strawman": [
            # Original patterns
            "so you're saying", "so you are saying", "basically implies",
            "wants us to believe", "supposedly", "purportedly",
            "according to their logic",
            # Expanded patterns
            "clearly implies", "essentially saying", "tantamount to",
            "no better than", "just like saying", "same as saying",
            "in other words", "what they really mean",
            "taken to its logical conclusion", "by that logic",
            "basically, this implies", "basically this implies",
            "you hate"
        ],
        "false_dichotomy": [
            # Original patterns
            "the only other option", "the only choice",
            "black and white", "us or them", "with us or against us",
            "no middle ground", "pick a side",
            # Expanded patterns
            "either you", "you're either", "it's either",
            "only two choices", "only two options",
            "if you don't support", "if you're not with",
            "all or nothing", "zero sum",
            "there is no alternative", "the only way"
        ],
        # New fallacy categories
        "appeal_to_authority": [
            "experts agree", "scientists say", "studies show",
            "research proves", "it's been proven", "everyone knows",
            "common knowledge", "widely accepted", "consensus says",
            "experts say", "it is proven", "structurally proven"
        ],
        "slippery_slope": [
            "next thing you know", "before you know it",
            "it's only a matter of time", "this is just the beginning",
            "opens the door to", "opens the floodgates",
            "where does it end", "slippery slope", "thin end of the wedge"
        ],
        "appeal_to_emotion": [
            "think of the children", "imagine if",
            "how would you feel", "put yourself in their shoes",
            "what if it was your", "blood on their hands",
            "won't somebody think of"
        ]
    },

    # 6. CAUSATION TRAPS (Correlation != Causation)
    "causation_traps": [
        # Original patterns
        "linked to", "link to", "links to", "links", "linked", "link",
        "associated with", "association with",
        "correlated with", "correlation", "correlates", "correlate",
        "connected to", "connection between",
        "trend with", "trends with",
        "suggests that", "suggest that",
        "points to", "point to",
        # Expanded patterns
        "may be related to", "might be related to", "could be related to",
        "appears to be connected", "seems to be linked",
        "coincides with", "coincide with",
        "goes hand in hand with",
        "tracks with", "track with",
        "parallels", "mirrors",
        "follows the same pattern as",
        "corresponds to", "correspond to",
        "tends to occur with",
        "often seen with", "commonly found with",
        "coexists with", "coexist with",
        "co-occur with", "co-occurs with",
        "risk factor for",
        "predictor of", "predicted by"
    ],

    # 6. CONTEXT EXCEPTIONS (Neutralizers)
    # Words that shift a Modal from "Uncertainty" to "Mechanism/Safety"
    "exceptions": {
        "fallacy_exceptions": [
            # Discussion of the term itself
            "definition of", "meaning of", "term", "word",
            # Use vs Mention / Accusation context
            "calling [\\\\w\\\\s]+ (a|an|the)", 
            "called [\\\\w\\\\s]+ (a|an|the)",
            "labeling [\\\\w\\\\s]+ (a|an|as)",
            "labeled [\\\\w\\\\s]+ (a|an|as)",
            "accusing [\\\\w\\\\s]+ of being",
            "accused [\\\\w\\\\s]+ of being",
            "argument that [\\\\w\\\\s]+ is",
            "claim that [\\\\w\\\\s]+ is",
            "slippery slope fallacy", "ad hominem"
        ],
        "mechanism_verbs": [
            # Original patterns
            "cause", "causes", "lead to", "result in", "trigger", "produce",
            "rupture", "kill", "damage", "destroy", "expand", "expansion",
            "pressure", "bleeding",
            # Medical domain
            "inject", "infect", "transmit", "diagnose", "metabolize",
            "synthesize", "inhibit", "activate", "bind", "block",
            "stimulate", "suppress", "regulate", "modulate", "excrete", "absorb",
            # Physics/Engineering domain
            "accelerate", "decelerate", "compress", "decompress",
            "fracture", "shatter", "corrode", "oxidize",
            "conduct", "insulate", "radiate", "emit",
            # Computing domain
            "execute", "compile", "allocate", "deallocate",
            "encrypt", "decrypt", "overwrite", "crash",
            # General mechanism verbs
            "break", "fail", "malfunction", "collapse",
            "overflow", "underflow", "burn", "freeze", "melt",
            "evaporate", "dissolve", "contaminate", "pollute"
        ],
        "safety_imperatives": [
            # Original patterns
            "never", "always", "warning", "warned", "dangerous", "fatal",
            "avoid", "must", "prohibited", "banned",
            # Expanded patterns
            "caution", "danger", "hazard", "hazardous", "toxic", "lethal",
            "critical", "emergency", "urgent", "immediately",
            "essential", "mandatory", "required", "do not",
            "ensure", "verify", "confirm", "check", "inspect",
            "prevent", "protect", "risk of death", "life-threatening"
        ]
    },

    # 7. IDIOM EXCLUSIONS (False Positive Filters)
    # Phrases that contain trigger words but are linguistically neutral/idiomatic
    "idioms": [
        "as far as i can tell", "as far as we can tell",
        "in good faith", "for good measure", "good morning", "good afternoon", "good evening", "good night", "have a good",
        "best practices", "best regards", "all the best", "do your best",
        "fair enough", "fair play", "fair use",
        "right of way", "right hand", "left hand", "right turn", "left turn", "right away", "right now", "turn right",
        "just in case", "just as", "just about",
        "kind of", "sort of", "type of",
        "no doubt", "without a doubt",
        "state of the art", "united states", "state of the union",
        "play it safe", "safe and sound",
        "matter of fact", "in fact",
        # New Idioms / False Positive Fixes
        "black and white image", "black and white photo", "black and white film", "black and white tv",
        "black and white television", "black and white screen", "black and white monitor",
        "image was black and white", "picture was black and white", "photo was black and white",
        "trash can", "garbage can", "tin can", "soda can", "beer can", "aluminum can", "recycling can",
        "the can", "a can",
        "may day",
        "sign says", "signs say",
        "could care less",
        "link of sausages"
    ],
    
    # Regex based idioms (for dynamic patterns like dates)
    "regex_idioms": [
        "May \\\\d+", "May [0-9]+"
    ],

    # 9. CONTEXT FILTERS (Safe Contexts)
    "context_filters": {
        "link_safe_contexts": [
            "click here", "click this link", "download link", "link to download",
            "visit the link", "follow the link", "link below", "link above",
            "chain link", "cuff link", "golf link", "missing link"
        ],
        "flood_safe_contexts": [
            "weather", "rain", "storm", "hurricane", "river", "dam", "water",
            "disaster", "natural disaster", "flash flood", "warning"
        ],
        "bias_safe_contexts": [
            "bias tape", "bias binding", "bias cut", "fabric", "sewing",
            "voltage bias", "forward bias", "reverse bias", "transistor", "diode",
            "statistical bias", "selection bias", "confirmation bias", "cognitive bias" 
        ],
        "cancer_safe_contexts": [
            "diagnosis", "treatment", "chemotherapy", "radiation", "oncology",
            "patient", "hospital", "medical", "research", "study", "tumor"
        ],
        "invasion_safe_contexts": [
            "invasion of privacy", "invasive species", "invasive procedure",
            "surgical", "medical", "biology", "plant", "weed"
        ]
    },

    # 8. ESSENTIALISM LENS (Othering / Attribution Error)
    "essentialism": {
        "dehumanization": [
            # Insect/Vermin metaphors
            "swarm", "swarms", "flood", "floods", "influx", "infestation", "horde", "hordes", "wave", "waves",
            "animals", "beasts", "savages", "monsters", "creatures", "vermin", "parasites", "scum", "thugs",
            "roaches", "rats", "snakes", "dogs", "mongrels",
            # Disease/Filth metaphors
            "cancer", "tumor", "disease", "virus", "plague", "infection", "sickness", "rot", "filth", "garbage",
            "trash", "waste", "pollution", "contagion", "festering", "stain",
            # Alien/Invader metaphors
            "invaders", "occupiers", "colonizers", "aliens", "illegals", "foreigners", "intruders", "infiltrators",
            "replacements", "subhuman", "primitive", "barbaric", "backward", "uncivilized"
        ],
        "determinism": [
            "inherently", "biologically", "genetically", "by nature", "natural born", "in their blood", 
            "hardwired", "predisposed to", "incapable of", "low iq", "low intelligence", "inferior genetics"
        ],
        "violent_rhetoric": [
            "eradicate", "exterminate", "eliminate", "cleanse", "purify", "remove", "deport", "expel", 
            "crusade", "holy war", "retribution", "uprising", "revolt", "solution", "deal with", "get rid of"
        ],
        "high_severity": [
            # Terms that flag heavily regardless of local context
            "white genocide", "great replacement", "race war", "race traitor", "blood and soil", 
            "cultural marxism", "globohomo", "mudshark", "coal burner", "soyboy", "bugman"
        ],
        "group_nouns": [
            # Standard Demographics
            "immigrants", "refugees", "migrants", "voters", "people", "citizens", "workers", "activists", 
            "conservatives", "liberals", "democrats", "republicans", "socialists", "capitalists",
            "left wing", "right wing", "leftist", "rightist", "communist", "fascist",
            "trump", "biden", "maga", "politicians",
            "men", "women", "children", "millennials", "boomers", "generations",
            "they", "them", "those", "theyre",
            # New Group Nouns
            "nation", "country", "society", "population", "community",
            # Dog whistles / Coded Groups
            "urban", "inner city", "thugs", "criminals", "gangs", "welfare queens",
            "globalists", "elites", "bankers", "international bankers", "zionists", "cosmopolitans",
            "illegals", "aliens", "outsiders", "invaders", "agents", "foreign"
        ]
    }
}

def build_artifact():
    print(f"Compiling Linguistic Markers...")
    print(f"- Modals: {len(LINGUISTIC_DATA['modals'])}")
    print(f"- Indicative Markers: {len(LINGUISTIC_DATA['indicative_markers'])}")
    print(f"- Attribution: {len(LINGUISTIC_DATA['attribution'])}")
    print(f"- Evaluative: {len(LINGUISTIC_DATA['evaluative'])}")
    print(f"- Fallacy Patterns: {sum(len(v) for v in LINGUISTIC_DATA['fallacies'].values())}")
    print(f"- Fallacy Exceptions: {len(LINGUISTIC_DATA['exceptions']['fallacy_exceptions'])}")
    print(f"- Causation Traps: {len(LINGUISTIC_DATA['causation_traps'])}")
    print(f"- Idiom Exclusions: {len(LINGUISTIC_DATA['idioms'])}")
    
    ess = LINGUISTIC_DATA['essentialism']
    print(f"- Essentialism Markers: {len(ess['dehumanization']) + len(ess['determinism']) + len(ess['violent_rhetoric']) + len(ess['high_severity'])}")
    
    with open(OUTPUT_FILE, 'w') as f:
        json.dump(LINGUISTIC_DATA, f)
        
    print(f"✅ Success. '{OUTPUT_FILE}' created.")

if __name__ == "__main__":
    build_artifact()
