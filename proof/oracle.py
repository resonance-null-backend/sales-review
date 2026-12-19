"""Recompute signed balances in integral cents without importing the TypeScript implementation."""
from decimal import Decimal
from collections import Counter
import json,sys
from pathlib import Path
out=Path(sys.argv[1])
def cents(v):
    if isinstance(v,str):return None
    x=Decimal(str(v))*100
    assert x==int(x)
    return int(x)
def delta(d):
    m=Counter()
    for k in ('shipping','total'):m[k]=cents(d[k])
    for row in d['items']:
        s=row['id']
        m[s+'q']+=row['qty']
        c=cents(row['total'])
        if c is None:m['bad']=None
        else:m[s+'t']+=c
    return m
report={}
traces=json.loads((out/'traces.json').read_text())
for name in ['delivery','gift','promo13','promo33','promo42']:
    records=iter((out/(name+'.jsonl')).read_text().splitlines())
    root=json.loads(next(records))['root']
    start=delta(root)
    simple=name in ('delivery','gift')
    if simple:assert start['total']==(1800 if name=='delivery' else 800)
    else:
        n,m=int(name[5]),int(name[6])
        assert start['total']==500*n+1000*m-400*((n+m)//3)
    book={'':(start,Counter(),True)}
    seen=Counter()
    first={}
    for line in records:
        h,d,ir=json.loads(line)
        p,_,a=h.rpartition(' ')
        ci,paid,valid=book[p]
        x=delta(d)
        bad=set()
        if None in x.values():
            bad.add('nonfinite')
        if any(cents(i['total']) is not None and cents(i['total'])<0 for i in d['items']):bad.add('negative_line_'+a[0])
        for s in 'ab':
            if x[s+'q']!=(int(a[2:]) if s==a[1] else 0):bad.add('qty')
        if simple:
            want={'D':300,'a':0 if name=='gift' else 1000,'b':500}[a[1]]
            if x['total'] is not None and x['total']!=want:bad.add('face_value_'+a[0])
            if x['shipping']!=(300 if a[1]=='D' else 0):bad.add('shipping')
        if None not in x.values():
            ci,paid=ci.copy(),paid.copy()
            if a[0]=='i':ci.subtract(x);paid.update(x)
            if a[0]=='r':paid.subtract(x)
            if a[0]=='c':ci.subtract(x)
            for label,w in [('ci',ci),('ir',paid)]:
                for k,v in w.items():
                    if v<0:bad.add(label+'_'+k)
            if valid:
                for s in 'ab':assert paid[s+'t']==cents(dict(ir).get(s,0)),(h,d,ir)
        book[h]=(ci,paid,valid and not bad)
        if valid and bad:
            seen['any']+=1
            for b in sorted(bad):
                seen[b]+=1
                if b not in first:first[b]=[h,d]
        if not valid:seen['already_bad_prefix']+=1
    assert list(book)[1:]==[' '.join(h) for h in traces['delivery' if simple else name]]
    report[name]={'traces':len(book)-1,'first_failures':dict(seen),'examples':first}
    print(name,len(book)-1,dict(seen),{k:v[0] for k,v in first.items()})
(out/'report.json').write_text(json.dumps(report,indent=2)+'\n')
if '--clean' in sys.argv:assert not any(item['first_failures'] for item in report.values())
