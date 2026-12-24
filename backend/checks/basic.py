from copy import deepcopy
import random
import sqlite3
from fractions import Fraction
from .cases import task, same, require, objects, ReadDB

@task("A1","标准化和顺序|整单半分取整|大整数精度|对象结构与类型|布尔和浮点|编码字符集|合并数量和数组上限|缺价清单|错误优先级|随机订单对照")
def pricing(m,i):
    prices={"A":1,"B":5,"B9":0,"X":2**59+7,"Z":1111}
    def line(s="A",qty=1):
        return dict(sku=s,qty=qty)
    def check(body,expected):
        raw=deepcopy((body,prices))
        same(m.quote(body,prices),expected,str(body)[:75])
        same((body,prices),raw,"mutated input")
    def ok(rows,bp=0):
        items={}
        for row in rows:
            k=row["sku"].strip().upper()
            items[k]=items.get(k,0)+row["qty"]
        detail=[[k,q,q*prices[k]] for k,q in items.items()]
        total=sum(a[2] for a in detail)
        amount=int(Fraction(total*(10000-bp),10000)+Fraction(1,2))
        check({"lines":rows,**({"discount_bp":bp} if bp else {})},
              (200,dict(items=detail,subtotal=total,payable=amount)))
    def invalid(*bodies):
        for b in bodies:
            check(b,(400,{"error":"invalid"}))
    if i==1:
        ok([line(" b "),line("a"),line("B",2),line(" B9\t",99)])
    elif i==2:
        for bp in (0,1,4999,5000,5001,9999,10000):
            ok([line()],bp)
            ok([line(),line("B")],bp)
    elif i==3:
        for bp in (1,2345,5000,9999):
            ok([line("x",99),line("B",2)],bp)
    elif i==4:
        invalid(None,[],{},0,{"lines":[]},{"lines":1},{"lines":[line()],"extra":None},
                {"lines":[None]},{"lines":[{}]},{"lines":[dict(line(),x=1)]})
    elif i==5:
        invalid(*({"lines":[line(qty=x)]} for x in (0,-1,100,True,1.0,"1",None)),
                *({"lines":[line()],"discount_bp":x} for x in (-1,10001,False,5.0,None)))
    elif i==6:
        invalid(*({"lines":[line(s)]} for s in ("","  ","a b","ß","ı","K","a１","_",1,False)))
    elif i==7:
        ok([line()]*99+[line("B")])
        invalid({"lines":[line("A",40),line("a",60)]},{"lines":[line()]*99+[line("B")]*2})
    elif i==8:
        check({"lines":[line(" cc"),line("m"),line("M"),line("ab"),line()]},(404,{"missing":["AB","CC","M"]}))
    elif i==9:
        invalid({"lines":[line("none"),line(qty=0)]},{"lines":[line("no",70),line(" No ",30)]})
    else:
        r=random.Random(441)
        for _ in range(180):
            ok([line(r.choice(list(prices)),r.randint(1,6)) for __ in range(r.randint(1,10))],r.randrange(10001))

A2_SCHEMA="""
CREATE TABLE customers(tenant TEXT, cid INTEGER, name TEXT, PRIMARY KEY(tenant,cid));
CREATE TABLE orders(tenant TEXT, oid INTEGER, cid INTEGER, paid_at INTEGER, state TEXT, gross INTEGER, PRIMARY KEY(tenant,oid));
CREATE TABLE refunds(tenant TEXT, rid INTEGER, oid INTEGER, created_at INTEGER, state TEXT, amount INTEGER, PRIMARY KEY(tenant,rid));
"""
@task("A2","空租户及只有顾客|单笔无退款|同客多单同金额|一单多次退款|多客归属与净额排序|支付与退款时间边界|状态过滤及负净额|跨租户同编号|文本参数与同名顾客|随机关系表对照")
def reporting(m,i):
    tenant="西部'一组" if i==9 else "a"
    def run(count,orders,refunds,extra=False):
        customers=[(tenant,k,"同名" if i==9 else f"C{k}") for k in range(1,count+1)]
        od=[(tenant,*row) for row in orders]
        rf=[(tenant,*row) for row in refunds]
        expected=[]
        for t,cid,name in customers:
            paid=[o for o in orders if o[1]==cid and 10<=o[2]<20 and o[3]=="paid"]
            gross=sum(o[4] for o in paid)
            credit=sum(r[4] for r in refunds if r[1] in {o[0] for o in paid} and r[2]<20 and r[3]=="done")
            expected.append((cid,name,len(paid),gross,credit,gross-credit))
        expected.sort(key=lambda x:(-x[-1],x[0]))
        if extra:
            customers.append(("b",1,"别家"))
            od.append(("b",7,1,12,"paid",75))
            rf.append(("b",1,7,14,"done",52))
        con=sqlite3.connect(":memory:",isolation_level=None,factory=ReadDB)
        try:
            con.executescript(A2_SCHEMA)
            con.executemany("INSERT INTO customers VALUES (?,?,?)",customers)
            con.executemany("INSERT INTO orders VALUES (?,?,?,?,?,?)",od)
            con.executemany("INSERT INTO refunds VALUES (?,?,?,?,?,?)",rf)
            con.start_meter()
            got=m.report(con,tenant,10,20)
            con.verify()
            same(got,expected,"report")
        finally:
            con.close()
    first=(7,1,10,"paid",100)
    if i==1:
        run(0,[],[])
        run(3,[],[])
    elif i==2: run(1,[first],[])
    elif i==3: run(1,[first,(9,1,12,"paid",100)],[])
    elif i==4: run(1,[first],[(1,7,12,"done",10),(2,7,19,"done",15)])
    elif i==5: run(4,[first,(8,3,12,"paid",80),(9,4,12,"paid",150)],[(1,7,12,"done",20)])
    elif i==6:
        run(1,[(k,1,p,"paid",100) for k,p in enumerate((9,10,19,20),1)],
            [(1,2,2,"done",5),(2,2,19,"done",11),(3,3,20,"done",7),(4,4,11,"done",1)])
    elif i==7:
        run(1,[first,(8,1,11,"void",300)],[(1,7,11,"done",111),(2,7,11,"new",70),(3,8,13,"done",400)])
    elif i==8: run(1,[first],[(1,7,17,"done",4)],True)
    elif i==9: run(2,[first],[],True)
    else:
        rand=random.Random(442)
        for _ in range(25):
            run(7,[(j,rand.randint(1,7),rand.randrange(7,23),rand.choice(["paid","void","paid"]),rand.randrange(5)*10) for j in range(1,42)],
                [(j,rand.randint(1,41),rand.randrange(5,23),rand.choice(["done","new"]),rand.randrange(6)) for j in range(1,81)],True)

@task("A3","资源与前置条件优先级|强标签精确匹配|字段白名单|姓名空白与长度|标签规范与清空|数组边界和非法字符|嵌套局部更新|布尔严格校验|规范化无变化|可变容器隔离")
def preferences(m,i):
    p=dict(id=12,version=7,name="张三",tags=["a","b"],alerts=dict(sms=True,email=False))
    def check(body,expected=(422,{"error":"invalid"}),tag='"7"',profile=p):
        raw=deepcopy((profile,body))
        actual=m.patch(profile,tag,body)
        same(actual,expected,str((tag,body))[:75])
        same((profile,body),raw,"input changed")
        require(not (objects(actual)&objects((profile,body))),"shared mutable containers")
    def ok(body,**changes):
        target={**p,**changes}
        if target!=p:
            target["version"]+=1
        check(body,(200,target))
    if i==1:
        check({},(404,{"error":"missing"}),None,None)
        check(None,(428,{"error":"required"}),None)
        check({},(412,{"error":"stale"}),"*")
    elif i==2:
        for t in ("7",'"07"','W/"7"',' "7"','"7"\n','"6"', ""):
            check({"name":"ok"},(412,{"error":"stale"}),t)
    elif i==3:
        for b in ({},[],None,1,False,{"id":1},{"name":"z","version":7},{"tags":[],"other":0}):
            check(b)
    elif i==4:
        ok({"name":" \t"+"雪"*30+"\n"},name="雪"*30)
        for v in ("","  ","a"*31,10,None):
            check({"name":v})
    elif i==5:
        ok({"tags":["b","x","b","b","aa"]},tags=["b","x","aa"])
        ok({"tags":None},tags=[])
    elif i==6:
        ok({"tags":["z"]*10},tags=["z"])
        for v in (["z"]*11,["a",""],["a\n"],["é"],["A"],["a3"],["abc "],[None],"abc"):
            check({"tags":v})
    elif i==7:
        ok({"alerts":{"sms":False}},alerts=dict(sms=False,email=False))
        ok({"alerts":{"email":True},"name":" x ","tags":[]},alerts=dict(sms=True,email=True),tags=[],name="x")
    elif i==8:
        for v in ({},[],None,{"sms":1},{"sms":0},{"email":""},{"x":True},{"sms":False,"email":None}):
            check({"alerts":v})
    elif i==9:
        ok({"name":" 张三 ","alerts":{"email":False},"tags":["a","b","a"]})
    else:
        ok({"name":"kelly"},name="kelly")
        ok({"tags":["z"],"alerts":{"sms":False,"email":True}},tags=["z"],alerts=dict(sms=False,email=True))
