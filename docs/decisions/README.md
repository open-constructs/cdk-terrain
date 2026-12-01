# Decision records

One short dated file per decision that needed a choice between real
alternatives: what was chosen, against what, and why. Current behaviour lives
in the code and its tests; these keep the reasoning behind it. A record is
never rewritten. A changed mind is a new record, and the old one's status line
becomes `superseded by <stem>`.

List them, sorted by the day decided:

    grep -H '^Date:' docs/decisions/*.md | sort -t: -k3
