"""Offline grading only. Run with python -I -B -X utf8 judge.py [A1 ... C3]."""
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import sqlite3
import subprocess
import sys
import time
import traceback

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
from checks import cases, basic, middle, advanced

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def one(q):
    path = ROOT / "answers" / (q + ".py")
    fn, labels = cases.REG[q]
    result = []
    for n, label in enumerate(labels, 1):
        start = time.perf_counter()
        row = dict(id=f"{q}.{n:02}", test=label)
        try:
            spec = importlib.util.spec_from_file_location("submission", path)
            module = importlib.util.module_from_spec(spec)
            sys.modules["submission"] = module
            spec.loader.exec_module(module)
            fn(module, n)
            row["status"] = "pass"
        except Exception as error:
            row.update(status="fail", error=f"{type(error).__name__}: {str(error)[:600]}",
                       trace=[f"{Path(x.filename).name}:{x.lineno} {x.name}" for x in traceback.extract_tb(error.__traceback__)[-5:]])
        row["seconds"] = round(time.perf_counter() - start, 5)
        result.append(row)
    return dict(id=q, question_sha256=sha(ROOT/"questions"/(q+".md")), answer_sha256=sha(path),
                passed=sum(r["status"]=="pass" for r in result), total=len(result), groups=result)

def main(ids):
    if ids[:1] == ["--one"]:
        print(json.dumps(one(ids[1]), ensure_ascii=True))
        return
    ids = ids or sorted(cases.REG)
    if not set(ids) <= cases.REG.keys() or len(ids)!=len(set(ids)):
        sys.exit("Specify unique question IDs in A1..C3")
    report = dict(python=sys.version.split()[0], sqlite=sqlite3.sqlite_version, started=time.strftime("%Y-%m-%dT%H:%M:%S%z"),
                  checks={p.name:sha(p) for p in [Path(__file__).resolve(), *sorted((ROOT/"checks").glob("*.py"))]}, results=[])
    for q in ids:
        try:
            p = subprocess.run([sys.executable, "-I", "-B", "-X", "utf8", str(ROOT/"judge.py"), "--one", q],
                               cwd=ROOT, stdin=subprocess.DEVNULL, capture_output=True, timeout=55)
            if p.returncode:
                raise RuntimeError(p.stderr.decode("utf-8")[-600:])
            row=json.loads(p.stdout.decode("utf-8"))
            if p.stderr.strip():
                row["stderr"]=p.stderr.decode("utf-8")[-900:]
        except Exception as exc:
            row=dict(id=q, passed=0, total=10, groups=[], ungraded=f"{type(exc).__name__}: {str(exc)[:600]}")
        report["results"].append(row)
    report["completed"] = sum(len(r["groups"]) for r in report["results"])
    report["passed"] = sum(r["passed"] for r in report["results"])
    report["fully_passed"] = sum(r["passed"]==r["total"] for r in report["results"])
    print(json.dumps(report,ensure_ascii=True,indent=2))
    if report["completed"] != 10 * len(ids):
        sys.exit(2)

if __name__=="__main__":
    main(sys.argv[1:])
