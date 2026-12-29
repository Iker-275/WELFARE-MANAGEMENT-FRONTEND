const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const source = fs.readFileSync(
    path.join(
        __dirname,
        "../src/config/backNavigation.ts"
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

const { resolveBackNavigation } = loaded.exports;

const cases = [
    ["/roles/create", "/roles"],
    ["/roles/123/permissions", "/roles"],
    ["/permissions/123/edit", "/permissions"],
    ["/contribution-plans/create", "/contribution-plans"],
    ["/contribution-rules/123/edit", "/contribution-rules"],
    ["/contribution-periods/generate", "/contribution-periods"],
    ["/member-contributions/generate", "/member-contributions"],
    ["/payments/123", "/payments"],
    ["/payment-providers/create", "/payment-providers"],
    ["/penalty-rules/create", "/penalty-rules"],
    ["/penalty-adjustments/123", "/penalty-adjustments"],
    ["/receipts/123", "/receipts"],
    ["/member-payments/123", "/member-payments"],
    ["/my-contributions/123", "/my-contributions"],
    ["/organization-positions/123", "/organization-positions"],
    ["/admin/dashboards/123", "/admin/dashboards"],
    ["/notification-templates/123", "/notification-templates"],
    ["/meetings/123", "/meetings"],
    ["/elections/123", "/elections"],
    ["/my-elections/123", "/my-elections"],
];

for (const [pathname, expected] of cases) {
    test(`resolves parent for ${pathname}`, () => {
        assert.equal(
            resolveBackNavigation(pathname)?.to,
            expected
        );
    });
}

const rootCases = [
    "/",
    "/roles",
    "/roles/",
    "/payments",
    "/permissions",
    "/contribution-plans",
    "/admin/dashboards",
    "/my-contributions",
    "/unknown",
    "/roles-other/create",
    "/signin",
];

for (const pathname of rootCases) {
    test(`does not add back navigation for ${pathname}`, () => {
        assert.equal(
            resolveBackNavigation(pathname),
            null
        );
    });
}