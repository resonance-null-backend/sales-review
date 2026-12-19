"""Mutation checks fail only for the expected theorem diagnostic."""
from pathlib import Path
import tempfile,subprocess,re,json,sys
src=Path(__file__).with_name('Ledger.lean').read_text()
result=[]
with tempfile.TemporaryDirectory() as d:
    for old,new,theorem in [
        ('| .refund => s.ir','| .refund => s.ci','step_iff'),
        ('(openFreight - billedFreight)','(openFreight - openFreight)','freight_reserved'),
        ('if r > d - r then','if r + 1 > d - r then','half_conserves')]:
        assert src.count(old)==1
        path=Path(d)/'Wrong.lean'
        path.write_text(src.replace(old,new))
        p=subprocess.run(['lean','-j1',path.name],cwd=d,text=True,capture_output=True,timeout=60)
        first=src[:src.index('theorem '+theorem)].count('\n')+1
        end=src[:src.index('\ntheorem ',src.index('theorem '+theorem))].count('\n')+1
        lines=[l for l in p.stdout.splitlines() if (m:=re.match(r'Wrong.lean:(\d+):\d+: error',l)) and first<=int(m[1])<=end]
        assert p.returncode==1 and lines,(theorem,p.stdout[:350])
        result.append(dict(old=old,new=new,rejectedAt=theorem,error=lines[0]))
print(json.dumps(result,indent=2,ensure_ascii=False))
