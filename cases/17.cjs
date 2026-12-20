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
    '17 all-free forced amount uses quantities',
    () => totals(x.spreadAdjustment(4, [row(0), row(0, 0, 3, 'b')]).next()),
    [1, 3]
)
