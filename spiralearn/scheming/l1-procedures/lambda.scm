;; Constructing procedures using lambda — SICP §1.3.2
;; after SICP §1.3.2: its square inlined as (* z z)
((lambda (x y z) (+ x y (* z z))) 1 2 3)
;; value: 12
