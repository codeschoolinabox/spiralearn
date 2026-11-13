;; A counter that remembers — SICP §3.1.1
;; own, on the section's idea
(define (make-counter)
  (let ((count 0))
    (lambda ()
      (set! count (+ count 1))
      count)))
(define c1 (make-counter))
(define c2 (make-counter))
(c1)
(c1)
(c2)
(c1)
;; value: 3
