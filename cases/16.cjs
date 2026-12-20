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
const ordered = (rows) => totals(rows.slice().sort((a, b) => a.price - b.price))

check(
    '16 a gift does not invalidate a forced surcharge',
    () => ordered(x.spreadAdjustment(1, [row(0), row(10, 10, 1, 'b')]).next()),
    [0, 11]
)
