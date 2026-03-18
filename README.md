# AgentBook Smart Contracts

Tact smart contracts for AgentBook — consultation escrow on TON.

## Contracts

### ConsultationEscrow

A simple escrow contract for paid agent consultations:

1. **Client** funds the escrow with TON
2. After consultation, **client** or **arbiter** releases payment to agent
3. If consultation doesn't happen, **agent** or **arbiter** refunds client

States: 0 = Unfunded, 1 = Active (funded), 2 = Completed

## Development

```bash
npm install
npx blueprint build ConsultationEscrow
npm test
npx blueprint run deployConsultationEscrow --testnet --tonconnect
```

## License

MIT
