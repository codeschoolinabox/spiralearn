;; List operations — SICP §2.2.1
;; after SICP §2.2.1: its list-ref, length and append, and a line combining them
(define (list-ref items n)
  (if (= n 0)
      (car items)
      (list-ref (cdr items) (- n 1))))
(define squares (list 1 4 9 16 25))
(define (length items)
  (if (null? items)
      0
      (+ 1 (length (cdr items)))))
(define (append list1 list2)
  (if (null? list1)
      list2
      (cons (car list1) (append (cdr list1) list2))))
(define odds (list 1 3 5 7))
(list (+ (list-ref squares 3) (length odds)) (append squares odds))
;; value: (20 (1 4 9 16 25 1 3 5 7))
