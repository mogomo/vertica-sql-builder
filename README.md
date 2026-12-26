# Vertica SQL Builder

**Click the parts of a Vertica statement and copy the ready SQL: all the statements of Vertica 26.3, in one HTML file.**

![A SELECT statement with JOIN, WHERE, GROUP BY, ORDER BY and LIMIT, built by clicking its parts in the menu on the left](docs/screenshots/builder.png)

*A `SELECT` built by clicking its parts. The orange boxes are the names that you type over.*

Author: **Moshe Goldberg** · License: [MIT](LICENSE) · Article: [BLOG.md](BLOG.md)

**This is a draft demo, not an official document.** Check the
[official Vertica 26.3 docs](https://docs.rocketsoftware.com/r/vertica_26.3/en-us/index.html) before you use the SQL.

## Watch the video

[![The title page of the video: The Missing Piece, and a city at night where drone 17 has no signal](docs/screenshots/video.jpg)](https://youtu.be/bJHhfZ930H4)

**[One Drone Is Missing. Can SQL Find It First?](https://youtu.be/bJHhfZ930H4)** (YouTube, 4 minutes). A drone disappears at
night, and its last position is hidden in a file with billions of rows. The video builds the `COPY` statement with the SQL
Builder, piece by piece, and finds the drone with one question in SQL. The city, the drones and the data are invented.

---

## Contents

1. [Why it exists](#why-it-exists)
2. [What it does](#what-it-does)
3. [Use cases](#use-cases)
4. [Start](#start)
5. [How it works](#how-it-works)
6. [Notes and limits](#notes-and-limits)
7. [License and disclaimer](#license)

---

## Why it exists

We learn in small pieces, like a puzzle. Later, at work, we put the pieces together again, and often one or two are missing.
Then we go to the documentation to find them.

![Three steps: a SQL statement with one missing piece, the documentation with that piece, and the complete statement](docs/blog/puzzle.png)

But finding a piece is not the goal. **The goal is to build.** So this demo puts all the pieces in front of you. You click the
ones you need, and each one goes to the right place.

The full story is in [BLOG.md](BLOG.md).

## What it does

- **All the statements.** The menu has 346 names: all 243 SQL statements of the 26.3 documentation, and the functions and
  system tables for stored procedures, projections, Database Designer, resource pools, and users and roles.
- **Click to build.** Click a part to add it, and click again to remove it. If two parts cannot be used
  together, the page removes one and tells you why.
- **Add one more with +.** A small + on a frame adds one more column, table, condition, row or privilege. The small − removes it.
- **A SELECT inside a statement.** Put a `SELECT` after `FROM`, `JOIN`, `IN` or `EXISTS`, or inside `CREATE VIEW`, `INSERT`,
  `EXPORT` and others. Click a `SELECT`, and the menu shows its parts.
- **Short explanations.** Each part has one, in simple English. They are closed until you open them.
- **Examples.** The **Examples** tab has 604 short examples, at least one for each name. Each one has a **Copy** button, and
  the small sample tables that they use are on the same tab.
- **Performance tips.** Every one of the 346 names has at least one tip: what it does to speed, memory, disk space or the
  catalog. More tips come with the parts you choose. Some open one of 13 pictures, for example "Few or many different values".
- **Search.** Type parts of a name: `cre tab` finds `CREATE TABLE`, and `dbd` finds Database Designer.

## Use cases

| Who | What it gives them |
|---|---|
| New Vertica users | See which parts a statement has, and what each part is for |
| Database administrators | Build the statements that they need only a few times a year |
| Developers and analysts | Get the order of the parts right, without a long page of syntax |
| Teachers and presenters | Build a statement step by step on the screen |

## Start

1. Download this repository and open `vertica_sql_builder_26_3.html` in a browser. There is nothing to install.
2. Choose a statement in the menu, or type a part of its name at the top. **Show me how** gives a short tour.
3. Click the parts you want, press the small + where you need more, and type over the names in the boxes.
4. Click **Copy SQL**, and paste the SQL into your SQL tool.

The page works without internet, and it does not connect to a database.

## How it works

Everything is in the one HTML file, with no build step. Most statements are short text blocks in
`<script type="text/plain" id="defs">`, and the top of that block explains how to write one. To add or change a statement, edit
its block.

| File | What it is |
|---|---|
| `vertica_sql_builder_26_3.html` | the SQL Builder |
| `BLOG.md` | the story behind it |
| `tests/run_all.sh` | all tests, about 20 seconds (Mac, Node 22 or newer, Google Chrome) |
| `docs/` | the pictures of this README and of the article |

## Notes and limits

- The page is for **Vertica 26.3** only.
- It does not check your table and column names, and it does not run the SQL.
- The names in the examples (`my_orders`, `jane`, `report_pool`) are not real. Use your own.
- About 13,000 generated examples ran on a Vertica 26.3 test cluster (Eon Mode, 5 nodes), without a syntax error in the SQL of
  this version. Not every example could finish there: some need a second database, a Hive or Iceberg server, or objects that the
  cluster does not have.
- The **Examples** tab has 604 examples. 594 of them ran on the same Vertica 26.3 cluster, and 579 ran without an error. The
  other 15 need something that this cluster does not have: Enterprise Mode, a Hive or Kafka server, a second database, or
  subclusters with the names of the example. Two of them are Iceberg exports to a local folder (see below). 10 examples were
  not run there, because they change the whole database. The page marks what an example needs.
- Not tested on 26.3: exports to Hive, AWS Glue and a second database. The Iceberg export with the `filesystem` catalog did not
  work with a folder that is local to each server. A shared folder, for example on S3, was not tested.
- Some rare options are missing: `FILLER` in external tables, and the text options of flex external tables.
- The page was tested in Google Chrome on a Mac. It was not tested in Safari or on Windows.
- The SQL is shown in Consolas and the rest in Calibri. If a font is not installed, the browser uses a similar one.

## License

[MIT](LICENSE): free to use, copy, modify and distribute, with the copyright notice; no warranty.

## Disclaimer

**A personal demonstration.** This is a personal demonstration by the author. It is not part of Rocket Software's Vertica
offering, and it is not supported by Rocket Software or by any other company.

**Provided as is.** The page, the SQL it creates, the documents and the pictures in this repository are provided "as is",
without warranty of any kind, express or implied. The author accepts no responsibility or liability for any damage, data loss,
cost or other consequence of using them. Some statements change or delete data: read the SQL first, and try it on a test
database.

**Trademarks.** Vertica, Rocket Software and all other product names, company names, logos and trademarks mentioned here are
the property of their respective owners. They are used for identification and reference only, and their use does not imply any
affiliation or endorsement.
