;; apply as a procedure: a list of arguments handed to a procedure — SICP §4.1.4
;; own, on the section's idea
(apply (lambda (a b c d) (+ a b c d)) (list 1 2 3 4))
;; value: 10
