;; Using let to create local variables — SICP §1.3.2
;; after SICP §1.3.2 (the let is verbatim, the outer define states its "x is 2"):
;; a let's bindings see the outer x, its body the inner one
(define x 2)
(let ((x 3)
      (y (+ x 2)))
  (* x y))
;; value: 12
