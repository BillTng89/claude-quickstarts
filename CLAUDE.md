# Claude Quickstarts Development Guide

## Conventions (all quickstarts)

- Name Anthropic SDK client instances `client` — e.g. `const client = new Anthropic();` in TypeScript, `client = Anthropic()` in Python. This applies to source files and code snippets in READMEs and guides alike.
- Never use the "CMA" acronym. Write "Managed Agents" or "Claude Managed Agents" in prose and comments, and spell it out in identifiers, file names, and log prefixes (e.g. `managed-agents.ts`, not `cma.ts`; `[managed-agent]`, not `[cma]`).
- Tag every Managed Agent a quickstart creates with `metadata.anthropic_cookbook` set to `claude-quickstarts/<quickstart-directory>` (e.g. `claude-quickstarts/chat-sdk`), in `agent.yaml`, `ant apply` frontmatter, or the `agents.create` call. This is how we see which quickstarts people run. Use lowercase letters, digits, and hyphens only, because a value in any other shape is ignored for attribution, with no error to warn you. Sessions inherit the tag from their agent, so session metadata needs nothing.

## Legal

- When changes are made to files that have a copyright notice add them to that subdirectory's CHANGELOG.md file.

## Repository Structure

```
claude-quickstarts/
├── agents/                   # Educational agent reference implementation (Python)
├── autonomous-coding/        # Autonomous multi-session coding agent (Python)
├── computer-use-demo/        # Desktop control demo with Docker (Python)
├── customer-support-agent/   # Customer support chat interface (Next.js/TypeScript)
├── financial-data-analyst/   # Financial data visualization app (Next.js/TypeScript)
└── pyproject.toml            # Root pyright configuration
```

---

## Agents

**Purpose:** Minimal educational reference implementation of LLM agents using Claude API (<300 lines of core logic). Not an SDK — a learning resource.

**Tech Stack:** Python 3.8+, `anthropic`, `mcp` (Model Context Protocol)

### Key Files

- `agent.py` — Agent class managing Claude API interactions and tool execution
- `tools/` — Tool implementations: `base.py`, `think.py`, `web_search.py`, `file_tools.py`, `code_execution.py`, `calculator_mcp.py`, `mcp_tool.py`
- `utils/` — `connections.py` (MCP connections), `history_util.py`, `tool_util.py`
- `agent_demo.ipynb` — Interactive demo notebook

### Usage

```python
from agents.agent import Agent
from agents.tools.think import ThinkTool

client = Anthropic()
agent = Agent(client=client, tools=[ThinkTool()])
```

### Code Style

- Python: `snake_case` functions/variables, `PascalCase` classes
- Type annotations required for all parameters and returns
- Use `dataclasses` for model definitions

---

## Autonomous Coding

**Purpose:** Harness for long-running autonomous coding using the Claude Agent SDK with a two-agent pattern (initializer + coder).

**Tech Stack:** Python 3.6+, `claude-code-sdk>=0.0.25`, `@anthropic-ai/claude-code` (npm global)

### Setup

```bash
npm install -g @anthropic-ai/claude-code
pip install -r requirements.txt
export ANTHROPIC_API_KEY='your-api-key'
```

### Running

```bash
python autonomous_agent_demo.py --project-dir ./my_project
python autonomous_agent_demo.py --project-dir ./my_project --max-iterations 3
```

**Options:**
- `--project-dir` — Project directory (default: `./autonomous_demo_project`)
- `--max-iterations` — Max iterations (default: unlimited)
- `--model` — Claude model (default: `claude-sonnet-4-5-20250929`)

### Testing

```bash
pytest test_security.py
```

### How It Works

1. **Session 1 (Initializer):** Generates `feature_list.json` with test cases, initializes git
2. **Sessions 2+ (Coder):** Implements features incrementally, marks them passing in `feature_list.json`

Progress persists via `feature_list.json` and git commits. Press Ctrl+C to pause; re-run to resume.

### Security

- `security.py` enforces bash command allowlist: `ls`, `cat`, `head`, `tail`, `wc`, `grep`, `npm`, `node`, `git`, `ps`, `lsof`, `sleep`, `pkill`
- Filesystem restricted to project directory
- `client.py` configures OS-level sandbox

---

## Computer-Use Demo

**Purpose:** Environment and tools for Claude to control a desktop computer. Reference implementation with Docker, Streamlit, and VNC.

**Tech Stack:** Python ≤3.12, Rust/Cargo, Docker, Streamlit, `anthropic[bedrock,vertex]>=0.39.0`

### Setup & Development

```bash
./setup.sh                            # Configure venv, install deps, install pre-commit hooks
docker build . -t computer-use-demo:local
docker run \
    -e ANTHROPIC_API_KEY=$ANTHROPIC_API_KEY \
    -v $(pwd)/computer_use_demo:/home/computeruse/computer_use_demo/ \
    -v $HOME/.anthropic:/home/computeruse/.anthropic \
    -p 127.0.0.1:8501:8501 -p 127.0.0.1:6080:6080 -p 127.0.0.1:8080:8080 \
    -it computer-use-demo:local
```

**Port mappings:** 8501 (Streamlit), 6080 (HTTP VNC viewer), 8080 (combined interface) — bound to localhost only

### Testing & Code Quality

- **Lint**: `ruff check .`
- **Format**: `ruff format .`
- **Typecheck**: `pyright`
- **Run tests**: `pytest`
- **Run single test**: `pytest tests/path_to_test.py::test_name -v`

### Code Style

- **Python**: snake_case for functions/variables, PascalCase for classes
- **Imports**: Use isort with combine-as-imports
- **Error handling**: Use custom ToolError for tool errors
- **Types**: Add type annotations for all parameters and returns
- **Classes**: Use dataclasses and abstract base classes
- Ruff rules: `A, ASYNC, B, E, F, I, PIE, RUF200, T20, UP, W`

### Configuration

- Screen size: default 1024×768; override with `WIDTH` and `HEIGHT` env vars
- Supports Anthropic API, AWS Bedrock, and Google Vertex backends

---

## Customer Support Agent

**Purpose:** Customer support chat interface powered by Claude with AWS Bedrock Knowledge Bases for RAG.

**Tech Stack:** Next.js 14, TypeScript (strict), Node 18.17.0+, shadcn/ui, TailwindCSS, `@anthropic-ai/sdk`, `@aws-sdk/client-bedrock-agent-runtime`

### Setup & Development

- **Install dependencies**: `npm install`
- **Run dev server**: `npm run dev` (full UI)
- **UI variants**: `npm run dev:left` (left sidebar), `npm run dev:right` (right sidebar), `npm run dev:chat` (chat only)
- **Lint**: `npm run lint`
- **Build**: `npm run build` (full UI), see package.json for variants

### Build Variants

```bash
npm run build:full    # Both sidebars (default)
npm run build:left    # Left sidebar only
npm run build:right   # Right sidebar only
npm run build:chat    # Chat only
```

### Code Style

- **TypeScript**: Strict mode with proper interfaces
- **Components**: Function components with React hooks
- **Formatting**: Follow ESLint Next.js configuration
- **UI components**: Use shadcn/ui components library

### Configuration

- `.env.local` — `ANTHROPIC_API_KEY`, AWS credentials
- `config.ts` — Feature flags (`NEXT_PUBLIC_INCLUDE_LEFT_SIDEBAR`, etc.)
- Model and knowledge base customization in `ChatArea.tsx`

### Deployment

- AWS Amplify supported (`amplify.yml` included)
- Use `BAWS_` prefix instead of `AWS_` for environment variables in Amplify

---

## Financial Data Analyst

**Purpose:** Financial data analysis web app with Claude-powered insights and interactive chart visualization.

**Tech Stack:** Next.js 14, TypeScript (strict), Node 18+, Recharts, PDF.js, shadcn/ui, TailwindCSS, `@anthropic-ai/sdk`

### Setup & Development

- **Install dependencies**: `npm install`
- **Run dev server**: `npm run dev`
- **Lint**: `npm run lint`
- **Build**: `npm run build`

### Code Style

- **TypeScript**: Strict mode with proper type definitions
- **Components**: Function components with type annotations
- **Visualization**: Use Recharts library for data visualization
- **State management**: React hooks for state

### Features

- Multi-format file upload: text, PDF, images
- Claude Haiku (fast) and Sonnet (detailed) model selection
- Supported chart types: Line, Bar, Multi-Bar, Area, Stacked Area, Pie
