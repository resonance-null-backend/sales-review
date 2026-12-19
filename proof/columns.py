"""Bind the executable Lean checker to six columns of each finite TS trace."""
import sys,json,hashlib,subprocess,os
from pathlib import Path
from decimal import Decimal
out=Path(sys.argv[1])
work=Path(sys.argv[2]).resolve()
def columns(doc):
    def cents(v):
        assert not isinstance(v,str),v
        x=Decimal(str(v))*100
        assert x==int(x)
        return int(x)
    return [cents(doc['total']),cents(doc['shipping'])]+[
        sum(int(r[f]) if f=='qty' else cents(r[f]) for r in doc['items'] if r['id']==sku)
        for sku in ('a','b') for f in ('qty','total')]
records=[];rejects=[];skipped=0
for file in sorted(out.glob('*.jsonl')):
    rows=iter(file.read_text().splitlines())
    start=columns(json.loads(next(rows))['root'])
    states={'':[]}
    for l in rows:
        h,d,_=json.loads(l)
        hist=states[h.rpartition(' ')[0]]+[(h.split()[-1][0],d)]
        states[h]=hist
        if any(isinstance(v,str) for k,doc in hist for v in [doc['total'],doc['shipping']]+[r['total'] for r in doc['items']]):
            skipped+=1
            continue
        vectors=[(k,columns(doc)) for k,doc in hist]
        for j,q in enumerate(start):
            label=file.stem+'.'+h.replace(' ','-')+'.'+str(j)
            seq=[(k,v[j]) for k,v in vectors]
            records.append(' '.join([label,str(q)]+[k+str(val) for k,val in seq]))
            i=c=r=0
            for k,val in seq:
                if k=='i':i+=val
                elif k=='c':c+=val
                else:r+=val
                if val<0 or i+c>q or r>i:
                    rejects.append(label)
                    break
f=work/'ledger.txt'
f.write_text('\n'.join(records)+'\n')
run=subprocess.run(['lean','-j1','--run','Replay.lean',str(f)],cwd=work,env={**os.environ,'LEAN_PATH':'.'},text=True,stdout=subprocess.PIPE,timeout=140,check=True)
lines=run.stdout.splitlines()
assert lines[:-1]==rejects and lines[-1]==f'accepted {len(records)-len(rejects)} / {len(records)}',(lines[:5],rejects[:5])
summary={'column_order':['total','shipping','a.qty','a.total','b.qty','b.total'],'input_sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'skipped_nonfinite_histories':skipped,'lean':lines[-1],'rejected':rejects}
print(out.name,lines[-1],'nonfinite histories:',skipped)
(out/'lean-replay.json').write_text(json.dumps(summary,indent=2)+'\n')
