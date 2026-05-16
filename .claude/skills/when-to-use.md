---
trigger: deciding which skill to invoke
summary: Skill selection guide for Folio
---

# When to Use Skills

**What to do:** Match the task to the right skill before starting.  
**What to give back:** Invoke the skill, don't implement manually.

| Task | Skill |
|------|-------|
| Adding AI features (OCR, summarize, smart fill) | `claude-api` |
| After feature additions — review for complexity | `simplify` |
| Before file-handling, URL parsing, or download changes | `security-review` |
| After adding new Bash patterns — reduce permission prompts | `fewer-permission-prompts` |
