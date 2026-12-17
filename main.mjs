// Swift Log Redactor: mask API keys, emails and card numbers, least CPU.
//
// The three passes run in the brief's exact order, each on the text the
// previous pass produced: keys, then emails, then cards.
//
// Bytes, not decoded text: the input is read and written as latin1, so
// every input byte is one string character with the same code and the
// output bytes are the input bytes with each match replaced. That is
// byte-for-byte safe here because every character the three patterns
// name is ASCII, and a byte of a multi-byte UTF-8 character is above
// 127, hence never part of a match and never a word character for the
// card pattern's \b -- exactly as the decoded character behaves. It
// also keeps the string one-byte, so scanning and writing stay cheap
// however much non-ASCII text the log holds.
//
// Keys and cards use the brief's own regular expressions (the key's
// group made non-capturing and the card's repetition written out,
// neither of which changes what they match). The
// email pattern is the expensive one as a regex: it retries its local
// part at almost every character of the log. So emails are scanned
// around each '@' instead, which finds exactly the regex's matches:
// a match's '@' is the first '@' after its start (the local part
// cannot hold one), its start is the beginning of the run of local
// characters ending at that '@' (the local part is greedy, and the
// leftmost match wins), and its end is set by the rightmost dot in
// the run of domain characters after the '@' that has at least two
// letters after it -- the domain part is greedy and backtracks to
// that dot, then the letters run as far as they can. At least one
// domain character must precede that dot. Scanning resumes right
// after each match, and a failed '@' is skipped, just as the regex
// search moves on. The local run is not allowed to reach back before
// the end of the previous match, where the regex search resumed.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

let input;
let outPath = null;
try {
  const f = readdirSync('/input')[0];
  input = readFileSync('/input/' + f, 'latin1');
  outPath = '/output/' + f.replace(/\.in$/, '') + '.out';
} catch {
  input = readFileSync(0, 'latin1');
}

// Character classes of the email pattern, by latin1 code.
const LOCAL = new Uint8Array(256); // [A-Za-z0-9._%+-]
const DOMAIN = new Uint8Array(256); // [A-Za-z0-9.-]
const LETTER = new Uint8Array(256); // [A-Za-z]
for (let c = 0; c < 256; c++) {
  const letter = (c >= 65 && c <= 90) || (c >= 97 && c <= 122);
  const digit = c >= 48 && c <= 57;
  LETTER[c] = letter;
  LOCAL[c] = letter || digit || c === 46 || c === 95 || c === 37 || c === 43 || c === 45;
  DOMAIN[c] = letter || digit || c === 46 || c === 45;
}

function redactEmails(s) {
  let pos = 0; // where the search for the next '@' resumes
  let emit = 0; // s[0..emit) is already in out; matches start at or after emit
  let out = '';
  for (;;) {
    const at = s.indexOf('@', pos);
    if (at < 0) break;
    let start = at;
    while (start > emit && LOCAL[s.charCodeAt(start - 1)]) start--;
    if (start === at) { pos = at + 1; continue; } // no local part
    let j = at + 1;
    while (j < s.length && DOMAIN[s.charCodeAt(j)]) j++;
    // Rightmost dot at or after at + 2 (one domain character before it)
    // with at least two letters after it; the match ends after them.
    let end = -1;
    for (let p = j - 1; p >= at + 2; p--) {
      if (s.charCodeAt(p) !== 46) continue;
      let q = p + 1;
      while (q < j && LETTER[s.charCodeAt(q)]) q++;
      if (q - p >= 3) { end = q; break; }
    }
    if (end < 0) { pos = at + 1; continue; } // no domain ending: not an email
    out += s.slice(emit, start) + '[EMAIL]';
    emit = end;
    pos = end;
  }
  return emit === 0 ? s : out + s.slice(emit);
}

const out = redactEmails(
  input.replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]'),
).replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, '[CARD]');

if (outPath) writeFileSync(outPath, out, 'latin1');
else process.stdout.write(out, 'latin1');
