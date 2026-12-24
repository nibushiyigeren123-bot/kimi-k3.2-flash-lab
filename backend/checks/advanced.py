import asyncio
import gc
import json
import random
import sqlite3
from .cases import task, same, require, database, db_open, race, ReadDB

JOBS="""
CREATE TABLE jobs(id INTEGER PRIMARY KEY, grp TEXT NOT NULL, ready INTEGER NOT NULL, until INTEGER,
gen INTEGER NOT NULL DEFAULT 0, tries INTEGER NOT NULL DEFAULT 0, state TEXT NOT NULL DEFAULT 'live');
"""

@task("C1","组首阻塞与全局顺序|租约等号重领和旧令牌|成功回执与拒绝重复|失败延迟与第三次失败|失联重开及第三次超时|批量清理不限领取数|不同连接同时抢领|竞争完成同一租约|声明与完成事务回滚|混合轨迹逐步核对")
def outbox(m,i):
    with database(JOBS) as (db,path):
        def put(j,g,r,u=None,n=0,st="live"):
            db.execute("INSERT INTO jobs VALUES(?,?,?,?,?,?,?)",(j,g,r,u,n,n,st))
        def snapshot():
            return db.execute("SELECT * FROM jobs ORDER BY id").fetchall()
        def claim(t,ttl,lim,want):
            same(m.claim(db,t,ttl,lim),want,f"claim at {t}")
            require(not db.in_transaction and db.isolation_level is None,"claim transaction")
        def end(j,tok,t,ok,delay,want):
            before=snapshot()
            same(m.finish(db,j,tok,t,ok,delay),want,f"finish {j}/{tok}")
            require(not db.in_transaction and db.isolation_level is None,"finish transaction")
            if not want:
                same(snapshot(),before,"invalid receipt mutated storage")
        if i==1:
            put(1,"X",18)
            put(2,"X",0)
            put(3,"a",3)
            put(4,"b",3)
            put(5,"c",1)
            put(6,"c",0)
            claim(4,2,2,[(5,1),(3,1)])
            claim(4,4,10,[(4,1)])
            claim(4,4,10,[])
            same(snapshot()[4],(5,"c",1,6,1,1,"live"))
        elif i==2:
            put(1,"a",0)
            claim(0,2,3,[(1,1)])
            end(1,1,2,True,0,False)
            claim(2,3,3,[(1,2)])
            end(1,1,2,True,0,False)
            end(1,1,3,False,23,False)
            end(1,2,4,True,0,True)
            same(snapshot(),[(1,"a",0,None,2,2,"done")])
        elif i==3:
            put(1,"a",0)
            put(2,"a",0)
            end(1,0,0,True,0,False)
            end(44,0,0,True,0,False)
            claim(0,10,3,[(1,1)])
            end(1,1,2,True,7,True)
            end(1,1,2,True,7,False)
            claim(2,5,1,[(2,1)])
        elif i==4:
            put(1,"a",0)
            put(2,"a",0)
            claim(0,10,10,[(1,1)])
            end(1,1,1,False,4,True)
            end(1,1,2,False,3,False)
            claim(4,2,10,[])
            claim(5,2,10,[(1,2)])
            end(1,2,5,False,0,True)
            claim(5,2,10,[(1,3)])
            end(1,3,5,False,3,True)
            same(snapshot()[0],(1,"a",5,None,3,3,"dead"))
            claim(5,2,10,[(2,1)])
        elif i==5:
            put(1,"x",1)
            put(3,"x",0)
            for seq in (1,2,3):
                con=db_open(path)
                try:
                    same(m.claim(con,seq*10,10,1),[(1,seq)])
                finally:
                    con.close()  # Release connection without acknowledging this job.
            claim(39,5,10,[])
            end(1,3,40,True,0,False)
            claim(40,5,10,[(3,1)])
            same(snapshot()[0],(1,"x",1,None,3,3,"dead"))
        elif i==6:
            for group in range(5):
                put(2*group+1,str(group),1,6,3)
                put(2*group+2,str(group),0)
            put(11,"extra",0,8,3)
            claim(6,6,1,[(2,1)])
            same([r[0] for r in snapshot() if r[6]=="dead" and r[3] is None],[1,3,5,7,9])
            same(snapshot()[-1],(11,"extra",0,8,3,3,"live"))
        elif i==7:
            for n in range(16):
                put(2*n+1,str(n),0)
                put(2*n+2,str(n),0)
            received=race(path,8,lambda c,_:m.claim(c,10,4,3))
            same(sorted(r for part in received for r in part),[(j,1) for j in range(1,33,2)])
            require(all(len(p)<=3 and p==sorted(p) for p in received),"limit or order")
            same(sum(r[5] for r in snapshot()),16)
        elif i==8:
            put(1,"abc",2,16,2)
            won=race(path,8,lambda c,_:m.finish(c,1,2,15,True,2))
            same(sorted(won),[False]*7+[True])
            same(snapshot(),[(1,"abc",2,None,2,2,"done")])
        elif i==9:
            put(1,"x",0,4,3)
            put(2,"x",0)
            put(3,"y",0)
            put(4,"z",0,12,1)
            db.execute("""CREATE TRIGGER stop BEFORE UPDATE ON jobs WHEN NEW.id IN(3,4)
                        BEGIN SELECT RAISE(ABORT,'refuse'); END""")
            prev=snapshot()
            for f in (lambda:m.claim(db,5,6,8),lambda:m.finish(db,4,1,6,True,0)):
                try:
                    f()
                except sqlite3.IntegrityError as exc:
                    same(str(exc),"refuse")
                else:
                    raise AssertionError("error swallowed")
                require(not db.in_transaction,"leaked transaction")
                same(snapshot(),prev)
        else:
            rng=random.Random(445)
            model={}
            now=0
            for step in range(250):
                now+=rng.choice([0,0,1])
                if step%3==0:
                    j=step+1
                    g=str(rng.randrange(6))
                    ready=now+rng.randrange(6)
                    put(j,g,ready)
                    model[j]=[j,g,ready,None,0,0,"live"]
                if rng.randrange(2)==0:
                    heads={}
                    for val in model.values():
                        if val[6]!="live":
                            continue
                        if val[5]>=3 and val[3] is not None and val[3]<=now:
                            val[3],val[6]=None,"dead"
                            continue
                        heads.setdefault(val[1],val)
                    eligible=[v for v in heads.values() if v[2]<=now and (v[3] is None or v[3]<=now)]
                    ttl,lim=rng.randint(1,6),rng.randint(1,5)
                    want=[]
                    for v in sorted(eligible,key=lambda z:(z[2],z[0]))[:lim]:
                        v[3],v[4],v[5]=now+ttl,v[4]+1,v[5]+1
                        want.append((v[0],v[4]))
                    claim(now,ttl,lim,want)
                else:
                    v=rng.choice([z for z in model.values() if z[3] is not None] or list(model.values()))
                    tok=v[4]-rng.choice([0,0,0,1])
                    ok,delay=rng.random()<0.5,rng.randrange(4)
                    valid=v[6]=="live" and v[3] is not None and now<v[3] and tok==v[4]
                    if valid:
                        v[3]=None
                        if ok or v[5]>=3:
                            v[6]="done" if ok else "dead"
                        else:
                            v[2]=now+delay
                    end(v[0],tok,now,ok,delay,valid)
                same(snapshot(),list(map(tuple,model.values())),f"trace {step}")

from .async_cases import cache

HISTORY="""
CREATE TABLE history(seq INTEGER PRIMARY KEY,t TEXT NOT NULL,k TEXT NOT NULL,committed INTEGER NOT NULL,
                     kind TEXT NOT NULL,score INTEGER NOT NULL,body TEXT NOT NULL);
CREATE INDEX by_key ON history(t,k,seq DESC);
"""
@task("C3","空表及跨租户水位|删除与越界更新|时间边界与回填|混合排序同分同秒|极限整数与文本|游标查询绑定|写入后续翻快照|更换连接及页长|整页末尾与读取上限|1200条随机历史及增量")
def pages(m,i):
    with database(HISTORY) as (writer,path):
        records=[]
        tenant="a" if i!=5 else "a'中"
        def add(k,score=10,tm=15,kind="put",t=None):
            seq=1+len(records)
            r=(seq,tenant if t is None else t,k,tm,kind,score,"payload-"+str(seq))
            writer.execute("INSERT INTO history VALUES (?,?,?,?,?,?,?)",r)
            records.append(r)
        def page(size,cur=None):
            w=cur[0] if cur else len(records)
            # Sort versions from the snapshot independently of SQL and slice at the exact previous item.
            latest={r[2]:r for r in records[:w] if r[1]==tenant}
            items=sorted([(r[2],r[5],r[3],r[6]) for r in latest.values() if r[4]=="put" and 10<=r[3]<20],
                         key=lambda r:(-r[1],-r[2],r[0]))
            off=0
            if cur is not None:
                off=1+next(j for j,r in enumerate(items) if [r[1],r[2],r[0]]==cur[4:])
            chunk=items[off:off+size]
            after=None
            if off+size<len(items):
                k,s,t,_=chunk[-1]
                after=[w,tenant,10,20,s,t,k]
            con=sqlite3.connect(path,isolation_level=None,factory=ReadDB)
            try:
                con.start_meter()
                got=m.page(con,tenant,10,20,size,json.loads(json.dumps(cur)))
                con.verify(size+1)
                same(got,(chunk,after),f"page after {cur}")
                return got[1]
            finally:
                con.close()
        def drain(sizes,extra=None):
            cur=None
            for step in range(len(records)+2):
                cur=page(sizes[step%len(sizes)],cur)
                if cur is None:
                    return
                if extra:
                    extra(step)
            raise AssertionError("cursor did not advance")
        if i==1:
            page(2)
            add("x")
            add("y")
            add("x",t="other")
            drain([1])
        elif i==2:
            for k in "abcd":
                add(k)
            add("a",kind="del")
            add("b",tm=20)
            add("c",tm=9)
            page(5)
        elif i==3:
            add("a",tm=19)
            add("b",tm=10)
            add("c",tm=20)
            add("d",tm=9)
            add("a",tm=12)
            drain([1])
        elif i==4:
            for k,score,tm in zip("fcadbe",[2,3,2,2,2,2],[15,11,15,19,15,10]):
                add(k,score,tm)
            drain([1])
        elif i==5:
            for k,score in zip(["短","🍐","x'y","","ü","aa","Z"],[-2**63,2**63-1,-2**63,0,0,2**63-1,2]):
                add(k,score)
            drain([1])
        elif i==6:
            add("x")
            add("y")
            cur=page(1)
            for t,lo,hi in [("b",10,20),("a",9,20),("a",10,21)]:
                try:
                    m.page(writer,t,lo,hi,1,cur[:])
                except ValueError:
                    pass
                else:
                    raise AssertionError(f"accepted mismatched cursor {t,lo,hi}")
        elif i==7:
            for k in "abcd":
                add(k)
            cur=page(1)
            add("a",1)
            add("b",kind="del")
            add("c",88)
            add("aa",11)
            add("d",tm=21)
            while cur is not None:
                cur=page(1,cur)
            drain([2])
        elif i==8:
            for n in range(80):
                add(str(n),n%4,10+n%10)
            drain([3,1,7,13,2])
        elif i==9:
            for n in range(400):
                add(str(n))
            drain([200])
            page(2)
        else:
            rng=random.Random(446)
            def more(n):
                for _ in range(n):
                    add(str(rng.randrange(260)),rng.randint(-2,5),rng.randint(8,22),
                        rng.choice(["put"]*4+["del"]),rng.choice(["a","a","b"]))
            more(1200)
            drain([1,3,5,8],lambda _: more(5))
