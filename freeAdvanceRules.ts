import { CostOf, FreeAdvanceGame, askForOwed } from './freeAdvance';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import OwedAdvance from './OwedAdvance';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';

/**
 * Has `game` keep what people are owed with a save, and ask them again as their turn begins. The rules' ids start with
 *  `prefix`.
 */
export const registerFreeAdvances = (
  game: FreeAdvanceGame & Pick<Game, 'classes' | 'rules'>,
  prefix: string,
  costOf: CostOf
): void => {
  game.classes.register(OwedAdvance);
  game.rules.register(
    new TurnStart(
      `${prefix}:player/turn-start/owed-advances`,
      new Effect((player: Player): void => {
        askForOwed(game, player, costOf).catch(console.error);
      })
    )
  );
};

export default registerFreeAdvances;
