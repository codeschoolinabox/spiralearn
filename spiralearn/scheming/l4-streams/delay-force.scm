;; delay and force — SICP §3.5.1
;; own, on the section's idea
(define promise (delay (* 6 7)))
(force promise)
;; value: 42
