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
const undo = (n, delta) =>
    ordered(
        x.spreadAdjustment(delta, x.spreadAdjustment(n, [row(5), row(10, 10, 1, 'b')]).next()).items
    )

check('19 undo forced negative balances restores row floors', () => undo(-17, 2), [0, 0])
