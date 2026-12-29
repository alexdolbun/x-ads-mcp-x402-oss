# Content Safety & Decision Models

## Absolute Prohibitions (Zero Tolerance)
- Child sexual exploitation material (CSAM) of any kind (real, illustrated, AI-generated, text, links).
- Any content involving minors in sexual contexts.
- Illegal goods/services (drugs, weapons sales between individuals, etc.).
- Content that could expose the platform or operators to criminal liability.

These are blocked at the decision model layer before any MCP draft is created. Multiple checks (keyword, intent classification stub, creative review).

## Restricted / High-Risk (Allowed Only With Certification + Licenses + Geo)
- Gambling, casino, sports betting, prediction markets, skills-based games for money: only in countries where X permits and with prior authorization + local licenses. Age gating required. No targeting minors.
- Crypto / fintech / neobanks / DeFi: exchanges, wallets, staking, cards allowed with X certification + local licensing. ICOs/IEOs/mining prohibited. Educational content often allowed without license.
- Adult products for 18+: commercially allowed items (lingerie, safer sex education) may pass with restrictions and age targeting. Pornography, explicit sexual content, sex toys in many contexts, and catalogue dating are prohibited globally for ads.

## Decision Model Flow (Stub)
1. Keyword + semantic scan of prompt / creative description.
2. Category classification (crypto, gambling, adult, general).
3. If absolute prohibition → reject immediately.
4. If restricted → require user confirmation of licenses, geo, certification, and age targeting.
5. Multiple passes recommended for edge cases.
6. Only then allow MCP draft creation (still PAUSED).

## Permissionless Launch
Once balance is topped up with sufficient stablecoins (covering spend + 25% buffer + any fee), and content checks pass, the system supports drafting campaigns. Activation remains explicit and user-controlled.

Users are responsible for complying with X policies and local laws. This framework provides guardrails but is not legal advice.
