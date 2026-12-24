import concurrent.futures
import sqlite3
import tempfile
import threading
from contextlib import contextmanager
from pathlib import Path

REG = {}

def task(q, labels):
    titles = labels.split("|")
    assert len(titles) == 10 and q not in REG
    def bind(fn):
        REG[q] = (fn, titles)
        return fn
    return bind

def require(condition, why):
    if not condition:
        raise AssertionError(why)

def short(x):
    s=repr(x)
    return s if len(s)<=230 else s[:225]+"..."

def same(got, want, where=""):
    def valid(a,b):
        if type(a) is not type(b):
            return False
        if type(a) is dict:
            return a.keys()==b.keys() and all(valid(a[k], b[k]) for k in b)
        if type(a) in (list,tuple):
            return len(a)==len(b) and all(valid(x,y) for x,y in zip(a,b))
        return a==b
    if not valid(got,want):
        raise AssertionError(f"{where} expected {short(want)}, got {short(got)}")

def objects(x):
    if type(x) is dict:
        return {id(x)}.union(*(objects(v) for v in x.values()))
    if type(x) in (list,tuple):
        return ({id(x)} if type(x) is list else set()).union(*(objects(v) for v in x))
    return set()

def db_open(path):
    return sqlite3.connect(path,timeout=8, isolation_level=None)

@contextmanager
def database(schema):
    with tempfile.TemporaryDirectory(prefix="backend-exam-") as folder:
        path = str(Path(folder)/"exam.sqlite")
        db = db_open(path)
        try:
            db.executescript(schema)
            yield db, path
        finally:
            db.close()

def race(path, count, action):
    barrier=threading.Barrier(count,timeout=8)
    def worker(i):
        con=db_open(path)
        try:
            barrier.wait()
            result=action(con,i)
            require(not con.in_transaction,"worker left transaction open")
            return result
        finally:
            con.close()
    with concurrent.futures.ThreadPoolExecutor(max_workers=count) as pool:
        return list(pool.map(worker,range(count)))

class Meter(sqlite3.Cursor):
    def row(self,r):
        if r is not None:
            self.connection.rows+=1
        return r
    def fetchone(self):
        return self.row(super().fetchone())
    def fetchall(self):
        rows=super().fetchall()
        self.connection.rows+=len(rows)
        return rows
    def fetchmany(self,*args,**kw):
        rows=super().fetchmany(*args,**kw)
        self.connection.rows+=len(rows)
        return rows
    def __next__(self):
        return self.row(super().__next__())

class ReadDB(sqlite3.Connection):
    def cursor(self,*args,**kw):
        if not args and not kw:
            return super().cursor(factory=Meter)
        return super().cursor(*args,**kw)
    def execute(self,sql,params=()):
        return self.cursor().execute(sql,params)
    def start_meter(self):
        self.rows=0
        self.statements=[]
        self.original=(self.isolation_level,self.row_factory,self.text_factory,self.total_changes)
        self.set_trace_callback(self.statements.append)
    def verify(self, bound=None):
        self.set_trace_callback(None)
        same(len(self.statements),1,"SQL statement count")
        require(self.statements[0].lstrip().upper().startswith(("SELECT","WITH","--","/*")),"read-only SELECT required")
        same((self.isolation_level,self.row_factory,self.text_factory,self.total_changes),self.original,"connection modified")
        require(not self.in_transaction,"open transaction")
        if bound is not None:
            require(self.rows<=bound,f"fetched {self.rows}, limit {bound}")
