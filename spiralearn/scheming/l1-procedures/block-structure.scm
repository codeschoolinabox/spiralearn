;; Internal definitions and block structure — SICP §1.1.8
;; verbatim from SICP §1.1.8, with average from §1.1.7, square from §1.1.4 and abs
;; from §1.1.6; its value is a float, so it carries no value line
(define (abs x)
  (cond ((> x 0) x)
        ((= x 0) 0)
        ((< x 0) (- x))))
(define (average x y)
  (/ (+ x y) 2))
(define (sqrt x)
  (define (good-enough? guess)
    (< (abs (- (square guess) x)) 0.001))
  (define (improve guess)
    (average guess (/ x guess)))
  (define (sqrt-iter guess)
    (if (good-enough? guess)
        guess
        (sqrt-iter (improve guess))))
  (sqrt-iter 1.0))
(define (square x) (* x x))
(sqrt 2)
