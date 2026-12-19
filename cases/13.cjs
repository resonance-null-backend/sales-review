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

check(
    '13 fixed freight cannot move the goods share',
    () => {
        const share = (s) =>
            x.cart.order(start([row(2, 4, 2)], s, x.addPrices(1.01, s)))({
                items: [row(2)],
                shipping: s
            }).total
        return [share(0), share(1)]
    },
    [0.51, 1.51]
)
