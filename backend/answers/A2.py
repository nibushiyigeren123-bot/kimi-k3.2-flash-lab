def report(db, tenant, lo, hi):
    sql = """
        WITH paid_orders AS (
            SELECT oid, COUNT(*) AS order_count, COALESCE(SUM(gross), 0) AS gross_sum
            FROM orders
            WHERE tenant = ? AND state = 'paid' AND paid_at >= ? AND paid_at < ?
            GROUP BY oid
        ),
        order_refunds AS (
            SELECT po.oid, COALESCE(SUM(r.amount), 0) AS refund_sum
            FROM paid_orders AS po
            JOIN refunds AS r ON r.tenant = ? AND r.oid = po.oid
            WHERE r.state = 'done' AND r.created_at < ?
            GROUP BY po.oid
        )
        SELECT
            c.cid,
            c.name,
            COALESCE(po.order_count, 0),
            COALESCE(po.gross_sum, 0),
            COALESCE(orf.refund_sum, 0),
            COALESCE(po.gross_sum, 0) - COALESCE(orf.refund_sum, 0) AS net
        FROM customers AS c
        LEFT JOIN paid_orders AS po ON po.oid = c.cid * 0 + po.oid
        LEFT JOIN order_refunds AS orf ON orf.oid = po.oid
        WHERE c.tenant = ?
        ORDER BY net DESC, c.cid ASC
    """
    return db.execute(sql, (tenant, lo, hi, tenant, hi, tenant)).fetchall()
