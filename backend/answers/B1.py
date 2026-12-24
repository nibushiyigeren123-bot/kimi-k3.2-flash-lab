def transfer(db, tenant, req, src, dst, n):
    try:
        db.execute("BEGIN IMMEDIATE")
        cur = db.execute(
            "SELECT src, dst, n, status, a, b FROM requests WHERE t = ? AND k = ?",
            (tenant, req),
        )
        row = cur.fetchone()
        if row is not None:
            db.execute("COMMIT")
            r_src, r_dst, r_n, status, a, b = row
            if r_src == src and r_dst == dst and r_n == n:
                return (status, a, b)
            return ("conflict", None, None)

        s_row = db.execute(
            "SELECT bal FROM accounts WHERE t = ? AND id = ?",
            (tenant, src),
        ).fetchone()
        d_row = db.execute(
            "SELECT bal FROM accounts WHERE t = ? AND id = ?",
            (tenant, dst),
        ).fetchone()

        if s_row is None or d_row is None:
            db.execute(
                "INSERT INTO requests (t, k, src, dst, n, status, a, b) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (tenant, req, src, dst, n, "missing", None, None),
            )
            db.execute("COMMIT")
            return ("missing", None, None)

        s_bal = s_row[0]
        d_bal = d_row[0]
        if s_bal < n:
            db.execute(
                "INSERT INTO requests (t, k, src, dst, n, status, a, b) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                (tenant, req, src, dst, n, "funds", s_bal, d_bal),
            )
            db.execute("COMMIT")
            return ("funds", s_bal, d_bal)

        new_s = s_bal - n
        new_d = d_bal + n
        db.execute(
            "UPDATE accounts SET bal = ? WHERE t = ? AND id = ?",
            (new_s, tenant, src),
        )
        db.execute(
            "UPDATE accounts SET bal = ? WHERE t = ? AND id = ?",
            (new_d, tenant, dst),
        )
        db.execute(
            "INSERT INTO requests (t, k, src, dst, n, status, a, b) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (tenant, req, src, dst, n, "ok", new_s, new_d),
        )
        db.execute("COMMIT")
        return ("ok", new_s, new_d)
    except BaseException:
        if db.in_transaction:
            try:
                db.execute("ROLLBACK")
            except Exception:
                pass
        raise
