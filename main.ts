const fs=require('fs');
let C,V,W;
const E=c=>{throw{e:c}};
const M={V:'VALUE!',D:'DIV/0!',U:'NUM!',A:'N/A',F:'REF!',C:'CIRC!',M:'NAME?'};
const isE=v=>v&&typeof v=='object';
const R=s=>{s=s.trim();return /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?%?$/.test(s)?s.endsWith('%')?+s.slice(0,-1)/100:+s:E('V')};
const N=v=>v==null?0:typeof v=='number'?v:typeof v=='boolean'?v?1:0:R(v);
const X=v=>v==null?'':typeof v=='string'?v:typeof v=='boolean'?v?'TRUE':'FALSE':String(Number(v.toPrecision(15)));
const B=v=>typeof v=='boolean'?v:typeof v=='number'?v!=0:v==null?false:/^true$/i.test(v)?true:/^false$/i.test(v)?false:E('V');
const I=v=>Math.trunc(N(v));
const F=v=>v==null?'0':typeof v=='number'?''+v:typeof v=='string'?JSON.stringify(v):v===true?'TRUE':v===false?'FALSE':'#'+M[v.e];
const rc=r=>{let m=/^([A-Z]+)(\d+)$/.exec(r);return[+m[2],m[1].charCodeAt(0)-64]};
const cl=c=>String.fromCharCode(64+c);
let S,P,K,T;
const RX=/"([^"]|"")*"|\$?[A-Za-z]+\$?\d+(?::\$?[A-Za-z]+\$?\d+)?|[A-Za-z]+|<=|>=|<>|\d+(?:\.\d+)?|[-+*/^%(),&<>=]/g;
function ct(t){
  let c=t[0];
  if(c=='"')return{t:'s',v:t.slice(1,-1).replace(/""/g,'"')};
  if(c>='0'&&c<='9')return{t:'n',v:+t};
  if(c=='$'||c>='A'&&c<='Z'||c>='a'&&c<='z'){
    t=t.replace(/\$/g,'').toUpperCase();
    if(t.includes(':')){let p=t.split(':');return{t:'g',a:p[0],b:p[1]}}
    if(/\d/.test(t))return{t:'r',v:t};
    return t=='TRUE'?{t:'b',v:true}:t=='FALSE'?{t:'b',v:false}:{t:'f',v:t};
  }
  return{t:'o',v:t};
}
function nx(){T=P<K.length?ct(K[P++]):{t:'e'}}
function PF(s){S=s;K=S.match(RX)||[];P=0;nx();return pr(0)}
const OP=[['=','<>','<','>','<=','>='],['&'],['+','-'],['*','/'],['^']];
function pr(l){let n=l>4?pu():pr(l+1);while(l<5&&T.t=='o'&&OP[l].includes(T.v)){let o=T.v;nx();n=l?[o,n,pr(l+1)]:['c',o,n,pr(l+1)]}return n}
function pu(){let s=1;while(T.t=='o'&&(T.v=='-'||T.v=='+')){if(T.v=='-')s=-s;nx()}let n=pp();while(T.t=='o'&&T.v=='%'){nx();n=['%',n]}return s<0?['~',n]:n}
function pp(){
  if(T.t=='n'||T.t=='s'||T.t=='b'){let v=T.v;nx();return['l',v]}
  if(T.t=='r'){let v=T.v;nx();return['r',v]}
  if(T.t=='g'){let a=T.a,b=T.b;nx();return['g',a,b]}
  if(T.t=='f'){let f=T.v;nx();let a=[];
    if(T.t=='o'&&T.v=='('){nx();while(!(T.t=='o'&&T.v==')')){a.push(pr(0));if(T.t=='o'&&T.v==',')nx()}nx();return['F',f,a]}
    return['F','~',[]]}
  if(T.t=='o'&&T.v=='('){nx();let n=pr(0);if(T.t=='o'&&T.v==')')nx();return n}
  nx();return['F','~',[]];
}
function cmpv(a,b){if(typeof a=='number')return a<b?-1:a>b?1:0;if(typeof a=='string'){let x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:0}return a==b?0:a?1:-1}
const ty=v=>typeof v=='number'?0:typeof v=='string'?1:2;
function cp(a,op,b){
  a=a??(typeof b=='number'?0:typeof b=='string'?'':false);
  b=b??(typeof a=='number'?0:typeof a=='string'?'':false);
  let r=ty(a)!=ty(b)?ty(a)<ty(b)?-1:1:cmpv(a,b);
  return op=='='?r==0:op=='<>'?r!=0:op=='<'?r<0:op=='>'?r>0:op=='<='?r<=0:r>=0;
}
function ar(k,a,b){
  if(k=='&')return X(a)+X(b);
  let x=N(a),y=N(b),r;
  if(k=='+')r=x+y;else if(k=='-')r=x-y;else if(k=='*')r=x*y;
  else if(k=='/'){if(y==0)E('D');r=x/y}
  else{r=Math.pow(x,y);if(x==0&&y<=0)E(y==0?'U':'D')}
  if(!isFinite(r))E('U');
  return r;
}
function ev(n){let d={l:n=>n[1],r:n=>{let v=gv(n[1]);if(isE(v))throw v;return v},g:()=>E('V'),'%':n=>N(ev(n[1]))/100,'~':n=>-N(ev(n[1])),F:n=>fn(n[1],n[2]),c:n=>cp(ev(n[2]),n[1],ev(n[3]))}[n[0]];return d?d(n):ar(n[0],ev(n[1]),ev(n[2]))}
function gv(r){let c=C[r];if(!c)return null;return c.f?cv(r):c.v}
function cv(r){if(r in V)return V[r];if(W.has(r))return{e:'C'};W.add(r);try{let v=ev(C[r].f);W.delete(r);return V[r]=v}catch(e){W.delete(r);return V[r]=e}}
function box(n){let a=rc(n[1]),b=n[0]=='g'?rc(n[2]):a;return[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]}
function cells(n){let q=box(n),o=[];for(let r=q[0];r<=q[2];r++)for(let c=q[1];c<=q[3];c++)o.push(gv(cl(c)+r));return o}
function lk(v,L,t){let ty=typeof v,best=-1;for(let i=0;i<L.length;i++){let x=L[i];if(x==null||typeof x!=ty)continue;let r=cmpv(v,x);if(t==0){if(r==0)return i}else if(t==1){if(r<0)break;best=i}else{if(r>0)break;best=i}}return best}
function nums(a,f){if(a[0]=='r'||a[0]=='g'){for(const v of cells(a)){if(isE(v))throw v;if(typeof v=='number')f(v)}}else f(N(ev(a)))}
function fn(f,A){
  if(A.length<(f=='IF'||f=='INDEX'||f=='MATCH'?2:f=='VLOOKUP'||f=='DATE'?3:1))E('V');
  switch(f){
    case 'SUM':case 'AVERAGE':case 'MIN':case 'MAX':{
      let s=0,n=0,m=f=='MIN'?Infinity:-Infinity;
      for(const a of A)nums(a,v=>{s+=v;n++;if(v<m&&f=='MIN')m=v;if(v>m&&f=='MAX')m=v});
      if(!isFinite(s))E('U');
      if(f=='SUM')return s;
      if(f=='AVERAGE')return n?s/n:E('D');
      return n?m:0;
    }
    case 'COUNT':{
      let n=0;
      for(const a of A){
        if(a[0]=='r'||a[0]=='g'){for(const v of cells(a))if(typeof v=='number')n++}
        else{let v=ev(a);if(typeof v=='number'||typeof v=='boolean')n++;else if(typeof v=='string'){try{R(v);n++}catch(e){}}}
      }
      return n;
    }
    case 'IF':{
      let b=B(ev(A[0]));
      return b?ev(A[1]):A.length>2?ev(A[2]):false;
    }
    case 'VLOOKUP':{
      let v=ev(A[0]);if(v==null)E('A');
      let t=A[1];if(t[0]!='r'&&t[0]!='g')E('V');
      let co=I(ev(A[2])),ap=true;
      if(A.length>3)ap=B(ev(A[3]));
      let q=box(t),w=q[3]-q[1]+1;
      if(co<1)E('V');
      if(co>w)E('F');
      let L=[];for(let r=q[0];r<=q[2];r++)L.push(gv(cl(q[1])+r));
      let i=lk(v,L,ap?1:0);
      if(i<0)E('A');
      let z=gv(cl(q[1]+co-1)+(q[0]+i));if(isE(z))throw z;return z;
    }
    case 'INDEX':{
      let t=A[0];if(t[0]!='r'&&t[0]!='g')E('V');
      let q=box(t),h=q[2]-q[0]+1,w=q[3]-q[1]+1,row,col;
      if(A.length==2){let v=I(ev(A[1]));if(h==1&&w>1){row=1;col=v}else{row=v;col=1}}
      else{row=I(ev(A[1]));col=I(ev(A[2]))}
      if(row<1||col<1)E('V');
      if(row>h||col>w)E('F');
      let z=gv(cl(q[1]+col-1)+(q[0]+row-1));if(isE(z))throw z;return z;
    }
    case 'MATCH':{
      let v=ev(A[0]);if(v==null)E('A');
      let t=A[1];if(t[0]!='r'&&t[0]!='g')E('V');
      let ty=1;
      if(A.length>2){ty=I(ev(A[2]));ty=ty>0?1:ty<0?-1:0}
      let q=box(t),h=q[2]-q[0]+1,w=q[3]-q[1]+1;
      if(h>1&&w>1)E('A');
      let L=[];for(let r=q[0];r<=q[2];r++)for(let c=q[1];c<=q[3];c++)L.push(gv(cl(c)+r));
      let i=lk(v,L,ty);
      if(i<0)E('A');
      return i+1;
    }
    case 'CONCAT':{
      let s='';
      for(const a of A){
        if(a[0]=='r'||a[0]=='g'){for(const v of cells(a)){if(isE(v))throw v;s+=X(v)}}
        else s+=X(ev(a));
      }
      return s;
    }
    case 'LEFT':case 'RIGHT':{
      let s=X(ev(A[0])),n=1;
      if(A.length>1)n=I(ev(A[1]));
      if(n<0)E('V');
      return f=='LEFT'?s.slice(0,n):s.slice(Math.max(0,s.length-n));
    }
    case 'LEN':return X(ev(A[0])).length;
    case 'DATE':{
      let y=I(ev(A[0])),m=I(ev(A[1])),d=I(ev(A[2]));
      if(y<1900||y>9999)E('U');
      let s=(Date.UTC(y,m-1,d)-Date.UTC(1899,11,30))/864e5;
      if(s<61||s>2958465)E('U');
      return s;
    }
    case 'YEAR':case 'MONTH':case 'DAY':{
      let v=Math.floor(N(ev(A[0])));
      if(v<61||v>2958465)E('U');
      let c=new Date(Date.UTC(1899,11,30)+v*864e5);
      return f=='YEAR'?c.getUTCFullYear():f=='MONTH'?c.getUTCMonth()+1:c.getUTCDate();
    }
    default:E('M');
  }
}
const IN=process.env.MAKEFUN_INPUT_DIR||'/input',OU=process.env.MAKEFUN_OUTPUT_DIR||'/output';
for(const id of fs.readdirSync(IN)){
  C={};V={};W=new Set();
  for(const ln of fs.readFileSync(IN+'/'+id+'/workbook.txt','utf8').split('\n')){
    if(!ln)continue;
    let t=ln.indexOf('\t'),ref=ln.slice(0,t),c=ln.slice(t+1);
    C[ref]=c[0]=='='?{f:PF(c.slice(1))}:c[0]=="'"?{v:c.slice(1)}:c=='TRUE'?{v:true}:c=='FALSE'?{v:false}:c==+c?{v:+c}:{v:c};
  }
  let out=[];
  for(const r in C)if(C[r].f)out.push(r+'\t'+F(cv(r)));
  fs.mkdirSync(OU+'/'+id,{recursive:true});
  fs.writeFileSync(OU+'/'+id+'/values.txt',out.length?out.join('\n')+'\n':'');
}
//7
//6
//5
//4
//3
//2
//1
