
import { openDB, type DBSchema } from 'idb';
import type { ObservationTrial } from '../types';

const DB_NAME = 'prayogshala-offline-db';
const DB_VERSION = 1;

const LEGACY_PREFIX = 'prayogshala_observations_v1_';
const MIGRATION_KEY = 'legacy-observations-migrated-v1';

interface StoredObservation {
  key: string;
  experimentId: string;
  trial: ObservationTrial;
}

interface PrayogshalaDB extends DBSchema {
  observations: {
    key: string;
    value: StoredObservation;
    indexes: {
      'by-experiment': string;
    };
  };

  meta: {
    key: string;
    value: boolean;
  };
}

const databasePromise = openDB<PrayogshalaDB>(
  DB_NAME,
  DB_VERSION,
  {
    upgrade(db) {
      if (!db.objectStoreNames.contains('observations')) {
        const store = db.createObjectStore('observations', {
          keyPath: 'key',
        });

        store.createIndex('by-experiment', 'experimentId');
      }

      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta');
      }
    },
  }
);

async function migrateLegacyObservations(): Promise<void> {
  if (typeof window === 'undefined') return;

  const db = await databasePromise;
  const tx = db.transaction(['observations', 'meta'], 'readwrite');

  const meta = tx.objectStore('meta');
  const alreadyMigrated = await meta.get(MIGRATION_KEY);

  if (!alreadyMigrated) {
    const store = tx.objectStore('observations');

    for (let i = 0; i < localStorage.length; i++) {
      const storageKey = localStorage.key(i);

      if (!storageKey?.startsWith(LEGACY_PREFIX)) continue;

      const experimentId = storageKey.slice(LEGACY_PREFIX.length);
      const rawData = localStorage.getItem(storageKey);

      if (!rawData) continue;

      try {
        const trials: ObservationTrial[] = JSON.parse(rawData);

        if (!Array.isArray(trials)) continue;

        for (const trial of trials) {
          if (!trial || typeof trial.id !== 'string') continue;

          await store.put({
            key: `${experimentId}::${trial.id}`,
            experimentId,
            trial,
          });
        }
      } catch (error) {
        console.warn(
          `Could not migrate observations for ${experimentId}`,
          error
        );
      }
    }

    await meta.put(true, MIGRATION_KEY);
  }

  await tx.done;
}

export class OfflineDB {
  static async getObservations(
    experimentId: string
  ): Promise<ObservationTrial[]> {
    await migrateLegacyObservations();

    const db = await databasePromise;
    const records = await db
      .getAllFromIndex('observations', 'by-experiment', experimentId);

    return records
      .map(record => record.trial)
      .sort((a, b) => a.timestamp - b.timestamp);
  }

  static async saveObservation(
    experimentId: string,
    trial: ObservationTrial
  ): Promise<ObservationTrial[]> {
    await migrateLegacyObservations();

    const db = await databasePromise;

    await db.put('observations', {
      key: `${experimentId}::${trial.id}`,
      experimentId,
      trial,
    });

    return this.getObservations(experimentId);
  }

  static async deleteObservation(
    experimentId: string,
    trialId: string
  ): Promise<ObservationTrial[]> {
    await migrateLegacyObservations();

    const db = await databasePromise;

    await db.delete(
      'observations',
      `${experimentId}::${trialId}`
    );

    return this.getObservations(experimentId);
  }

  static async clearObservations(
    experimentId: string
  ): Promise<void> {
    await migrateLegacyObservations();

    const db = await databasePromise;
    const tx = db.transaction('observations', 'readwrite');

    const store = tx.objectStore('observations');
    const keys = await store.index('by-experiment')
      .getAllKeys(experimentId);

    for (const key of keys) {
      await store.delete(key);
    }

    await tx.done;
  }

  static async importLegacyObservations(
    experimentId: string
  ): Promise<void> {
    if (typeof window === 'undefined') return;

    const raw = window.localStorage.getItem(
      `${LEGACY_PREFIX}${experimentId}`
    );

    if (!raw) return;

    let trials: ObservationTrial[];

    try {
      trials = JSON.parse(raw);

      if (!Array.isArray(trials)) return;
    } catch (error) {
      console.warn('Could not read restored observations', error);
      return;
    }

    const db = await databasePromise;
    const tx = db.transaction('observations', 'readwrite');
    const store = tx.objectStore('observations');

    for (const trial of trials) {
      if (!trial || typeof trial.id !== 'string') continue;

      await store.put({
        key: `${experimentId}::${trial.id}`,
        experimentId,
        trial,
      });
    }

    await tx.done;
  }

}
