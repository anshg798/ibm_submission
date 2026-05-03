# MCPForge

**Natural Language → Production MCP Server**

Describe what you want your MCP server to do in plain English. MCPForge generates, validates, and packages a complete TypeScript MCP server — ready to deploy.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser (5173)                       │
│  ┌──────────────┐   ┌──────────────────────────────────┐   │
│  │  IntentInput │   │  PipelineStatus  │  CodePreview  │   │
│  │  (textarea)  │   │  ValidationPanel │  OutputDL     │   │
│  └──────┬───────┘   └──────────────────────────────────┘   │
│         │  POST /api/generate (SSE stream)                  │
└─────────┼───────────────────────────────────────────────────┘
          │
┌─────────▼───────────────────────────────────────────────────┐
│                    Express Backend (3001)                    │
│                                                             │
│  ┌─────────────┐   ┌──────────────┐   ┌─────────────────┐  │
│  │  Bob Step 1 │   │  Bob Step 2  │   │   Bob Step 4    │  │
│  │   Analyze   │──▶│   Generate   │──▶│  Self-Correct   │  │
│  │   Intent    │   │    Code      │   │  (up to 3x)     │  │
│  └─────────────┘   └──────┬───────┘   └────────▲────────┘  │
│                           │                    │ errors     │
│                    ┌──────▼───────┐            │            │
│                    │   Step 3     │────────────┘            │
│                    │  Validator   │  tsc + MCP JSON-RPC      │
│                    │  (real proc) │  probe (initialize,      │
│                    └──────┬───────┘  tools/list,             │
│                           │          resources/list)         │
│                    ┌──────▼───────┐                         │
│                    │  ZIP Package │  server.ts + README +    │
│                    │  (archiver)  │  docker-compose.yml +    │
│                    └─────────────┘  .env.example            │
│                                                             │
│  All Bob calls → claude-sonnet-4-20250514 (Anthropic API)  │
└─────────────────────────────────────────────────────────────┘
```

---

## Setup

### 1. Get an Anthropic API Key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Sign in → **API Keys** → **Create Key**
3. Copy the key — you will not see it again

### 2. Configure the Backend

```bash
cd mcpforge/backend
cp .env.example .env
```

Open `backend/.env` and set:

```
ANTHROPIC_API_KEY=sk-ant-...your-key-here...
PORT=3001
```

### 3. Install Dependencies

From the `mcpforge/` root:

```bash
npm run install:all
```

Or manually:

```bash
cd backend && npm install
cd ../frontend && npm install
```

---

## Running the Project

Open **two terminals** from the `mcpforge/` directory:

**Terminal 1 — Backend:**
```bash
cd backend && npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend && npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

---

## Usage

1. Type a plain-English description of the MCP server you want, or click one of the example prompts
2. Click **Generate MCP Server**
3. Watch the pipeline stream in real time: Analyze → Generate → Validate → (Self-Correct if needed) → Package
4. Click **Download MCP Server** to get the ZIP

---

## Screenshots

_Screenshots to be added after demo recording._

| Step | Screenshot |
|------|------------|
| Intent input | _(pending)_ |
| Pipeline streaming | _(pending)_ |
| Code preview | _(pending)_ |
| Download ready | _(pending)_ |

---

## Project Structure

```
mcpforge/
├── backend/
│   ├── src/
│   │   ├── server.ts              Express entry point
│   │   ├── routes/generate.ts     SSE pipeline endpoint
│   │   ├── bob/
│   │   │   ├── intentAnalyzer.ts  Step 1: NL → schema
│   │   │   ├── codeGenerator.ts   Step 2: schema → TypeScript
│   │   │   └── errorCorrector.ts  Step 4: errors → fixed code
│   │   ├── validator/
│   │   │   ├── runner.ts          Step 3: tsc + spawn + probe
│   │   │   └── testHarness.ts     MCP JSON-RPC test client
│   │   └── utils/
│   │       ├── fileWriter.ts      ZIP packaging
│   │       └── logger.ts
│   └── templates/
│       └── baseMcpServer.template.ts
└── frontend/
    └── src/
        ├── App.tsx
        ├── hooks/useGenerate.ts   SSE client + state
        └── components/
            ├── IntentInput.tsx
            ├── PipelineStatus.tsx
            ├── ValidationPanel.tsx
            ├── CodePreview.tsx
            └── OutputDownload.tsx
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19 + Vite 8 + TypeScript + Tailwind CSS v4 |
| Backend | Node.js + Express + TypeScript |
| AI | Anthropic API — claude-sonnet-4-20250514 |
| MCP | @modelcontextprotocol/sdk |
| Streaming | Server-Sent Events (SSE) |
| Packaging | archiver (ZIP) + highlight.js |
