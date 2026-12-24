import sqlite3


def claim(db: sqlite3.Connection, now: int, ttl: int, limit: int) -> list[tuple[int, int]]:
    try:
        db.execute("BEGIN IMMEDIATE")
        db.execute(
            """
            UPDATE jobs
               SET state = 'dead', until = NULL
             WHERE state = 'live'
               AND tries >= 3
               AND until IS NOT NULL
               AND until <= ?
            """,
            (now,),
        )
        rows = db.execute(
            """
            SELECT j.id
              FROM jobs AS j
             WHERE j.state = 'live'
               AND j.id = (
                   SELECT MIN(j2.id)
                     FROM jobs AS j2
                    WHERE j2.grp = j.grp
                      AND j2.state = 'live'
               )
               AND j.ready <= ?
               AND (j.until IS NULL OR j.until <= ?)
             ORDER BY j.ready ASC, j.id ASC
             LIMIT ?
            """,
            (now, now, limit),
        ).fetchall()

        result = []
        for (jid,) in rows:
            db.execute(
                """
                UPDATE jobs
                   SET gen = gen + 1,
                       tries = tries + 1,
                       until = ?
                 WHERE id = ?
                """,
                (now + ttl, jid),
            )
            gen = db.execute(
                "SELECT gen FROM jobs WHERE id = ?", (jid,)
            ).fetchone()[0]
            result.append((jid, gen))

        db.execute("COMMIT")
        return result
    except Exception:
        if db.in_transaction:
            db.execute("ROLLBACK")
        raise


def finish(
    db: sqlite3.Connection,
    jid: int,
    token: int,
    now: int,
    ok: bool,
    delay: int,
) -> bool:
    try:
        db.execute("BEGIN IMMEDIATE")
        row = db.execute(
            "SELECT state, gen, until, tries FROM jobs WHERE id = ?",
            (jid,),
        ).fetchone()

        if (
            row is None
            or row[0] != "live"
            or row[1] != token
            or row[2] is None
            or row[2] <= now
        ):
            db.execute("COMMIT")
            return False

        if ok:
            db.execute(
                "UPDATE jobs SET state = 'done', until = NULL WHERE id = ?",
                (jid,),
            )
        elif row[3] >= 3:
            db.execute(
                "UPDATE jobs SET state = 'dead', until = NULL WHERE id = ?",
                (jid,),
            )
        else:
            db.execute(
                """
                UPDATE jobs
                   SET state = 'live', ready = ?, until = NULL
                 WHERE id = ?
                """,
                (now + delay, jid),
            )

        db.execute("COMMIT")
        return True
    except Exception:
        if db.in_transaction:
            db.execute("ROLLBACK")
        raise
