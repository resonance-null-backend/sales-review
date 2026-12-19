import Ledger
open Sales

-- Input contains one independent column per line. Each event is an
-- i/c/r prefix followed by its signed quantity or exact integer cents.
def parseMove (s : String) : IO Move := do
  let some value := (s.drop 1).toString.toInt? | throw (IO.userError "bad amount")
  match s.toList.head? with
  | some 'i' => return ⟨.invoice,value⟩
  | some 'c' => return ⟨.cancel,value⟩
  | some 'r' => return ⟨.refund,value⟩
  | _ => throw (IO.userError "bad kind")

def main (args : List String) : IO Unit := do
  let [file] := args | throw (IO.userError "one input file expected")
  let mut count := 0
  let mut accepted := 0
  for line in (← IO.FS.lines file) do
    let label :: first :: entries := line.splitOn " " | throw (IO.userError "bad row")
    let some start := first.toNat? | throw (IO.userError "bad start")
    if entries.isEmpty then throw (IO.userError "no events")
    let ok := check ⟨start,0⟩ (← entries.mapM parseMove)
    count := count + 1
    if ok then accepted := accepted + 1 else IO.println label
  IO.println s!"accepted {accepted} / {count}"
