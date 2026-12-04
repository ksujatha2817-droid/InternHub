
const express = require("express");
const Database = require("better-sqlite3");
const path = require("node:path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// SQLite database
const db = new Database("internships.db");

// Create table
db.exec(`
CREATE TABLE IF NOT EXISTS internships (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    domain TEXT NOT NULL,
    mode TEXT NOT NULL,
    location TEXT NOT NULL,
    skills TEXT NOT NULL,
    openings INTEGER NOT NULL
)
`);

// Insert sample data automatically
const count = db.prepare(
    "SELECT COUNT(*) AS total FROM internships"
).get().total;

if (count === 0) {
    const insert = db.prepare(`
        INSERT INTO internships
        (title, company, domain, mode, location, skills, openings)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    insert.run("Frontend Developer Intern", "Codomax",
        "Web Development", "Remote", "India",
        "HTML, CSS, JavaScript", 3);

    insert.run("Python Developer Intern", "Tech Solutions",
        "AI and Data Science", "Hybrid", "Chennai",
        "Python, SQL, Machine Learning", 2);

    insert.run("UI/UX Designer Intern", "Creative Studio",
        "Design", "Remote", "India",
        "Figma, UI Design", 1);
}

// Response helpers
function success(res, data, meta = {}) {
    res.json({ status: "success", data, meta });
}

function error(res, status, message) {
    res.status(status).json({
        status: "error",
        message
    });
}

// Input validation
function validate(data, partial = false) {
    const fields = [
        "title", "company", "domain",
        "mode", "location", "skills", "openings"
    ];

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return "Request must contain a JSON object";
    }

    if (Object.keys(data).length === 0) {
        return "Please provide internship details";
    }

    if (Object.keys(data).some(key => !fields.includes(key))) {
        return "Invalid field provided";
    }

    if (!partial && fields.some(key => !(key in data))) {
        return "All fields are required";
    }

    for (const key of ["title", "company", "domain", "location"]) {
        if (key in data &&
            (typeof data[key] !== "string" || !data[key].trim())) {
            return key + " must be a non-empty string";
        }
    }

    if ("mode" in data &&
        !["Remote", "Hybrid", "On-site"].includes(data.mode)) {
        return "Mode must be Remote, Hybrid or On-site";
    }

    if ("skills" in data &&
        (typeof data.skills !== "string" || !data.skills.trim())) {
        return "Skills must be a non-empty string";
    }

    if ("openings" in data &&
        (!Number.isInteger(data.openings) || data.openings < 1)) {
        return "Openings must be a positive integer";
    }

    return null;
}

// Format database record
function format(record) {
    return {
        ...record,
        skills: record.skills.split(",").map(s => s.trim())
    };
}

// HOME
app.get("/", (req, res) => {
    success(res, {
        message: "Welcome to Internship Records API",
        endpoints: [
            "GET /api/internships",
            "GET /api/internships/:id",
            "POST /api/internships",
            "PUT /api/internships/:id",
            "DELETE /api/internships/:id"
        ]
    });
});

// GET ALL + SEARCH + PAGINATION
app.get("/api/internships", (req, res) => {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 5);

    if (!Number.isInteger(page) || page < 1 ||
        !Number.isInteger(limit) || limit < 1 || limit > 100) {
        return error(res, 400, "Invalid page or limit");
    }

    let sql = "SELECT * FROM internships WHERE 1=1";
    const params = [];

    if (req.query.search) {
        sql += " AND (title LIKE ? OR company LIKE ? OR domain LIKE ? OR skills LIKE ?)";
        const search = `%${req.query.search}%`;
        params.push(search, search, search, search);
    }

    if (req.query.domain) {
        sql += " AND domain = ?";
        params.push(req.query.domain);
    }

    if (req.query.mode) {
        sql += " AND mode = ?";
        params.push(req.query.mode);
    }

    const total = db.prepare(
        sql.replace("SELECT *", "SELECT COUNT(*) AS total")
    ).get(...params).total;

    sql += " ORDER BY id LIMIT ? OFFSET ?";
    params.push(limit, (page - 1) * limit);

    const records = db.prepare(sql).all(...params).map(format);

    success(res, records, {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        domains: db.prepare(
            "SELECT DISTINCT domain FROM internships ORDER BY domain COLLATE NOCASE"
        ).all().map(record => record.domain)
    });
});

// GET BY ID
app.get("/api/internships/:id", (req, res) => {
    const record = db.prepare(
        "SELECT * FROM internships WHERE id = ?"
    ).get(req.params.id);

    if (!record) {
        return error(res, 404, "Internship not found");
    }

    success(res, format(record));
});

// CREATE
app.post("/api/internships", (req, res) => {
    const message = validate(req.body);

    if (message) return error(res, 400, message);

    try {
        const result = db.prepare(`
            INSERT INTO internships
            (title, company, domain, mode, location, skills, openings)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
            req.body.title.trim(),
            req.body.company.trim(),
            req.body.domain.trim(),
            req.body.mode,
            req.body.location.trim(),
            req.body.skills.trim(),
            req.body.openings
        );

        const record = db.prepare(
            "SELECT * FROM internships WHERE id = ?"
        ).get(result.lastInsertRowid);

        res.status(201);
        success(res, format(record));

    } catch (err) {
        error(res, 500, "Unable to create internship");
    }
});

// UPDATE
app.put("/api/internships/:id", (req, res) => {
    const existing = db.prepare(
        "SELECT * FROM internships WHERE id = ?"
    ).get(req.params.id);

    if (!existing) return error(res, 404, "Internship not found");

    const message = validate(req.body, true);
    if (message) return error(res, 400, message);

    const updated = {
        title: req.body.title ?? existing.title,
        company: req.body.company ?? existing.company,
        domain: req.body.domain ?? existing.domain,
        mode: req.body.mode ?? existing.mode,
        location: req.body.location ?? existing.location,
        skills: req.body.skills ?? existing.skills,
        openings: req.body.openings ?? existing.openings
    };
    const finalMessage = validate(updated);

    if (finalMessage) return error(res, 400, finalMessage);

    db.prepare(`
        UPDATE internships SET
        title = ?, company = ?, domain = ?,
        mode = ?, location = ?, skills = ?, openings = ?
        WHERE id = ?
    `).run(
        updated.title,
        updated.company,
        updated.domain,
        updated.mode,
        updated.location,
        updated.skills,
        updated.openings,
        req.params.id
    );

    const record = db.prepare(
        "SELECT * FROM internships WHERE id = ?"
    ).get(req.params.id);

    success(res, format(record));
});

// DELETE
app.delete("/api/internships/:id", (req, res) => {
    const result = db.prepare(
        "DELETE FROM internships WHERE id = ?"
    ).run(req.params.id);

    if (result.changes === 0) {
        return error(res, 404, "Internship not found");
    }

    success(res, {
        message: "Internship deleted successfully"
    });
});

// Handle invalid JSON
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400) {
        return error(res, 400, "Invalid JSON format");
    }

    error(res, 500, "Internal server error");
});

// START SERVER
app.listen(PORT, "127.0.0.1", () => {
    console.log("--------------------------------");
    console.log("Internship API Started!");
    console.log(`http://localhost:${PORT}`);
    console.log("--------------------------------");
});
