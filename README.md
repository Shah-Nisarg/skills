<img src=".claude-plugin/icon.png" width="128" alt="Two lines, one orange and one dark blue, winding around each other towards a shared centre">

# Centaur

**You direct. AI builds.**

AI has made building fast, which also makes it fast to build the wrong thing. Centaur is a plugin for anyone who builds with AI: engineers, architects, teachers, film makers. It helps you find out what you really need, and make the decisions that matter consciously, while they are still cheap to change.

The name comes from chess, where a human and an engine playing as one team are called a centaur. You are the head and Claude is the legs.

## Choose a skill

| What you want | Command |
| --- | --- |
| Approve a project or feature one level at a time | `/centaur:prototype` |
| Understand how something already works | `/centaur:walkthrough` |
| Learn enough to make a design decision | `/centaur:learn-first` |
| Delegate the build and keep control of major decisions | `/centaur:let-me-direct` |

### prototype

Try `/centaur:prototype Plan a lesson app with me. I want to approve each level before we build.`

Follow one example from the architecture sketch through component interactions and constraints, then modules and layers, then the files and tests. Each round gives you something to inspect and revise, including UI mock-ups where useful. Claude waits for your approval at each level and starts work only when you authorize the build.

### walkthrough

Try `/centaur:walkthrough Show me what happens when a guest saves a lesson in this app.`

Trace the existing user journey through services, modules and source files. Ask to zoom in on any handoff or follow the whole path to a test.

### learn-first

Try `/centaur:learn-first I don't know DynamoDB. How do I tell if it fits our lesson app?`

When a knowledge gap blocks a prototype decision, Claude can bring this in automatically. Spend at most 20 minutes on a worked example and targeted reading or video, then return to the same choice.

### let-me-direct

Try `/centaur:let-me-direct Build the agreed lesson flow. Check with me before changing live data.`

Claude handles reversible work, flags consequential decisions and keeps a record of open and settled choices on longer projects. You can name checkpoints or delegate routine decisions.

## mermaid-to-excalidraw

Try `/centaur:mermaid-to-excalidraw Draw how a guest becomes a signed-in user when saving a lesson.`

Claude writes Mermaid, renders an editable Excalidraw file and checks a PNG preview. Keep the Mermaid source to revise the design. For AWS architecture diagrams, Claude can add service icons from [SVG Logos](https://github.com/gilbarbara/logos) via Iconify.

The diagram skill uses Node.js 22 or newer, npm and Chrome. Set `CHROME_PATH` to use another Chromium executable. The first render needs an npm dependency install. The other skills have no installation dependencies.

## Install

In Claude Code:

```
/plugin install centaur --marketplace Shah-Nisarg/centaur-skills
```

Try any of the commands above. The three planning and explanation skills can also be selected from your request. Invoke `let-me-direct` explicitly to delegate execution.

## Privacy

The planning and explanation skills are written instructions. Learning resources may involve external searches and visits to documentation or video sites. The optional diagram renderer runs locally in headless Chrome and blocks external page requests. It does not upload diagrams or run a server.
