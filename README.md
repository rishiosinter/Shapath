# Shapath — Voice-first Legal Document Assistant

Shapath helps ordinary citizens in India prepare basic legal documents
(affidavits, RTI applications, name-correction, address, lost-document)
by speaking in Hindi or a supported regional language. It extracts structured
information, fills predefined reviewed templates, and exports a printable draft.
AI never invents legal clauses — only template placeholders are filled.

## Run

No build step. Serve the folder over HTTP (voice APIs need a secure context):

```bash
cd shapath
python -m http.server 8765
# open http://localhost:8765
```

Or just open `index.html` directly in a browser (voice input may be limited).

## Features

- 🎤 Voice input via Web Speech API (Hindi + 11 Indian languages) with text fallback
- 🗣️ Voice replies via Speech Synthesis
- 🧠 Field extraction: rule-based (offline) + optional OpenAI-compatible AI mode
- 📋 5 predefined templates: Name Correction, Address, RTI, Lost Document, General Affidavit
- ✏️ Review & edit all fields before generating
- 📄 Printable document + text copy/download
- 📝 Next-steps guidance (stamp paper, notary, submission, fees)
- ⚠️ Clear disclaimer: assistance tool, not legal authority

## Principles

- Accessibility: no legal jargon required to start
- Accuracy: only predefined, reviewed templates; AI fills placeholders only
- User control: review and correct before generating

## Optional AI mode

Paste an OpenAI-compatible API key in Settings and toggle "AI extraction".
Without a key, Shapath works fully offline using rule-based extraction
+ follow-up questions.

## Contributors

- [@rishiosinter](https://github.com/rishiosinter) — author & maintainer
- [@shobithmc5-coder](https://github.com/shobithmc5-coder) — Shobith MC

## Disclaimer

Shapath is an assistance tool, not a legal authority. Have drafts verified
by a lawyer, notary, or relevant office before official use.

---
*Built with voice, for everyone.*
