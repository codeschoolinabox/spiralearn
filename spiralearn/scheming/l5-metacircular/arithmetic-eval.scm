;; Programs as data: an evaluator for arithmetic expressions — SICP §4.1
;; own, on the section's idea
;; The expression is a list built with quote; its operator is looked up, and
;; the host's procedure is applied to the evaluated operands with apply.
(define (arith-eval exp)
  (if (number? exp)
      exp
      (apply (operator-procedure (car exp))
             (eval-operands (cdr exp)))))
(define (eval-operands exps)
  (if (null? exps)
      '()
      (cons (arith-eval (car exps))
            (eval-operands (cdr exps)))))
(define (operator-procedure symbol)
  (cond ((eq? symbol '+) +)
        ((eq? symbol '-) -)
        ((eq? symbol '*) *)
        (else 'unknown-operator)))
(arith-eval '(+ (* 3 (+ (* 2 4) (+ 3 5))) (+ (- 10 7) 6)))
;; value: 57
