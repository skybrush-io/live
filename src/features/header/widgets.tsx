import config from 'config';

import type React from 'react';

import AlertButton from '~/components/header/AlertButton';
import AppSettingsButton from '~/components/header/AppSettingsButton';
import AuthenticationButton from '~/components/header/AuthenticationButton';
import BroadcastButton from '~/components/header/BroadcastButton';
import ConnectionStatusButton from '~/components/header/ConnectionStatusButton';
import FullScreenButton from '~/components/header/FullScreenButton';
import HelpButton from '~/components/header/HelpButton';
import SafetyButton from '~/components/header/SafetyButton';
import ServerConnectionSettingsButton from '~/components/header/ServerConnectionSettingsButton';
import SessionExpiryBox from '~/components/header/SessionExpiryBox';
import ToolboxButton from '~/components/header/ToolboxButton';
import UAVStatusSummary from '~/components/uavs/UAVStatusSummary';
import LPSStatusHeaderButton from '~/features/lps/LPSStatusHeaderButton';
import RTKStatusHeaderButton from '~/features/rtk/RTKStatusHeaderButton';
import SelectionGroupsHeaderButton from '~/features/selection/SelectionGroupsHeaderButton';
import { BROADCAST_MODE_TIMEOUT_LENGTH } from '~/features/settings/constants';
import AltitudeSummaryHeaderButton from '~/features/uavs/AltitudeSummaryHeaderButton';
import BatteryStatusHeaderButton from '~/features/uavs/BatteryStatusHeaderButton';
import DistanceSummaryHeaderButton from '~/features/uavs/DistanceSummaryHeaderButton';
import VelocitySummaryHeaderButton from '~/features/uavs/VelocitySummaryHeaderButton';
import WindSummaryHeaderButton from '~/features/uavs/WindSummaryHeaderButton';
import WeatherHeaderButton from '~/features/weather/WeatherHeaderButton';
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
    labelKey: 'header.widgets.alertButton',
  },
  'altitude-summary-header-button': {
    component: AltitudeSummaryHeaderButton,
    labelKey: 'header.widgets.altitudeSummary',
  },
  'app-settings-button': {
    component: AppSettingsButton,
    labelKey: 'header.widgets.appSettingsButton',
    essential: true,
  },
  'authentication-button': {
    component: AuthenticationButton,
    labelKey: 'header.widgets.authenticationButton',
  },
  'battery-status-header-button': {
    component: BatteryStatusHeaderButton,
    labelKey: 'header.widgets.batteryStatus',
  },
  'broadcast-button': {
    component: () => (
      <BroadcastButton timeoutLength={BROADCAST_MODE_TIMEOUT_LENGTH} />
    ),
    labelKey: 'header.widgets.broadcastButton',
  },
  'connection-status-button': {
    component: ConnectionStatusButton,
    labelKey: 'header.widgets.connectionStatus',
  },
  'distance-summary-header-button': {
    component: DistanceSummaryHeaderButton,
    labelKey: 'header.widgets.distanceSummary',
  },
  'full-screen-button': {
    component: FullScreenButton,
    labelKey: 'header.widgets.fullScreenButton',
  },
  'groups-button': {
    component: SelectionGroupsHeaderButton,
    labelKey: 'header.widgets.selectionGroups',
  },
  'help-button': {
    component: HelpButton,
    available: Boolean(config.urls.help),
    labelKey: 'header.widgets.helpButton',
  },
  'lps-status-header-button': {
    component: LPSStatusHeaderButton,
    available: hasFeature('toolboxMenu'),
    labelKey: 'header.widgets.lpsStatus',
    defaultVisibility: INDOOR_ONLY,
  },
  'rtk-status-header-button': {
    component: RTKStatusHeaderButton,
    available: hasFeature('toolboxMenu'),
    labelKey: 'header.widgets.rtkStatus',
    defaultVisibility: OUTDOOR_ONLY,
  },
  'safety-button': {
    component: SafetyButton,
    labelKey: 'header.widgets.safetyButton',
  },
  'server-connection-settings-button': {
    component: () => (
      <ServerConnectionSettingsButton
        hideTooltip={Boolean(config.optimizeUIForTouch.default)}
      />
    ),
    labelKey: 'header.widgets.serverConnectionSettings',
  },
  'session-expiry-box': {
    available: hasTimeLimitedSession,
    component: SessionExpiryBox,
    labelKey: 'header.widgets.sessionExpiry',
  },
  'toolbox-button': {
    component: ToolboxButton,
    available: hasFeature('toolboxMenu'),
    labelKey: 'header.widgets.toolboxButton',
    essential: true,
  },
  'uav-status-summary': {
    component: UAVStatusSummary,
    labelKey: 'header.widgets.uavStatusSummary',
  },
  'velocity-summary-header-button': {
    component: VelocitySummaryHeaderButton,
    labelKey: 'header.widgets.velocitySummary',
  },
  'weather-header-button': {
    component: WeatherHeaderButton,
    labelKey: 'header.widgets.weather',
    defaultVisibility: OUTDOOR_ONLY,
  },
  'wind-summary-header-button': {
    component: WindSummaryHeaderButton,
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
