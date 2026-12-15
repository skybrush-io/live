/**
 * @file
 * The single application-wide message hub that other objects can use to
 * send messages to the connected Skybrush server.
 */

import type {
  Notification_CONNDEL,
  Notification_EVTINF,
  Notification_OBJDEL,
  Notification_SYSCLOSE,
  Notification_SYSMSG,
  Response_BCNINF,
  Response_CLKINF,
  Response_CONNINF,
  Response_DOCKINF,
  Response_UAVINF,
} from '@skybrush/flockwave-spec';

import { handleDebugRequest } from './debugging';

import MessageHub from './flockwave/messages';
import {
  isLogMessageCode,
  type LogMessageCode,
  type Message,
} from './flockwave/types';
import type { Response_XLPSINF } from './flockwave/types/lps';

import { handleBeaconInformationMessage } from './model/beacons';
import { handleClockInformationMessage } from './model/clocks';
import {
  handleConnectionDeletionMessage,
  handleConnectionInformationMessage,
} from './model/connections';
import { handleDockInformationMessage } from './model/docks';
import { handleEventNotificationMessage } from './model/events';
import { handlePositioningSystemInformationMessage } from './model/lps';
import { handleObjectDeletionMessage } from './model/objects';

import { batchAddInboundMessages } from './features/messages/slice';
import { showError, showNotification } from './features/snackbar/actions';
import type { Notification } from './features/snackbar/types';
import { semanticsFromSeverity } from './features/snackbar/utils';
import type { Severity } from './model/enums';

import React from 'react';
import flock from './flock';
import i18n from './i18n';
import store from './store';

const { dispatch } = store;

/**
 * Record that maps log message codes to notification properties.
 */
const notificationOverridesByCode: Partial<
  Record<LogMessageCode, Partial<Notification>>
> = {
  'objects.limit_reached': { permanent: true, topic: 'objects.limit_reached' },
};

/**
 * The single application-wide message hub that other objects can use to
 * send messages to the connected Skybrush server.
 *
 * Note that you need to connect the hub to a Socket.IO socket first before
 * using it.
 */
const messageHub = new MessageHub();

messageHub.registerNotificationHandlers({
  'BCN-INF': (message: Message<Response_BCNINF>) =>
    handleBeaconInformationMessage(message.body, dispatch),
  'CLK-INF': (message: Message<Response_CLKINF>) =>
    handleClockInformationMessage(message.body, dispatch),
  'CONN-DEL': (message: Message<Notification_CONNDEL>) =>
    handleConnectionDeletionMessage(message.body, dispatch),
  'CONN-INF': (message: Message<Response_CONNINF>) =>
    handleConnectionInformationMessage(message.body, dispatch),
  'DOCK-INF': (message: Message<Response_DOCKINF>) =>
    handleDockInformationMessage(message.body, dispatch),
  'EVT-INF': (message: Message<Notification_EVTINF>) =>
    handleEventNotificationMessage(message.body, dispatch),
  'OBJ-DEL': (message: Message<Notification_OBJDEL>) =>
    handleObjectDeletionMessage(message.body, dispatch),
  'SYS-CLOSE': (message: Message<Notification_SYSCLOSE>) => {
    if (message.body?.reason) {
      showError(message.body.reason);
    }
  },
  'SYS-MSG': (message: Message<Notification_SYSMSG>) => {
    // TODO: remove this guard. The typing enforces that the value
    // is an array, but it's safer to keep it for a while to avoid
    // accidentally breaking something.
    if (!Array.isArray(message?.body?.items)) {
      return;
    }

    const fromUAV: Parameters<typeof batchAddInboundMessages>[0] = [];

    for (const item of message.body.items) {
      if (!item.sender) {
        // This message came directly from the server so we show it as a
        // notification
        const code = isLogMessageCode(item.code) ? item.code : undefined;
        showNotification({
          message: code
            ? i18n.t(`serverLogMessageCode.${code}`, {
                defaultValue: item.message,
              })
            : item.message,
          semantics: semanticsFromSeverity(item.severity),
          ...(code ? notificationOverridesByCode[code] : undefined),
        });
      } else {
        // This message probably came from a UAV so let's add it to the
        // list of messages received from the UAV
        fromUAV.push({
          message: item.message,
          uavId: item.sender,
          severity: item.severity as Severity | undefined,
        });
      }
    }

    dispatch(batchAddInboundMessages(fromUAV));
  },
  'UAV-INF': (message: Message<Response_UAVINF>) =>
    flock.handleUAVInformationMessage(message.body),
  'X-DBG-REQ': (message: Message<{ data?: string }>) => {
    void handleDebugRequest(message.body, messageHub.execute.sendDebugMessage);
  },
  'X-LPS-INF': (message: Message<Response_XLPSINF>) =>
    handlePositioningSystemInformationMessage(message.body, dispatch),
});

/**
 * React context that exposes the workbench instance to components.
 */
export const MessageHubContext = React.createContext(messageHub);

export default messageHub;
