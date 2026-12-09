// pulls every English UI string out of index.html: L(ar,en) second args and [ar,en] pairs
const fs=require('fs'),acorn=require('acorn'),walk=require('acorn-walk');
const html=fs.readFileSync(process.argv[2],'utf8'),AR=/[\u0600-\u06FF]/;
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const exact=new Set(),pat=new Set();
const take=n=>{
  if(n.type==='Literal'&&typeof n.value==='string'){if(n.value.trim()&&!AR.test(n.value))exact.add(n.value);return}
  if(n.type==='TemplateLiteral'){const q=n.quasis.map(x=>x.value.cooked);if(AR.test(q.join('')))return;
    if(!n.expressions.length){if(q[0].trim())exact.add(q[0]);return}
    pat.add(q.map((s,i)=>i<q.length-1?s+'{'+i+'}':s).join(''))}};
for(const src of scripts){const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script'});
  walk.full(ast,n=>{
    if(n.type==='CallExpression'&&n.callee.type==='Identifier'&&n.callee.name==='L'&&n.arguments.length===2)take(n.arguments[1]);
    if(n.type==='ArrayExpression'&&n.elements.length===2&&n.elements[0]&&n.elements[1]){const a=n.elements[0];
      const ar=a.type==='Literal'?a.value:a.type==='TemplateLiteral'?a.quasis.map(x=>x.value.cooked).join(''):null;
      if(typeof ar==='string'&&AR.test(ar))take(n.elements[1])}})}
fs.writeFileSync(process.argv[3],JSON.stringify({exact:[...exact],pat:[...pat]},null,0));
console.log('exact',exact.size,'pat',pat.size,'chars',[...exact,...pat].join('').length);
