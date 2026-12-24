import asyncio
import gc
from .cases import task, same, require

async def settle():
    # Yield to already-scheduled callbacks without relying on wall-clock timing.
    for _ in range(16):
        await asyncio.sleep(0)

class Probe:
    def __init__(self, m, ttl):
        self.now=0
        self.calls=[]
        self.cache=m.Cache(self.load,ttl,lambda:self.now)
    async def load(self,k):
        gate=asyncio.get_running_loop().create_future()
        self.calls.append((k,gate))
        return await gate
    def start(self,k="a"):
        return asyncio.create_task(self.cache.get(k))
    async def expect(self,keys):
        await settle()
        same([entry[0] for entry in self.calls],keys,"loader keys")
    def gate(self,n):
        return self.calls[n][1]
    def give(self,n,v):
        self.gate(n).set_result(v)
    async def cached(self,expected,key="a"):
        n=len(self.calls)
        waiter=self.start(key)
        await settle()
        same(len(self.calls),n,"unexpected extra load")
        require(waiter.done(),"cache hit still waiting")
        same(await waiter,expected)

async def cancelled(t):
    try:
        await t
    except asyncio.CancelledError:
        return
    raise AssertionError("expected CancelledError")

async def exercise(m,i):
    p=Probe(m,0 if i==3 else 10)
    loop=asyncio.get_running_loop()
    errors=[]
    loop.set_exception_handler(lambda loop,ctx:errors.append(ctx.get("message")))
    async with asyncio.timeout(3):
        first=p.start()
        if i==1:
            await p.expect(["a"])
            p.now=12
            p.give(0,None)
            same(await first,None)
            p.now=21
            await p.cached(None)
            p.now=22
            nxt=p.start()
            await p.expect(["a","a"])
            p.give(1,42)
            same(await nxt,42)
        elif i==2:
            others=[p.start() for _ in range(19)]
            b=p.start("b")
            await p.expect(["a","b"])
            p.give(1,"B")
            same(await b,"B")
            require(not first.done(),"unrelated key released original")
            p.give(0,"A")
            same(await asyncio.gather(first,*others),["A"]*20)
        elif i==3:
            other=p.start()
            await p.expect(["a"])
            p.give(0,"v1")
            same(await asyncio.gather(first,other),["v1","v1"])
            nxt=p.start()
            await p.expect(["a","a"])
            p.give(1,"v2")
            same(await nxt,"v2")
        elif i==4:
            other=p.start()
            await p.expect(["a"])
            first.cancel()
            await cancelled(first)
            require(not p.gate(0).cancelled(),"caller cancelled shared load")
            p.give(0,2)
            same(await other,2)
            await p.cached(2)
        elif i==5:
            await p.expect(["a"])
            first.cancel()
            await cancelled(first)
            require(not p.gate(0).cancelled(),"last caller cancelled load")
            p.give(0,12)
            await settle()
            await p.cached(12)
        elif i==6:
            second=p.start()
            await p.expect(["a"])
            p.gate(0).set_exception(LookupError("bad"))
            got=await asyncio.gather(first,second,return_exceptions=True)
            same([type(x).__name__ for x in got],["LookupError","LookupError"])
            again=p.start()
            await p.expect(["a","a"])
            p.give(1,"ok")
            same(await again,"ok")
        elif i==7:
            second=p.start()
            await p.expect(["a"])
            p.gate(0).cancel()
            await cancelled(first)
            await cancelled(second)
            again=p.start()
            await p.expect(["a","a"])
            p.give(1,"fresh")
            same(await again,"fresh")
        elif i==8:
            await p.expect(["a"])
            p.cache.invalidate("a")
            second=p.start()
            await p.expect(["a","a"])
            p.give(1,"new")
            same(await second,"new")
            p.now=7
            p.give(0,"old")
            same(await first,"old")
            await p.cached("new")
            p.now=10
            third=p.start()
            await p.expect(["a"]*3)
            p.give(2,"third")
            same(await third,"third")
            p.cache.invalidate("a")
            fourth=p.start()
            await p.expect(["a"]*4)
            p.give(3,"fourth")
            same(await fourth,"fourth")
        elif i==9:
            await p.expect(["a"])
            p.cache.invalidate("a")
            second=p.start()
            await p.expect(["a"]*2)
            p.cache.invalidate("a")
            third=p.start()
            await p.expect(["a"]*3)
            p.gate(1).set_exception(ValueError("old"))
            p.gate(0).cancel()
            await cancelled(first)
            try:
                await second
            except ValueError:
                pass
            else:
                raise AssertionError("lost old failure")
            fourth=p.start()
            await p.expect(["a"]*3)
            p.give(2,"valid")
            same(await asyncio.gather(third,fourth),["valid"]*2)
            await p.cached("valid")
        else:
            await p.expect(["a"])
            first.cancel()
            await cancelled(first)
            p.gate(0).set_exception(ValueError("unobserved"))
            del first
            await settle()
            gc.collect()
            await settle()
            same(errors,[],"unhandled task warning")
            again=p.start()
            await p.expect(["a","a"])
            p.give(1,"retry")
            same(await again,"retry")
        await settle()
        same(errors,[],"loop errors")

@task("C2","首次加载及完成起算TTL|同键合并与异键并行|零TTL合并|取消一个等待者|取消唯一等待者|异常共享后重试|加载自身取消|失效后旧结果晚到|连续失效与旧异常|无人等待异常回收")
def cache(m,i):
    try:
        asyncio.run(exercise(m,i))
    except asyncio.CancelledError as exc:
        raise AssertionError("unexpected cancellation of get()") from exc
