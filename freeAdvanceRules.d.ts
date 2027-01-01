import { CostOf, FreeAdvanceGame } from './freeAdvance';
import { Game } from '@civ-clone/core-game';
/**
 * Has `game` keep what people are owed with a save, and ask them again as their turn begins. The rules' ids start with
 *  `prefix`.
 */
export declare const registerFreeAdvances: (
  game: FreeAdvanceGame & Pick<Game, 'classes' | 'rules'>,
  prefix: string,
  costOf: CostOf
) => void;
export default registerFreeAdvances;
