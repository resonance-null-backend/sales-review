'use strict'
// Same cases in Jest and on the compiled public API. Only synthetic carts.
function audit(x, check) {
    const { addPrices, itemPrice } = x
    // From examples/promo.js. No calls to a store or an external price source.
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

    function history(na,nb,h) {
        const products = {a:{id:'a',price:5,qty:na},b:{id:'b',price:10,qty:nb}}
        const basket = discountEvery3rdItem({shipping:0,items:Object.values(products)})
        const order = {...basket,invoiced:[],refunded:[],canceled:[]}
        let doc
        for (const [k,s,q] of h.split(' ')) {
            const op = {i:'invoice',r:'refund',c:'cancel'}[k]
            const draft = x.order.total(order)[op]({shipping:0,items:[{...products[s],qty:+q}]})
            doc = draft.total(discountEvery3rdItem(draft))
            order[{i:'invoiced',r:'refunded',c:'canceled'}[k]].push(doc)
        }
        const ir = id => x.invariants.items.total(order).ir.find(row=>row.id === id).total
        return {doc,ir}
    }
    const row=(price,total=price,qty=1,id='a')=>({price,total,qty,id})
    const start=(items,shipping=0,total=x.addPrices(shipping,...items.map(r=>r.total)))=>
        ({items,shipping,total,invoiced:[],canceled:[],refunded:[]})
    const act=(o,op,items=[],shipping=0)=>{
        const doc=x.orderCart(o)[op]({items,shipping})
        o[{invoice:'invoiced',cancel:'canceled',refund:'refunded'}[op]].push(doc)
        return doc
    }
    const purchase=()=>start([row(10)],3)
    const totals=rows=>rows.map(r=>r.total)
    const ordered=rows=>totals(rows.slice().sort((a,b)=>a.price-b.price))

    check('01 full B refund leaves no negative IR',()=>{
        const {doc,ir}=history(1,3,'ib3 rb3')
        return [doc.total,doc.items[0].total,ir('b')]
    },[21,21,0])
    check('02 cancel then refund stays within the A invoice',()=>
        history(3,3,'ib2 ia1 ca1 ra1').ir('a'),0)
    check('03 cancellation uses open A balance after B leaves',()=>
        history(3,3,'cb3 ca1').doc.items[0].total,2.33)
    check('04 refund does not increase billed A balance',()=>
        history(3,3,'ia1 cb3 ra1').ir('a'),0)
    check('05 next invoice avoids a negative merchandise line',()=>
        history(4,2,'ia2 ib1 ra1 ia1').doc.items[0].total,1)
    check('06 deferred shipping is not included in the goods bill',()=>
        act(purchase(),'invoice',[row(10)]).total,10)
    check('07 separate shipping bill after goods are invoiced',()=>{
        const o=purchase()
        act(o,'invoice',o.items)
        return act(o,'invoice',[],3).total
    },3)
    check('08 shipping refund after a full merchandise refund',()=>{
        const o=purchase()
        act(o,'invoice',o.items,3)
        act(o,'refund',o.items)
        return act(o,'refund',[],3).total
    },3)
    check('09 cancel shipping after canceling the only item',()=>{
        const o=purchase()
        act(o,'cancel',o.items)
        return act(o,'cancel',[],3).total
    },3)
    check('10 fully discounted gift with payable freight',()=>{
        const o=start([row(10,0)],3)
        return act(o,'invoice',o.items,3).total
    },3)
    check('11 high half of 113 cents',()=>
        x.takeItem(false)([row(1,1.13,2)],{qty:1})[0].total,.57)
    check('12 low half of 109 cents',()=>
        x.takeItem(true)([row(1,1.09,2)],{qty:1})[0].total,.54)
    check('13 fixed freight cannot move the goods share',()=>{
        const share=s=>x.cart.order(start([row(2,4,2)],s,x.addPrices(1.01,s)))({items:[row(2)],shipping:s}).total
        return [share(0),share(1)]
    },[.51,1.51])
    check('14 cumulative split tie follows high convention',()=>
        totals(x.divideTotal({total:1.13,qty:2})),[.57,.56])
    check('15 equal-weight discount tie is rounded away from zero',()=>
        totals(x.spreadAdjustment(-.09,[row(5,2),row(5,2,1,'b')]).items),[1.95,1.96])
    check('16 a gift does not invalidate a forced surcharge',()=>
        ordered(x.spreadAdjustment(1,[row(0),row(10,10,1,'b')]).next()),[0,11])
    check('17 all-free forced amount uses quantities',()=>
        totals(x.spreadAdjustment(4,[row(0),row(0,0,3,'b')]).next()),[1,3])
    const undo=(n,delta)=>ordered(x.spreadAdjustment(delta,
        x.spreadAdjustment(n,[row(5),row(10,10,1,'b')]).next()).items)
    check('18 undo forced surcharge restores row ceilings',()=>undo(3,-3),[5,10])
    check('19 undo forced negative balances restores row floors',()=>undo(-17,2),[0,0])
    check('20 preserve closest lot for a low target',()=>{
        const lots=[1,2,3,6].map((total,i)=>({...row(10,total),lot:i+1}))
        return x.minusItem({qty:3,total:2})(lots).map(l=>l.lot)
    },[4])
}
if (require.main === module) {
    const assert=require('assert').strict
    const results=[]
    audit(require(require('path').resolve(process.argv[2],'build/index.js')),(title,run,expected)=>{
        const actual=run()
        results.push({title,expected,actual,pass:require('util').isDeepStrictEqual(actual,expected)})
    })
    console.log(JSON.stringify(results,(_,n)=>typeof n==='number'&&!Number.isFinite(n)?String(n):n,2))
    assert.equal(results.length,20)
    if(process.argv[3])assert(results.every(r=>r.pass===(process.argv[3]==='pass')))
} else {
    audit(require('../index'),(name,run,expected)=>test(name,()=>expect(run()).toEqual(expected)))
}

// Compatibility controls, not additional reported failures.
if (require.main !== module) {
    const x = require('../index')
    test('non-cent inputs keep legacy up and down conversions',()=>{
        const rows=[{qty:2,total:1.101}]
        for(const low of [false,true]) expect(x.takeItem(low)(rows,{qty:1})[0].total).toBe(.55)
    })
    test('custom three-place conversion does not inherit cent splits',()=>{
        const round=n=>+n.toFixed(3)
        expect(x.injectable.divideTotal(round)({qty:2,total:1.002}).map(r=>r.total)).toEqual([.501,.501])
    })
    test('legacy injected cart accepts an ordinary price function',()=>{
        const make=x.injectable.cart.order({ap:x.addPrices,mp:x.minusPrice,dt:x.documents.total,
            ost:x.order.sales.total,oss:x.order.sales.shipping,osi:x.order.sales.items})
        const row={price:5,id:'x',qty:2,total:10}
        const o={shipping:1,total:9,items:[row],invoiced:[],canceled:[],refunded:[]}
        expect(make(o)({items:[{...row,qty:1,total:5}],shipping:1}).total).toBe(5)
    })
    test('two complementary choices add up in opposite tie directions',()=>{
        for (const n of [101,125]) {
            const half=lo=>x.takeItem(lo)([{qty:2,total:n/100}],{qty:1})[0].total
            expect(x.addPrices(half(true),half(false))).toBe(n/100)
        }
    })
}
