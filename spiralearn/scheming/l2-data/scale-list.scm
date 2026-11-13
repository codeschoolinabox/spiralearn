;; Mapping over lists — SICP §2.2.1
;; after SICP §2.2.1: verbatim but for SICP's nil, written '() here
(define (map proc items)
  (if (null? items)
      '()
      (cons (proc (car items))
            (map proc (cdr items)))))
(define (scale-list items factor)
  (map (lambda (x) (* x factor))
       items))
(scale-list (list 1 2 3 4 5) 10)
;; value: (10 20 30 40 50)
