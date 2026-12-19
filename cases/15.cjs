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
const totals = (rows) => rows.map((r) => r.total)

check(
    '15 equal-weight discount tie is rounded away from zero',
    () => totals(x.spreadAdjustment(-0.09, [row(5, 2), row(5, 2, 1, 'b')]).items),
    [1.95, 1.96]
)
