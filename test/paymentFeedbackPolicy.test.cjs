const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const source = fs.readFileSync(
    path.join(
        __dirname,
        "../src/config/paymentFeedbackPolicy.ts"
    ),
    "utf8"
);

const compiled = ts.transpileModule(source, {
    compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
    },
}).outputText;

const loaded = { exports: {} };

new Function(
    "module",
    "exports",
    compiled
)(loaded, loaded.exports);

const {
    resolvePaymentFeedbackType,
} = loaded.exports;

const cases = [
    [true, "COMPLETED", "success"],
    [true, "SUCCESS", "success"],
    [true, "SUCCESSFUL", "success"],
    [true, "completed", "success"],

    [true, "PENDING", "info"],
    [true, "PROCESSING", "info"],
    [true, "INITIATED", "info"],
    [true, null, "info"],
    [true, undefined, "info"],
    [true, "UNKNOWN", "info"],

    [true, "FAILED", "error"],
    [true, "REJECTED", "error"],
    [true, "EXPIRED", "error"],

    [true, "CANCELLED", "warning"],
    [true, "REVERSED", "warning"],
    [true, "REFUNDED", "warning"],

    [false, "COMPLETED", "error"],
    [false, "PENDING", "error"],
    [false, null, "error"],
];

for (const [success, status, expected] of cases) {
    test(
        `${success} / ${status} => ${expected}`,
        () => {
            assert.equal(
                resolvePaymentFeedbackType(
                    success,
                    status
                ),
                expected
            );
        }
    );
}