;; Nested combinations — SICP §1.1.1
;; verbatim from SICP §1.1.1
(+ (* 3 5) (- 10 6))
(+ (* 3
      (+ (* 2 4)
         (+ 3 5)))
   (+ (- 10 7)
      6))
;; value: 57
