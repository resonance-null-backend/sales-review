'use strict'
// Run with Node and a path to a built checkout of @chantelle/sales.
const x = require(require('path').resolve(process.argv[2], 'build/index.js'))
const assert = require('assert').strict
function check(name, run, expected) {
    const actual = run()
    console.log(name, { actual, expected })
    assert.deepStrictEqual(actual, expected)
}

const totals = (rows) => rows.map((r) => r.total)

check(
    '14 cumulative split tie follows high convention',
    () => totals(x.divideTotal({ total: 1.13, qty: 2 })),
    [0.57, 0.56]
)
