# ERP Backend: Node.js + Express + MySQL + bcrypt (Beginner Reference)

This file explains everything we did to build a **login system with bcrypt** and to **split the API into separate files**. Use it as a reference for any new Node.js project.

---

## Table of contents

1. [What we built](#1-what-we-built)
2. [Abbreviations dictionary](#2-abbreviations-dictionary)
3. [Folder structure](#3-folder-structure)
4. [How the files are connected](#4-how-the-files-are-connected)
5. [The code, file by file](#5-the-code-file-by-file)
6. [bcrypt explained simply](#6-bcrypt-explained-simply)
7. [Terminal commands we used](#7-terminal-commands-we-used)
8. [Every error we faced and how we fixed it](#8-every-error-we-faced-and-how-we-fixed-it)
9. [How to test with Thunder Client](#9-how-to-test-with-thunder-client)
10. [Git and security notes](#10-git-and-security-notes)
11. [Checklist for a NEW project](#11-checklist-for-a-new-project)
12. [Test yourself](#12-test-yourself)
13. [What to learn next](#13-what-to-learn-next)

---

## 1. What we built

- A **REST API** that runs on `http://localhost:9000`.
- Routes split into separate files: `auth`, `customer`, `employee`, `manager`.
- **Register**: saves an employee's password as a **hash** (scrambled text), never as plain text.
- **Login**: checks the typed password against the saved hash.
- Database: MySQL database `erp`, table `system_account`.

Tables in the `erp` database:
`customer`, `department`, `employee`, `order_item`, `orders`, `payment`, `product`, `system_account`.

The `system_account` table:

| Column | Type | Meaning |
|---|---|---|
| `account_id` | int, PRI, auto_increment | unique id of the account |
| `employee_id` | int, UNI | which employee owns it (one account per employee) |
| `password_hash` | varchar(100) | the bcrypt hash (60 characters long) |
| `role` | enum('admin','manager','staff'), default `staff` | what the person is allowed to do |
| `is_active` | tinyint, default 1 | 1 = active, 0 = disabled |
| `created_at` | datetime | filled automatically |

Important: **there is no `manager` table.** A manager is an account whose `role = 'manager'`.

---

## 2. Abbreviations dictionary

| Abbreviation | Full name | Simple meaning |
|---|---|---|
| **API** | Application Programming Interface | A set of URLs your app offers so other programs can talk to it |
| **REST** | Representational State Transfer | A common style for building APIs using URLs + HTTP methods |
| **CRUD** | Create, Read, Update, Delete | The 4 basic actions on data (POST, GET, PUT, DELETE) |
| **HTTP** | HyperText Transfer Protocol | The language browsers and apps use to talk to servers |
| **URL** | Uniform Resource Locator | The address, like `http://localhost:9000/auth/login` |
| **JSON** | JavaScript Object Notation | Text format for data: `{ "name": "Rita" }` |
| **npm** | Node Package Manager | The tool that installs libraries (`npm install express`) |
| **Node.js** | (a name, not an abbreviation) | Lets you run JavaScript outside the browser |
| **env** | environment | Settings that depend on the machine (passwords, ports) |
| **`.env`** | environment file | A file that stores secrets like DB password |
| **DB** | Database | Where data is stored (MySQL) |
| **SQL** | Structured Query Language | The language to talk to the database |
| **PK / PRI** | Primary Key | The unique id of a row |
| **FK** | Foreign Key | A column that points to a row in another table |
| **UNI** | Unique | No two rows can have the same value |
| **req** | request | What the client sends to your server |
| **res** | response | What your server sends back |
| **CJS** | CommonJS | The `require(...)` / `module.exports` style (what we used) |
| **ESM** | ES Modules | The `import ... from ...` style (different style, do not mix) |
| **PID** | Process ID | The number Windows gives to every running program |
| **PS** | PowerShell | The terminal you use in VS Code on Windows (`PS D:\...>`) |
| **VS Code** | Visual Studio Code | Your code editor |
| **IPv6 / `[::]`** | Internet Protocol version 6 | A way of writing the "all addresses" network address |
| **TCP** | Transmission Control Protocol | The connection type used by web servers |
| **JWT** | JSON Web Token | A "ticket" given after login to prove who you are (next step) |
| **RBAC** | Role-Based Access Control | Giving permissions by role (admin / manager / staff) |
| **OTP** | One-Time Password | A code sent by SMS that works once |
| **ERP** | Enterprise Resource Planning | A system that manages a business (customers, orders, employees) |
| **`$2b$10$`** | bcrypt prefix | `2b` = bcrypt version, `10` = salt rounds |

### HTTP status codes we saw

| Code | Meaning |
|---|---|
| **200 OK** | Success |
| **401 Unauthorized** | Wrong login details |
| **404 Not Found** | That URL does not exist on the server |
| **500 Internal Server Error** | Something failed inside the server or database |

---

## 3. Folder structure

```
ERP system/                 <- the root folder. Run every command from HERE
├── .env                    <- secrets (DB password). NEVER upload to GitHub
├── .gitignore              <- tells git which files to ignore
├── package.json            <- list of your libraries (created by npm)
├── package-lock.json       <- exact versions of libraries (created by npm)
├── node_modules/           <- downloaded libraries. NEVER edit, NEVER upload
├── index.js                <- the main file: starts the server
├── db.js                   <- the database connection (written once)
└── routes/                 <- one file per group of APIs
    ├── auth.js             <- register + login
    ├── customer.js         <- customer CRUD
    ├── employee.js         <- employee APIs
    └── manager.js          <- manager APIs
```

Why split? When everything is in one file it becomes huge and confusing. With separate files, each file has **one job**.

---

## 4. How the files are connected

There are only **3 connections**. Understand these and you understand the whole project.

### Connection 1: `.env` -> `db.js`
`db.js` calls `require("dotenv").config()`, which reads `.env` and puts the values in `process.env`.

### Connection 2: `db.js` -> every route file
`db.js` ends with `module.exports = db;` (it **exports** the connection).
A route file does `const db = require("../db");` (it **imports** it).
`../` means "go up one folder", because `routes/` is inside the root.

### Connection 3: route files -> `index.js`
Each route file ends with `module.exports = router;`.
`index.js` does `app.use("/auth", require("./routes/auth"));`, which means:
"every URL starting with `/auth` goes to the router in `routes/auth.js`."

### Picture of one request

```
Thunder Client
   POST http://localhost:9000/auth/register
        |
        v
index.js          app.use("/auth", ...)       <- sees "/auth", sends it to auth.js
        |
        v
routes/auth.js    router.post("/register")    <- "/auth" + "/register" = full URL
        |
        |-- bcrypt.hash(password)             <- scrambles the password
        |
        v
db.js  ->  MySQL (database erp, table system_account)
        |
        v
res.json({ message: "Account created" })      <- answer goes back to Thunder Client
```

### The key rule

> Inside a route file you write `router.get("/")`, not `app.get("/customer")`.
> The word `/customer` is added by `index.js` in `app.use("/customer", ...)`.

| In `index.js` | In route file | Full URL |
|---|---|---|
| `app.use("/auth", ...)` | `router.post("/register")` | `POST /auth/register` |
| `app.use("/auth", ...)` | `router.post("/login")` | `POST /auth/login` |
| `app.use("/customer", ...)` | `router.get("/")` | `GET /customer` |
| `app.use("/customer", ...)` | `router.get("/:id")` | `GET /customer/5` |

`:id` is a **parameter**. Whatever is typed in that place of the URL becomes `req.params.id`.

---

## 5. The code, file by file

### `.env`
No spaces around `=`, no quotes. Use your own values.
```
PORT=9000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=erp
```

### `.gitignore`
```
node_modules
.env
```

### `db.js`
```js
require("dotenv").config();                 // read the .env file
const mysql = require("mysql2/promise");    // library that talks to MySQL

const db = mysql.createPool({               // a pool = ready-to-use connections
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

module.exports = db;                        // share it with other files
```

### `index.js`
```js
const express = require("express");

const app = express();
app.use(express.json());                    // lets the server read JSON bodies (req.body)

app.use("/auth", require("./routes/auth"));
app.use("/customer", require("./routes/customer"));
app.use("/employee", require("./routes/employee"));
app.use("/manager", require("./routes/manager"));

app.listen(9000, () => console.log("Server running on http://localhost:9000"));
```
`index.js` only does 3 things: create the app, plug in the routes, start listening.
`app.listen` must exist **only here**, never in a route file.

### `routes/auth.js`
```js
const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const db = require("../db");

const saltRounds = 10;

// POST /auth/register
router.post("/register", async (req, res) => {
  try {
    const employee_id = req.body.employee_id;
    const password = req.body.password;

    // turn the plain password into a hash
    const hash = await bcrypt.hash(password, saltRounds);

    // save the hash, not the password
    await db.query(
      "INSERT INTO system_account (employee_id, password_hash) VALUES (?, ?)",
      [employee_id, hash]
    );

    res.json({ message: "Account created" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /auth/login
router.post("/login", async (req, res) => {
  try {
    const employee_id = req.body.employee_id;
    const password = req.body.password;

    // 1) find the account
    const [rows] = await db.query(
      "SELECT * FROM system_account WHERE employee_id = ?",
      [employee_id]
    );

    // 2) no account found
    if (rows.length === 0) {
      return res.status(401).json({ message: "Wrong employee id or password" });
    }

    // 3) compare the typed password with the saved hash
    const isMatch = await bcrypt.compare(password, rows[0].password_hash);

    // 4) wrong password
    if (!isMatch) {
      return res.status(401).json({ message: "Wrong employee id or password" });
    }

    // 5) correct
    res.json({ message: "Login successful", role: rows[0].role });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
```

### Every route file has the same 3 parts

```js
const express = require("express");      // PART 1: top
const router = express.Router();
const db = require("../db");

router.get("/", async (req, res) => {   // PART 2: your routes
  // code here
});

module.exports = router;                 // PART 3: the LAST line (never forget)
```

### `routes/customer.js`
Same 3 parts, with the 5 CRUD routes:

| Action | Code | Full URL |
|---|---|---|
| Get all | `router.get("/", ...)` | `GET /customer` |
| Get one | `router.get("/:id", ...)` | `GET /customer/5` |
| Add | `router.post("/", ...)` | `POST /customer` |
| Update | `router.put("/:id", ...)` | `PUT /customer/5` |
| Delete | `router.delete("/:id", ...)` | `DELETE /customer/5` |

### `routes/manager.js`
Because there is no `manager` table, it reads managers from `system_account`:
```js
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT account_id, employee_id, role, is_active FROM system_account WHERE role = 'manager'"
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```
It never selects `password_hash`, so the hash is never sent to the client.

### Two important words in the code

- **`?` placeholders** (`WHERE id = ?`, `[req.params.id]`): the values are sent separately from the SQL. This blocks **SQL injection** (an attack where someone types SQL code into a form). Always use `?`, never glue values into the SQL text.
- **`async` / `await`**: database and bcrypt work takes time. `await` says "wait for the result before moving on". `await` is only allowed **inside** an `async` function (this caused one of our errors).

---

## 6. bcrypt explained simply

**Problem:** if you save `123456` in the database and someone steals the database, they see every password.

**Solution:** save a **hash**. A hash is scrambled text that **cannot be turned back** into the password.

```
123456  --bcrypt.hash-->  $2b$10$D6OTGQuoQThy10a.Rm1H5ul.1Jpv07...
```

### Parts of a bcrypt hash

```
$2b$10$D6OTGQuoQThy10a.Rm1H5u l.1Jpv07MmLBktzY5p0mmpnnsZmJ4rW
 |  |  |_________________|    |_____________________________|
 |  |      the SALT                  the scrambled password
 |  |      (22 characters)           (31 characters)
 |  '-- salt rounds (10)
 '----- bcrypt version
```
Total length is 60 characters, so `varchar(100)` is enough.

### Salt

A random value mixed into the password before hashing. Two managers with the same password `123456` get **different** hashes, because each has a different salt.

### Salt rounds (the number `10`)

- It is **not** seconds. It means the hashing work is repeated 2^10 = 1024 times (about 50 to 100 milliseconds).
- Each +1 doubles the time. It is slow on purpose, so a hacker cannot test millions of guesses quickly.

### The 2 functions you need

| Function | Used when | Returns |
|---|---|---|
| `bcrypt.hash(password, saltRounds)` | Register | the hash (you save it) |
| `bcrypt.compare(typedPassword, savedHash)` | Login | `true` or `false` |

`compare` reads the salt **from inside the saved hash**, so you do not store the salt in a separate column. The salt is created **once**, at register time.

### Why the same error message for "wrong id" and "wrong password"?

If you said "no such employee" for one and "wrong password" for the other, a hacker could discover which employee ids exist. One message for both gives them nothing.

---

## 7. Terminal commands we used

All commands are run in the **VS Code terminal (PowerShell)**, inside the `ERP system` folder.

### Install libraries (npm)

```bash
npm install express mysql2 dotenv bcrypt
```
- `npm` = Node Package Manager
- `install` = download the libraries into `node_modules/` and write them in `package.json`
- `express` = the web framework
- `mysql2` = connects Node to MySQL
- `dotenv` = reads the `.env` file
- `bcrypt` = hashes passwords

If `bcrypt` fails to install, use `npm install bcryptjs` and write `require("bcryptjs")` (same functions).

### Run the server

```bash
node index.js
```
- `node` = run a JavaScript file
- Leave this terminal **open**. If you close it or press `Ctrl + C`, the server stops.
- You must restart it (`Ctrl + C`, then `node index.js`) after changing the code.

### Look inside files (PowerShell)

```powershell
Get-Content routes\customer.js
```
`Get-Content` = print what is inside a file.

```powershell
Get-Content routes\customer.js | Select-Object -Last 3
```
`|` (pipe) = send the output to the next command. `Select-Object -Last 3` = keep only the last 3 lines.

```powershell
Get-ChildItem routes | ForEach-Object { "$($_.Name): $((Get-Content $_.FullName).Count) lines" }
```
Lists every file in `routes` with its number of lines. A file with `0 lines` is empty.

### Find and stop a program using port 9000

```powershell
netstat -ano | findstr :9000
```
- `netstat` = show network connections
- `-a` = all, `-n` = show numbers, `-o` = show the owner PID
- `findstr :9000` = keep only the lines containing `:9000`

Read the line that says `LISTENING`. The **last number** is the PID:
```
TCP    [::]:9000    [::]:0    LISTENING    8436
                                           ^^^^ this is the PID
```

```powershell
taskkill /PID 8436 /F
```
- `taskkill` = close a program
- `/PID 8436` = which program (use YOUR number, not an example one)
- `/F` = force

### Git commands

```bash
git status                      # show what changed
git rm -r --cached node_modules # stop git from tracking node_modules (files stay on your PC)
git rm --cached .env            # stop git from tracking .env (file stays on your PC)
git add .                       # prepare all changes for a commit
git commit -m "message"         # save a snapshot with a message
git push                        # upload to GitHub
```
- `rm` = remove, `-r` = recursive (the folder and everything in it), `--cached` = only from git, not from your disk
- The `.` in `git add .` means "everything in this folder"

### For a brand new project (we did not need these today, but you will)

```bash
npm init -y        # create package.json (-y = say yes to all questions)
```

---

## 8. Every error we faced and how we fixed it

### Error 1: bcrypt code at the top of the file

**What happened:** the example code (`await bcrypt.hash(req.body.password...)`) was pasted at the top of the file, outside any route.

**Why it fails:** `req` (the request) only exists **inside a route**, when someone sends a request. At the top of the file nobody has sent anything yet. Also `await` only works inside an `async` function.

**Fix:** put bcrypt code **inside** `router.post("/register", async (req, res) => { ... })`.

> Rule: any line with `await`, `req`, or `res` must be inside a route.

### Error 2: `ReferenceError: isMatch is not defined`

```
D:\...\routes\auth.js:74
if (!isMatch) {
^
ReferenceError: isMatch is not defined
```
**Why:** leftover lines from the old example stayed at the bottom of the file, outside the routes. `isMatch` only exists inside the login route. Read the error: it tells you the **file and line number** (`auth.js:74`).

**Fix:** delete the loose `if (!isMatch) { ... }` block.

### Error 3: `TypeError: argument handler must be a function`

```
TypeError: argument handler must be a function
    at ... index.js:7:5
```
**What it means:** `app.use("/customer", something)` needs a **router**, but `something` was not a router. The line number points to the problem: `index.js:7` was the customer line, `index.js:8` the employee line.

**Why it happened (3 times, 3 reasons):**
1. `customer.js` still contained the **old** code (`app.get`, `app.listen`) and had no `module.exports = router;`
2. `employee.js` was **empty**
3. `manager.js` was **empty**

A file with no `module.exports` exports an empty object `{}`, and `app.use` rejects it.

**How we found it:** `Get-Content routes\customer.js | Select-Object -Last 3` showed the wrong last lines, and `Get-ChildItem ...Count` showed which files had `0 lines`.

**Fix:** put the router code in each file, end it with `module.exports = router;`, and press **Ctrl + S**. (A white dot on the tab instead of an X means the file is not saved, and Node sees the old/empty version.)

### Error 4: `nodex : The term 'nodex' is not recognized`

A typo. The command is `node`, not `nodex`. Read what PowerShell says: "not recognized" means the command name does not exist.

### Error 5: `.env` loaded 0 variables

```
injected env (0) from .env
```
**Why:** `.env` was inside the `Backend` folder, but we ran `node index.js` from `ERP system`. dotenv only looks in the folder where you run the command.

**Fix:** move `.env` to the root (next to `index.js`). Result: `injected env (8)`.

**About the second `injected env (0)` line:** two files call `dotenv.config()`. The second one finds nothing. It is harmless. Keep `dotenv` only in `db.js` when you clean up.

### Error 6: Thunder Client was sending the wrong request

The request was still the default `GET https://www.thunderclient.com/welcome`. For register you need **POST**, URL `http://localhost:9000/auth/register`, and a JSON body.

### Error 7: `taskkill ... ERROR: The process "1234" not found`

I wrote `1234` and `18456` as **examples**. You must use the real PID from your own `netstat` output (it was `8436`).

### Error 8: `404 Not Found: Cannot POST /auth/register`

```
Cannot POST /auth/register
```
**What it means:** the server received the request but has no route with that URL.

**Why:** an **old server was still running on port 9000** and answered instead of the new one (it did not have the `/auth` routes). The `index.js` file was correct.

**Fix:** find the PID with `netstat -ano | findstr :9000`, stop it with `taskkill /PID 8436 /F`, then start again with `node index.js`.

> Lesson: after changing code, always restart the server. Only one server can use a port at a time.

### Error 9: `Connection was refused by the server`

After we killed the old server, nothing was running yet. "Connection refused" = nobody is listening on that port. **Fix:** run `node index.js` and keep the terminal open.

### Error 10: `500 ... a foreign key constraint fails`

```
Cannot add or update a child row: a foreign key constraint fails
(`erp`.`system_account`, CONSTRAINT `fk_account_employee`
FOREIGN KEY (`employee_id`) REFERENCES `employee` (`employee_id`) ...
```
**What it means:** `system_account.employee_id` is a foreign key to `employee.employee_id`. We tried to create an account for `employee_id = 1`, but **no employee with id 1 exists**.

**Fix:** run `SELECT employee_id FROM employee;` in Workbench and use an id that exists (we used `3`). Result: `Account created`, and the table showed a hash starting with `$2b$10$`.

> This error actually proved the code worked: bcrypt hashed, the route ran, and MySQL protected the data.

### Error 11: no `manager` table

`SELECT * FROM manager` fails because the table does not exist (`SHOW TABLES;` showed it). Managers are accounts with `role = 'manager'` in `system_account`.

### Problem 12: 100+ changes in Source Control

`node_modules` (thousands of files) was tracked by git. Adding it to `.gitignore` is not enough for files git already tracks. Fix: `git rm -r --cached node_modules`, then `git add .` and commit.

### Problem 13: `.env` tracked by git

The `M` (modified) next to `.env` meant git was tracking it, and `Backend/.env` was already in the pushed history. Anything that was ever pushed must be treated as **leaked**: change the MySQL password and generate new API keys. (Also never share screenshots that show `.env` contents.)

---

## 9. How to test with Thunder Client

Thunder Client is a VS Code extension that sends requests to your API (it replaces the browser for POST/PUT/DELETE).

**Always check 3 things:** the **method**, the **URL**, and the **Body**.

### Register
- Method: **POST**
- URL: `http://localhost:9000/auth/register`
- Body tab -> **JSON**:
```json
{ "employee_id": 3, "password": "123456" }
```
- Expected: `{ "message": "Account created" }`

### Check the hash in MySQL Workbench
```sql
SELECT * FROM system_account;
```
`password_hash` must start with `$2b$`.

### Login (correct password)
- POST `http://localhost:9000/auth/login`, same body
- Expected: `{ "message": "Login successful", "role": "staff" }`

### Login (wrong password)
- Body: `{ "employee_id": 3, "password": "wrong" }`
- Expected: status **401**, `Wrong employee id or password`

### Register the same employee twice
- Expected: an error (`Duplicate entry`), because `employee_id` is UNIQUE.

### Other tests
- `GET http://localhost:9000/customer`
- `GET http://localhost:9000/employee`
- `GET http://localhost:9000/manager`

### How to read an error message

1. Read the **first line** of the error (`ReferenceError`, `TypeError`, ...).
2. Find the **file and line number** (`auth.js:74`). Open that exact line.
3. Look for the word **"not defined"**, **"not a function"**, **"Cannot find module"**, **"foreign key"**, **"Access denied"**. Each points to a different cause:

| Message contains | Usually means |
|---|---|
| `Cannot find module 'x'` | run `npm install x`, or the file path/name is wrong |
| `x is not defined` | the variable is used outside where it was created |
| `handler must be a function` | a route file does not export a router |
| `Cannot POST /url` | the server has no route with that method + URL (old server? wrong URL?) |
| `Access denied for user` | wrong `DB_PASSWORD` or `DB_USER` in `.env` |
| `foreign key constraint fails` | the id you reference does not exist in the other table |
| `Duplicate entry` | the value must be unique and already exists |
| `Unknown column` / `doesn't exist` | wrong column or table name |
| `EADDRINUSE` | the port is already used by another program |
| `Connection refused` | the server is not running |

---

## 10. Git and security notes

1. **`.env` and `node_modules` must always be in `.gitignore`.**
2. `.gitignore` only works for files git has **never** tracked. For tracked files use `git rm --cached`.
3. If a secret was pushed to GitHub, change it (rotate it). Deleting the file later does not remove it from history.
4. Never return `password_hash` in an API response.
5. Never let the client choose its own `role` when registering (otherwise anyone can make themselves `admin`). `role` defaults to `staff`.
6. Do not use `root` as the DB user for a deployed app. Create a separate MySQL user.
7. Never open MySQL port 3306 to the internet.
8. Use `?` placeholders in every SQL query.

**Current limitation:** login only checks the password. The routes `/customer`, `/employee`, `/manager` are still open to anyone who knows the URL. Fixing that is the next step (JWT + middleware).

---

## 11. Checklist for a NEW project

```
1. Create the project folder and open it in VS Code
2. Open the terminal in that folder
3. npm init -y
4. npm install express mysql2 dotenv bcrypt
5. Create .gitignore  (node_modules and .env)
6. Create .env        (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME)  <- in the ROOT folder
7. Create db.js       (connection pool + module.exports = db)
8. Create routes/     (one file per resource, each ending with module.exports = router)
9. Create index.js    (express.json(), app.use("/name", require("./routes/name")), app.listen)
10. node index.js
11. Test every route in Thunder Client
12. git add . / git commit -m "message" / git push
```

Remember the 3 connections:
`.env -> db.js`, `db.js -> routes/*.js`, `routes/*.js -> index.js`.

---

## 12. Test yourself

Answer without looking, then check the sections above.

1. Why do we save a hash instead of the password?
2. Why can't a hash be turned back into the password?
3. What does the number `10` in `saltRounds` mean? (Is it seconds?)
4. Two managers use the same password. Are their hashes the same? Why?
5. Where is the salt stored?
6. What does `bcrypt.compare` return?
7. Why must `await` and `req` be inside a route?
8. What is the difference between `app.get(...)` and `router.get(...)`?
9. If `index.js` has `app.use("/customer", ...)` and `customer.js` has `router.get("/:id")`, what is the full URL?
10. What happens if a route file has no `module.exports = router;`?
11. Why does `.env` need to be in the same folder where you run `node index.js`?
12. Why do we return the same message for "wrong id" and "wrong password"?
13. What does `Cannot POST /auth/register` mean, and what was the cause for us?
14. What does a foreign key error tell you?
15. Why is the `role` not read from the register request body?

**Practice exercise:** build `routes/department.js` with `GET /department` and `GET /department/:id`, plug it in `index.js`, and test it. If it works without help, you understood the structure.

---

## 13. What to learn next

1. **JWT (JSON Web Token):** after login, send a token; the client sends it back on each request.
2. **Auth middleware:** a function that checks the token before the route runs, to protect `/customer`, `/employee`, `/manager`.
3. **Role check (RBAC):** allow only `manager` or `admin` for certain routes.
4. **Input validation:** check that `employee_id` and `password` exist and are long enough before using them.
5. **Controllers folder:** move the function bodies out of the route files when they get big.
6. **React login form** connected to `/auth/login`.
