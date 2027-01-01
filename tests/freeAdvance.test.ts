import {
  CostOf,
  isFirstToLearn,
  learnFree,
  registerFreeAdvances,
} from '../index';
import { OwedAdvance, owedAdvances } from '../OwedAdvance';
import Advance from '@civ-clone/core-science/Advance';
import ChoiceMeta from '@civ-clone/core-client/ChoiceMeta';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Client from '@civ-clone/core-client/Client';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { expect } from 'chai';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';

class Cheap extends Advance {}
class Middling extends Advance {}
class Dear extends Advance {}

const costs = new Map<typeof Advance, number>([
    [Cheap, 1],
    [Middling, 2],
    [Dear, 3],
  ]),
  costOf: CostOf = (advance) => costs.get(advance) ?? 0;

/** A person, who is asked and answers when the test does. */
class Person extends Client {
  asked: { key: string; choices: any[]; answer: (choice: any) => void }[] = [];

  chooseFromList(meta: ChoiceMeta<any>): Promise<any> {
    return new Promise((resolve) =>
      this.asked.push({
        key: meta.key(),
        choices: meta.choices().map((choice) => choice.value()),
        answer: resolve,
      })
    );
  }
}

const settle = (): Promise<void> =>
    new Promise((resolve) => setTimeout(resolve, 0)),
  setUp = () => {
    const game = new Game();

    game.advances.register(Cheap, Middling, Dear);
    registerFreeAdvances(game, 'test', costOf);

    const join = (): [Player, PlayerResearch] => {
        const player = new Player(game.rules),
          research = new PlayerResearch(player, game.advances, game.rules);

        game.players.register(player);
        game.playerResearch.register(research);

        return [player, research];
      },
      [player, research] = join(),
      client = new Person(player),
      [computer, theirs] = join();

    game.clients.register(client);

    return { asked: client.asked, computer, game, player, research, theirs };
  };

describe('free advances', (): void => {
  it('should be chosen one at a time, the dearest offered first', async (): Promise<void> => {
    const { asked, game, research } = setUp();

    learnFree(game, research, costOf, { count: 2 });
    learnFree(game, research, costOf);
    expect(asked).lengthOf(1);
    expect(asked[0].key).to.equal('research.free-advance');
    expect(asked[0].choices.map(({ name }) => name)).to.eql([
      'Dear',
      'Middling',
      'Cheap',
    ]);

    for (const advance of [Cheap, Dear, Middling]) {
      asked[asked.length - 1].answer(advance);
      await settle();
      expect(research.completed(advance)).to.equal(true);
    }

    expect(asked).lengthOf(3);
    expect(game.extension(owedAdvances).length).to.equal(0);
  });

  it('should be asked about again when one was learned meanwhile, and after a load', async (): Promise<void> => {
    const { asked, game, player, research } = setUp();

    learnFree(game, research, costOf);
    research.addAdvance(Dear);
    asked[0].answer(Dear);
    await settle();
    expect(asked).lengthOf(2);
    expect(asked[1].choices.includes(Dear)).to.equal(false);

    // Nothing more while the question is open.
    game.rules.process(TurnStart, player);
    expect(asked).lengthOf(2);

    // As a loaded game has it: what's owed, and nobody asked yet.
    game
      .extension(owedAdvances)
      .unregister(...game.extension(owedAdvances).entries());
    game.extension(owedAdvances).register(new OwedAdvance(player, 1));
    game.rules.process(TurnStart, player);
    expect(asked).lengthOf(3);
  });

  it('should be kept with a saved game', (): void => {
    const { game, research } = setUp(),
      loaded = new Game();

    registerFreeAdvances(loaded, 'test', costOf);
    learnFree(game, research, costOf, { count: 2 });
    game.playerResearch.unregister(...game.playerResearch.entries());
    game.advances.unregister(...game.advances.entries());
    game.players.forEach((player) =>
      player.setCivilization(new Civilization())
    );
    [game, loaded].forEach((each) => {
      each.engine.registerPlugins({ test: '0.1.0' } as any);
      each.classes.register(Civilization);
      registerClasses(each);
    });
    hydrate(JSON.parse(JSON.stringify(save(game))), loaded);

    const [owed] = loaded.extension(owedAdvances).entries();

    expect(owed.count()).to.equal(2);
    expect(owed.player() === loaded.players.entries()[0]).to.equal(true);
  });

  it('should be asked of nobody who’s out of the game', async (): Promise<void> => {
    const { asked, game, player, research } = setUp();

    learnFree(game, research, costOf, { count: 2 });
    game.players.unregister(player);
    asked[0].answer(Dear);
    await settle();
    expect(research.complete()).lengthOf(0);
    expect(asked).lengthOf(1);
    expect(game.extension(owedAdvances).length).to.equal(0);
  });

  it('should be what a computer player is learning, and then the dearest', (): void => {
    const { game, theirs } = setUp();

    theirs.research(Cheap);
    learnFree(game, theirs, costOf, { count: 2 });
    expect(
      [Cheap, Middling, Dear].map((each) => theirs.completed(each))
    ).to.eql([true, false, true]);
  });

  it('should be by chance where only some will do, and no more than there are', (): void => {
    const { asked, game, research } = setUp();

    learnFree(game, research, costOf, {
      count: 3,
      among: (advance) => advance !== Dear,
    });
    expect(asked).lengthOf(0);
    expect(
      [Cheap, Middling, Dear].map((each) => research.completed(each))
    ).to.eql([true, true, false]);
  });

  it('should know who was first', (): void => {
    const { game, research, theirs } = setUp();

    research.addAdvance(Cheap);
    expect(isFirstToLearn(research, Cheap, game)).to.equal(true);
    theirs.addAdvance(Cheap);
    expect(isFirstToLearn(theirs, Cheap, game)).to.equal(false);
  });
});
