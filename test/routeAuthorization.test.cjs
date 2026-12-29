const {
    describe,
    it,
} = require("node:test");

const assert = require(
    "node:assert/strict",
);

const fs = require("node:fs");

const path = require("node:path");

const ts = require("typescript");

// ======================================================
// LOAD TYPESCRIPT CONFIGURATION
// ======================================================

const cache = new Map();

function loadTypeScript(filePath) {
    const absolutePath =
        path.resolve(filePath);

    if (cache.has(absolutePath)) {
        return cache.get(
            absolutePath,
        ).exports;
    }

    const source = fs.readFileSync(
        absolutePath,
        "utf8",
    );

    const result = ts.transpileModule(
        source,

        {
            compilerOptions: {
                target: ts.ScriptTarget.ES2022,

                module: ts.ModuleKind.CommonJS,
            },

            reportDiagnostics: true,
        },
    );

    const errors =
        (result.diagnostics ?? []).filter(
            (diagnostic) =>
                diagnostic.category ===
                    ts.DiagnosticCategory.Error,
        );

    assert.equal(
        errors.length,
        0,
    );

    const module = {
        exports: {},
    };

    cache.set(
        absolutePath,
        module,
    );

    function localRequire(request) {
        if (request.startsWith(".")) {
            const target = path.resolve(
                path.dirname(absolutePath),

                request,
            );

            return loadTypeScript(
                target.endsWith(".ts")
                    ? target
                    : `${target}.ts`,
            );
        }

        return require(request);
    }

    const execute = new Function(
        "require",

        "module",

        "exports",

        result.outputText,
    );

    execute(
        localRequire,

        module,

        module.exports,
    );

    return module.exports;
}

// ======================================================
// IMPORT ACTUAL FRONTEND POLICIES
// ======================================================

const {
    ADMIN_MODULES: A,

    PERSONAL_MODULES: P,

    SUBMODULE_PERMISSIONS: S,

    ALL_MODULE_PERMISSIONS,

    ADMIN_MODULE_TREE,

    PERSONAL_MODULE_TREE,

    collectModulePermissions,

    getModuleRequirements,
} = loadTypeScript(
    "src/config/modulePermissions.ts",
);

const {
    canAccessRoute,

    resolveRouteAccessPolicy,
} = loadTypeScript(
    "src/config/routePermissions.ts",
);

const {
    filterAuthorizedNavigation,
} = loadTypeScript(
    "src/utils/sidebarAuthorization.ts",
);

// ======================================================
// HELPERS
// ======================================================

function permissionChecker(grants) {
    const selected = new Set(grants);

    return (permission) =>
        selected.has(permission);
}

function allowed(route, grants) {
    return canAccessRoute(
        route,

        permissionChecker(grants),
    );
}

// ======================================================
// TESTS
// ======================================================

describe("Frontend hierarchical route authorization", () => {

    it("contains 53 unique module permissions", () => {
        assert.equal(
            new Set(
                ALL_MODULE_PERMISSIONS,
            ).size,

            53,
        );
    });

    it("includes every permission in the hierarchy exactly once", () => {
        const hierarchy = [
            ...ADMIN_MODULE_TREE,

            ...PERSONAL_MODULE_TREE,
        ].flatMap(
            collectModulePermissions,
        );

        assert.equal(
            hierarchy.length,
            ALL_MODULE_PERMISSIONS.length,
        );

        assert.deepEqual(
            new Set(hierarchy),

            new Set(ALL_MODULE_PERMISSIONS),
        );
    });

    it("resolves all ancestors for contribution plans", () => {
        assert.deepEqual(
            getModuleRequirements(
                S.CONTRIBUTION_PLANS,
            ),

            [
                A.FINANCE,

                A.CONTRIBUTIONS,

                S.CONTRIBUTION_PLANS,
            ],
        );
    });

    it("denies financial routes when only finance is granted", () => {
        assert.equal(
            allowed(
                "/contribution-plans",

                [A.FINANCE],
            ),

            false,
        );
    });

    it("denies contribution plans without their leaf permission", () => {
        assert.equal(
            allowed(
                "/contribution-plans",

                [
                    A.FINANCE,

                    A.CONTRIBUTIONS,
                ],
            ),

            false,
        );
    });

    it("allows contribution plans with the complete hierarchy", () => {
        assert.equal(
            allowed(
                "/contribution-plans",

                getModuleRequirements(
                    S.CONTRIBUTION_PLANS,
                ),
            ),

            true,
        );
    });

    it("protects nested contribution plan routes", () => {
        assert.equal(
            allowed(
                "/contribution-plans/edit/plan-id",

                getModuleRequirements(
                    S.CONTRIBUTION_PLANS,
                ),
            ),

            true,
        );
    });

    it("does not expose contribution rules to a plan manager", () => {
        assert.equal(
            allowed(
                "/contribution-rules",

                getModuleRequirements(
                    S.CONTRIBUTION_PLANS,
                ),
            ),

            false,
        );
    });

    it("allows workflow management without claims management", () => {
        const grants = [
            A.WELFARE,

            A.WORKFLOWS,
        ];

        assert.equal(
            allowed(
                "/welfare-workflows",
                grants,
            ),

            true,
        );

        assert.equal(
            allowed(
                "/admin-claims",
                grants,
            ),

            false,
        );
    });

    it("protects workflow version routes", () => {
        assert.equal(
            allowed(
                "/welfare-workflow-versions/version-id",

                [A.WORKFLOWS],
            ),

            false,
        );
    });

    it("keeps personal claims independent", () => {
        assert.equal(
            allowed(
                "/my-claims",

                [P.CLAIMS],
            ),

            true,
        );
    });

    it("keeps personal approvals independent", () => {
        assert.equal(
            allowed(
                "/my-claim-approvals",

                [P.APPROVALS],
            ),

            true,
        );
    });

    it("keeps notification templates separate from schedules", () => {
        const grants =
            getModuleRequirements(
                S.NOTIFICATION_TEMPLATES,
            );

        assert.equal(
            allowed(
                "/notification-templates",
                grants,
            ),

            true,
        );

        assert.equal(
            allowed(
                "/notification-schedules",
                grants,
            ),

            false,
        );
    });

    it("uses the most specific policy for approver resolution", () => {
        const policy =
            resolveRouteAccessPolicy(
                "/organization-assignments/resolve",
            );

        assert.deepEqual(
            policy.permissions,

            [
                A.ORGANIZATION,

                S.RESOLVE_APPROVERS,
            ],
        );
    });

    it("does not allow approver resolution through assignment permissions", () => {
        assert.equal(
            allowed(
                "/organization-assignments/resolve",

                getModuleRequirements(
                    S.ORGANIZATION_ASSIGNMENTS,
                ),
            ),

            false,
        );
    });

    it("requires dashboard view operation permission", () => {
        assert.equal(
            allowed(
                "/admin/dashboards",

                [A.DASHBOARDS],
            ),

            false,
        );

        assert.equal(
            allowed(
                "/admin/dashboards",

                [
                    A.DASHBOARDS,

                    "view-dashboards",
                ],
            ),

            true,
        );
    });

    it("keeps authenticated dashboard and profile available", () => {
        assert.equal(
            allowed("/", []),

            true,
        );

        assert.equal(
            allowed("/profile/edit", []),

            true,
        );
    });

    it("fails closed for unknown routes", () => {
        assert.equal(
            allowed(
                "/unknown-workspace",

                ALL_MODULE_PERMISSIONS,
            ),

            false,
        );
    });

    it("normalizes trailing slashes and query parameters", () => {
        assert.equal(
            allowed(
                "/welfare-workflows/?page=1",

                [
                    A.WELFARE,

                    A.WORKFLOWS,
                ],
            ),

            true,
        );
    });

    it("does not match unrelated route prefixes", () => {
        assert.equal(
            allowed(
                "/welfare-workflows-invalid",

                [
                    A.WELFARE,

                    A.WORKFLOWS,
                ],
            ),

            false,
        );
    });

    it("filters unauthorized sidebar children", () => {
        const items = [
            {
                name: "Welfare Management",

                subItems: [
                    {
                        name: "Approval Workflows",

                        path: "/welfare-workflows",
                    },

                    {
                        name: "Manage Claims",

                        path: "/admin-claims",
                    },
                ],
            },
        ];

        const result =
            filterAuthorizedNavigation(
                items,

                permissionChecker([
                    A.WELFARE,

                    A.WORKFLOWS,
                ]),
            );

        assert.equal(
            result.length,
            1,
        );

        assert.deepEqual(
            result[0].subItems,

            [
                {
                    name: "Approval Workflows",

                    path: "/welfare-workflows",
                },
            ],
        );
    });

    it("hides sidebar parents with no authorized children", () => {
        const items = [
            {
                name: "Contributions",

                subItems: [
                    {
                        name: "Contribution Plans",

                        path: "/contribution-plans",
                    },
                ],
            },
        ];

        const result =
            filterAuthorizedNavigation(
                items,

                permissionChecker([
                    A.FINANCE,

                    A.CONTRIBUTIONS,
                ]),
            );

        assert.deepEqual(
            result,
            [],
        );
    });

    it("retains personal sidebar children without management permissions", () => {
        const items = [
            {
                name: "Welfare Management",

                subItems: [
                    {
                        name: "My Claims",

                        path: "/my-claims",
                    },

                    {
                        name: "Manage Claims",

                        path: "/admin-claims",
                    },
                ],
            },
        ];

        const result =
            filterAuthorizedNavigation(
                items,

                permissionChecker([
                    P.CLAIMS,
                ]),
            );

        assert.equal(
            result[0].subItems.length,
            1,
        );

        assert.equal(
            result[0].subItems[0].path,
            "/my-claims",
        );
    });

    it("does not mutate original sidebar definitions", () => {
        const items = [
            {
                name: "Welfare Management",

                subItems: [
                    {
                        name: "My Claims",

                        path: "/my-claims",
                    },

                    {
                        name: "Manage Claims",

                        path: "/admin-claims",
                    },
                ],
            },
        ];

        const original =
            JSON.stringify(items);

        filterAuthorizedNavigation(
            items,

            permissionChecker([
                P.CLAIMS,
            ]),
        );

        assert.equal(
            JSON.stringify(items),

            original,
        );
    });
});