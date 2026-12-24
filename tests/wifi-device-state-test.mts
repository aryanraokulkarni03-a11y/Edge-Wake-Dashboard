import assert from 'node:assert/strict';

import {
  initialDeviceHubState,
  reduceDeviceHubState,
} from '../lib/wifi-device-state.ts';

let state = reduceDeviceHubState(initialDeviceHubState, {
  type: 'hub_connected',
});
assert.equal(state.connection, 'connected');

state = reduceDeviceHubState(state, {
  devices: ['10.2.40.41:49152'],
  type: 'devices_snapshot',
});
assert.equal(state.device, '10.2.40.41:49152');

state = reduceDeviceHubState(state, {
  device: '10.2.40.41:49152',
  type: 'device_connected',
});
assert.equal(state.device, '10.2.40.41:49152');

state = reduceDeviceHubState(state, {
  device: '10.2.40.41:49152',
  type: 'stream_started',
});
assert.equal(state.streaming, true);

state = reduceDeviceHubState(state, {
  device: '127.0.0.1:50200',
  type: 'final',
});
assert.equal(
  state.streaming,
  true,
  'a different device cannot end this command',
);

state = reduceDeviceHubState(state, { type: 'final' });
assert.equal(state.streaming, false);

state = reduceDeviceHubState(state, {
  device: '10.2.40.41:49152',
  type: 'device_disconnected',
});
assert.equal(state.device, null);

state = reduceDeviceHubState(state, { type: 'hub_closed' });
assert.deepEqual(state, {
  connection: 'offline',
  device: null,
  streaming: false,
});
state = reduceDeviceHubState(state, { type: 'hub_connecting' });
assert.deepEqual(state, initialDeviceHubState);
state = reduceDeviceHubState(state, { type: 'hub_connected' });
state = reduceDeviceHubState(state, {
  type: 'devices_snapshot',
  devices: ['127.0.0.1:50100', '127.0.0.1:50200'],
});
assert.deepEqual(state, {
  connection: 'connected',
  device: '127.0.0.1:50100',
  streaming: false,
});
state = reduceDeviceHubState(state, { type: 'devices_snapshot', devices: [] });
assert.equal(state.device, null);
