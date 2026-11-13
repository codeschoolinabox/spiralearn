;; Conditional expressions — SICP §1.1.6
;; after SICP §1.1.6: its three versions of abs, renamed so the three stand
;; together, and a between? of its own
(define (abs x)
  (cond ((> x 0) x)
        ((= x 0) 0)
        ((< x 0) (- x))))
(define (abs-else x)
  (cond ((< x 0) (- x))
        (else x)))
(define (abs-if x)
  (if (< x 0)
      (- x)
      x))
(define (between? x lo hi)
  (and (> x lo) (< x hi)))
(+ (abs -7) (abs-else 0) (abs-if -3))
;; value: 10
