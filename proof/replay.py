"""Reproduce the two builds in scratch space from a pinned, unmodified Git tree."""
from pathlib import Path
import tempfile,sys,subprocess as sp,shutil,hashlib,re
here=Path(__file__).resolve().parent
pin='5b6f317d85b07283de7091f2412f5c4435942198'
repo=Path(sys.argv[1]).resolve()
out=Path(sys.argv[2]).resolve()
out.mkdir(parents=True,exist_ok=False)
formal='--formal' in sys.argv
def run(args,cwd=here,rc=0):
    call=sp.run(list(map(str,args)),cwd=cwd,capture_output=True,timeout=240)
    if call.returncode!=rc:
        raise RuntimeError((str(args[0]),call.returncode,call.stdout.decode()[-1500:],call.stderr.decode()[-1500:]))
    return call.stdout,call.stderr
def compare(f,p):
    if f.read_bytes()!=p.read_bytes():raise RuntimeError('evidence differs: '+str(f))
def git(*args):return run(['git','-C',repo,*args])[0]
assert git('rev-parse',pin+'^{commit}').decode().strip()==pin
deps=repo/'node_modules'
assert (deps/'.bin/tsc').exists() and (deps/'.bin/jest').exists(), 'install locked dev dependencies first'
def suite(directory,tag,n,miss=0):
    a,b=run(['node_modules/.bin/jest','--config=./config/jest.js','--runInBand','--coverage','--colors=false','--no-cache'],
            cwd=directory,rc=1 if miss else 0)
    log=(a+b).decode().replace(str(directory),'<scratch>').replace(str(repo),'<source>')
    expected=f'Tests:       '+(f'{miss} failed, ' if miss else '')+f'{n} passed, {n+miss} total'
    assert expected in log,(expected,log[-600:])
    if not miss: assert re.search(r'All files\s+\|\s*100\s*\|\s*100\s*\|\s*100\s*\|\s*100\s*\|',log)
    (out/(tag+'.log')).write_text(log)
    print(tag,expected,flush=True)
with tempfile.TemporaryDirectory() as td:
    tmp=Path(td)
    if formal:
        for name in ['Ledger.lean','Replay.lean']:shutil.copy(here/name,tmp/name)
        result=run(['lean','-j1','-DwarningAsError=true','-o','Ledger.olean','Ledger.lean'],cwd=tmp)[0].decode()
        assert 'sorryAx' not in result and result.count("'Sales.")==13
        (out/'lean.log').write_text(result)
        run([sys.executable,'schedules.py',out])
        compare(out/'traces.json',here/'evidence/traces.json')
    else:
        shutil.copy(here/'evidence/traces.json',out)
    folder=tmp/'sales'
    folder.mkdir()
    for path in git('ls-tree','-r','--name-only',pin,'--','package.json','tsconfig.json','config','src','examples').decode().splitlines():
        p=folder/path
        p.parent.mkdir(parents=True,exist_ok=True)
        p.write_bytes(git('show',pin+':'+path))
    (folder/'node_modules').symlink_to(deps,target_is_directory=True)
    for name in ['before','after']:
        fixed=name=='after'
        if fixed:
            run(['git','apply','--check',here/'sales.patch'],cwd=folder)
            run(['git','apply',here/'sales.patch'],cwd=folder)
            compare(folder/'src/tests/ledger.spec.js',here/'ledger.spec.js')
        run(['node_modules/.bin/tsc','--pretty','false'],cwd=folder)
        suite(folder,name,79 if fixed else 55)
        sub=out/name
        sub.mkdir()
        (sub/'cases.json').write_bytes(run(['node','ledger.spec.js',folder,'pass' if fixed else 'fail'])[0])
        run(['node','arithmetic.cjs',folder,sub]+(['--clean'] if fixed else []))
        shutil.copy(out/'traces.json',sub)
        run(['node','histories.cjs',folder,sub])
        run([sys.executable,'oracle.py',sub]+(['--clean'] if fixed else []))
        (sub/'traces.json').unlink()
        if formal:print(run([sys.executable,'columns.py',sub,tmp])[0].decode().strip())
        for f in sub.iterdir():compare(f,here/'evidence'/name/f.name)
        if not fixed:
            test=folder/'src/tests/ledger.spec.js'
            shutil.copy(here/'ledger.spec.js',test)
            suite(folder,'original-with-new-tests',59,20)
            test.unlink()
            shutil.rmtree(folder/'build')
    print('Exact replay of captured cases, first failures, arithmetic and traces.',flush=True)
