
import { openDB, type DBSchema } from 'idb';
import type { ObservationTrial } from '../types';

const DB_NAME = 'prayogshala-offline-db';
const DB_VERSION = 2;

const LEGACY_PREFIX = 'prayogshala_observations_v1_';
const MIGRATION_KEY = 'legacy-observations-migrated-v1';

interface StoredObservation {
  key: string;
  experimentId: string;
  trial: ObservationTrial;
}

interface UserObservation {
  key: string;
  userId: string;
  experimentId: string;
  trialId: string;
  trial: ObservationTrial;
  updatedAt: string;
}

export interface PendingSyncOperation {
  key: string;
  userId: string;
  experimentId: string;
  trialId: string;
  operation: 'upsert' | 'delete';
  trial?: ObservationTrial;
  updatedAt: string;
}

interface PrayogshalaDB extends DBSchema {
  observations: {
    key: string;
    value: StoredObservation;
    indexes: {
      'by-experiment': string;
    };
  };

  userObservations: {
    key: string;
    value: UserObservation;
    indexes: {
      'by-user-experiment': [string, string];
      'by-user': string;
    };
  };

  syncQueue: {
    key: string;
    value: PendingSyncOperation;
    indexes: {
      'by-user': string;
    };
  };

  meta: {
    key: string;
    value: boolean | string | number;
  };
}

const databasePromise = openDB<PrayogshalaDB>(
  DB_NAME,
  DB_VERSION,
  {
    upgrade(db) {
      // Preserve the original unassigned observations store.
      if (!db.objectStoreNames.contains('observations')) {
        const store = db.createObjectStore('observations', {
          keyPath: 'key',
        });
        store.createIndex('by-experiment', 'experimentId');
      }

      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta');
      }

      if (!db.objectStoreNames.contains('userObservations')) {
        const store = db.createObjectStore('userObservations', {
          keyPath: 'key',
        });

        store.createIndex(
          'by-user-experiment',
          ['userId', 'experimentId']
        );

        store.createIndex('by-user', 'userId');
      }

      if (!db.objectStoreNames.contains('syncQueue')) {
        const store = db.createObjectStore('syncQueue', {
          keyPath: 'key',
        });

        store.createIndex('by-user', 'userId');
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

function makeObservationKey(
  userId: string,
  experimentId: string,
  trialId: string
): string {
  return `${userId}::${experimentId}::${trialId}`;
}

export class OfflineDB {
  // Original unassigned storage: retained for legacy data and backups.
  static async getObservations(
    experimentId: string
  ): Promise<ObservationTrial[]> {
    await migrateLegacyObservations();

    const db = await databasePromise;
    const records = await db.getAllFromIndex(
      'observations',
      'by-experiment',
      experimentId
    );

    return records
      .map(record => record.trial)
      .sort((a, b) => a.timestamp - b.timestamp);
  }

  // User-specific observations.
  static async getUserObservations(
    userId: string,
    experimentId: string
  ): Promise<ObservationTrial[]> {
    const db = await databasePromise;

    const records = await db.getAllFromIndex(
      'userObservations',
      'by-user-experiment',
      [userId, experimentId]
    );

    return records
      .map(record => record.trial)
      .sort((a, b) => a.timestamp - b.timestamp);
  }

  // Save locally and queue an upload.
  static async saveUserObservation(
    userId: string,
    experimentId: string,
    trial: ObservationTrial
  ): Promise<ObservationTrial[]> {
    const db = await databasePromise;
    const updatedAt = new Date().toISOString();
    const key = makeObservationKey(userId, experimentId, trial.id);

    const tx = db.transaction(
      ['userObservations', 'syncQueue'],
      'readwrite'
    );

    await tx.objectStore('userObservations').put({
      key,
      userId,
      experimentId,
      trialId: trial.id,
      trial,
      updatedAt,
    });

    await tx.objectStore('syncQueue').put({
      key,
      userId,
      experimentId,
      trialId: trial.id,
      operation: 'upsert',
      trial,
      updatedAt,
    });

    await tx.done;

    return this.getUserObservations(userId, experimentId);
  }

  // Delete locally and queue a cloud tombstone.
  static async deleteUserObservation(
    userId: string,
    experimentId: string,
    trialId: string
  ): Promise<ObservationTrial[]> {
    const db = await databasePromise;
    const key = makeObservationKey(userId, experimentId, trialId);

    const tx = db.transaction(
      ['userObservations', 'syncQueue'],
      'readwrite'
    );

    await tx.objectStore('userObservations').delete(key);

    await tx.objectStore('syncQueue').put({
      key,
      userId,
      experimentId,
      trialId,
      operation: 'delete',
      updatedAt: new Date().toISOString(),
    });

    await tx.done;

    return this.getUserObservations(userId, experimentId);
  }

  // Clear an experiment while preserving deletions for cloud sync.
  static async clearUserObservations(
    userId: string,
    experimentId: string
  ): Promise<void> {
    const db = await databasePromise;

    const records = await db.getAllFromIndex(
      'userObservations',
      'by-user-experiment',
      [userId, experimentId]
    );

    const tx = db.transaction(
      ['userObservations', 'syncQueue'],
      'readwrite'
    );

    for (const record of records) {
      await tx.objectStore('userObservations').delete(record.key);

      await tx.objectStore('syncQueue').put({
        key: record.key,
        userId,
        experimentId,
        trialId: record.trialId,
        operation: 'delete',
        updatedAt: new Date().toISOString(),
      });
    }

    await tx.done;
  }

  // Read pending changes for a particular account.
  static async getPendingSync(
    userId: string
  ): Promise<PendingSyncOperation[]> {
    const db = await databasePromise;

    return db.getAllFromIndex('syncQueue', 'by-user', userId);
  }

  // Remove a queue item only if it has not changed since it was uploaded.
  static async removePendingSync(
    key: string,
    updatedAt: string
  ): Promise<void> {
    const db = await databasePromise;
    const tx = db.transaction('syncQueue', 'readwrite');
    const store = tx.objectStore('syncQueue');

    const current = await store.get(key);

    if (current?.updatedAt === updatedAt) {
      await store.delete(key);
    }

    await tx.done;
  }

  // Apply downloaded cloud data without overwriting pending local changes.
  static async applyRemoteObservation(
    userId: string,
    experimentId: string,
    trialId: string,
    trial: ObservationTrial | null,
    updatedAt: string,
    deletedAt: string | null
  ): Promise<void> {
    const db = await databasePromise;
    const key = makeObservationKey(userId, experimentId, trialId);

    const tx = db.transaction(
      ['userObservations', 'syncQueue'],
      'readwrite'
    );

    const pending = await tx.objectStore('syncQueue').get(key);
const store = tx.objectStore('userObservations');
const existing = await store.get(key);

if (
  pending ||
  (existing && existing.updatedAt >= updatedAt)
) {
  await tx.done;
  return;
}

    if (deletedAt || !trial) {
      await store.delete(key);
    } else {
      await store.put({
        key,
        userId,
        experimentId,
        trialId,
        trial,
        updatedAt,
      });
    }

    await tx.done;
  }

  // Explicitly import old unassigned observations into an account.
  // Original legacy records are deliberately retained.
  static async importLegacyToUser(
    userId: string,
    experimentId: string
  ): Promise<ObservationTrial[]> {
    const legacyTrials = await this.getObservations(experimentId);

    for (const trial of legacyTrials) {
      await this.saveUserObservation(userId, experimentId, trial);
    }

    return this.getUserObservations(userId, experimentId);
  }

  // Original legacy methods retained for compatibility.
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

    const keys = await store.index('by-experiment').getAllKeys(
      experimentId
    );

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
