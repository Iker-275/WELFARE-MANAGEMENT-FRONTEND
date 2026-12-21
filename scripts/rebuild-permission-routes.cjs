const fs = require("node:fs");

const path = require("node:path");

const ts = require("typescript");

// ======================================================
// CONFIGURATION
// ======================================================

const filePath = path.resolve(
    "src/routes/AppRoutes.tsx",
);

const original = fs.readFileSync(
    filePath,
    "utf8",
);

const source = ts.createSourceFile(
    filePath,
    original,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
);

if (source.parseDiagnostics.length) {
    throw new Error(
        "AppRoutes.tsx contains invalid TypeScript.",
    );
}

// ======================================================
// PUBLIC ROUTES
// ======================================================

const PUBLIC_PATHS = new Set([
    "/signin",
    "/signup",
    "/verify-otp",
    "/forgot-password",
    "/reset-password",
]);

// ======================================================
// REDUNDANT GUARDS
// ======================================================

const LEGACY_GUARDS = new Set([
    "NotificationAdminGuard",

    "MeetingAdminGuard",

    "MeetingMemberGuard",

    "ElectionAdminGuard",

    "ElectionMemberGuard",

    "DashboardAdminGuard",
]);

// ======================================================
// ROUTE COLLECTION
// ======================================================

const routes = new Map();

const duplicates = [];

function getAttribute(
    node,
    name,
) {
    return node.attributes.properties.find(
        (property) =>
            ts.isJsxAttribute(property) &&
            property.name.getText(source) === name,
    );
}

function collectRoute(node) {
    if (
        node.tagName.getText(source) !== "Route"
    ) {
        return;
    }

    const pathAttribute =
        getAttribute(node, "path");

    const elementAttribute =
        getAttribute(node, "element");

    if (!pathAttribute) {
        return;
    }

    if (
        !pathAttribute.initializer ||
        !ts.isStringLiteral(
            pathAttribute.initializer,
        )
    ) {
        throw new Error(
            "Dynamic route path requires manual review.",
        );
    }

    const routePath =
        pathAttribute.initializer.text;

    if (
        !elementAttribute?.initializer ||
        !ts.isJsxExpression(
            elementAttribute.initializer,
        ) ||
        !elementAttribute.initializer.expression
    ) {
        throw new Error(
            `Missing route element: ${routePath}`,
        );
    }

    const element =
        elementAttribute.initializer
            .expression.getText(source);

    const extraAttributes =
        node.attributes.properties.filter(
            (property) =>
                !ts.isJsxAttribute(property) ||
                ![
                    "path",
                    "element",
                ].includes(
                    property.name.getText(source),
                ),
        );

    if (extraAttributes.length) {
        throw new Error(
            `Additional route attributes require review: ${routePath}`,
        );
    }

    if (routes.has(routePath)) {
        const existing =
            routes.get(routePath);

        if (
            existing.replace(/\s+/g, "") !==
            element.replace(/\s+/g, "")
        ) {
            throw new Error(
                `Conflicting route definitions: ${routePath}`,
            );
        }

        duplicates.push(routePath);

        return;
    }

    routes.set(
        routePath,
        element,
    );
}

function visit(node) {
    if (
        ts.isJsxSelfClosingElement(node) ||
        ts.isJsxOpeningElement(node)
    ) {
        collectRoute(node);
    }

    ts.forEachChild(
        node,
        visit,
    );
}

visit(source);

// ======================================================
// PRESERVE EXISTING IMPORTS
// ======================================================

const imports = source.statements
    .filter(ts.isImportDeclaration)
    .filter(
        (statement) =>
            !LEGACY_GUARDS.has(
                statement.importClause
                    ?.name?.text,
            ),
    )
    .map(
        (statement) =>
            statement.getText(source),
    );

// ======================================================
// SAFETY CHECK
// ======================================================

if (
    routes.size < 100 ||
    !routes.has("/") ||
    !routes.has("/admin/dashboards") ||
    !routes.has("/my-elections") ||
    !routes.has("/my-meetings")
) {
    throw new Error(
        "Unexpected route catalogue. Migration cancelled.",
    );
}

for (const publicPath of PUBLIC_PATHS) {
    if (!routes.has(publicPath)) {
        throw new Error(
            `Missing public route: ${publicPath}`,
        );
    }
}

// ======================================================
// GROUP ROUTES
// ======================================================

const protectedRoutes = [];

const meetingRoutes = [];

const publicRoutes = [];

let notFoundElement = "<NotFound />";

for (
    const [routePath, element]
    of routes
) {
    const route = {
        path: routePath,
        element,
    };

    if (routePath === "*") {
        notFoundElement = element;

        continue;
    }

    if (PUBLIC_PATHS.has(routePath)) {
        publicRoutes.push(route);

        continue;
    }

    if (
        routePath === "/meetings" ||
        routePath.startsWith("/meetings/")
    ) {
        meetingRoutes.push(route);

        continue;
    }

    protectedRoutes.push(route);
}

// ======================================================
// RENDER ROUTES
// ======================================================

function renderRoute(
    route,
    indent,
) {
    const spaces =
        " ".repeat(indent);

    return [
        `${spaces}<Route`,

        `${spaces}    path=${JSON.stringify(route.path)}`,

        `${spaces}    element={${route.element}}`,

        `${spaces}/>`,
    ].join("\n");
}

// ======================================================
// BUILD UPDATED SOURCE
// ======================================================

const updated = [
    ...imports,

    "",

    'import RouteAccessGuard from "../components/auth/RouteAccessGuard";',

    "",

    "// ======================================================",

    "// APPLICATION ROUTES",

    "// ======================================================",

    "",

    "const AppRoutes = () => {",

    "    return (",

    "        <Router>",

    "            <Routes>",

    "",

    "                <Route element={<ProtectedRoute />}>",

    "                    <Route element={<AppLayout />}>",

    "                        <Route element={<RouteAccessGuard />}>",

    "",

    ...protectedRoutes.map(
        (route) =>
            renderRoute(route, 28),
    ),

    "",

    "                            {/* Meeting administration context */}",

    "                            <Route",

    "                                element={",

    "                                    <MeetingProvider>",

    "                                        <Outlet />",

    "                                    </MeetingProvider>",

    "                                }",

    "                            >",

    ...meetingRoutes.map(
        (route) =>
            renderRoute(route, 32),
    ),

    "                            </Route>",

    "",

    "                        </Route>",

    "                    </Route>",

    "                </Route>",

    "",

    "                {/* Public authentication routes */}",

    ...publicRoutes.map(
        (route) =>
            renderRoute(route, 16),
    ),

    "",

    `                <Route path="*" element={${notFoundElement}} />`,

    "",

    "            </Routes>",

    "        </Router>",

    "    );",

    "};",

    "",

    "export default AppRoutes;",

    "",
].join("\n");

// ======================================================
// VALIDATE GENERATED SOURCE
// ======================================================

const generated =
    ts.createSourceFile(
        filePath,
        updated,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX,
    );

if (
    generated.parseDiagnostics.length
) {
    throw new Error(
        "Generated routes contain syntax errors.",
    );
}

// ======================================================
// BACKUP AND WRITE
// ======================================================

const backup =
    `${filePath}.m15-backup`;

if (!fs.existsSync(backup)) {
    fs.writeFileSync(
        backup,
        original,
        "utf8",
    );
}

fs.writeFileSync(
    filePath,
    updated,
    "utf8",
);

console.table({
    uniqueRoutes:
        routes.size,

    protectedRoutes:
        protectedRoutes.length,

    meetingRoutes:
        meetingRoutes.length,

    publicRoutes:
        publicRoutes.length,

    duplicateRoutesRemoved:
        duplicates.length,
});

console.log(
    "Duplicate paths:",
    duplicates,
);

console.log(
    "AppRoutes.tsx rebuilt successfully.",
);

console.log(
    "Backup:",
    backup,
);