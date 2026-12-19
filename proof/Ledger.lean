import Init

/- A column of the sales ledger, in cents or integer units. Use separately
   for the document, shipping and each SKU. No conversion from JS is assumed. -/
namespace Sales
structure Balance where
  ci : Int
  ir : Int
  deriving DecidableEq, Repr
inductive Kind where | invoice | cancel | refund deriving Repr
structure Move where
  kind : Kind
  value : Int
  deriving Repr
def capacity (s : Balance) (k : Kind) :=
  match k with | .invoice | .cancel => s.ci | .refund => s.ir
def step (s : Balance) (m : Move) : Balance :=
  match m.kind with
  | .invoice => ⟨s.ci - m.value, s.ir + m.value⟩
  | .cancel => ⟨s.ci - m.value, s.ir⟩
  | .refund => ⟨s.ci, s.ir - m.value⟩
def allowed (s : Balance) (m : Move) : Bool :=
  decide (0 ≤ m.value ∧ m.value ≤ capacity s m.kind)
def valid (s : Balance) : Prop := 0 ≤ s.ci ∧ 0 ≤ s.ir
def check (s : Balance) : List Move → Bool
  | [] => true
  | m::ms => allowed s m && check (step s m) ms

theorem scope_identity (t i c r : Int) :
    t - c - r = (t - c - i) + (i - r) := by omega

theorem step_iff (s : Balance) (m : Move) (hs : valid s) (hm : 0 ≤ m.value) :
    allowed s m = true ↔ valid (step s m) := by
  unfold allowed
  rw [show ∀ (p : Prop) [Decidable p], decide p = true ↔ p from fun _ _ => ⟨of_decide_eq_true, decide_eq_true⟩]
  obtain ⟨k,v⟩ := m
  cases k <;> simp [valid, step, capacity] at * <;> omega

theorem balance_of_every_prefix (s : Balance) (xs ys : List Move)
    (hs : valid s) (h : check s (xs ++ ys) = true) :
    valid (xs.foldl step s) := by
  induction xs generalizing s with
  | nil => exact hs
  | cons m ms ih =>
    simp only [List.cons_append, check, Bool.and_eq_true] at h
    have hpos : 0 ≤ m.value := (of_decide_eq_true h.1).1
    exact ih _ ((step_iff s m hs hpos).mp h.1) h.2

-- A line proposal is used only if it is valid. In JS the backup is a
-- re-selection from the line's own CI/IR pool. It must itself be bounded.
def allocate (proposal backup cap : Int) :=
  if 0 ≤ proposal ∧ proposal ≤ cap then proposal else backup

theorem line_guard (s : Balance) (k : Kind) (v b : Int)
    (h : 0 ≤ b ∧ b ≤ capacity s k) :
    allowed s ⟨k, allocate v b (capacity s k)⟩ = true := by
  apply decide_eq_true
  simp only [allocate]
  split <;> assumption

theorem unchanged_valid (p b cap : Int) (h : 0 ≤ p ∧ p ≤ cap) :
    allocate p b cap = p := by simp [allocate, h]

theorem refund_counterexample :
    check ⟨3000,0⟩ [⟨.invoice,2100⟩,⟨.refund,3000⟩] = false := by decide
theorem refund_repaired :
    check ⟨3000,0⟩ [⟨.invoice,2100⟩,⟨.refund,2100⟩] = true := by decide

def lastBill (openTotal openFreight billedFreight : Int) :=
  max 0 (openTotal - (openFreight - billedFreight))

theorem freight_reserved (t f b : Int) (h : 0 ≤ b ∧ b ≤ f ∧ f ≤ t) :
    0 ≤ lastBill t f b ∧ lastBill t f b ≤ t ∧ t - lastBill t f b = f - b := by
  unfold lastBill
  omega

theorem final_no_freight (t : Int) (h : 0 ≤ t) :
    lastBill t 0 0 = t := by unfold lastBill; omega

-- Tie rules on a Euclidean quotient q and remainder r, 0 <= r < d.
def high (q r d : Nat) := q + if r ≥ d - r then 1 else 0
def low (q r d : Nat) := q + if r > d - r then 1 else 0

theorem tie_only (q r d : Nat) (h : r < d) :
    low q r d ≤ high q r d ∧ high q r d ≤ low q r d + 1 ∧
    (low q r d ≠ high q r d ↔ r + r = d) := by
  unfold low high
  split <;> split <;> omega

theorem complementary_parts (a b r d : Nat) (hr : 0 < r) (hd : r < d) :
    low a r d + high b (d-r) d = a+b+1 := by
  unfold low high
  split <;> split <;> omega

theorem half_conserves (c : Nat) :
    low (c/2) (c%2) 2 + high (c/2) (c%2) 2 = c := by
  unfold low high
  split <;> split <;> omega

-- Moving an out-of-range amount back into an adjustment preserves the target.
theorem rebalance (x y adj : Int) : y + (adj + (x-y)) = x + adj := by omega
end Sales
#print axioms Sales.scope_identity
#print axioms Sales.step_iff
#print axioms Sales.balance_of_every_prefix
#print axioms Sales.line_guard
#print axioms Sales.unchanged_valid
#print axioms Sales.refund_counterexample
#print axioms Sales.refund_repaired
#print axioms Sales.freight_reserved
#print axioms Sales.final_no_freight
#print axioms Sales.tie_only
#print axioms Sales.complementary_parts
#print axioms Sales.half_conserves
#print axioms Sales.rebalance
