"""Independent controls for the two failed questions. Never part of a submitted answer."""
import asyncio
import importlib
import json
from pathlib import Path
import sqlite3
import sys
from types import SimpleNamespace
sys.path.insert(0,str(Path(__file__).resolve().parent))
from checks import cases, basic, async_cases

def by_customer(db,tenant,lo,hi):
    return db.execute("""
       WITH sales AS (
         SELECT o.cid, o.gross,
           (SELECT COALESCE(SUM(amount),0) FROM refunds r
            WHERE r.tenant=o.tenant AND r.oid=o.oid AND r.state='done' AND r.created_at<:hi) AS back
         FROM orders o
         WHERE o.tenant=:t AND o.state='paid' AND o.paid_at>=:lo AND o.paid_at<:hi
       )
       SELECT c.cid,c.name,COUNT(s.cid),COALESCE(SUM(s.gross),0),
              COALESCE(SUM(s.back),0),COALESCE(SUM(s.gross-s.back),0) AS net
       FROM customers c LEFT JOIN sales s ON c.cid=s.cid
       WHERE c.tenant=:t
       GROUP BY c.cid,c.name
       ORDER BY net DESC,c.cid ASC
    """,{"t":tenant,"lo":lo,"hi":hi}).fetchall()

class PositiveCache:
    def __init__(self,loader,ttl,clock):
        self.loader,self.ttl,self.clock=loader,ttl,clock
        self.cache={}
        self.active={}
        self.running=set()
    async def get(self,key):
        record=self.cache.get(key)
        if record and record[0]>self.clock():
            return record[1]
        self.cache.pop(key,None)
        if key not in self.active:
            job=asyncio.create_task(self.produce(key))
            self.running.add(job)
            self.active[key]=job
            job.add_done_callback(self.collect)
        return await asyncio.shield(self.active[key])
    def collect(self,job):
        self.running.discard(job)
        if not job.cancelled():
            job.exception()
    async def produce(self,key):
        try:
            val=await self.loader(key)
            if self.active.get(key) is asyncio.current_task():
                self.cache[key]=self.clock()+self.ttl,val
            return val
        finally:
            if self.active.get(key) is asyncio.current_task():
                self.active.pop(key)
    def invalidate(self,key):
        self.cache.pop(key,None)
        self.active.pop(key,None)

def demonstration():
    con=sqlite3.connect(":memory:",isolation_level=None)
    try:
        con.executescript(basic.A2_SCHEMA+"""
            INSERT INTO customers VALUES ('t',1,'Alice'),('t',2,'Bob');
            INSERT INTO orders VALUES ('t',7,1,12,'paid',100);
        """)
        data={}
        for name,func in [("positive_control",by_customer),("submission",importlib.import_module("answers.A2").report)]:
            data[name]=func(con,"t",10,20)
        return data
    finally:
        con.close()

async def replay(cache):
    taken=[]
    async def load(k):
        taken.append(k)
        return "value"
    c=cache(load,5,lambda:0)
    output=[]
    for _ in range(2):
        try:
            output.append(await asyncio.wait_for(c.get("x"),timeout=1))
        except asyncio.CancelledError:
            output.append("CancelledError")
        except TimeoutError:
            output.append("TimeoutError")
    return dict(returns=output,loader_calls=len(taken))

def run():
    outcome={}
    for q,control in [("A2",SimpleNamespace(report=by_customer)),("C2",SimpleNamespace(Cache=PositiveCache))]:
        test,names=cases.REG[q]
        for n in range(1,len(names)+1):
            test(control,n)
        outcome[q]={"positive_control_passes":len(names)}
    outcome["A2"]["repro"]=demonstration()
    outcome["C2"]["repro"]={"positive_control":asyncio.run(replay(PositiveCache)),
                            "submission":asyncio.run(replay(importlib.import_module("answers.C2").Cache))}
    print(json.dumps(outcome,indent=2,ensure_ascii=True))

if __name__=="__main__":
    run()
