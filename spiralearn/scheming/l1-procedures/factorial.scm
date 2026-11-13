;; Linear recursion and iteration — SICP §1.2.1
;; after SICP §1.2.1: the iterative version renamed factorial-iter so both stand
;; together, and a line comparing them
(define (factorial n)
  (if (= n 1)
      1
      (* n (factorial (- n 1)))))
(define (factorial-iter n)
  (fact-iter 1 1 n))
(define (fact-iter product counter max-count)
  (if (> counter max-count)
      product
      (fact-iter (* counter product)
                 (+ counter 1)
                 max-count)))
(list (= (factorial 6) (factorial-iter 6)) (factorial 6))
;; value: (#t 720)
