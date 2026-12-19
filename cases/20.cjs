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

check(
    '20 preserve closest lot for a low target',
    () => {
        const lots = [1, 2, 3, 6].map((total, i) => ({ ...row(10, total), lot: i + 1 }))
        return x
            .minusItem({ qty: 3, total: 2 })(lots)
            .map((l) => l.lot)
    },
    [4]
)
