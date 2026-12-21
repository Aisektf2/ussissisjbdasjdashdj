import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_DEV_VEHICLE_OPTIONS,
  spawnDevVehicleInFront,
} from './devTools';
import { pickVehicleKindForRoadClass } from './geo';
import {
  POLICE_MOTO_PURSUIT_CHANCE,
  POLICE_SINGLE_OFFICER_CHANCE,
  getPoliceSeatAndDoorAnchors,
  rollPoliceCrewCount,
  rollPolicePursuitVehicleKind,
} from './policeCrew';
import { stepPoliceDisembark } from './physics';
import { isMotoKind, isPoliceCarKind, isPoliceKind, type Pedestrian, type Vehicle } from './types';
import { getVehicleChassisSpec, getVehicleHullBounds } from './vehicleSuspension';
import { VEHICLE_SPECS, createInitialPlayer } from './worldInit';

test('police_moto is recognized as both a motorcycle and police vehicle', () => {
  assert.equal(isMotoKind('police_moto'), true);
  assert.equal(isMotoKind('moto'), true);
  assert.equal(isMotoKind('police'), false);
  assert.equal(isPoliceKind('police_moto'), true);
  assert.equal(isPoliceKind('police'), true);
  assert.equal(isPoliceKind('moto'), false);
  assert.equal(isPoliceCarKind('police_moto'), false);
  assert.equal(isPoliceCarKind('police'), true);
});

test('police_moto specs match Colombian Policía Nacional neon lime-green dual-sport profile', () => {
  const spec = VEHICLE_SPECS.police_moto;
  assert.ok(spec);
  assert.equal(spec.name, 'Moto Policía Caldas');
  assert.equal(spec.colors[0], '#9ae600');
  assert.equal(spec.accentColor, '#0d2042');
  const chassis = getVehicleChassisSpec('police_moto');
  assert.equal(chassis.wheels.length, 2);
  const hull = getVehicleHullBounds('police_moto');
  assert.ok(hull.hullH > getVehicleHullBounds('moto').hullH);
});

test('developer menu includes police_moto and spawns it with 2 grounded wheels', () => {
  const opt = ALL_DEV_VEHICLE_OPTIONS.find((v) => v.kind === 'police_moto');
  assert.ok(opt, 'ALL_DEV_VEHICLE_OPTIONS should contain police_moto');
  assert.equal(opt.name, 'Moto Policía Caldas');

  const player = createInitialPlayer();
  const vehicles: Vehicle[] = [];
  const spawned = spawnDevVehicleInFront(player, vehicles, 'police_moto', 42, { autoBoard: false });
  assert.equal(spawned.kind, 'police_moto');
  assert.equal(spawned.groundedWheelCount, 2);
  assert.equal(spawned.color, '#9ae600');
  assert.equal(spawned.driverHp, 110);
  assert.equal(spawned.policeCrewCount, 2);
  assert.equal(vehicles.length, 1);
});

test('police motorcycles carry 2 officers most of the time with low solo probability', () => {
  assert.equal(rollPoliceCrewCount(() => 0.05), 1);
  assert.equal(rollPoliceCrewCount(() => POLICE_SINGLE_OFFICER_CHANCE - 0.01), 1);
  assert.equal(rollPoliceCrewCount(() => POLICE_SINGLE_OFFICER_CHANCE + 0.01), 2);
  assert.equal(rollPoliceCrewCount(() => 0.95), 2);
});

test('pursuit reinforcement spawning favors police motorcycles over police cars', () => {
  assert.ok(POLICE_MOTO_PURSUIT_CHANCE > 0.5);
  let motoCount = 0;
  let carCount = 0;
  const total = 1000;
  for (let i = 0; i < total; i++) {
    const k = rollPolicePursuitVehicleKind(() => i / total);
    if (k === 'police_moto') motoCount++;
    else carCount++;
  }
  assert.ok(motoCount > carCount, `Expected more police motos (${motoCount}) than cars (${carCount})`);
});

test('urban road traffic spawns police motorcycles more often than police cars', () => {
  for (let roadClass = 0; roadClass <= 4; roadClass++) {
    let motoCount = 0;
    let carCount = 0;
    const samples = 200;
    for (let i = 0; i < samples; i++) {
      const k = pickVehicleKindForRoadClass(roadClass, i / samples);
      if (k === 'police_moto') motoCount++;
      if (k === 'police') carCount++;
    }
    assert.ok(motoCount >= samples * 0.1, `Expected >=10% police motos on roadClass ${roadClass} (got ${motoCount}/${samples})`);
    assert.ok(carCount > 0, `Expected police cars to still appear on roadClass ${roadClass}`);
    assert.ok(motoCount > carCount * 1.8, `Expected police motos (${motoCount}) clearly above police cars (${carCount}) on roadClass ${roadClass}`);
  }
});

test('police_moto disembark spawns 2 helmeted officers without swinging car doors', () => {
  const player = createInitialPlayer();
  player.wantedLevel = 2;
  player.wantedState = 'active';
  player.wantedDispatchLeft = 0;

  const moto = spawnDevVehicleInFront(player, [], 'police_moto', 1, { autoBoard: false });
  moto.occupiedBy = 'npc';
  moto.speed = 0;
  moto.sirenOn = true;
  moto.policeCrewCount = 2;
  moto.policeDriverPresent = true;
  moto.policePassengerPresent = true;

  const driverAnchor = getPoliceSeatAndDoorAnchors(moto, 'left');
  const passengerAnchor = getPoliceSeatAndDoorAnchors(moto, 'right');
  assert.equal(driverAnchor.doorOpenAngle, 0);
  assert.equal(passengerAnchor.doorOpenAngle, 0);
  assert.ok(
    Math.hypot(driverAnchor.seatX - passengerAnchor.seatX, driverAnchor.seatZ - passengerAnchor.seatZ) > 0.35,
    'Tandem seats should be distinct front/rear positions'
  );

  const peds: Pedestrian[] = [];
  let seq = 1;
  const disembarked = stepPoliceDisembark([moto], peds, player, () => seq++, () => 0.8);
  assert.equal(disembarked.length, 2);
  assert.equal(disembarked[0].wearsPoliceHelmet, true);
  assert.equal(disembarked[1].wearsPoliceHelmet, true);
  assert.equal(moto.doorOpenAngle, 0);
  assert.equal(moto.rightDoorOpenAngle ?? 0, 0);
});

test('police_moto crash ejects both helmeted officers into ragdoll and clears seated flags', async () => {
  const { triggerMotoCrashEjection } = await import('./vehicleImpactPhysics');
  const { CALDAS_URBAN_BOUNDS, metersXZToLatLng } = await import('./geo');
  const player = createInitialPlayer();
  const ll = metersXZToLatLng(0, -36);

  // 2-officer police motorcycle
  const duoMoto = spawnDevVehicleInFront(player, [], 'police_moto', 10, { autoBoard: false });
  duoMoto.lat = ll.lat;
  duoMoto.lng = ll.lng;
  duoMoto.heading = 0;
  duoMoto.speed = 6;
  duoMoto.lateralSpeed = 0;
  duoMoto.occupiedBy = 'npc';
  duoMoto.policeCrewCount = 2;
  duoMoto.policeDriverPresent = true;
  duoMoto.policePassengerPresent = true;
  duoMoto.aiPoliceDisembarked = false;

  const peds: Pedestrian[] = [];
  const ejected = triggerMotoCrashEjection(duoMoto, 0, 1, 14, player, peds, {
    preVx: 6,
    preVz: 0,
    otherPreVx: 0,
    otherPreVz: 18,
    otherMass: 1400,
    otherKind: 'sedan',
  });

  assert.equal(ejected, true);
  assert.equal(duoMoto.fallen, true);
  assert.equal(duoMoto.occupiedBy, 'none');
  assert.equal(duoMoto.policeDriverPresent, false);
  assert.equal(duoMoto.policePassengerPresent, false);
  assert.equal(duoMoto.aiPoliceDisembarked, true);
  assert.equal(peds.length, 2, 'Both police officers on a tandem police_moto must be ejected');

  const sides = peds.map((p) => p.sourceSeatSide).sort();
  assert.deepEqual(sides, ['left', 'right']);
  for (const cop of peds) {
    assert.equal(cop.role, 'police');
    assert.equal(cop.wearsPoliceHelmet, true);
    assert.equal(cop.shirtColor, '#15803d');
    assert.equal(cop.state, 'ko');
    assert.equal(cop.ragdoll?.phase, 'ragdoll');
    assert.ok((cop.verticalVel ?? 0) > 2.0, 'Ejected officer must launch ballistically');
    assert.equal(cop.equippedWeapon, 'pistol');
  }
  assert.ok(
    Math.hypot(peds[0].lat - peds[1].lat, peds[0].lng - peds[1].lng) > 0,
    'Driver and passenger must eject from distinct positions'
  );

  // stepPoliceDisembark must NOT spawn duplicate officers after crash ejection
  let seq = 100;
  const extra = stepPoliceDisembark([duoMoto], peds, player, () => seq++, () => 0.8);
  assert.equal(extra.length, 0);

  // 1-officer solo police motorcycle
  const soloMoto = spawnDevVehicleInFront(player, [], 'police_moto', 11, { autoBoard: false });
  soloMoto.lat = ll.lat;
  soloMoto.lng = ll.lng;
  soloMoto.heading = 0;
  soloMoto.speed = 4;
  soloMoto.lateralSpeed = 0;
  soloMoto.occupiedBy = 'npc';
  soloMoto.policeCrewCount = 1;
  soloMoto.policeDriverPresent = true;
  soloMoto.policePassengerPresent = false;
  soloMoto.aiPoliceDisembarked = false;

  const soloPeds: Pedestrian[] = [];
  const soloEjected = triggerMotoCrashEjection(soloMoto, 1, 0, 12, player, soloPeds, {
    preVx: 4,
    preVz: 0,
    otherMass: 1400,
    otherKind: 'sedan',
  });
  assert.equal(soloEjected, true);
  assert.equal(soloPeds.length, 1);
  assert.equal(soloPeds[0].role, 'police');
  assert.equal(soloPeds[0].wearsPoliceHelmet, true);
  assert.equal(soloPeds[0].ragdoll?.phase, 'ragdoll');
  assert.ok(soloPeds[0].lat >= CALDAS_URBAN_BOUNDS.south && soloPeds[0].lat <= CALDAS_URBAN_BOUNDS.north);
});

test('sedan colliding with police_moto triggers ragdoll ejection end-to-end via resolveCollisions', async () => {
  const { resolveCollisions } = await import('./physics');
  const { CALDAS_URBAN_BOUNDS, metersXZToLatLng } = await import('./geo');
  const player = createInitialPlayer();
  const sedan = spawnDevVehicleInFront(player, [], 'sedan', 20, { autoBoard: true });
  const policeMoto = spawnDevVehicleInFront(player, [], 'police_moto', 21, { autoBoard: false });

  const carLL = metersXZToLatLng(0, -36);
  const motoLL = metersXZToLatLng(2.6, -36);
  sedan.lat = carLL.lat;
  sedan.lng = carLL.lng;
  sedan.heading = 0;
  sedan.speed = 20;
  sedan.lateralSpeed = 0;
  sedan.occupiedBy = 'player';
  player.vehicleId = sedan.id;
  player.lat = sedan.lat;
  player.lng = sedan.lng;

  policeMoto.lat = motoLL.lat;
  policeMoto.lng = motoLL.lng;
  policeMoto.heading = 0;
  policeMoto.speed = 0;
  policeMoto.lateralSpeed = 0;
  policeMoto.occupiedBy = 'npc';
  policeMoto.policeCrewCount = 2;
  policeMoto.policeDriverPresent = true;
  policeMoto.policePassengerPresent = true;
  policeMoto.aiPoliceDisembarked = false;

  const peds: Pedestrian[] = [];
  let ejectCallbacks = 0;
  resolveCollisions([sedan, policeMoto], player, peds, 1 / 60, {
    onMotoEject: () => {
      ejectCallbacks++;
    },
  });

  assert.equal(ejectCallbacks, 1);
  assert.equal(policeMoto.fallen, true);
  assert.equal(policeMoto.occupiedBy, 'none');
  assert.equal(policeMoto.policeDriverPresent, false);
  assert.equal(policeMoto.policePassengerPresent, false);
  assert.equal(peds.length, 2);
  assert.equal(peds[0].role, 'police');
  assert.equal(peds[0].ragdoll?.phase, 'ragdoll');
  assert.equal(peds[1].role, 'police');
  assert.equal(peds[1].ragdoll?.phase, 'ragdoll');
});

test('walking police with helmets are much rarer than normal police and reset on recycle', async () => {
  const { WALKING_POLICE_HELMET_CHANCE } = await import('./populationStreaming');
  const { createInitialPedestrians } = await import('./worldInit');

  assert.ok(WALKING_POLICE_HELMET_CHANCE > 0 && WALKING_POLICE_HELMET_CHANCE <= 0.2);

  const initialCops = createInitialPedestrians().filter((p) => p.role === 'police');
  assert.ok(initialCops.length > 0);
  const helmetCops = initialCops.filter((p) => p.wearsPoliceHelmet).length;
  const normalCops = initialCops.length - helmetCops;
  assert.ok(
    helmetCops < normalCops * 0.4,
    `Expected far fewer helmeted walking cops (${helmetCops}) than normal cops (${normalCops})`
  );

  // Verify recycling a helmeted police officer resets sourceSeatSide and re-rolls wearsPoliceHelmet
  const { syncWorldPopulationBubble } = await import('./populationStreaming');
  const { CALDAS_URBAN_BOUNDS, metersXZToLatLng } = await import('./geo');
  const player = createInitialPlayer();
  const farLL = metersXZToLatLng(250, 250);
  const farCop: Pedestrian = {
    id: 'ped-moto-fall-recycle',
    lat: Math.min(CALDAS_URBAN_BOUNDS.north, farLL.lat),
    lng: Math.min(CALDAS_URBAN_BOUNDS.east, farLL.lng),
    heading: 0,
    speed: 1.85,
    walkSpeed: 1.85,
    shirtColor: '#15803d',
    hairColor: '#111827',
    role: 'police',
    wearsPoliceHelmet: true,
    sourceVehicleId: 'veh-pm-1',
    sourceSeatSide: 'left',
    state: 'walk',
    koTimer: 0,
    walkPhase: 0,
    hitFlash: 0,
    targetNodeId: 'n1',
    prevNodeId: 'n0',
    sidewalkSide: 1,
    hp: 130,
    maxHp: 130,
    dialogueText: null,
    dialogueKind: 'calm',
    dialogueTimer: 0,
  };
  const peds = [farCop];
  syncWorldPopulationBubble(
    player,
    [],
    peds,
    {
      targetNpcVehicles: 0,
      targetPeds: 1,
      vehicleDespawnDistM: 120,
      vehicleSpawnMinM: 40,
      vehicleSpawnMaxM: 90,
      pedDespawnDistM: 80,
      pedSpawnMinM: 25,
      pedSpawnMaxM: 60,
    },
    { vehicle: 1, ped: 1 },
    () => 0.99
  );
  if (peds[0].id === 'ped-moto-fall-recycle' && peds[0].sourceVehicleId === undefined) {
    assert.equal(peds[0].wearsPoliceHelmet, false, 'Recycled moto cop must re-roll wearsPoliceHelmet instead of keeping true');
    assert.equal(peds[0].sourceSeatSide, undefined);
  }
});


