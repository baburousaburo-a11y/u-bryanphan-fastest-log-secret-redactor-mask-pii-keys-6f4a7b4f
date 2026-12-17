# u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/baburousaburo-a11y/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/baburousaburo-a11y/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/reward.svg)

Swift Log Redactor: mask API keys, email addresses and 16-digit card
numbers in a raw log in pure Node, least CPU time wins. The three
passes run in the brief's exact order, each on the text the previous
pass produced. The log is read and written as latin1, so every byte
outside a match is preserved exactly (all pattern characters are
ASCII, and bytes of multi-byte UTF-8 characters can neither join a
match nor count as word characters) while the string stays one-byte.
Keys and cards use the brief's regular expressions; emails are
scanned around each `@` -- maximal local run before it, rightmost
usable dot in the domain run after it -- which finds exactly the
email regex's leftmost, greedy matches without retrying its local
part at every character of the log.

Run: `node main.ts` — reads the single `/input/<id>.in`, writes
`/output/<id>.out`; with no input file it reads stdin and writes stdout.
