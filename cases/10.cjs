'use strict'
// Run with Node and a path to a built checkout of @chantelle/sales.
const x = require(require('path').resolve(process.argv[2], 'build/index.js'))
const assert = require('assert').strict
function check(name, run, expected) {
    const actual = run()
    console.log(name, { actual, expected })
    assert.deepStrictEqual(actual, expected)
}

const row = (price, total = price, qty = 1, id = 'a') => ({ price, total, qty, id })
const start = (
    items,
    shipping = 0,
    total = x.addPrices(shipping, ...items.map((r) => r.total))
) => ({ items, shipping, total, invoiced: [], canceled: [], refunded: [] })
const act = (o, op, items = [], shipping = 0) => {
    const doc = x.orderCart(o)[op]({ items, shipping })
    o[{ invoice: 'invoiced', cancel: 'canceled', refund: 'refunded' }[op]].push(doc)
    return doc
}

check(
    '10 fully discounted gift with payable freight',
    () => {
        const o = start([row(10, 0)], 3)
        return act(o, 'invoice', o.items, 3).total
    },
    3
)
