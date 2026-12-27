---
"@clack/prompts": patch
---

Stop the `tasks` spinner when a task throws. It now shows the task as failed and rethrows, instead of spinning forever and keeping the process alive.
