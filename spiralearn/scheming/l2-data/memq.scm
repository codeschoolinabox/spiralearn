;; Quotation — SICP §2.3.1
;; after SICP §2.3.1: SICP's false defined first
(define false #f)
(define (memq item x)
  (cond ((null? x) false)
        ((eq? item (car x)) x)
        (else (memq item (cdr x)))))
(memq 'apple '(x (apple sauce) y apple pear))
;; value: (apple pear)
