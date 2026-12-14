import { lex } from './lexer.js';
export function parse(input){
  const toks = lex(input); let pos = 0;
  const peek = () => toks[pos], next = () => toks[pos++];
  const is = (v) => peek().value === v;
  const eat = (v) => { if(!is(v)) throw new Error(`Expected ${v} got ${peek().value} at ${peek().line}:${peek().col}`); return next(); };
  const parseRef = () => { let parts=[eat(peek().value).value]; while(is('.')){ next(); parts.push(next().value);} return parts.join('.'); };
  const parseTerm = () => {
    const t = peek();
    if(t.type==='number'){ next(); return {type:'number', value:Number(t.value)}; }
    if(t.type==='string'){ next(); return {type:'string', value:t.value}; }
    if(t.value==='true'||t.value==='false'){ next(); return {type:'boolean', value:t.value==='true'}; }
    if(t.value==='null'){ next(); return {type:'null'}; }
    if(t.type==='ident'){ let name=parseRef();
      if(is('(')){ next(); const args=[]; if(!is(')')){ args.push(parseExpr()); while(is(',')){next(); args.push(parseExpr());} } eat(')'); return {type:'call', name, args}; }
      if(is('[')){ next(); const idx=parseExpr(); eat(']'); return {type:'index', base:{type:'ref',name}, index:idx}; }
      return {type:'ref', name}; }
    if(is('[')){ next(); const els=[]; if(!is(']')){ els.push(parseExpr()); while(is(',')){next(); els.push(parseExpr());} } eat(']'); return {type:'array', elements:els}; }
    if(is('{')){ next(); const els=[]; if(!is('}')){ els.push(parseExpr()); while(is(',')){next(); els.push(parseExpr());} } eat('}'); return {type:'set', elements:els}; }
    throw new Error(`Unexpected token ${t.value} at ${t.line}:${t.col}`);
  };
  const parseExpr = () => {
    let left = parseTerm();
    while(['==','!=','>=','<=','>','<','+','-','*','/','%'].includes(peek().value)){ const op=next().value; const right=parseTerm(); left={type:'binop', op, left, right}; }
    return left;
  };
  const parseBody = () => { const exprs=[]; while(!is('}') && peek().type!=='eof' && peek().value!=='else'){ exprs.push(parseExpr()); if(is(';')) next(); } return exprs; };
  if(!is('package')) throw new Error('Module must start with package');
  next(); const pkg = parseRef();
  const rules=[];
  while(peek().type!=='eof'){
    let isDefault=false;
    if(is('default')){ isDefault=true; next(); }
    const name = next().value;
    let key=null, value=null, body=[];
    if(is('[')){ next(); key=parseExpr(); eat(']'); }
    if(is(':=')||is('=')){ next(); value=parseExpr(); }
    if(is('if')){ next(); if(is('{')) next(); body=parseBody(); if(is('}')) next(); }
    else if(is('{')){ next(); body=parseBody(); eat('}'); }
    rules.push({name, key, value, body, isDefault});
  }
  return {package:pkg, rules};
}
