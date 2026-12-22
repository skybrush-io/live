import { errorToString } from '~/error-handling';
import { showError, showSuccess } from '~/features/snackbar/actions';
import i18n from '~/i18n';
import messageHub from '~/message-hub';
import { readTextFromFile, writeTextToFile } from '~/utils/filesystem';
import { isRecord } from '~/utils/types';

import type { LocalPositioningSystem } from './types';

const JSON_FILE_FILTERS = [{ name: 'JSON', extensions: ['json'] }];

/**
 * Retrieves the configuration of the given local positioning system from the
 * server and saves it into a JSON file chosen by the user.
 */
export async function saveLocalPositioningSystemConfigurationToFile(
  lps: LocalPositioningSystem
): Promise<void> {
  try {
    const configuration =
      await messageHub.query.getLocalPositioningSystemConfiguration(lps.id);
    await writeTextToFile(
      JSON.stringify(configuration, null, 2),
      `${lps.id}.json`,
      {
        title: i18n.t('LPSConfigurationFileButtons.save'),
        filters: JSON_FILE_FILTERS,
        properties: ['createDirectory', 'showOverwriteConfirmation'],
      }
    );
  } catch (error) {
    showError(
      i18n.t('LPSConfigurationFileButtons.saveFailed', {
        error: errorToString(error),
      })
    );
  }
}

/**
 * Loads the configuration of the given local positioning system from a JSON
 * file chosen by the user and sends it to the server.
 */
export async function loadLocalPositioningSystemConfigurationFromFile(
  lps: LocalPositioningSystem
): Promise<void> {
  try {
    const contents = await readTextFromFile({
      title: i18n.t('LPSConfigurationFileButtons.load'),
      filters: JSON_FILE_FILTERS,
      properties: ['openFile'],
    });

    const configuration: unknown = JSON.parse(contents);
    if (!isRecord(configuration)) {
      throw new Error(i18n.t('LPSConfigurationFileButtons.invalidFile'));
    }

    await messageHub.execute.setLocalPositioningSystemConfiguration(
      lps.id,
      configuration
    );
    showSuccess(i18n.t('LPSConfigurationFileButtons.loadSucceeded'));
  } catch (error) {
    showError(
      i18n.t('LPSConfigurationFileButtons.loadFailed', {
        error: errorToString(error),
      })
    );
  }
}
