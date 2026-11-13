;; Streams are delayed lists — SICP §3.5.1
;; after SICP §3.5.1: even? (defined here) in place of prime?, 10001 in place of
;; 10000, and the stream primitives defined here; cons-stream is the form
(define the-empty-stream '())
(define (stream-null? s) (null? s))
(define (stream-car stream) (car stream))
(define (stream-cdr stream) (force (cdr stream)))
(define (stream-ref s n)
  (if (= n 0)
      (stream-car s)
      (stream-ref (stream-cdr s) (- n 1))))
(define (stream-enumerate-interval low high)
  (if (> low high)
      the-empty-stream
      (cons-stream
       low
       (stream-enumerate-interval (+ low 1) high))))
(define (stream-filter pred stream)
  (cond ((stream-null? stream) the-empty-stream)
        ((pred (stream-car stream))
         (cons-stream (stream-car stream)
                      (stream-filter pred
                                     (stream-cdr stream))))
        (else (stream-filter pred (stream-cdr stream)))))
(define (even? n) (= (remainder n 2) 0))
(stream-car
 (stream-cdr
  (stream-filter even?
                 (stream-enumerate-interval 10001 1000000))))
;; value: 10004
