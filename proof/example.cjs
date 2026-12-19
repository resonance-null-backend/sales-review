'use strict'
// Minimal two-operation witness. Run with "node example.cjs /path/to/built/sales".
const {order,invariants,itemPrice,addPrices}=require(require('path').resolve(process.argv[2],'build/index.js'))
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
const A={id:'a',price:5,qty:1},B={id:'b',price:10,qty:3}
const o={...discountEvery3rdItem({shipping:0,items:[A,B]}),invoiced:[],refunded:[],canceled:[]}
for(const [op,bucket] of [['invoice','invoiced'],['refund','refunded']]){
    const draft=order.total(o)[op]({shipping:0,items:[B]})
    const d=draft.total(discountEvery3rdItem(draft))
    o[bucket].push(d)
    console.log(op,d.total,'line B',d.items[0].total,'IR(B)',invariants.items.total(o).ir.find(r=>r.id==='b').total)
}
