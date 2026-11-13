;; Procedures as arguments — SICP §1.3.1
;; verbatim from SICP §1.3.1
(define (cube x) (* x x x))
(define (inc n) (+ n 1))
(define (sum term a next b)
  (if (> a b)
      0
      (+ (term a)
         (sum term (next a) next b))))
(define (sum-cubes a b)
  (sum cube a inc b))
(sum-cubes 1 10)
;; value: 3025
