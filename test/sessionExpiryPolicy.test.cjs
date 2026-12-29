const {

    describe,

    it,

} = require("node:test");

const assert =
    require("node:assert/strict");

const fs =
    require("node:fs");

const ts =
    require("typescript");

// ======================================================
// LOAD TYPESCRIPT POLICY
// ======================================================

const source = fs.readFileSync(

    "src/services/sessionExpiryPolicy.ts",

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

const loadedModule = {
    exports: {},
};

new Function(

    "module",

    "exports",

    compiled,

)(

    loadedModule,

    loadedModule.exports,

);

const {

    getSessionExpiryState,

    formatSessionCountdown,

} = loadedModule.exports;

const NOW = Date.parse(

    "2026-12-27T10:00:00.000Z",

);

// ======================================================
// SESSION EXPIRY TESTS
// ======================================================

describe("Manual session renewal policy", () => {

    it("recognizes an active session", () => {

        const result =
            getSessionExpiryState(

                NOW + 120000,

                NOW,

            );

        assert.equal(

            result.status,

            "ACTIVE",

        );

        assert.equal(

            result.remainingSeconds,

            120,

        );
    });

    it("opens the warning at exactly 60 seconds", () => {

        const result =
            getSessionExpiryState(

                NOW + 60000,

                NOW,

            );

        assert.equal(

            result.status,

            "EXPIRING",

        );
    });

    it("does not warn before the threshold", () => {

        const result =
            getSessionExpiryState(

                NOW + 60001,

                NOW,

            );

        assert.equal(

            result.status,

            "ACTIVE",

        );
    });

    it("recognizes a session with one second remaining", () => {

        const result =
            getSessionExpiryState(

                NOW + 1000,

                NOW,

            );

        assert.equal(

            result.status,

            "EXPIRING",

        );

        assert.equal(

            result.remainingSeconds,

            1,

        );
    });

    it("expires the session at the exact deadline", () => {

        const result =
            getSessionExpiryState(

                NOW,

                NOW,

            );

        assert.equal(

            result.status,

            "EXPIRED",

        );

        assert.equal(

            result.remainingSeconds,

            0,

        );
    });

    it("rejects expired sessions", () => {

        assert.equal(

            getSessionExpiryState(

                NOW - 1000,

                NOW,

            ).status,

            "EXPIRED",

        );
    });

    it("rejects missing expiry timestamps", () => {

        assert.equal(

            getSessionExpiryState(

                null,

                NOW,

            ).status,

            "INVALID",

        );
    });

    it("rejects invalid expiry timestamps", () => {

        assert.equal(

            getSessionExpiryState(

                NaN,

                NOW,

            ).status,

            "INVALID",

        );
    });

    it("rejects infinite expiry timestamps", () => {

        assert.equal(

            getSessionExpiryState(

                Infinity,

                NOW,

            ).status,

            "INVALID",

        );
    });

    it("supports custom warning periods", () => {

        assert.equal(

            getSessionExpiryState(

                NOW + 90000,

                NOW,

                120,

            ).status,

            "EXPIRING",

        );
    });

    it("recognizes a successfully renewed session", () => {

        assert.equal(

            getSessionExpiryState(

                NOW + 900000,

                NOW,

            ).status,

            "ACTIVE",

        );
    });
});

// ======================================================
// COUNTDOWN FORMATTING
// ======================================================

describe("Session countdown formatting", () => {

    it("formats sixty seconds", () => {

        assert.equal(

            formatSessionCountdown(60),

            "01:00",

        );
    });

    it("formats thirty seconds", () => {

        assert.equal(

            formatSessionCountdown(30),

            "00:30",

        );
    });

    it("formats single digit seconds", () => {

        assert.equal(

            formatSessionCountdown(5),

            "00:05",

        );
    });

    it("formats an expired session", () => {

        assert.equal(

            formatSessionCountdown(0),

            "00:00",

        );
    });

    it("does not display negative countdowns", () => {

        assert.equal(

            formatSessionCountdown(-10),

            "00:00",

        );
    });
});

