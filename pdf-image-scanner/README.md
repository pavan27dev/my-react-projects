# PDF OCR + Page-aware Search (React) - Updated
## How to run
1. `npm install`
2. `npm start`

Notes:
- Uses pdfjs + tesseract.js for OCR (parallel).
- Right-side draggable search popup with page-aware matches.
- Thin progress bar shown only during scanning/searching.
- Highlight pulses (teal) and fades after 1.5s.
- The popup snaps back to right when closed and remembers last query until a new file is loaded.
