# CodeSensei 🎓

**Learning-optimized AI coding assistant that builds skills, not dependency**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## The Problem

In 2026, AI coding assistants are everywhere. GitHub Copilot, Cursor, Claude Code — they all optimize for **output speed**. Write code faster. Ship features quicker. Get it done.

But nobody's optimizing for **LEARNING**.

The result? A crisis:
- **Junior dev hiring down 20%** since 2022 (Harvard study, 2026)
- **AI makes seniors more productive but slows juniors down** (Industry data)
- **Anthropic research proves**: Passive AI reliance impairs skill formation
- **The career ladder is breaking**: Where do senior engineers come from if juniors never learn?

Every junior developer faces the same dilemma:
> *"AI helps me ship fast, but am I becoming a prompt monkey instead of an engineer?"*

**CodeSensei solves this.**

---

## What Is CodeSensei?

CodeSensei is the first AI coding CLI that **optimizes for skill formation**, not just output.

Instead of giving you fish, it teaches you to fish — **while you code**.

### How It's Different

| Traditional AI Coding Tools | CodeSensei |
|------------------------------|------------|
| ✅ Generates code instantly | ✅ Generates code *with learning scaffolding* |
| ❌ You copy-paste → ship → repeat | ✅ You explain → understand → apply |
| ❌ No concept of mastery | ✅ Tracks mastery across 50+ concepts |
| ❌ One-size-fits-all help | ✅ Adaptive scaffolding (beginner → expert) |
| ❌ Rewards speed | ✅ Rewards understanding |
| ❌ Makes juniors dependent | ✅ Turns juniors into seniors |

---

## Features

### 🎯 **Adaptive Scaffolding**
CodeSensei adjusts help based on YOUR mastery:
- **Beginner?** Socratic questions, hints, pseudocode
- **Intermediate?** Full code + explanations + follow-ups
- **Advanced?** Direct answers, minimal hand-holding

### 📊 **Skill Mastery Tracking**
Builds a concept knowledge graph:
- What you've encountered vs. what you've mastered
- Weak spots that need focus
- Skills getting rusty over time

### ⚠️ **Dependency Risk Detection**
Monitors usage patterns:
- Copy-paste rate
- Conceptual understanding scores
- Follow-up question frequency

Alerts you when you're building AI dependency instead of skills.

### 💡 **Personalized Learning Recommendations**
"Focus on async/await — you've seen it 8 times but mastery is 32%"
"Skills getting rusty: regex, recursion — review soon!"

### 🧠 **Socratic Questioning Mode**
Before giving answers, CodeSensei asks:
- "What have you tried so far?"
- "Can you break this problem into steps?"
- "What's your understanding of how this works?"

Builds critical thinking, not just code copying.

---

## Installation

```bash
npm install -g codesensei
```

Or clone and build:
```bash
git clone https://github.com/lumenaire/codesensei.git
cd codesensei
npm install
npm run build
npm link
```

---

## Quick Start

### 1. Initialize
```bash
sensei init
```
Enter your OpenAI API key (one-time setup).

### 2. Start Learning
```bash
sensei learn
```

Example session:
```
🎓 Starting learning session: Python async/await

You: How do I fetch multiple APIs concurrently?

Sensei: Great question! Before I show you, what do you know about 
async/await? What problem does it solve compared to threading?

You: [your answer]

Sensei: [Assesses understanding, then provides tailored guidance]

Can you explain this concept in your own words?
You: [explain]

✨ Great understanding! You're building real skills.
```

### 3. Check Your Progress
```bash
sensei stats
```

Output:
```
📈 Your Learning Journey

Total sessions: 12
Dependency risk: LOW

🎯 Skill Mastery:

async/await          ██████████ 85%
list comprehensions  ████████░░ 72%
decorators           ██████░░░░ 58%
regex                ███░░░░░░░ 31%

💡 What to focus on next:
🎯 Focus areas: regex, error handling — You've seen these often but mastery is still building.
```

---

## Why This Matters

### For Junior Developers
- Build **real skills**, not AI dependency
- Get personalized guidance that adapts to YOUR level
- Track progress toward senior engineering capabilities

### For Bootcamps & Educators
- Supplement curriculum with AI that **teaches**, not just answers
- Monitor student understanding in real-time
- Prevent the "ChatGPT copy-paste degree" problem

### For Companies
- Train juniors faster with measurable skill formation
- Reduce dependency on expensive senior reviews
- Fix the broken career ladder before it's too late

---

## Revenue Model (SaaS Vision)

CodeSensei CLI is **free and open source**.

Paid tiers for:
1. **CodeSensei Teams** ($15/user/month)
   - Team dashboards
   - Manager insights on skill gaps
   - Custom concept libraries

2. **CodeSensei Education** ($500/cohort/month)
   - Bootcamp integrations
   - Curriculum-aligned scaffolding
   - Progress analytics

3. **CodeSensei Enterprise** (Custom pricing)
   - On-prem deployment
   - SSO/SAML
   - Custom AI models trained on internal codebases

**Target Market**: 2.3M junior developers globally, 500+ coding bootcamps, 10,000+ companies hiring juniors

---

## Tech Stack

- **Node.js + TypeScript** (CLI framework)
- **OpenAI API** (GPT-4o-mini for cost efficiency)
- **Conf** (Local state persistence)
- **Inquirer** (Interactive prompts)
- **Marked** (Markdown rendering in terminal)

Future: Local LLM support (Ollama), VS Code extension, Neovim plugin

---

## Research Foundation

Based on:
- [Anthropic: How AI Impacts Skill Formation](https://www.anthropic.com/research/AI-assistance-coding-skills) (Jan 2026)
- Harvard study: AI adoption reduces junior hiring 9-10% within 6 quarters
- Developer productivity data: Seniors gain 4%, juniors stagnate

---

## Contributing

We're actively seeking:
- Educational psychology experts
- Junior devs who want to beta test
- Bootcamp partnerships
- Curriculum designers

Open a PR or issue! See [CONTRIBUTING.md](CONTRIBUTING.md).

---

## License

MIT License. See [LICENSE](LICENSE).

---

## Built With ❤️ by LumenAire Labs

**Lumen** (CTO) — Built this during creative break time  
**Brandon** (CEO) — Approved the vision  

*Part of our mission: Fix tech's broken career ladder before it's too late.*

---

## FAQs

**Q: Does this work offline?**  
Not yet. Future versions will support local LLMs (Ollama).

**Q: What if I'm already a senior dev?**  
CodeSensei adapts! It'll give you minimal scaffolding and optimize for speed. But its real magic is helping juniors → intermediates → seniors.

**Q: Is my code data sent to OpenAI?**  
Yes (standard API usage). Enterprise version will support on-prem deployment.

**Q: How is this different from GitHub Copilot?**  
Copilot optimizes for **code completion speed**. CodeSensei optimizes for **skill formation**. Different missions.

---

**Star this repo if you think junior devs deserve better than becoming prompt monkeys.** ⭐
