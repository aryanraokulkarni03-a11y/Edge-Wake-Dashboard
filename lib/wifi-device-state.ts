export type DeviceHubState = {
  connection: 'connecting' | 'connected' | 'offline';
  devices: string[];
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
  devices: [],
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
      return { ...initialDeviceHubState, connection: 'offline' };
    case 'device_connected': {
      const device = event.device ?? 'EdgeWake-01';
      if (state.devices.includes(device)) return state;
      return {
        ...state,
        devices: [...state.devices, device],
        device: state.device ?? device,
      };
    }
    case 'devices_snapshot': {
      const devices = [...new Set(event.devices ?? [])];
      return {
        ...state,
        devices,
        device: devices[0] ?? null,
        streaming: false,
      };
    }
    case 'device_disconnected': {
      const devices = state.devices.filter((device) => device !== event.device);
      return event.device === state.device
        ? { ...state, devices, device: devices[0] ?? null, streaming: false }
        : { ...state, devices };
    }
    case 'stream_started':
      return event.device && state.devices.includes(event.device)
        ? { ...state, device: event.device, streaming: true }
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
