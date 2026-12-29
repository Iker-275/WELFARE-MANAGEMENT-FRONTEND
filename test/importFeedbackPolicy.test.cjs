const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const source = fs.readFileSync(
    path.join(
        __dirname,
        "../src/config/importFeedbackPolicy.ts"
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
    resolveImportFeedbackType,
} = loaded.exports;

const cases = [
    {
        name: "successful preview is informational",
        outcome: {
            success: true,
            phase: "preview",
        },
        expected: "info",
    },
    {
        name: "preview with invalid records is warning",
        outcome: {
            success: true,
            phase: "preview",
            failedCount: 5,
        },
        expected: "warning",
    },
    {
        name: "preview with warnings is warning",
        outcome: {
            success: true,
            phase: "preview",
            warningCount: 3,
        },
        expected: "warning",
    },
    {
        name: "failed preview is error",
        outcome: {
            success: false,
            phase: "preview",
        },
        expected: "error",
    },
    {
        name: "complete import is success",
        outcome: {
            success: true,
            phase: "execution",
            successfulCount: 100,
            failedCount: 0,
        },
        expected: "success",
    },
    {
        name: "partial import is warning",
        outcome: {
            success: true,
            phase: "execution",
            successfulCount: 85,
            failedCount: 15,
        },
        expected: "warning",
    },
    {
        name: "all records failed is error",
        outcome: {
            success: true,
            phase: "execution",
            successfulCount: 0,
            failedCount: 100,
        },
        expected: "error",
    },
    {
        name: "failed execution is error",
        outcome: {
            success: false,
            phase: "execution",
        },
        expected: "error",
    },
    {
        name: "execution with warnings is warning",
        outcome: {
            success: true,
            phase: "execution",
            successfulCount: 100,
            warningCount: 5,
        },
        expected: "warning",
    },
    {
        name: "empty import is informational",
        outcome: {
            success: true,
            phase: "execution",
            successfulCount: 0,
            failedCount: 0,
        },
        expected: "info",
    },
    {
        name: "missing execution counts do not imply success",
        outcome: {
            success: true,
            phase: "execution",
        },
        expected: "info",
    },
];

for (const {
    name,
    outcome,
    expected,
} of cases) {

    test(name, () => {

        assert.equal(
            resolveImportFeedbackType(outcome),
            expected
        );

    });
}