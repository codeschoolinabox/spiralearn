;; Mutable list structure — SICP §3.3.1
;; after SICP §3.3.1, Exercise 3.12: append! and last-pair verbatim, the
;; exercise's driver shortened to one append! and a look at x
(define (append! x y)
  (set-cdr! (last-pair x) y)
  x)
(define (last-pair x)
  (if (null? (cdr x))
      x
      (last-pair (cdr x))))
(define x (list 'a 'b))
(define y (list 'c 'd))
(append! x y)
x
;; value: (a b c d)
