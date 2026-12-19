'use strict'
// Separate expected-value calculations. Whole integer cents for cents and weights.
// No comparisons of normal JS floats to a tolerance.
const fs=require('fs'), path=require('path')
const x=require(path.resolve(process.argv[2],'build/index.js'))
const totals={}
function check(key,want,got,info){
 const s=totals[key]??={checked:0,different:0}
 s.checked++
 if(got!==want){s.different++; s.first??={info,want,got:String(got)}}
}
const cents=t=>Math.round(t*100)
for(let t=0;t<=1000;t++)for(let q=2;q<=12;q++) {
 const s={total:t/100,qty:q}
 let sum=0
 const pieces=x.divideTotal(s)
 for(let k=1;k<q;k++){
   const upper = Math.floor((2*t*k+q)/(2*q))
   const lower = Math.floor((2*t*k+q-1)/(2*q))
   const hi=cents(x.takeItem(false)([s],{qty:k})[0].total)
   const lo=cents(x.takeItem(true)([s],{qty:k})[0].total)
   const other=cents(x.takeItem(false)([s],{qty:q-k})[0].total)
   sum+=cents(pieces[k-1].total)
   check('cumulativeTiePolicy',upper,sum,[t,q,k])
   check('high',upper,hi,[t,q,k])
   check('low',lower,lo,[t,q,k])
   check('complements',t,lo+other,[t,q,k])
 }
 check('splitConservation',t,sum+cents(pieces[q-1].total),[t,q])
}
// Every positive 4-lot multiset, all non-empty proper requested counts, and
// every target from zero through its full sum. Compare retained lot identities.
for(let a=1;a<=6;a++)for(let b=a;b<=6;b++)for(let c=b;c<=6;c++)for(let d=c;d<=6;d++){
 const lots=[a,b,c,d]
 for(let qty=1;qty<4;qty++)for(let target=0;target<=a+b+c+d;target++){
   let best=Infinity
   for(let mask=1;mask<15;mask++){
     const subset=lots.filter((v,j)=>mask&(1<<j))
     if(subset.length===qty)best=Math.min(best,Math.abs(subset.reduce((s,t)=>s+t,0)-target))
   }
   const left=x.minusItem({qty,total:target})(lots.map((total,lot)=>({total,lot,qty:1,price:20})))
   const chosen=lots.filter((v,lot)=>!left.some(r=>r.lot===lot))
   check('closest4',best,Math.abs(chosen.reduce((s,t)=>s+t,0)-target),[lots,qty,target])
 }
}
for(let a=0;a<=5;a++)for(let b=0;b<=5;b++)for(let adj=-14;adj<=14;adj++){
 const rows=[a,b].map((price,j)=>({price,qty:1,total:price,id:String(j)}))
 const res=x.spreadAdjustment(adj,rows), forced=res.next()
 check('forced',100*(a+b+adj),forced.reduce((s,r)=>s+cents(r.total),0),[a,b,adj])
 const normal=x.spreadAdjustment(-adj,forced)
 check('inverse',true,normal.amount===0&&normal.items.every(r=>r.total===r.price),[a,b,adj])
}
console.log(totals)
fs.writeFileSync(process.argv[3]+'/arithmetic.json',JSON.stringify(totals,null,2)+'\n')
if(process.argv[4]==='--clean'&&Object.values(totals).some(r=>r.different))process.exitCode=1
