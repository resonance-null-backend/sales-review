'use strict'
const fs=require('fs'),path=require('path'),assert=require('assert').strict
const repo=path.resolve(process.argv[2]),out=process.argv[3]
const x=require(path.join(repo,'build/index.js')), {itemPrice,addPrices}=x
const traces=JSON.parse(fs.readFileSync(out+'/traces.json','utf8'))
// Pricing rule reproduced verbatim from examples/promo.js (upstream Apache-2.0)
const discountEvery3rdItem = cart => {
    const sorted = [...cart.items]
        .sort(({ price: a }, { price: b }) => a - b)
    const result = {
        c: Math.floor(cart.items
            .reduce((acc, { qty }) => acc + qty, 0) / 3),
        items: [] }
    for (const item of sorted) {
        if (result.c <= 0) {
            result.items.push({ ...item, total: itemPrice(item) })
        } else if (result.c >= item.qty) {
            result.items.push({ ...item, total: item.qty })
        } else {
            result.items.push({ ...item,
                total: addPrices(result.c,
                    itemPrice({ ...item,
                        qty: item.qty - result.c })) })
        }
        result.c -= item.qty
    }
    return { ...cart,
        items: result.items,
        total: addPrices(cart.shipping,
            ...result.items.map(({ total }) => total)) }
}
assert(fs.readFileSync(path.join(repo,'examples/promo.js'),'utf8').includes('const discountEvery3rdItem = '+discountEvery3rdItem.toString()))
const encode=v=>JSON.stringify(v,(_,n)=>typeof n==='number'&&!Number.isFinite(n)?String(n):n)
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)) {Object.values(o).forEach(freeze);Object.freeze(o)}return o}
const docs={i:'invoiced',r:'refunded',c:'canceled'}, op={i:'invoice',r:'refund',c:'cancel'}
const start=(catalog,promo,shipping)=>{
 let raw={items:Object.values(catalog),shipping}
 let basket=promo?discountEvery3rdItem(raw):x.cart.basic(raw)
 return freeze({...basket,refunded:[],canceled:[],invoiced:[]})
}
function run(name,histories,a,b,shipping,promo=false){
 const catalog={a,b}
 const root=start(catalog,promo,shipping)
 const states=new Map([['',root]])
 let lines=[encode({name,root})]
 for(const h of histories){
    const prev=states.get(h.slice(0,-1).join(' ')),act=h[h.length-1],s=act[1]
    const req=freeze({items:s==='D'?[]:[{...catalog[s],qty:+act.slice(2)}],shipping:s==='D'?shipping:0})
    const t=op[act[0]],f=docs[act[0]]
    let result
    if(promo){
        const q=x.order.total(prev)[t](req)
        result=q.total(discountEvery3rdItem(q))
    } else result=x.orderCart(prev)[t](req)
    const next=freeze({...prev,[f]:[...prev[f],result]})
    states.set(h.join(' '),next)
    const inv=x.invariants
    const ir=inv.items.total(next).ir
    lines.push(encode([h.join(' '),result,ir.map(v=>[v.id,v.total])]))
 }
 assert.equal(states.size,histories.length+1)
 fs.writeFileSync(out+'/'+name+'.jsonl',lines.join('\n')+'\n')
}
for(const [k,v] of Object.entries(traces)){
 if(k==='delivery'){
    for(let n of [10,0])run(n===0?'gift':k,v,{id:'a',price:n,qty:1},{id:'b',price:5,qty:1},3)
 }else run(k,v,{id:'a',price:5,qty:+k[5]},{id:'b',price:10,qty:+k[6]},0,true)
}
