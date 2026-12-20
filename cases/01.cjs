'use strict'
// Run with Node and a path to a built checkout of @chantelle/sales.
const x = require(require('path').resolve(process.argv[2], 'build/index.js'))
const assert = require('assert').strict
function check(name, run, expected) {
    const actual = run()
    console.log(name, { actual, expected })
    assert.deepStrictEqual(actual, expected)
}

const { addPrices, itemPrice } = x
// From examples/promo.js. No calls to a store or an external price source.
const discountEvery3rdItem = (cart) => {
    const sorted = [...cart.items].sort(({ price: a }, { price: b }) => a - b)
    const result = {
        c: Math.floor(cart.items.reduce((acc, { qty }) => acc + qty, 0) / 3),
        items: []
    }
    for (const item of sorted) {
        if (result.c <= 0) {
            result.items.push({ ...item, total: itemPrice(item) })
        } else if (result.c >= item.qty) {
            result.items.push({ ...item, total: item.qty })
        } else {
            result.items.push({
                ...item,
                total: addPrices(result.c, itemPrice({ ...item, qty: item.qty - result.c }))
            })
        }
        result.c -= item.qty
    }
    return {
        ...cart,
        items: result.items,
        total: addPrices(cart.shipping, ...result.items.map(({ total }) => total))
    }
}

function history(na, nb, h) {
    const products = { a: { id: 'a', price: 5, qty: na }, b: { id: 'b', price: 10, qty: nb } }
    const basket = discountEvery3rdItem({ shipping: 0, items: Object.values(products) })
    const order = { ...basket, invoiced: [], refunded: [], canceled: [] }
    let doc
    for (const [k, s, q] of h.split(' ')) {
        const op = { i: 'invoice', r: 'refund', c: 'cancel' }[k]
        const draft = x.order
            .total(order)
            [op]({ shipping: 0, items: [{ ...products[s], qty: +q }] })
        doc = draft.total(discountEvery3rdItem(draft))
        order[{ i: 'invoiced', r: 'refunded', c: 'canceled' }[k]].push(doc)
    }
    const ir = (id) => x.invariants.items.total(order).ir.find((row) => row.id === id).total
    return { doc, ir }
}

check(
    '01 full B refund leaves no negative IR',
    () => {
        const { doc, ir } = history(1, 3, 'ib3 rb3')
        return [doc.total, doc.items[0].total, ir('b')]
    },
    [21, 21, 0]
)
