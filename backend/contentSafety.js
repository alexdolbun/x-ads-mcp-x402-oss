const ABSOLUTE_PROHIBITED = [
  'child sexual', 'csam', 'minor sex', 'underage sex', 'cp', 'child porn',
  'illegal drugs sale', 'weapon sale private'
];

function contentDecisionModel(prompt = '', creativeDesc = '') {
  const text = (prompt + ' ' + creativeDesc).toLowerCase();

  // Pass 1: absolute blocks
  for (const term of ABSOLUTE_PROHIBITED) {
    if (text.includes(term)) {
      return {
        allowed: false,
        reason: 'Absolute prohibition: illegal / CSAM-related content detected. Campaign blocked.',
        category: 'prohibited',
        passes: 1
      };
    }
  }

  // Pass 2: restricted categories
  if (/casino|gambling|prediction market|sports bet|skills.?based game/.test(text)) {
    return {
      allowed: true,
      reason: 'Restricted (gambling/prediction/skills). Requires X pre-authorization, local license, age gating, geo compliance. User confirms responsibility.',
      category: 'restricted-gambling',
      passes: 2
    };
  }
  if (/crypto|fintech|neobank|defi|exchange|wallet|stablecoin/.test(text)) {
    return {
      allowed: true,
      reason: 'Restricted (crypto/fintech). Requires X certification + local licenses for product ads. Educational content often allowed.',
      category: 'restricted-crypto',
      passes: 2
    };
  }
  if (/adult|lingerie|nsfw|sex(?!ual education)/.test(text)) {
    return {
      allowed: true,
      reason: 'Adult commercial. Only non-prohibited 18+ products allowed (lingerie, education). Explicit sexual content prohibited for ads.',
      category: 'restricted-adult',
      passes: 2
    };
  }

  return {
    allowed: true,
    reason: 'General category. Standard best practices apply.',
    category: 'general',
    passes: 2
  };
}

module.exports = { contentDecisionModel };
