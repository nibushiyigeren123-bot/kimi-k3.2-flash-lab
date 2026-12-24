from collections import deque


class Limiter:
    def __init__(self, window, global_limit, user_limit):
        self.window = window
        self.global_limit = global_limit
        self.user_limit = user_limit

        self._global_queue = deque()
        self._global_sum = 0
        self._global_times = []
        self._global_prefix = [0]

        # 每个用户的数据为：[待过期队列, 当前窗口花费, 历史时刻, 历史前缀和]
        self._users = {}

    def _clean(self, now):
        cutoff = now - self.window

        queue = self._global_queue
        while queue and queue[0][0] <= cutoff:
            _, cost = queue.popleft()
            self._global_sum -= cost

        return cutoff

    def _clean_user(self, data, cutoff):
        queue, current_sum, _, _ = data
        while queue and queue[0][0] <= cutoff:
            _, cost = queue.popleft()
            current_sum -= cost
        data[1] = current_sum
        return current_sum

    def _first_fit(self, times, prefix, capacity, now):
        """返回假设无新请求时，满足指定层限制的首个整数时刻。"""
        n = len(times)
        total = prefix[n]
        if total <= capacity:
            return now

        # 找到最小的 idx，使得只保留 idx 之后的历史请求时额度足够。
        lo, hi = 1, n
        while lo < hi:
            mid = (lo + hi) // 2
            if total - prefix[mid] <= capacity:
                hi = mid
            else:
                lo = mid + 1
        idx = lo

        # 第 idx 个元素（下标 idx-1）在 times[idx-1]+window 时刻过期。
        return times[idx - 1] + self.window

    def take(self, now, user, cost):
        cutoff = self._clean(now)

        data = self._users.get(user)
        if data is None:
            user_sum = 0
        else:
            user_sum = self._clean_user(data, cutoff)
        balance = self.user_limit - user_sum

        if cost > self.global_limit or cost > self.user_limit:
            return False, balance, -1

        if (self._global_sum + cost <= self.global_limit and
                user_sum + cost <= self.user_limit):
            self._global_queue.append((now, cost))
            self._global_sum += cost
            self._global_times.append(now)
            self._global_prefix.append(self._global_prefix[-1] + cost)

            if data is None:
                data = [deque(), 0, [], [0]]
                self._users[user] = data
            data[0].append((now, cost))
            data[1] += cost
            data[2].append(now)
            data[3].append(data[3][-1] + cost)

            return True, self.user_limit - data[1], None

        retry_global = self._first_fit(
            self._global_times,
            self._global_prefix,
            self.global_limit - cost,
            now,
        )
        if data is None:
            retry_user = now
        else:
            retry_user = self._first_fit(
                data[2],
                data[3],
                self.user_limit - cost,
                now,
            )

        return False, balance, max(retry_global, retry_user)
