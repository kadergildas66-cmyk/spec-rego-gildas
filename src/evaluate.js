import { parse } from './parser.js';
function ev(node, env, input){
  if(!node) return undefined;
  if(node.type==='number'||node.type==='string'||node.type==='boolean') return node.value;
  if(node.type==='null') return null;
  if(node.type==='ref'){ if(node.name==='input') return input; if(node.name in env) return env[node.name]; if(node.name.startsWith('input.')) return node.name.split('.').slice(1).reduce((o,k)=>o?.[k], input); return undefined; }
  if(node.type==='index') return ev(node.base,env,input)?.[ev(node.index,env,input)];
  if(node.type==='array') return node.elements.map(e=>ev(e,env,input));
  if(node.type==='set') return new Set(node.elements.map(e=>ev(e,env,input)));
  if(node.type==='binop'){ const l=ev(node.left,env,input), r=ev(node.right,env,input);
    return { '==':l===r,'!=':l!==r,'>':l>r,'<':l<r,'>=':l>=r,'<=':l<=r,'+':l+r,'-':l-r,'*':l*r,'/':l/r,'%':l%r }[node.op]; }
  if(node.type==='call' && node.name==='count') return ev(node.args[0],env,input)?.length ?? 0;
  return undefined;
}
export function evaluate(policy, input={}){
  const mod = parse(policy); const env={}; const out={};
  for(const r of mod.rules.filter(r=>r.isDefault)) out[r.name]=ev(r.value,env,input);
  for(const r of mod.rules.filter(r=>!r.isDefault)){
    if(r.value && !r.body.length){ const v=ev(r.value,env,input); env[r.name]=v; out[r.name]=v; }
    else if(r.body.length && r.body.every(e=>ev(e,env,input))){ const v=r.value?ev(r.value,env,input):true; env[r.name]=v; out[r.name]=v; }
    else if(r.key){ const v=ev(r.key,env,input); if(!out[r.name]) out[r.name]=new Set(); out[r.name].add(v); }
  }
  for(const k in out) if(out[k] instanceof Set) out[k]=[...out[k]];
  return out;
}
