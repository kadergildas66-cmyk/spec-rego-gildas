# Rego in JavaScript

Lexer, parser et évaluateur Rego en JavaScript pur (Node.js, sans dépendance).

## Utilisation
```js
import { evaluate } from './src/index.js';
evaluate('package a\np := 1', {});
// { p: 1 }
npm test

Envoie-moi la capture — surtout le **SHA** à la fin et la première ligne de `LICENSE`. Avec ça, tu auras ton lien à coller dans l'étape 3.
