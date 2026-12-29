# Content Safety & Multi-Pass Decision Models (v0.9)

## Absolute Prohibitions (Zero Tolerance — Blocked Immediately)
- Child sexual exploitation material (CSAM) of any kind (real, illustrated, AI-generated, text, links).
- Any content involving minors in sexual contexts.
- Illegal goods/services that create criminal liability risk.

Multi-pass checks (keyword + regex patterns) run before any MCP draft.

## Restricted High-Commercial Categories (Allowed With Confirmation + Compliance)
- **Crypto / Fintech / Neobanks**: Exchanges, wallets, staking, DeFi, cards require X certification + local licenses. Educational content often allowed without license. ICOs/mining prohibited.
- **Casino / Prediction Markets / Skills-Based Games**: Only in countries where X permits, with prior authorization, valid licenses, age gating, and responsible messaging. Rules differ for skill vs chance.
- **Adult Commercial (18+)**: Commercially allowed items (lingerie, safer sex education). Explicit sexual content, pornography, and many sex products are prohibited for ads.

## Decision Flow
1. Absolute prohibition scan → reject.
2. Category classification (crypto, gambling, adult, general).
3. Restricted → flag with requirements (licenses, geo, age, certification). User confirms responsibility.
4. Sufficient stablecoin balance (spend + 25% buffer + fee) → allow draft.
5. Draft remains PAUSED until explicit activation.

Users are responsible for X policies and local laws. This framework provides guardrails, not legal advice.
