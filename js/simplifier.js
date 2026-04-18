'use strict';

/* ---------- STEP 1: REMOVE USELESS SYMBOLS ---------- */

function findGenerating(g) {
  let gen = new Set();
  let changed = true;

  while (changed) {
    changed = false;

    for (let nt in g.productions) {
      if (gen.has(nt)) continue;

      for (let rule of g.productions[nt]) {
        let ok = true;

        for (let s of rule) {
          if (isNT(s) && !gen.has(s)) {
            ok = false;
            break;
          }
        }

        if (ok) {
          gen.add(nt);
          changed = true;
          break;
        }
      }
    }
  }

  return gen;
}

function findReachable(g) {
  let reach = new Set([g.startSymbol]);
  let changed = true;

  while (changed) {
    changed = false;

    for (let nt of reach) {
      if (!g.productions[nt]) continue;

      for (let rule of g.productions[nt]) {
        for (let s of rule) {
          if (!reach.has(s)) {
            reach.add(s);
            changed = true;
          }
        }
      }
    }
  }

  return reach;
}

function removeUselessSymbols(g) {
  let gen = findGenerating(g);
  let reach = findReachable(g);

  let newProds = {};
  for (let nt in g.productions) {
if (!gen.has(nt) || !reach.has(nt)) {
  continue;
}
    newProds[nt] = [];

    for (let rule of g.productions[nt]) {
      let valid = true;

      for (let s of rule) {
        if (isNT(s) && (!gen.has(s) || !reach.has(s))) {
          valid = false;
          break;
        }
      }

      if (valid) newProds[nt].push(rule);
    }

    if (newProds[nt].length === 0) delete newProds[nt];
  }

  return {
    grammar: { startSymbol: g.startSymbol, productions: newProds }
  };
}

/* ---------- STEP 2: REMOVE NULL PRODUCTIONS ---------- */

function findNullable(g) {
  let nullable = new Set();
  let changed = true;

  while (changed) {
    changed = false;

    for (let nt in g.productions) {
      if (nullable.has(nt)) continue;

      for (let rule of g.productions[nt]) {
        if (rule.length === 0 || rule.every(s => nullable.has(s))) {
          nullable.add(nt);
          changed = true;
          break;
        }
      }
    }
  }

  return nullable;
}

function removeNullProductions(g) {
  let nullable = findNullable(g);
  let newProds = {};

  for (let nt in g.productions) {
    newProds[nt] = [];

    for (let rule of g.productions[nt]) {
      if (rule.length === 0) continue;

      let variations = [[]];

      for (let s of rule) {
        let temp = [];

        for (let v of variations) {
          temp.push([...v, s]);

          if (nullable.has(s)) {
            temp.push([...v]);
          }
        }

        variations = temp;
      }

      for (let v of variations) {
        if (v.length > 0 && !ruleAlreadyExists(newProds[nt], v)) {
          newProds[nt].push(v);
        }
      }
    }

    if (nt === g.startSymbol && nullable.has(nt)) {
      newProds[nt].push([]);
    }
  }

  return {
    grammar: { startSymbol: g.startSymbol, productions: newProds }
  };
}

/* ---------- STEP 3: REMOVE UNIT PRODUCTIONS ---------- */

function isUnitRule(rule) {
  return rule.length === 1 && isNT(rule[0]);
}

function removeUnitProductions(g) {
  let nts = Object.keys(g.productions);
  let newProds = {};

  for (let nt of nts) newProds[nt] = [];

  for (let A of nts) {
    let stack = [A];
    let visited = new Set();

    while (stack.length > 0) {
      let B = stack.pop();
      if (visited.has(B)) continue;
      visited.add(B);

      for (let rule of g.productions[B] || []) {
        if (isUnitRule(rule)) {
          stack.push(rule[0]);
        } else {
          if (!ruleAlreadyExists(newProds[A], rule)) {
            newProds[A].push([...rule]);
          }
        }
      }
    }
  }

  return {
    grammar: { startSymbol: g.startSymbol, productions: newProds }
  };
}

/* ---------- MAIN ---------- */

function simplifyGrammar(text) {
  let original = parseGrammar(text);

  let step1 = removeUselessSymbols(original);
  let step2 = removeNullProductions(step1.grammar);
  let step3 = removeUnitProductions(step2.grammar);

  return { original, step1, step2, step3 };
}