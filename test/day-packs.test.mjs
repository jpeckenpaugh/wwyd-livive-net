import test from 'node:test';
import assert from 'node:assert/strict';
import { DAY_PACKS, MEAL_CONFIGS, SCENES } from '../data.js';
import { createBeachState, getBeachScore } from '../beach.js';
import { createZooState, getZooScore } from '../zoo.js';

const sceneIds = new Set(SCENES.map((scene) => scene.id));

test('every day pack has valid scenes and steps', () => {
  const packIds = new Set();
  for (const pack of DAY_PACKS) {
    assert.ok(!packIds.has(pack.id), `duplicate day pack id: ${pack.id}`);
    packIds.add(pack.id);
    assert.ok(pack.title && pack.emoji && pack.blurb, `${pack.id} is missing title copy`);
    assert.ok(sceneIds.has(pack.startScene), `${pack.id} has an invalid start scene`);
    assert.ok(pack.duration > 0, `${pack.id} needs a duration`);

    for (const scene of pack.scenes) {
      assert.ok(sceneIds.has(scene), `${pack.id} references missing scene ${scene}`);
    }

    const stepIds = new Set();
    for (const step of pack.steps) {
      assert.ok(!stepIds.has(step.id), `${pack.id} has duplicate step ${step.id}`);
      stepIds.add(step.id);
      if (step.scene) assert.ok(sceneIds.has(step.scene), `${pack.id}/${step.id} has a bad scene`);
      if (step.kind === 'meal') assert.ok(MEAL_CONFIGS[step.meal], `${pack.id}/${step.id} has a bad meal`);
      if (step.kind === 'travel') assert.ok(sceneIds.has(step.destination), `${pack.id}/${step.id} has a bad destination`);
    }
  }
});

test('beach score reaches 100 after all activities', () => {
  const beach = createBeachState();
  beach.sandcastle = 3;
  beach.swimDone = true;
  beach.shells = new Set(['shell-1', 'shell-2', 'shell-3']);
  beach.picnicDone = true;
  assert.equal(getBeachScore(beach), 100);
});

test('zoo score reaches 100 after all activities', () => {
  const zoo = createZooState();
  zoo.visited = { elephants: true, monkeys: true, giraffes: true };
  zoo.pettingDone = true;
  zoo.trainRide = true;
  zoo.picnicDone = true;
  assert.equal(getZooScore(zoo), 100);
});
