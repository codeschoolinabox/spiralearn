;; Sharing and identity — SICP §3.3.1
;; after SICP §3.3.1: its set-to-wow! inlined as one set-car!
(define x (list 'a 'b))
(define z1 (cons x x))
(set-car! (car z1) 'wow)
z1
;; value: ((wow b) wow b)
