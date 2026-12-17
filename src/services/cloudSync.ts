
import { supabase } from '../lib/supabase';
import { OfflineDB } from './offlineDb';

interface CloudObservation {
  user_id: string;
  experiment_id: string;
  trial_id: string;
  trial_data: Record<string, unknown>;
  updated_at: string;
  deleted_at: string | null;
}

export interface SyncResult {
  uploaded: number;
  downloaded: number;
  deleted: number;
}

export async function syncUserObservations(
  userId: string
): Promise<SyncResult> {
  if (!navigator.onLine) {
    throw new Error('You are offline. Changes will sync when internet returns.');
  }

  // Verify the authenticated account before accessing cloud data.
  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError || !authData.user) {
    throw new Error('Authentication required for cloud sync.');
  }

  if (authData.user.id !== userId) {
    throw new Error('Account mismatch. Please sign in again.');
  }

  const result: SyncResult = {
    uploaded: 0,
    downloaded: 0,
    deleted: 0,
  };

  // 1. Upload pending local changes.
  const pending = await OfflineDB.getPendingSync(userId);

  for (const operation of pending) {
    const row: CloudObservation = {
      user_id: userId,
      experiment_id: operation.experimentId,
      trial_id: operation.trialId,
      trial_data: operation.trial
        ? JSON.parse(JSON.stringify(operation.trial))
        : {},
      updated_at: operation.updatedAt,
      deleted_at:
        operation.operation === 'delete'
          ? operation.updatedAt
          : null,
    };

    const { error } = await supabase
      .from('experiment_observations')
      .upsert(row, {
        onConflict: 'user_id,experiment_id,trial_id',
      });

    if (error) {
      throw new Error(`Cloud upload failed: ${error.message}`);
    }

    await OfflineDB.removePendingSync(
      operation.key,
      operation.updatedAt
    );

    if (operation.operation === 'delete') {
      result.deleted++;
    } else {
      result.uploaded++;
    }
  }

  // 2. Download all observations belonging to this user.
  const { data: cloudRows, error: downloadError } = await supabase
    .from('experiment_observations')
    .select(
      'experiment_id, trial_id, trial_data, updated_at, deleted_at'
    )
    .eq('user_id', userId);

  if (downloadError) {
    throw new Error(`Cloud download failed: ${downloadError.message}`);
  }

  // 3. Apply cloud records without overwriting pending local changes.
  for (const row of cloudRows ?? []) {
    const cloudTrial = row.trial_data as Record<string, unknown>;

    const trial =
      row.deleted_at || !cloudTrial?.id
        ? null
        : (cloudTrial as unknown as import('../types').ObservationTrial);

    await OfflineDB.applyRemoteObservation(
      userId,
      row.experiment_id,
      row.trial_id,
      trial,
      row.updated_at,
      row.deleted_at
    );

    if (row.deleted_at) {
      result.deleted++;
    } else {
      result.downloaded++;
    }
  }

  return result;
}