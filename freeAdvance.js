"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isFirstToLearn = exports.learnFree = exports.askForOwed = exports.bestFirst = void 0;
const OwedAdvance_1 = require("./OwedAdvance");
const ChoiceMeta_1 = require("@civ-clone/core-client/ChoiceMeta");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
/** Those `research`'s player could begin: what they're learning first, and then the dearest. */
const bestFirst = (research, costOf) => {
    const current = research.researching();
    return [...research.available()].sort((a, b) => Number(b === current) - Number(a === current) || costOf(b) - costOf(a));
};
exports.bestFirst = bestFirst;
const owedTo = (game, player) => {
    var _a;
    return (_a = game
        .extension(OwedAdvance_1.owedAdvances)
        .entries()
        .find((owed) => owed.player() === player)) !== null && _a !== void 0 ? _a : null;
};
// Whom a question is open with, so that they're asked one at a time.
const asking = new WeakSet();
/** Asks a person for each advance they're owed, one after another, and has them learn it. */
const askForOwed = async (game, player, costOf) => {
    const owed = owedTo(game, player), [client] = game.clients.getBy('player', player);
    if (owed === null || client === undefined || asking.has(owed)) {
        return;
    }
    const research = game.playerResearch.getByPlayer(player);
    asking.add(owed);
    try {
        while (owed.count() > 0) {
            const open = (0, exports.bestFirst)(research, costOf);
            if (open.length === 0) {
                break;
            }
            const chosen = await client.chooseFromList(new ChoiceMeta_1.default(open, 'research.free-advance'));
            // Nothing is learned by a player who's out of the game by the time they answer.
            if (!game.players.includes(player)) {
                break;
            }
            // They may have learned it while they made up their mind: they're asked again.
            if (research.available().includes(chosen)) {
                owed.set(owed.count() - 1);
                research.addAdvance(chosen);
            }
        }
        game.extension(OwedAdvance_1.owedAdvances).unregister(owed);
    }
    finally {
        asking.delete(owed);
    }
};
exports.askForOwed = askForOwed;
/**
 * `research`'s player learns `count` advances for nothing: one by chance of those that `among` allows, or their choice.
 *  A computer player takes what it's learning first, and then the dearest it could begin.
 */
const learnFree = (game, research, costOf, { count = 1, among = null } = {}) => {
    const player = research.player();
    if (among === null && (0, isHuman_1.isHuman)(player, game.clients)) {
        const owed = owedTo(game, player);
        if (owed === null) {
            game.extension(OwedAdvance_1.owedAdvances).register(new OwedAdvance_1.default(player, count));
        }
        else {
            owed.set(owed.count() + count);
        }
        (0, exports.askForOwed)(game, player, costOf).catch(console.error);
        return;
    }
    for (let given = 0; given < count; given++) {
        const open = among === null
            ? (0, exports.bestFirst)(research, costOf)
            : research.available().filter(among), advance = open[among === null ? 0 : Math.floor(game.rng() * open.length)];
        if (advance === undefined) {
            return;
        }
        research.addAdvance(advance);
    }
};
exports.learnFree = learnFree;
/** Whether nobody but `research`'s player knows `advance`. */
const isFirstToLearn = (research, advance, { playerResearch }) => !playerResearch.some((other) => other !== research && other.completed(advance));
exports.isFirstToLearn = isFirstToLearn;
exports.default = exports.learnFree;
//# sourceMappingURL=freeAdvance.js.map