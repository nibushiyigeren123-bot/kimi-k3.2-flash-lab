def patch(profile, if_match, body):
    if profile is None:
        return 404, {"error": "missing"}
    if if_match is None:
        return 428, {"error": "required"}
    if not isinstance(if_match, str) or if_match != f'"{profile["version"]}"':
        return 412, {"error": "stale"}

    if not isinstance(body, dict) or not body:
        return 422, {"error": "invalid"}
    if any(key not in ("name", "tags", "alerts") for key in body):
        return 422, {"error": "invalid"}

    name = profile["name"]
    if "name" in body:
        value = body["name"]
        if not isinstance(value, str):
            return 422, {"error": "invalid"}
        value = value.strip()
        if not 1 <= len(value) <= 30:
            return 422, {"error": "invalid"}
        name = value

    tags = list(profile["tags"])
    if "tags" in body:
        value = body["tags"]
        if value is None:
            tags = []
        else:
            if not isinstance(value, list) or len(value) > 10:
                return 422, {"error": "invalid"}
            tags = []
            seen = set()
            for tag in value:
                if (
                    not isinstance(tag, str)
                    or not tag
                    or any(char < "a" or char > "z" for char in tag)
                ):
                    return 422, {"error": "invalid"}
                if tag not in seen:
                    seen.add(tag)
                    tags.append(tag)

    alerts = {
        "sms": profile["alerts"]["sms"],
        "email": profile["alerts"]["email"],
    }
    if "alerts" in body:
        value = body["alerts"]
        if not isinstance(value, dict) or not value:
            return 422, {"error": "invalid"}
        if any(key not in ("sms", "email") for key in value):
            return 422, {"error": "invalid"}
        if any(not isinstance(item, bool) for item in value.values()):
            return 422, {"error": "invalid"}
        for key, item in value.items():
            alerts[key] = item

    changed = (
        name != profile["name"]
        or tags != profile["tags"]
        or alerts != profile["alerts"]
    )
    result = {
        "id": profile["id"],
        "version": profile["version"] + (1 if changed else 0),
        "name": name,
        "tags": tags,
        "alerts": alerts,
    }
    return 200, result
