# MCPForge — IBM Dev Day Bob Edition Hackathon

**Hackathon:** IBM Dev Day Bob Edition (May 1–3, 2026)

---

## What It Does

MCPForge is a full-stack web application that converts plain-English descriptions into production-ready Model Context Protocol (MCP) servers. A developer describes what they want their MCP server to do — in natural language — and MCPForge's AI pipeline analyzes the intent, generates complete TypeScript source code using the official `@modelcontextprotocol/sdk`, compiles and validates the output against a live MCP test harness, self-corrects any errors, and packages everything into a downloadable ZIP that includes the server, a README, a Dockerfile, and environment configuration. The entire pipeline streams progress back to the user in real time via Server-Sent Events.

---

## IBM Bob's Role in the Pipeline

### Step 1 — Intent Analysis
Bob (`claude-sonnet-4-20250514`) receives the user's plain-English description and extracts a structured JSON schema: server name, tool definitions with JSON Schema input shapes, resource URIs, required environment variables, and estimated complexity. This transforms an ambiguous natural-language request into a precise, machine-readable contract that drives every subsequent step.

### Step 2 — Code Generation
Bob receives the structured schema alongside a base MCP server template and generates a complete, compilable TypeScript file. The prompt enforces strict requirements: proper SDK imports, JSDoc comments on every function, environment variable validation at startup, and full implementations of every tool and resource listed in the schema. Bob acts as a senior TypeScript engineer who knows the MCP protocol deeply.

### Step 3 — Validation (Indirect)
The validation step compiles the generated code with `tsc` and spawns the server as a real process, probing it with JSON-RPC messages (`initialize`, `tools/list`, `resources/list`). While this step is deterministic, its pass/fail result feeds directly back to Bob in the next step — Bob's output quality is measured objectively by whether a real MCP client can connect to the generated server.

### Step 4 — Self-Correction
If validation fails, Bob receives the broken code alongside the exact TypeScript compiler errors and fixes all of them in a single pass. This loop runs up to three times, with each attempt sending a fresh repair prompt. This closed feedback loop — generate, validate, correct — is what turns MCPForge from a code snippet generator into a reliable server factory.

---

## Judging Criteria

### Completeness
MCPForge is a fully functional end-to-end product: working React frontend, Express + SSE backend, four-stage AI pipeline, live TypeScript compilation and MCP protocol validation, real-time streaming UI, and packaged ZIP download. Every described feature is implemented and runnable.

### Impact
Any developer who needs an MCP server today must learn the MCP SDK, understand JSON Schema, wire up transports, and handle protocol edge cases. MCPForge eliminates that entirely — a working, deployable server is produced from a single sentence. This lowers the barrier to the entire MCP ecosystem and is immediately useful to the thousands of developers building AI-integrated tooling.

### Innovation
The self-correcting pipeline loop is the core innovation: MCPForge doesn't just generate code, it validates it against a real MCP runtime and feeds compiler errors back to Bob for repair — automatically, before the user ever sees the output. Combining LLM code generation with deterministic protocol validation in a closed feedback loop is a novel architecture for reliable AI-generated infrastructure.

### Bob Usage
Bob is the engine of all four pipeline stages. It performs structured data extraction (intent → schema), expert code generation (schema → TypeScript), and iterative error correction (errors → fixed code). Each call uses a carefully engineered system prompt that constrains Bob's output format, enforces TypeScript strict mode compliance, and embeds deep MCP SDK knowledge. Bob is not a peripheral feature — it is the entire production mechanism.
