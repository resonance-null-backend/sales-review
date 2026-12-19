"""Finite trace coverage. Check each positive witness and ask CaDiCaL for omissions."""
from itertools import combinations
from pathlib import Path
import json, hashlib, subprocess, sys
OUT=Path(sys.argv[1])
OUT.mkdir(exist_ok=True,parents=True)
def digest(b):return hashlib.sha256(b).hexdigest()
def model(qs,depth):
    names='abD'[:len(qs)]
    actions=[op+s+str(k) for op in 'icr' for s,n in zip(names,qs) for k in range(1,n+1)]
    # Independent generator counts documents, not automaton transitions.
    def gen(hist):
        if len(hist)==depth:
            yield hist
            return
        for a in actions:
            s=a[1]
            cap=qs[names.index(s)]
            i,c,r=(sum(int(z[2:]) for z in hist+[a] if z[:2]==op+s) for op in 'icr')
            if c+i<=cap and r<=i:yield from gen(hist+[a])
    histories=list(gen([]))
    assert len({tuple(h) for h in histories})==len(histories)
    v={}; clauses=[]
    def var(*args):return v.setdefault(args,len(v)+1)
    def one(row):
        clauses.append(row)
        clauses.extend([-a,-b] for a,b in combinations(row,2))
    def advance(st,s,a):
        u,p=st
        if s!=a[1]:return st
        n=int(a[2:])
        return {'i':(u-n,p+n),'c':(u-n,p),'r':(u,p-n)}[a[0]]
    # Each SKU has exactly one (unallocated, billed) state. A command determines the next.
    for t in range(depth):one([var(t,a) for a in actions])
    for s,n in zip(names,qs):
        states=[(u,p) for u in range(n+1) for p in range(n+1-u)]
        clauses.append([var(0,s,(n,0))])
        for t in range(depth+1):
            one([var(t,s,st) for st in states])
            if t==depth:continue
            for st in states:
                for a in actions:
                    dest=advance(st,s,a)
                    rhs=[var(t+1,s,dest)] if dest in states else []
                    clauses.append([-var(t,s,st),-var(t,a)]+rhs)
    base=len(clauses)
    # Index implication clauses by negative literal. Validate full SAT assignments for every trace.
    pos=[c for c in clauses if all(k>0 for k in c)]
    bykey={}
    for c in clauses:
        if c[0]<0:bykey.setdefault(-c[0],[]).append(c)
    blocks=[]
    for h in histories:
        truth={var(t,a) for t,a in enumerate(h)}
        for s,n in zip(names,qs):
            st=n,0
            truth.add(var(0,s,st))
            for t,a in enumerate(h):
                st=advance(st,s,a)
                truth.add(var(t+1,s,st))
        assert all(any(k in truth for k in c) for c in pos)
        for k in truth:
            for c in bykey.get(k,[]):
                assert any((lit in truth if lit>0 else -lit not in truth) for lit in c)
        blocks.append([-var(t,a) for t,a in enumerate(h)])
    def solve(extra,exitcode,statement):
        full=clauses+extra
        b=('p cnf %s %s\n'%(len(v),len(full))+''.join(' '.join(map(str,c))+' 0\n' for c in full)).encode()
        proc=subprocess.run(['cadical','-q'],input=b,capture_output=True,timeout=60)
        assert proc.returncode==exitcode and statement in proc.stdout,(proc.stdout,proc.stderr)
        if exitcode==10:
            vals={int(k) for row in proc.stdout.decode().splitlines() if row.startswith('v ') for k in row.split()[1:]}
            assert set(-k for k in blocks[-1])<=vals
        return digest(b)
    missing=solve(blocks[:-1],10,b's SATISFIABLE')
    terminal=solve(blocks,20,b's UNSATISFIABLE')
    return {'start':qs,'length':depth,'variables':len(v),'clauses_before_blocking':base,
            'full_assignments_checked':len(histories),'remaining':'UNSAT','cnf_sha256':terminal,
            'omit_one':'SAT','recovered':histories[-1],'omit_sha256':missing}, histories
models={'delivery':([1,1,1],6),'promo13':([1,3],4),'promo33':([3,3],4),'promo42':([4,2],4)}
summary={'solver':subprocess.check_output(['cadical','--version'],text=True).strip(),'models':{}}
traces={}
for key,(qs,n) in models.items():
    # Include histories ending before the maximum depth as well.
    summary['models'][key]=[]
    traces[key]=[]
    for d in range(1,n+1):
        info,hs=model(qs,d)
        traces[key]+=hs
        summary['models'][key].append(info)
    print(key,len(traces[key]),flush=True)
blob=(json.dumps(traces,separators=(',',':'))+'\n').encode()
summary['traces_sha256']=digest(blob)
(OUT/'traces.json').write_bytes(blob)
(OUT/'sat.json').write_text(json.dumps(summary,indent=2)+'\n')
