"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerFreeAdvances = void 0;
const freeAdvance_1 = require("./freeAdvance");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const OwedAdvance_1 = require("./OwedAdvance");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
/**
 * Has `game` keep what people are owed with a save, and ask them again as their turn begins. The rules' ids start with
 *  `prefix`.
 */
const registerFreeAdvances = (game, prefix, costOf) => {
    game.classes.register(OwedAdvance_1.default);
    game.rules.register(new TurnStart_1.default(`${prefix}:player/turn-start/owed-advances`, new Effect_1.default((player) => {
        (0, freeAdvance_1.askForOwed)(game, player, costOf).catch(console.error);
    })));
};
exports.registerFreeAdvances = registerFreeAdvances;
exports.default = exports.registerFreeAdvances;
//# sourceMappingURL=freeAdvanceRules.js.map