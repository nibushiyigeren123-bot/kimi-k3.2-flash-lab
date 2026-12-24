def page(db, tenant, start, end, size, cursor=None):
    params = []
    cursor_clause = ""

    if cursor is not None:
        if cursor[1] != tenant or cursor[2] != start or cursor[3] != end:
            raise ValueError("cursor does not match tenant/start/end")
        w_param = cursor[0]
        last_score, last_committed, last_k = cursor[4], cursor[5], cursor[6]
        cursor_clause = """
          AND (
              h.score < ?
              OR (h.score = ? AND h.committed < ?)
              OR (h.score = ? AND h.committed = ? AND l.k > ? COLLATE BINARY)
          )
        """
        params.extend([
            w_param, tenant, start, end,
            last_score, last_score, last_committed,
            last_score, last_committed, last_k,
        ])
    else:
        params.extend([None, tenant, start, end])

    params.append(size + 1)

    sql = """
    WITH w AS (
        SELECT COALESCE(?, (SELECT COALESCE(MAX(seq), 0) FROM history)) AS w
    ),
    latest AS (
        SELECT h.k AS k, MAX(h.seq) AS seq
        FROM history h
        CROSS JOIN w
        WHERE h.t = ? AND h.seq <= w.w
        GROUP BY h.k
    )
    SELECT h.k, h.score, h.committed, h.body, w.w
    FROM latest l
    JOIN history h ON h.seq = l.seq
    CROSS JOIN w
    WHERE h.kind = 'put'
      AND h.committed >= ?
      AND h.committed < ?
    """ + cursor_clause + """
    ORDER BY h.score DESC, h.committed DESC, l.k COLLATE BINARY ASC
    LIMIT ?
    """

    fetched = db.execute(sql, params).fetchall()
    if len(fetched) > size:
        page_rows = fetched[:size]
        last = page_rows[-1]
        next_cursor = [last[4], tenant, start, end, last[1], last[2], last[0]]
    else:
        page_rows = fetched
        next_cursor = None

    rows = [(r[0], r[1], r[2], r[3]) for r in page_rows]
    return rows, next_cursor
