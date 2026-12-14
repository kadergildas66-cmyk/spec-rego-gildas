const KEYWORDS = new Set(['package','import','as','default','else','not','with','some','every','if','contains','in','true','false','null']);
export function lex(input){
  const tokens=[]; let i=0, line=1, col=1;
  const push=(type,value,startLine,startCol)=>tokens.push({type,value,line:startLine,col:startCol});
  while(i<input.length){
    const c=input[i], sl=line, sc=col;
    const adv=(n=1)=>{for(let k=0;k<n;k++){if(input[i]==='\n'){line++;col=1}else col++; i++;}};
    if(c===' '||c==='\t'||c==='\r'||c==='\n'){adv();continue;}
    if(c==='#'){while(i<input.length&&input[i]!=='\n')adv();continue;}
    if(c==='"'||c==='`'){
      const q=c; adv(); let v='';
      while(i<input.length&&input[i]!==q){ if(input[i]==='\\'&&q==='"'&&i+1<input.length){v+=input[i+1];adv(2);} else {v+=input[i];adv();} }
      if(i>=input.length) throw new Error(`Unterminated string at ${sl}:${sc}`);
      adv(); push('string',v,sl,sc); continue;
    }
    if(/[0-9]/.test(c)){let v='';while(i<input.length&&/[0-9a-zA-Z_.]/.test(input[i])){v+=input[i];adv();}push('number',v,sl,sc);continue;}
    if(/[A-Za-z_]/.test(c)){let v='';while(i<input.length&&/[A-Za-z0-9_]/.test(input[i])){v+=input[i];adv();}push(KEYWORDS.has(v)?'keyword':'ident',v,sl,sc);continue;}
    const two=input.slice(i,i+2), three=input.slice(i,i+3);
    if(two===':='){push('op',':=',sl,sc);adv(2);continue;}
    if(['==','!=','>=','<='].includes(two)){push('op',two,sl,sc);adv(2);continue;}
    if('{}[](),.:;+-*/%<>='.includes(c)){push('punct',c,sl,sc);adv();continue;}
    throw new Error(`Unexpected char '${c}' at ${sl}:${sc}`);
  }
  push('eof','',line,col); return tokens;
}
