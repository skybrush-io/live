import config from 'config';

import type React from 'react';

import Timer from '@mui/icons-material/Timer';
import type { SvgIconProps } from '@mui/material/SvgIcon';

import AlertButton, { AlertIcon } from '~/components/header/AlertButton';
import AppSettingsButton, {
  SettingsIcon,
} from '~/components/header/AppSettingsButton';
import AuthenticationButton, {
  AuthenticationIcon,
} from '~/components/header/AuthenticationButton';
import BroadcastButton, {
  BroadcastIcon,
} from '~/components/header/BroadcastButton';
import ConnectionStatusButton, {
  ConnectionIcon,
} from '~/components/header/ConnectionStatusButton';
import FullScreenButton, {
  FullscreenIcon,
} from '~/components/header/FullScreenButton';
import HelpButton, { HelpIcon } from '~/components/header/HelpButton';
import SafetyButton, { SafetyIcon } from '~/components/header/SafetyButton';
import ServerConnectionSettingsButton, {
  ServerConnectionIcon,
} from '~/components/header/ServerConnectionSettingsButton';
import SessionExpiryBox from '~/components/header/SessionExpiryBox';
import ToolboxButton, { ToolboxIcon } from '~/components/header/ToolboxButton';
import UAVStatusSummary, {
  TotalIcon,
} from '~/components/uavs/UAVStatusSummary';
import LPSStatusHeaderButton, {
  LPSIcon,
} from '~/features/lps/LPSStatusHeaderButton';
import RTKStatusHeaderButton, {
  RTKIcon,
} from '~/features/rtk/RTKStatusHeaderButton';
import SelectionGroupsHeaderButton, {
  SelectionGroupsIcon,
} from '~/features/selection/SelectionGroupsHeaderButton';
import { BROADCAST_MODE_TIMEOUT_LENGTH } from '~/features/settings/constants';
import AltitudeSummaryHeaderButton, {
  AltitudeIcon,
} from '~/features/uavs/AltitudeSummaryHeaderButton';
import BatteryStatusHeaderButton, {
  BatteryIcon,
} from '~/features/uavs/BatteryStatusHeaderButton';
import DistanceSummaryHeaderButton, {
  DistanceIcon,
} from '~/features/uavs/DistanceSummaryHeaderButton';
import VelocitySummaryHeaderButton, {
  VelocityIcon,
} from '~/features/uavs/VelocitySummaryHeaderButton';
import WindSummaryHeaderButton, {
  WindIcon,
} from '~/features/uavs/WindSummaryHeaderButton';
import WeatherHeaderButton, {
  WeatherIcon,
} from '~/features/weather/WeatherHeaderButton';
import { hasFeature, hasTimeLimitedSession } from '~/utils/configuration';

import { HeaderDisplayContext, type HeaderItemVisibility } from './types';

export type HeaderWidget = {
  /** The component that renders the widget. */
  component: React.ComponentType;

  /** Whether the widget can be used with the current configuration. */
  available?: boolean;

  /**
   * Default visibility of the widget in each display context, unless the user
   * changes it. Defaults to visible everywhere.
   */
  defaultVisibility?: Readonly<HeaderItemVisibility>;

  /**
   * Whether the widget is essential. Essential widgets cannot be removed from
   * the header and are shown for all environment types.
   */
  essential?: boolean;

  /** Icon to be shown in the widget selection list during customization. */
  icon: React.ComponentType<SvgIconProps>;

  /** Translation key of the human-readable name of the widget. */
  labelKey: string;
};

const ALWAYS_VISIBLE: Readonly<HeaderItemVisibility> = {
  [HeaderDisplayContext.OUTDOOR]: true,
  [HeaderDisplayContext.INDOOR]: true,
};

const OUTDOOR_ONLY: Readonly<HeaderItemVisibility> = {
  [HeaderDisplayContext.OUTDOOR]: true,
  [HeaderDisplayContext.INDOOR]: false,
};

const INDOOR_ONLY: Readonly<HeaderItemVisibility> = {
  [HeaderDisplayContext.OUTDOOR]: false,
  [HeaderDisplayContext.INDOOR]: true,
};

/**
 * Registry of all the widgets that may appear in the header, keyed by their IDs.
 */
export const HEADER_WIDGETS: Record<string, HeaderWidget> = {
  'alert-button': {
    component: AlertButton,
    icon: AlertIcon,
    labelKey: 'header.widgets.alertButton',
  },
  'altitude-summary-header-button': {
    component: AltitudeSummaryHeaderButton,
    icon: AltitudeIcon,
    labelKey: 'header.widgets.altitudeSummary',
  },
  'app-settings-button': {
    component: AppSettingsButton,
    icon: SettingsIcon,
    labelKey: 'header.widgets.appSettingsButton',
    essential: true,
  },
  'authentication-button': {
    component: AuthenticationButton,
    icon: AuthenticationIcon,
    labelKey: 'header.widgets.authenticationButton',
  },
  'battery-status-header-button': {
    component: BatteryStatusHeaderButton,
    icon: BatteryIcon,
    labelKey: 'header.widgets.batteryStatus',
  },
  'broadcast-button': {
    component: () => (
      <BroadcastButton timeoutLength={BROADCAST_MODE_TIMEOUT_LENGTH} />
    ),
    icon: BroadcastIcon,
    labelKey: 'header.widgets.broadcastButton',
  },
  'connection-status-button': {
    component: ConnectionStatusButton,
    icon: ConnectionIcon,
    labelKey: 'header.widgets.connectionStatus',
  },
  'distance-summary-header-button': {
    component: DistanceSummaryHeaderButton,
    icon: DistanceIcon,
    labelKey: 'header.widgets.distanceSummary',
  },
  'full-screen-button': {
    component: FullScreenButton,
    icon: FullscreenIcon,
    labelKey: 'header.widgets.fullScreenButton',
  },
  'groups-button': {
    component: SelectionGroupsHeaderButton,
    icon: SelectionGroupsIcon,
    labelKey: 'header.widgets.selectionGroups',
  },
  'help-button': {
    component: HelpButton,
    available: Boolean(config.urls.help),
    icon: HelpIcon,
    labelKey: 'header.widgets.helpButton',
  },
  'lps-status-header-button': {
    component: LPSStatusHeaderButton,
    available: hasFeature('toolboxMenu'),
    icon: LPSIcon,
    labelKey: 'header.widgets.lpsStatus',
    defaultVisibility: INDOOR_ONLY,
  },
  'rtk-status-header-button': {
    component: RTKStatusHeaderButton,
    available: hasFeature('toolboxMenu'),
    icon: RTKIcon,
    labelKey: 'header.widgets.rtkStatus',
    defaultVisibility: OUTDOOR_ONLY,
  },
  'safety-button': {
    component: SafetyButton,
    icon: SafetyIcon,
    labelKey: 'header.widgets.safetyButton',
  },
  'server-connection-settings-button': {
    component: () => (
      <ServerConnectionSettingsButton
        hideTooltip={Boolean(config.optimizeUIForTouch.default)}
      />
    ),
    icon: ServerConnectionIcon,
    labelKey: 'header.widgets.serverConnectionSettings',
  },
  'session-expiry-box': {
    available: hasTimeLimitedSession,
    component: SessionExpiryBox,
    icon: Timer,
    labelKey: 'header.widgets.sessionExpiry',
  },
  'toolbox-button': {
    component: ToolboxButton,
    available: hasFeature('toolboxMenu'),
    icon: ToolboxIcon,
    labelKey: 'header.widgets.toolboxButton',
    essential: true,
  },
  'uav-status-summary': {
    component: UAVStatusSummary,
    icon: TotalIcon,
    labelKey: 'header.widgets.uavStatusSummary',
  },
  'velocity-summary-header-button': {
    component: VelocitySummaryHeaderButton,
    icon: VelocityIcon,
    labelKey: 'header.widgets.velocitySummary',
  },
  'weather-header-button': {
    component: WeatherHeaderButton,
    icon: WeatherIcon,
    labelKey: 'header.widgets.weather',
    defaultVisibility: OUTDOOR_ONLY,
  },
  'wind-summary-header-button': {
    component: WindSummaryHeaderButton,
    icon: WindIcon,
    labelKey: 'header.widgets.windSummary',
    defaultVisibility: OUTDOOR_ONLY,
  },
};

/**
 * Returns whether the widget with the given ID exists and can be used with
 * the current configuration.
 */
export const isHeaderWidgetAvailable = (id: string): boolean =>
  Object.hasOwn(HEADER_WIDGETS, id) && HEADER_WIDGETS[id].available !== false;

/**
 * Returns the visibility of a header widget from a stored value that may be
 * missing, outdated or invalid. Contexts that have no valid stored value use
 * the default visibility of the widget. Essential widgets are always visible.
 */
export const getHeaderWidgetVisibility = (
  id: string,
  storedVisibility: unknown
): HeaderItemVisibility => {
  const widget = HEADER_WIDGETS[id];
  if (widget.essential) {
    return { ...ALWAYS_VISIBLE };
  }

  const result = { ...(widget.defaultVisibility ?? ALWAYS_VISIBLE) };
  if (typeof storedVisibility === 'object' && storedVisibility !== null) {
    for (const context of Object.values(HeaderDisplayContext)) {
      const value = (storedVisibility as Partial<Record<string, unknown>>)[
        context
      ];
      if (typeof value === 'boolean') {
        result[context] = value;
      }
    }
  }

  return result;
};

/**
 * IDs of all the widgets that can be used with the current configuration.
 */
export const AVAILABLE_HEADER_WIDGET_IDS: readonly string[] = Object.keys(
  HEADER_WIDGETS
).filter(isHeaderWidgetAvailable);
