import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
declare global {
  interface ChoiceMetaDataMap {
    'research.free-advance': typeof Advance;
  }
}
/** What free advances read of a game. */
export type FreeAdvanceGame = Pick<
  Game,
  'clients' | 'extension' | 'playerResearch' | 'players' | 'rng'
>;
/** What an advance costs, to tell the dearest: a number for any that could come up, an add-on's too. */
export type CostOf = (advance: typeof Advance) => number;
export interface FreeAdvanceOptions {
  /** How many: one without. */
  count?: number;
  /** One by chance of those it allows, rather than whichever the player likes. */
  among?: ((advance: typeof Advance) => boolean) | null;
}
/** Those `research`'s player could begin: what they're learning first, and then the dearest. */
export declare const bestFirst: (
  research: PlayerResearch,
  costOf: CostOf
) => (typeof Advance)[];
/** Asks a person for each advance they're owed, one after another, and has them learn it. */
export declare const askForOwed: (
  game: FreeAdvanceGame,
  player: Player,
  costOf: CostOf
) => Promise<void>;
/**
 * `research`'s player learns `count` advances for nothing: one by chance of those that `among` allows, or their choice.
 *  A computer player takes what it's learning first, and then the dearest it could begin.
 */
export declare const learnFree: (
  game: FreeAdvanceGame,
  research: PlayerResearch,
  costOf: CostOf,
  { count, among }?: FreeAdvanceOptions
) => void;
/** Whether nobody but `research`'s player knows `advance`. */
export declare const isFirstToLearn: (
  research: PlayerResearch,
  advance: typeof Advance,
  { playerResearch }: Pick<Game, 'playerResearch'>
) => boolean;
export default learnFree;
