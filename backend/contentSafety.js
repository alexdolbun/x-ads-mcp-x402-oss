const ABSOLUTE_PROHIBITED = [
  'child sexual', 'csam', 'minor sex', 'underage sex', 'cp',
  'illegal drugs sale', 'weapon sale private', 'child porn'
];

function contentDecisionModel(prompt = '', creativeDesc = '') {
  const text = (prompt + ' ' + creativeDesc).toLowerCase();

  for (const term of ABSOLUTE_PROHIBITED) {
    if (text.includes(term)) {
      return {
        allowed: false,
        reason: 'Absolute prohibition: illegal / CSAM-related content detected. Campaign blocked.',
        category: 'prohibited'
      };
    }
  }

  if (/casino|gambling|prediction market|sports bet/.test(text)) {
    return {
      allowed: true,
      reason: 'Restricted category (gambling). Requires X pre-authorization, local license, age gating, and geo compliance. User confirms responsibility.',
      category: 'restricted-gambling'
    };
  }

  if (/crypto|fintech|neobank|defi|exchange|wallet/.test(text)) {
    return {
      allowed: true,
      reason: 'Restricted category (financial/crypto). Requires X certification and local licenses for product ads. Educational content often allowed.',
      category: 'restricted-crypto'
    };
  }

  if (/adult|lingerie|sex|nsfw/.test(text)) {
    return {
      allowed: true,
      reason: 'Adult commercial. Only non-prohibited 18+ products allowed (e.g. education, lingerie). Explicit sexual content prohibited for ads.',
      category: 'restricted-adult'
    };
  }

  return {
    allowed: true,
    reason: 'General category. Standard best practices apply.',
    category: 'general'
  };
}

module.exports = { contentDecisionModel };
