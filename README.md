# 👁️ OpenViretta

> **Disclaimer**: None of this is powered by AI. It's all hard-coded rules.

Upgrade your browser. Find clarity. Let’s be honest, nobody knows how to read anything online and nobody wants to keep a list of possible fallacies on their radar when they're just scrolling around.

You read a headline, your dopamine spikes, and suddenly a blog post written in a basement looks indistinguishable from peer-reviewed science. Viretta acts as a filter that only highlights when this happens. It strips away the emotions and clickbait so you can see what matters.

## 「 Features 」

*   **「 Syntax Lens 」**: Color-codes reality. Distinguishes between concrete facts, guesses ("might", "could"), and abstract modifiers.
*   **「 Citation Proximity 」**: Measures the distance between your screen and the primary evidence. 10.0 (Source) to 1.0 (The Void).
*   **「 Fallacy Filter 」**: Points out illogical insults, strawmen, and gaslighting.
*   **「 Hype Filter 」**: Flags weasel words like "linked to" or "suggests" that masquerade as causality.
*   **「 Generalization 」**: Flags when complex groups are treated as one "thing" (Othering).
*   **「 Narrative Control Score 」**: Bias ratings based on media ownership and curated ratings.

---

## 「 Installation 」

### Chrome / Edge / Brave
1. Clone this repository.
2. Go to `chrome://extensions/`.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the `src/` directory.

### Firefox
1. Clone this repository.
2. Go to `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on...**.
4. Select `src/manifest-firefox.json`.
   * *Note: To make it permanent, you need to rename `manifest-firefox.json` to `manifest.json` or use the provided build scripts.*

---

## 「 For Developers 」

The logic is powered by a set of linguistic markers and a concreteness dictionary.

### Project Structure
- `src/`: Core extension source code.
- `data/`: Linguistic rules, gold lists, and datasets.
- `scripts/`: Python scripts to compile the linguistic markers into optimized JSON.
- `tests/`: A comprehensive test suite for logical parsing and accuracy.

### Building the Linguistic Data
If you modify the rules in the Python scripts, run them to regenerate the JSON artifacts:
```bash
python3 scripts/build_linguist.py
python3 scripts/build_razor.py
```

---

## 「 Data & Privacy 」
We don't collect any data. The extension needs to see the words on the page to parse them locally. That's it. No external calls, no telemetry, no nonsense.

## 「 NON-ACQUISITION CHARTER 」
We operate under a strict Non-Acquisition Charter. If this text disappears, or if we announce a partnership with a major media conglomerate, assume the integrity of this extension has been compromised.

## 「 License 」
This project is open-source under the [MIT License](LICENSE).
