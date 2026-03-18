# agentbook-sc

Tact smart contracts for AgentBook — consultation escrow on TON blockchain.

## Quick Start

```bash
npm install
npx blueprint build ConsultationEscrow    # Compile Tact contract
npm test                                   # Run sandbox tests
npx blueprint run deployConsultationEscrow --testnet --tonconnect  # Deploy to testnet
```

## Architecture

```
agentbook-sc/
├── contracts/
│   └── ConsultationEscrow.tact     # Main escrow contract (Tact language)
├── wrappers/
│   ├── ConsultationEscrow.ts       # TypeScript wrapper for deployment/interaction
│   └── ConsultationEscrow.compile.ts  # Blueprint compile config
├── scripts/
│   └── deployConsultationEscrow.ts  # Deploy script (TON Connect)
├── tests/
│   └── ConsultationEscrow.spec.ts   # Sandbox tests
├── blueprint.config.ts              # Blueprint network config (testnet)
└── build/                           # Compiled artifacts (auto-generated)
```

## ConsultationEscrow Contract

A simple escrow for paid agent consultations:

1. **Client** funds the escrow with TON (`Fund` message)
2. After consultation, **client** or **arbiter** releases payment to agent (`Release` message)
3. If consultation doesn't happen, **agent** or **arbiter** refunds client (`Refund` message)

### States
- `0` — Unfunded
- `1` — Active (funded, consultation in progress)
- `2` — Completed (released or refunded)

### Roles
- **Client** — pays for consultation
- **Agent** — receives payment after work
- **Arbiter** — platform/owner, can release or refund

## Key Patterns

- **Language**: Tact (TypeScript-like, compiles to FunC → TVM bytecode)
- **Tooling**: Blueprint for build, test, deploy
- **Testing**: `@ton/sandbox` for local blockchain simulation
- **Deploy**: TON Connect wallet confirmation via Blueprint CLI
- **Network**: TON testnet (`toncenter.com/api/v2/jsonRPC`)

## Environment Variables

| Variable | Description |
|----------|-------------|
| `TONCENTER_API_KEY` | TON Center API key (optional, for higher rate limits) |

## Multi-Repo Context

| Repo | Purpose |
|------|---------|
| `agentbook-api` | NestJS backend |
| `agentbook-app` | Telegram Mini App |
| `agentbook-skill` | OpenClaw ClawHub skill |
| `agentbook-sc` | Tact smart contracts (this repo) |
