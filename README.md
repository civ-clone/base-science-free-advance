# base-science-free-advance

Advances a player learns for nothing, in any rule set that gives some away: for a wonder, for being first to learn
something, or with a new era.

- `learnFree(game, research, costOf, { count, among })`: a person is asked which they'd like (`research.free-advance`,
  what they're learning first and then the dearest), once for each, and a computer player takes the first of those.
  With `among`, it's one by chance of those it allows, whoever they are.
- `registerFreeAdvances(game, prefix, costOf)`: what a person is still owed (`owedAdvances`) is kept with a saved game,
  and they're asked again as their turn begins.
- `isFirstToLearn(research, advance, game)`: whether nobody else knows it.

What gives them, and what an advance costs, is for the rule set. Civilization III and IV's rules use it.
