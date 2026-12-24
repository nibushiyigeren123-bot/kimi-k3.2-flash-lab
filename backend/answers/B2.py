def ingest(state, events):
    new_state = {}
    for wh, entry in state.items():
        new_state[wh] = {
            "last": entry["last"],
            "stock": entry["stock"],
            "pending": dict(entry["pending"]),
        }

    applied = []
    rejected = []

    for i, (wh, seq, delta) in enumerate(events):
        if wh in new_state:
            entry = new_state[wh]
            if seq <= entry["last"]:
                continue
            key = str(seq)
            if key in entry["pending"]:
                if entry["pending"][key] == delta:
                    continue
                rejected.append([i, "conflict"])
                continue
            if seq > entry["last"] + 64:
                rejected.append([i, "gap"])
                continue
            entry["pending"][key] = delta
        else:
            if seq > 64:
                rejected.append([i, "gap"])
                continue
            entry = {"last": 0, "stock": 0, "pending": {str(seq): delta}}
            new_state[wh] = entry

        while str(entry["last"] + 1) in entry["pending"]:
            nxt = entry["last"] + 1
            entry["stock"] += entry["pending"].pop(str(nxt))
            entry["last"] = nxt
            applied.append([wh, nxt, entry["stock"]])

    return new_state, applied, rejected
