import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  deviceStatus,
  initialDeviceHubState,
  reduceDeviceHubState,
} from '../lib/wifi-device-state.ts';

const capture = new URL('./fixtures/null-session.json', import.meta.url);
const events: Array<
  Parameters<typeof reduceDeviceHubState>[1] & {
    text?: string;
    durationMs?: number;
  }
> = JSON.parse(readFileSync(capture, 'utf8'));

const expected = [
  ['devices_snapshot', 'searching'],
  ['device_connected', 'online'],
  ['stream_started', 'streaming'],
  ['final', 'online'],
  ['device_disconnected', 'searching'],
];

let state = reduceDeviceHubState(initialDeviceHubState, {
  type: 'hub_connected',
});
assert.equal(events.length, expected.length);
for (const [index, event] of events.entries()) {
  state = reduceDeviceHubState(state, event);
  const { label, phase } = deviceStatus(state);
  assert.deepEqual([event.type, phase], expected[index]);
  console.log(`${event.type.padEnd(20)} ${label}`);
  if (event.type === 'final') {
    assert.equal(event.durationMs, 1000);
    assert.equal(event.text, '<no ASR configured: 1.00 s captured>');
    console.log(`                     ${event.text}`);
  }
}
