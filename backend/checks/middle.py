from copy import deepcopy
import json
import random
import sqlite3
from .cases import task, same, require, objects, database, db_open, race

B1_SCHEMA="""
CREATE TABLE accounts(t TEXT,id INTEGER,bal INTEGER NOT NULL CHECK(bal>=0),PRIMARY KEY(t,id));
CREATE TABLE requests(t TEXT,k TEXT,src INTEGER,dst INTEGER,n INTEGER,status TEXT,a INTEGER,b INTEGER,PRIMARY KEY(t,k));
INSERT INTO accounts VALUES ('a',1,100),('a',2,12),('b',1,108),('b',2,0);
"""

@task("B1","划转与精确写账|跨租户同请求号|改余额后成功重放|失败结果也须重放|参数冲突不覆写|关闭连接重启|最终写账失败回滚|中途更新失败回滚|并发重复请求|并发争抢余额")
def transfers(m,i):
    with database(B1_SCHEMA) as (db,path):
        def balances():
            return db.execute("SELECT * FROM accounts ORDER BY t,id").fetchall()
        begin=balances()
        def ledger():
            return db.execute("SELECT * FROM requests ORDER BY t,k").fetchall()
        def call(expected=("ok",70,42),key="q",t="a",src=1,dst=2,amount=30):
            same(m.transfer(db,t,key,src,dst,amount),expected,key)
            require(not db.in_transaction and db.isolation_level is None,"transaction state")
        entry=("a","q",1,2,30,"ok",70,42)
        if i==1:
            call()
            same(ledger(),[entry])
            same(balances(),[("a",1,70),("a",2,42)]+begin[2:])
        elif i==2:
            call()
            call(("ok",78,30),t="b")
            same(ledger(),[entry,("b","q",1,2,30,"ok",78,30)])
        elif i==3:
            call()
            call(("ok",40,72),key="more")
            call()
            same(balances(),[("a",1,40),("a",2,72)]+begin[2:])
            same(len(ledger()),2)
        elif i==4:
            for n in range(2):
                call(("funds",100,12),amount=120)
                call(("missing",None,None),key="m",dst=7)
                if n==0:
                    db.executescript("INSERT INTO accounts VALUES ('a',7,1); UPDATE accounts SET bal=200 WHERE t='a' AND id=1;")
            same(ledger(),[("a","m",1,7,30,"missing",None,None),("a","q",1,2,120,"funds",100,12)])
            same(balances()[0],("a",1,200))
        elif i==5:
            call()
            for kw in (dict(amount=31),dict(dst=9),dict(src=3)):
                call(("conflict",None,None),**kw)
            same(ledger(),[entry])
            same(balances(),[("a",1,70),("a",2,42)]+begin[2:])
        elif i==6:
            key="编号' 7"
            call(key=key)
            fresh=db_open(path)
            try:
                same(m.transfer(fresh,"a",key,1,2,30),("ok",70,42))
                require(not fresh.in_transaction,"open transaction after replay")
            finally:
                fresh.close()
            same(balances(),[("a",1,70),("a",2,42)]+begin[2:])
        elif i in (7,8):
            target = "INSERT ON requests" if i==7 else "UPDATE ON accounts WHEN NEW.id=2"
            db.execute(f"CREATE TRIGGER stop BEFORE {target} BEGIN SELECT RAISE(ABORT,'fault-injected'); END")
            try:
                m.transfer(db,"a","q",1,2,30)
            except sqlite3.IntegrityError as ex:
                same(str(ex),"fault-injected")
            else:
                raise AssertionError("swallowed database error")
            require(not db.in_transaction,"did not end transaction on error")
            same(balances(),begin)
            same(ledger(),[])
            db.execute("DROP TRIGGER stop")
            call()
        elif i==9:
            out=race(path,10,lambda c,_:m.transfer(c,"a","q",1,2,30))
            same(out,[("ok",70,42)]*10)
            same(ledger(),[entry])
            same(balances(),[("a",1,70),("a",2,42)]+begin[2:])
        else:
            out=race(path,12,lambda c,n:m.transfer(c,"a",str(n),1,2,30))
            same(sorted(out),sorted([("ok",70,42),("ok",40,72),("ok",10,102)]+[("funds",10,102)]*9))
            same(len(ledger()),12)
            same(balances(),[("a",1,10),("a",2,102)]+begin[2:])

def fold(initial,events):
    # Independent small reference. Keep accepted numbers as integer keys until serialization.
    known={k:[w["last"],w["stock"],{int(seq):d for seq,d in w["pending"].items()}] for k,w in initial.items()}
    emit,drop=[],[]
    for pos,(k,seq,d) in enumerate(events):
        last,stock,p=known.get(k,[0,0,{}])
        if seq<=last:
            continue
        if seq-last>64:
            drop.append([pos,"gap"])
            continue
        if seq in p and p[seq]!=d:
            drop.append([pos,"conflict"])
            continue
        p[seq]=d
        for n in sorted(p):
            if n!=last+1:
                break
            stock+=p.pop(n)
            emit.append([k,n,stock])
            last=n
        known[k]=[last,stock,p]
    return ({k:dict(last=n,stock=v,pending={str(x):d for x,d in p.items()}) for k,(n,v,p) in known.items()},emit,drop)

@task("B2","空输入与负数|逐步补齐缺口|跨仓到达顺序|历史冲突重发|待处理区冲突|64和65边界|拒绝不回补|跨批重启与字符串键|深拷贝隔离|随机50批差分")
def ingests(m,i):
    state={}
    def go(rows):
        nonlocal state
        rows=[list(row) for row in rows]
        old=deepcopy((state,rows))
        exp=fold(state,rows)
        got=m.ingest(state,rows)
        same(got,exp,"ingest")
        same((state,rows),old,"mutated input")
        require(not (objects(got)&objects((state,rows))),"shared containers")
        state=json.loads(json.dumps(got[0]))
    if i==1:
        go([])
        go([("x",1,-30),("x",2,0)])
    elif i==2: go([("a",4,7),("a",3,-9),("a",1,1),("a",2,2)])
    elif i==3: go([("a",2,2),("b",1,4),("c",1,-1),("a",1,3),("b",2,7)])
    elif i==4: go([("a",1,9),("a",1,-2),("a",2,1),("a",1,9)])
    elif i==5: go([("x",2,0),("x",2,0),("x",2,3),("x",1,2),("x",2,11)])
    elif i==6: go([("x",65,1),("y",64,2),("y",65,3),("y",1,3),("y",65,4)])
    elif i==7: go([("a",65,2),("a",100,1)]+[("a",n,1) for n in range(1,65)])
    elif i==8:
        go([("仓库",n,1) for n in range(12,1,-1)])
        go([("仓库",10,0),("仓库",1,-1)])
    elif i==9:
        go([("old",3,5),("stay",2,12)])
        go([])
        go([("old",1,6)])
    else:
        rng=random.Random(443)
        for _ in range(50):
            batch=[]
            for k in ("a","b","c"):
                n=state.get(k,{}).get("last",0)
                batch += [(k,max(1,n+j),rng.randint(-8,9)) for j in [0,1,2,3,4,7,7,64,65,90]]
            rng.shuffle(batch)
            go(batch)

@task("B3","示例与用户余额|开区间与整点释放|拒绝不扣任一层|两层释放时间取晚|同刻多笔到期|超限永不放行|大时间与大整数|一万步差分|突发后多用户回收|十万步持续拒绝及复杂度")
def limits(m,i):
    def check(w,g,u,requests):
        lim=m.Limiter(w,g,u)
        live=[]
        for idx,(now,k,cost) in enumerate(requests):
            live=[r for r in live if r[0]>now]
            used=sum(r[2] for r in live if r[1]==k)
            if cost>min(g,u):
                result=(False,u-used,-1)
            else:
                result=None
                for t in [now]+sorted(set(x[0] for x in live)):
                    active=[r for r in live if r[0]>t]
                    if cost+sum(x[2] for x in active)<=g and cost+sum(x[2] for x in active if x[1]==k)<=u:
                        result=(t==now,u-used-(cost if t==now else 0),None if t==now else t)
                        break
                if result[0]:
                    live.append((now+w,k,cost))
            same(lim.take(now,k,cost),result,f"step {idx} {(now,k,cost)}")
    if i==1: check(10,7,5,[(0,"a",4),(2,"b",3),(3,"a",2)])
    elif i==2: check(10,5,5,[(0,"a",5),(9,"a",1),(10,"a",5),(20,"a",4)])
    elif i==3: check(10,8,5,[(0,"a",4),(1,"a",2),(1,"b",4),(2,"c",3),(10,"c",4)])
    elif i==4: check(10,10,6,[(0,"b",4),(2,"a",4),(3,"c",2),(4,"a",4),(4,"b",6),(4,"d",1)])
    elif i==5: check(8,12,8,[(2,"a",1),(2,"a",3),(2,"b",4),(3,"b",4),(4,"a",8),(9,"a",5),(10,"a",8)])
    elif i==6:
        check(3,10,5,[(0,"x",6),(1,"x",5),(1,"x",8)])
        check(3,3,6,[(0,"x",5),(1,"y",3),(1,"x",4)])
    elif i==7:
        h=2**57
        check(h,h+7,h+5,[(h,"x",h+1),(h+1,"x",5),(h+2,"y",6),(h+3,"y",1),(2*h,"x",3)])
    elif i==8:
        rng=random.Random(444)
        check(11,27,13,[(j//4,str(rng.randrange(5)),rng.randrange(1,16)) for j in range(10000)])
    elif i==9:
        check(200,30,10,[(n,str(n),1) for n in range(30)]+[(n+1000,str(n),10) for n in range(30)])
    else:
        # First half all enter. Each large request subsequently requires many expiries.
        size=50_000
        lim=m.Limiter(200_000,size,size)
        for t in range(size):
            same(lim.take(t,"u",1),(True,size-t-1,None),f"fill {t}")
        for t in range(size,2*size):
            cost=size//2+(t*773)%20000
            same(lim.take(t,"u",cost),(False,0,200_000+cost-1),f"reject {t}")
