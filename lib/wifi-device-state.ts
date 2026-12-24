export type DeviceHubState = {
  connection: 'connecting' | 'connected' | 'offline';
  device: string | null;
  streaming: boolean;
};

type DeviceHubEvent = {
  device?: string;
  devices?: string[];
  type: string;
};

export const initialDeviceHubState: DeviceHubState = {
  connection: 'connecting',
  device: null,
  streaming: false,
};

export function reduceDeviceHubState(
  state: DeviceHubState,
  event: DeviceHubEvent,
): DeviceHubState {
  switch (event.type) {
    case 'hub_connecting':
      return initialDeviceHubState;
    case 'hub_connected':
      return { ...state, connection: 'connected' };
    case 'hub_closed':
      return { connection: 'offline', device: null, streaming: false };
    case 'device_connected':
      return {
        ...state,
        device: event.device ?? 'EdgeWake-01',
        streaming: false,
      };
    case 'devices_snapshot':
      return { ...state, device: event.devices?.[0] ?? null, streaming: false };
    case 'device_disconnected':
      return event.device === state.device
        ? { ...state, device: null, streaming: false }
        : state;
    case 'stream_started':
      return state.device && event.device === state.device
        ? { ...state, streaming: true }
        : state;
    case 'final':
      return event.device && event.device !== state.device
        ? state
        : { ...state, streaming: false };
    default:
      return state;
  }
}

export function deviceStatus(state: DeviceHubState) {
  return state.connection === 'offline'
    ? {
        detail: 'The command hub is reconnecting. Keep EdgeWake on this Wi-Fi.',
        label: 'Command hub offline',
        phase: 'offline',
      }
    : state.connection === 'connecting'
      ? {
          detail: '',
          label: 'Looking for EdgeWake on Wi-Fi',
          phase: 'searching',
        }
      : state.streaming
        ? {
            detail: 'Sending triggered command audio to the command hub.',
            label: 'Wake word detected locally',
            phase: 'streaming',
          }
        : state.device
          ? {
              detail: 'Wi-Fi link established. Wake word ready.',
              label: 'EdgeWake online',
              phase: 'online',
            }
          : {
              detail: '',
              label: 'Looking for EdgeWake on Wi-Fi',
              phase: 'searching',
            };
}
