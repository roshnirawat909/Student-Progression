# TODO

- [ ] Confirm architecture: deterministic parser remains; Ollama Phi3 used only as fallback/correction when confidence is low (missing SGPA/CGPA or too few subjects).
- [x] Implement Ollama-backed parsing utility (server/utils/rgpvOllamaParser.js) that calls local Ollama and returns structured JSON with confidence.
- [x] Add confidence heuristic for existing deterministic parse (server/utils/rgpvMarksheetParser.js updates or wrapper) to decide when to call Ollama.
- [x] Update marksheetController.parseMarksheet and extractMarksheet to use deterministic first, then Ollama correction when needed.
- [ ] Add environment/config support for Ollama endpoint/model (e.g., OLLAMA_BASE_URL, OLLAMA_MODEL) and graceful failure.
- [ ] Ensure subjects field compatibility with front-end (credits vs totalCredit/earnedCredit) and predictions input.
- [ ] Add tests / quick manual checks: a) perfect OCR with full subjects/SGPA/CGPA; b) OCR missing SGPA; c) OCR with <N subjects.
- [ ] Run server and validate /api/marksheets/extract returns consistent schema.
- [ ] Update README/SETUP_GUIDE with Ollama setup notes.

