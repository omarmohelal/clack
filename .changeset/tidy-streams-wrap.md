---
"@clack/prompts": patch
---

Fix line wrapping in `stream` for chunks that contain newlines: text before a newline no longer counts towards the width of the next row, and a long chunk no longer gets an extra line break or a doubled guide bar.
