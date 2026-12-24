import re


def quote(body, prices):
    invalid = (400, {"error": "invalid"})

    if not isinstance(body, dict):
        return invalid
    if not set(body).issubset({"lines", "discount_bp"}) or "lines" not in body:
        return invalid

    discount_bp = body.get("discount_bp", 0)
    if not isinstance(discount_bp, int) or isinstance(discount_bp, bool):
        return invalid
    if not 0 <= discount_bp <= 10000:
        return invalid

    lines = body["lines"]
    if not isinstance(lines, list) or not 1 <= len(lines) <= 100:
        return invalid

    quantities = {}
    order = []
    for line in lines:
        if not isinstance(line, dict) or set(line) != {"sku", "qty"}:
            return invalid

        sku = line["sku"]
        qty = line["qty"]
        if not isinstance(sku, str):
            return invalid
        if not isinstance(qty, int) or isinstance(qty, bool) or not 1 <= qty <= 99:
            return invalid

        normalized = sku.strip()
        if re.fullmatch(r"[A-Za-z0-9]+", normalized) is None:
            return invalid
        normalized = normalized.upper()

        if normalized not in quantities:
            quantities[normalized] = 0
            order.append(normalized)
        quantities[normalized] += qty
        if quantities[normalized] > 99:
            return invalid

    missing = sorted(sku for sku in order if sku not in prices)
    if missing:
        return (404, {"missing": missing})

    items = []
    subtotal = 0
    for sku in order:
        qty = quantities[sku]
        line_total = qty * prices[sku]
        items.append([sku, qty, line_total])
        subtotal += line_total

    payable = (subtotal * (10000 - discount_bp) + 5000) // 10000
    return (200, {"items": items, "subtotal": subtotal, "payable": payable})
