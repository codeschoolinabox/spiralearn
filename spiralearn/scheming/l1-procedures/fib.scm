;; Tree recursion — SICP §1.2.2
;; verbatim from SICP §1.2.2
(define (fib n)
  (cond ((= n 0) 0)
        ((= n 1) 1)
        (else (+ (fib (- n 1))
                 (fib (- n 2))))))
(fib 10)
;; value: 55
