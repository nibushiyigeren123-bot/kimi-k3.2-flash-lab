"""Verify the published inputs, regrade all answers and compare both runs."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
IDS = [a+b for a in 'ABC' for b in '123']


def expect(actual, expected, label):
    if actual != expected:
        raise SystemExit(f'{label}: expected {expected!r}, got {actual!r}')


def read(name):
    return json.loads((ROOT/'results'/f'{name}.json').read_bytes())


def sha(data):
    return hashlib.sha256(data).hexdigest()


def launch(name):
    cmd = [sys.executable, '-I', '-B', '-X', 'utf8', name]
    result = subprocess.run(cmd, cwd=ROOT, capture_output=True, timeout=540)
    if result.returncode or result.stderr:
        raise SystemExit(result.stderr.decode('utf8', 'replace') or f'{name} failed')
    return json.loads(result.stdout)


def check(report):
    expect(report['checks'], checks, 'checks')
    expect([r['id'] for r in report['results']], IDS, 'IDs')
    states = {}
    for row in report['results']:
        q = row['id']
        expect(row.get('stderr', ''), '', q)
        expect(row.get('ungraded', ''), '', q)
        expect(row['question_sha256'], sha(questions[q]), q)
        expect(row['answer_sha256'], samples[q]['answer_sha256'], q)
        expect(row['total'], 10, q)
        expect([g['id'] for g in row['groups']], [f'{q}.{n:02}' for n in range(1, 11)], q)
        for g in row['groups']:
            expect(g['status'] in ('pass','fail'), True, g['id'])
            states[g['id']] = (g['test'], g['status'])
        expect(row['passed'], sum(g['status']=='pass' for g in row['groups']), q)
    expect(report['completed'], len(states), 'groups')
    expect(report['passed'], sum(r['passed'] for r in report['results']), 'passes')
    expect(report['fully_passed'], sum(r['passed']==10 for r in report['results']), 'full')
    return states


if __name__ == '__main__':
    entries = read('samples')
    expect([s['id'] for s in entries], IDS, 'samples')
    samples = {s['id']: s for s in entries}
    questions = {q:(ROOT/'questions'/f'{q}.md').read_bytes() for q in IDS}
    for q in IDS:
        expect(sha((ROOT/'prefix.txt').read_bytes()+questions[q]), samples[q]['request_sha256'], q)
        expect(sha((ROOT/'answers'/f'{q}.py').read_bytes()), samples[q]['answer_sha256'], q)
    checks = {p.name:sha(p.read_bytes()) for p in [ROOT/'judge.py', *(ROOT/'checks').glob('*.py')]}
    first = check(read('first'))
    second = check(read('rerun'))
    print('Inputs verified. Running 90 groups and two controls...', flush=True)
    run = launch('judge.py')
    now = check(run)
    for row in run['results']:
        print(row['id'], f"{row['passed']}/10", ' '.join(g['id'] for g in row['groups'] if g['status']=='fail'))
    print(f"Python {run['python']} / SQLite {run['sqlite']} | {run['passed']}/90 groups | {run['fully_passed']}/9 full")
    for k in first:
        expect(now[k], first[k], k + ' vs first')
        expect(now[k], second[k], k + ' vs rerun')
    expect(launch('controls.py'), read('controls'), 'controls')
    print('All group labels and outcomes match both published runs. A2 and C2 controls match.')
