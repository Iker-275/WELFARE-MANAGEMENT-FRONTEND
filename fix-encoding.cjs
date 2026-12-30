const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve("src");
const APPLY = process.argv.includes("--apply");

const EXTENSIONS = new Set([
    ".ts",
    ".tsx",
    ".js",
    ".jsx",
]);

const decoder = new TextDecoder("windows-1252");

// ======================================================
// SUPPORTED CHARACTERS
// ======================================================

const characters = [
    "\u2014", // Em dash
    "\u2013", // En dash
    "\u2190", // Left arrow
    "\u2192", // Right arrow
    "\u2191", // Up arrow
    "\u2193", // Down arrow
    "\u2018", // Left single quote
    "\u2019", // Right single quote
    "\u201C", // Left double quote
    "\u201D", // Right double quote
    "\u2022", // Bullet
    "\u2026", // Ellipsis
    "\u00B7", // Middle dot
    "\u00A0", // Non-breaking space
    "\u2713", // Check mark
    "\u2714", // Heavy check mark
    "\u2715", // Multiplication X
    "\u2716", // Heavy multiplication X
    "\u00D7", // Multiplication sign
    "\u2264", // Less than or equal
    "\u2265", // Greater than or equal
    "\u26A0", // Warning sign
];

// ======================================================
// GENERATE KNOWN CORRUPTED VARIANTS
// ======================================================

const replacements = new Map();

for (const character of characters) {
    let variants = new Set([character]);

    for (let depth = 0; depth < 3; depth++) {
        const next = new Set();

        for (const variant of variants) {
            const bytes = Buffer.from(
                variant,
                "utf8",
            );

            const corruptedVariants = [
                decoder.decode(bytes),
                bytes.toString("latin1"),
            ];

            for (const corrupted of corruptedVariants) {
                if (corrupted !== character) {
                    replacements.set(
                        corrupted,
                        character,
                    );

                    next.add(corrupted);
                }
            }
        }

        variants = next;
    }
}

const orderedReplacements = [
    ...replacements.entries(),
].sort(
    (a, b) => b[0].length - a[0].length,
);

// ======================================================
// STATISTICS
// ======================================================

let scannedFiles = 0;
let affectedFiles = 0;
let totalReplacements = 0;

// ======================================================
// PROCESS FILE
// ======================================================

function processFile(filePath) {
    scannedFiles++;

    const original = fs.readFileSync(
        filePath,
        "utf8",
    );

    let updated = original;
    let replacementCount = 0;

    for (const [corrupted, correct] of orderedReplacements) {
        const parts = updated.split(corrupted);

        const count = parts.length - 1;

        if (count > 0) {
            updated = parts.join(correct);

            replacementCount += count;
        }
    }

    if (updated === original) {
        return;
    }

    affectedFiles++;

    totalReplacements += replacementCount;

    if (APPLY) {
        fs.writeFileSync(
            filePath,
            updated,
            "utf8",
        );
    }

    console.log(
        `${APPLY ? "FIXED" : "FOUND"}: ` +
        `${path.relative(process.cwd(), filePath)} ` +
        `(${replacementCount} replacements)`,
    );
}

// ======================================================
// SCAN DIRECTORY
// ======================================================

function scanDirectory(directory) {
    const entries = fs.readdirSync(
        directory,
        {
            withFileTypes: true,
        },
    );

    for (const entry of entries) {
        const fullPath = path.join(
            directory,
            entry.name,
        );

        if (entry.isDirectory()) {
            scanDirectory(fullPath);

            continue;
        }

        if (
            entry.isFile() &&
            EXTENSIONS.has(
                path.extname(entry.name),
            )
        ) {
            processFile(fullPath);
        }
    }
}

// ======================================================
// EXECUTION
// ======================================================

if (!fs.existsSync(ROOT)) {
    console.error(
        "Source directory not found.",
    );

    process.exit(1);
}

console.log(
    APPLY
        ? "\nApplying encoding corrections...\n"
        : "\nPreviewing encoding corrections...\n",
);

scanDirectory(ROOT);

console.log("\n======================================");

console.log(
    `Mode: ${APPLY ? "APPLY" : "PREVIEW"}`,
);

console.log(
    `Files scanned: ${scannedFiles}`,
);

console.log(
    `Affected files: ${affectedFiles}`,
);

console.log(
    `Character replacements: ${totalReplacements}`,
);

console.log("======================================");

if (!APPLY) {
    console.log(
        "\nRun node fix-encoding.cjs --apply to save corrections.",
    );
}