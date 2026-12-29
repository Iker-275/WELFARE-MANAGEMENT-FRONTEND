const {
    describe,
    it,
} = require("node:test");

const assert =
    require("node:assert/strict");

const fs = require("node:fs");

const path = require("node:path");

const ts = require("typescript");

// ======================================================
// TYPESCRIPT TEST LOADER
// ======================================================

const cache = new Map();

function loadTs(filename) {

    const absolutePath =
        path.resolve(filename);

    if (cache.has(absolutePath)) {
        return cache.get(absolutePath).exports;
    }

    const source = fs.readFileSync(
        absolutePath,
        "utf8",
    );

    const compiled = ts.transpileModule(
        source,

        {
            compilerOptions: {
                module: ts.ModuleKind.CommonJS,

                target: ts.ScriptTarget.ES2022,
            },
        },
    ).outputText;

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

            const candidates = [
                target,
                `${target}.ts`,
                `${target}.tsx`,
                path.join(target, "index.ts"),
            ];

            for (const candidate of candidates) {

                if (
                    fs.existsSync(candidate) &&
                    fs.statSync(candidate).isFile()
                ) {
                    return loadTs(candidate);
                }
            }

            throw new Error(
                `Cannot resolve ${request}`,
            );
        }

        return require(request);
    }

    const execute = new Function(
        "require",
        "module",
        "exports",
        compiled,
    );

    execute(
        localRequire,
        module,
        module.exports,
    );

    return module.exports;
}

const {
    createEffectiveAuthorizationPolicy,
    isActivePositionGrant,
} = loadTs(
    "src/config/effectiveAuthorizationPolicy.ts",
);

const {
    isPositionDelegablePermission,
} = loadTs(
    "src/config/positionDelegationPolicy.ts",
);

const NOW = Date.parse(
    "2026-12-27T10:00:00.000Z",
);

const FINANCE = "module.finance.access";

const PAYMENTS = "module.payments.access";

const RECORDS = "module.payments.records.access";

const PERSONAL = "module.self.profile.access";

function createGrant(overrides = {}) {

    return {
        assignmentId: "assignment-1",

        positionId: "position-1",

        positionCode: "NATIONAL_TREASURER",

        positionName: "National Treasurer",

        scopeType: "REGION",

        scopeId: "nairobi",

        startsAt: "2026-12-01T00:00:00.000Z",

        endsAt: null,

        permissions: [
            FINANCE,
            PAYMENTS,
            RECORDS,
        ],

        ...overrides,
    };
}

function createAuthorization(overrides = {}) {

    return {
        userId: "user-1",

        roleId: "member-role",

        memberId: "member-1",

        rolePermissions: [
            PERSONAL,
        ],

        workspacePermissions: [
            PERSONAL,
            FINANCE,
            PAYMENTS,
            RECORDS,
        ],

        positionGrants: [
            createGrant(),
        ],

        resolvedAt:
            new Date(NOW).toISOString(),

        ...overrides,
    };
}

describe("Effective frontend authorization", () => {

    it("preserves role permissions", () => {

        const policy =
            createEffectiveAuthorizationPolicy(
                createAuthorization(),
                NOW,
            );

        assert.equal(
            policy.hasRolePermission(PERSONAL),
            true,
        );
    });

    it("does not promote position grants into role permissions", () => {

        const policy =
            createEffectiveAuthorizationPolicy(
                createAuthorization(),
                NOW,
            );

        assert.equal(
            policy.hasRolePermission(RECORDS),
            false,
        );
    });

    it("recognizes active position workspaces", () => {

        const policy =
            createEffectiveAuthorizationPolicy(
                createAuthorization(),
                NOW,
            );

        assert.equal(
            policy.hasWorkspacePermission(RECORDS),
            true,
        );
    });

    it("recognizes complete module hierarchy", () => {

        const policy =
            createEffectiveAuthorizationPolicy(
                createAuthorization(),
                NOW,
            );

        assert.equal(
            policy.canAccessModule(RECORDS),
            true,
        );
    });

    it("requires parent module permissions", () => {

        const policy =
            createEffectiveAuthorizationPolicy(
                createAuthorization({

                    positionGrants: [
                        createGrant({
                            permissions: [RECORDS],
                        }),
                    ],
                }),

                NOW,
            );

        assert.equal(
            policy.canAccessModule(RECORDS),
            false,
        );
    });

    it("does not treat position operation permissions as unrestricted", () => {

        const policy =
            createEffectiveAuthorizationPolicy(
                createAuthorization({

                    positionGrants: [
                        createGrant({

                            permissions: [
                                RECORDS,
                                "view-payments",
                            ],
                        }),
                    ],
                }),

                NOW,
            );

        assert.equal(
            policy.hasNavigationPermission(
                "view-payments",
            ),
            false,
        );

        assert.equal(
            policy.hasRolePermission(
                "view-payments",
            ),
            false,
        );
    });

    it("preserves existing role operation permissions", () => {

        const policy =
            createEffectiveAuthorizationPolicy(
                createAuthorization({

                    rolePermissions: [
                        "view-payments",
                    ],
                }),

                NOW,
            );

        assert.equal(
            policy.hasRolePermission(
                "view-payments",
            ),
            true,
        );
    });

    it("does not accept advertised workspaces without grants", () => {

        const policy =
            createEffectiveAuthorizationPolicy(
                createAuthorization({

                    positionGrants: [],
                }),

                NOW,
            );

        assert.equal(
            policy.hasWorkspacePermission(RECORDS),
            false,
        );
    });

    it("does not accept position workspaces omitted by the server", () => {

        const policy =
            createEffectiveAuthorizationPolicy(
                createAuthorization({

                    workspacePermissions: [
                        PERSONAL,
                    ],
                }),

                NOW,
            );

        assert.equal(
            policy.hasWorkspacePermission(RECORDS),
            false,
        );
    });

    it("preserves appointment scope information", () => {

        const policy =
            createEffectiveAuthorizationPolicy(
                createAuthorization(),
                NOW,
            );

        const grants =
            policy.getPositionGrantsForPermission(
                RECORDS,
            );

        assert.equal(grants.length, 1);

        assert.equal(
            grants[0].scopeId,
            "nairobi",
        );
    });

    it("fails closed without authorization", () => {

        const policy =
            createEffectiveAuthorizationPolicy(
                null,
                NOW,
            );

        assert.equal(
            policy.rolePermissions.size,
            0,
        );

        assert.equal(
            policy.workspacePermissions.size,
            0,
        );
    });
});

describe("Appointment validity", () => {

    it("accepts appointments without expiry", () => {

        assert.equal(
            isActivePositionGrant(
                createGrant(),
                NOW,
            ),
            true,
        );
    });

    it("rejects future appointments", () => {

        assert.equal(
            isActivePositionGrant(
                createGrant({

                    startsAt:
                        "2027-01-01T00:00:00.000Z",
                }),

                NOW,
            ),
            false,
        );
    });

    it("rejects expired appointments", () => {

        assert.equal(
            isActivePositionGrant(
                createGrant({

                    endsAt:
                        new Date(NOW).toISOString(),
                }),

                NOW,
            ),
            false,
        );
    });

    it("rejects invalid appointment dates", () => {

        assert.equal(
            isActivePositionGrant(
                createGrant({

                    startsAt: "invalid",
                }),

                NOW,
            ),
            false,
        );
    });

    it("removes expired workspace permissions", () => {

        const policy =
            createEffectiveAuthorizationPolicy(
                createAuthorization({

                    positionGrants: [
                        createGrant({

                            endsAt:
                                new Date(NOW).toISOString(),
                        }),
                    ],
                }),

                NOW,
            );

        assert.equal(
            policy.hasWorkspacePermission(RECORDS),
            false,
        );
    });
});

describe("Frontend delegation policy", () => {

    for (const slug of [
        FINANCE,
        PAYMENTS,
        RECORDS,
        "module.membership.access",
        "module.claims.access",
    ]) {

        it(`allows ${slug}`, () => {

            assert.equal(
                isPositionDelegablePermission(slug),
                true,
            );
        });
    }

    for (const slug of [
        "module.users.access",
        "module.access-control.roles.access",
        "module.organization.positions.access",
        "module.imports.access",
        PERSONAL,
        "view-payments",
        "manage-organization-position-permissions",
    ]) {

        it(`rejects ${slug}`, () => {

            assert.equal(
                isPositionDelegablePermission(slug),
                false,
            );
        });
    }
});