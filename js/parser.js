'use strict';

function isNT(s) {
  return typeof s === 'string' && s.length === 1 && s >= 'A' && s <= 'Z';
}

function parseGrammar(text) {
  const lines = text
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0 && !l.startsWith('//') && !l.startsWith('#'));

  if (lines.length === 0) {
    throw new Error('Grammar is empty');
  }

  const productions = {};
  let startSymbol = null;

  for (let line of lines) {
    const arrowIdx = line.indexOf('->');
    if (arrowIdx === -1) {
      throw new Error('Missing -> in: ' + line);
    }

    const lhs = line.slice(0, arrowIdx).trim();
    const rhs = line.slice(arrowIdx + 2).trim();

    if (!isNT(lhs)) {
      throw new Error('LHS must be uppercase: ' + lhs);
    }

    if (!startSymbol) startSymbol = lhs;
    if (!productions[lhs]) productions[lhs] = [];

    const parts = rhs.split('|');

    for (let part of parts) {
      part = part.trim();

      let rule = [];

      if (part === 'ε' || part === 'e' || part === '') {
        rule = [];
      } else {
        for (let ch of part) {
          if (ch === ' ') continue;

          if (!/[a-zA-Z0-9]/.test(ch)) {
            throw new Error('Invalid symbol: ' + ch);
          }

          rule.push(ch);
        }
      }

      if (!ruleAlreadyExists(productions[lhs], rule)) {
        productions[lhs].push(rule);
      }
    }
  }

  return { startSymbol, productions };
}

function rulesEqual(a, b) {
  if (a.length !== b.length) return false;

  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }

  return true;
}

function ruleAlreadyExists(list, rule) {
  for (let r of list) {
    if (rulesEqual(r, rule)) return true;
  }
  return false;
}