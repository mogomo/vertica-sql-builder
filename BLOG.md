# The Missing Piece: Why I Built the Vertica SQL Builder

*We learn in small pieces, like a puzzle. At work we put the pieces together again, and one is always missing. This demo
keeps all the pieces in front of you, so you can build.*

By Moshe Goldberg

![Three steps: a SQL statement with one missing piece, the documentation with that piece, and the complete statement](docs/blog/puzzle.png)

---

## One missing word

You need to load a file into Vertica. You have done it before. You know the statement is `COPY`. You know it needs a table
and a file. You also know that you can skip the first line of the file, because it has the column names.

But what was the word? `SKIP 1`? `SKIP ROWS 1`? `HEADER`? And where does it go?

You know 90 percent of the statement. You cannot run it, because of one word.

## How we learn: we build a picture

Knowledge does not go into our head like a file onto a disk. We get small pieces: a word, an example, a mistake, a drawing on
a whiteboard. Slowly we connect them. One day we see the whole picture.

I think of it as a puzzle.

## How we work: we build it again

Weeks later we need that knowledge. We don't open a finished picture in our head. We build it again, from the pieces that we
still have.

This idea is not new. In the 1930s the psychologist Frederic Bartlett described remembering as building, not as playing a
recording. We use what we already know to put a memory together again.

And when we build, we see the holes. Most of the pieces are there. One or two are missing.

## Why we go to the documentation

So we open the documentation. We don't go there to read all of it. We go there for one piece. We search, open a long page,
scroll, find the word, and go back. Two minutes later we need the next piece, and we go again.

The documentation is the box with all the pieces. We need it, and it must be complete. But finding a piece is not what we
wanted to do.

**What we wanted to do is build.**

## What if the pieces were already on the table?

This is what the SQL Builder does. It is inspired by the way we learn:

| In our head | In the SQL Builder |
|---|---|
| We know which picture we want | Choose a statement: `SELECT`, `COPY`, `CREATE TABLE` ... |
| Some pieces are missing | All the parts are in the menu on the left |
| We put a piece in its place | Click a part, and it goes to the right place in the SQL |
| Two pieces do not fit together | The page removes one and tells you why |
| We forgot what a piece is for | Click the small arrow and read a short explanation |
| The picture is complete | Copy the SQL |

![A SELECT statement in the SQL Builder, with the short explanation of HAVING open in the menu](docs/blog/explain.png)

*The menu on the left has all the parts of `SELECT`. The parts with a frame are already in the SQL. The arrow next to
`HAVING` opens its explanation: "Keep only some groups".*

There is one more reason why this helps. It is easier to recognize a word than to remember it with no help. That is why a
multiple-choice question is easier than an empty page. When you see `HAVING` in the menu, you know that this is the piece you
were looking for.

## Some pieces need a picture

Some ideas are hard to explain with words. "Low cardinality" is a good example. So the builder says it with simple words
first: **few different values, or many different values.** Then it shows it:

![Few or many different values: 12 rows with three states become 3 entries, 12 rows with 12 keys stay 12 entries](docs/blog/picture.png)

*One of the 13 pictures in the performance tips. The technical word comes last, in brackets.*

You don't need perfect English to understand it.

## What it is not

It does not replace the documentation. It does not write the SQL for you, and it does not connect to a database. You decide
what to build. The page keeps the pieces close and puts them in the right order.

And each time you build a statement, you see the whole picture again. Maybe next time one piece less is missing.

## Try it

Everything is in one HTML file, for Vertica 26.3. Open `vertica_sql_builder_26_3.html` in a browser. There is nothing to
install. Then click **Show me how**, or type the name of the statement that you always look up again.

**Which piece is always missing for you?**

---

*Read more: [Reconstructive memory](https://en.wikipedia.org/wiki/Reconstructive_memory) (Wikipedia), about Bartlett and memory
as building. [Recognition and recall](https://www.nngroup.com/articles/recognition-and-recall/) (Nielsen Norman Group), about
why it is easier to recognize than to remember.*

*This is a personal demonstration, provided "as is", without warranty of any kind; the author accepts no responsibility for
its use. It is not part of Rocket Software's Vertica offering and is not supported by Rocket Software. All product and company
names and trademarks belong to their respective owners and are mentioned for reference only.*
