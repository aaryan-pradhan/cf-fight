# Claude only judges and writes code; scripts do everything else

Claude's tokens go to the two jobs that need judgment: reading the player's
reasoning and writing the solution. Every other job is a zero-token script:
picking the problem from the Codeforces API, capturing the statement,
damage and health maths, animation, sound, compiling against the examples,
committing to meow-meow-123, and tracking moves. Claude answers each turn
with one line, `<tag> <steps left> | <mob line>`, plus ` | <his words>` on a
hit (picking the step out of a rambling swing is judgment), and a hook hands
it to the game, so Claude never runs a command mid-fight and never sees the bars. The
alternative, Claude calling the API and posting events itself, costs a tool
call per sentence and puts the full problem list in its context.

After the finisher, Claude writes the code and ends with one more line,
`elixir | <move> | <trigger fields>` (`elixir any` when any valid answer is
accepted). The Stop hook sends the code to the server, which compiles it,
runs the examples and commits to the ledger.
