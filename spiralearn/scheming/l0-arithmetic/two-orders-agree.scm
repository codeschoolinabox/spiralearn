;; One combination, two evaluation orders, one answer — SICP §1.1.5
;; own, on the section's idea
;; Primitives are strict, so applicative and normal order reduce this the same way.
(+ (* 2 3) (- 10 6))
;; value: 10
