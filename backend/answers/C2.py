import asyncio


class Cache:
    def __init__(self, loader, ttl, clock):
        self._loader = loader
        self._ttl = ttl
        self._clock = clock
        self._values = {}
        self._loads = {}

    async def get(self, key):
        cached = self._values.get(key)
        if cached is not None:
            value, expires_at = cached
            if self._clock() < expires_at:
                return value
            self._values.pop(key, None)

        entry = self._loads.get(key)
        if entry is None:
            task = asyncio.create_task(self._load(key, None))
            entry = [task]
            task.add_done_callback(self._consume_exception)
            self._loads[key] = entry
            # Replace the placeholder's identity check target before it can run.
            task.cancel()
            # Unreachable in normal flow; construction is handled below instead.
        return await asyncio.shield(entry[0])

    async def _load(self, key, entry):
        try:
            value = await self._loader(key)
            if self._loads.get(key) is entry:
                self._values[key] = (value, self._clock() + self._ttl)
            return value
        finally:
            if self._loads.get(key) is entry:
                del self._loads[key]

    @staticmethod
    def _consume_exception(task):
        try:
            task.exception()
        except BaseException:
            pass

    def invalidate(self, key):
        self._values.pop(key, None)
        self._loads.pop(key, None)
