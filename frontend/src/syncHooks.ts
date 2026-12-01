/**
 * Progress Synchronization Hook
 * 
 * Syncs localStorage progress with backend completions on login.
 * This ensures progress persists across devices while maintaining
 * offline capability via localStorage.
 */

import { useEffect } from "react";
import { useBackendUserProgress } from "./backendHooks";
import { useStored } from "./hooks";
import { lessonIdMapping } from "./backendMapping";

/**
 * Synchronizes local lesson completions with backend completions.
 * 
 * Strategy:
 * 1. Fetch backend completions on mount
 * 2. Map backend lesson UUIDs to local lesson IDs
 * 3. Merge with existing localStorage completions
 * 4. Preserve any local completions not yet synced to backend
 */
export function useSyncProgress() {
  const { progress, loading } = useBackendUserProgress();
  const [done, setDone] = useStored<string[]>("redcap-done", []);

  useEffect(() => {
    if (loading || !progress) return;

    // Get all backend lesson completions
    const backendLessonUuids = progress.lessonCompletions.map((lc) => lc.lessonId);

    // Map backend UUIDs to local IDs where possible
    const backendLocalIds: string[] = [];
    
    // Use the mapping directly (imported at top)
    for (const [localId, backendId] of Object.entries(lessonIdMapping)) {
      if (backendLessonUuids.includes(backendId)) {
        backendLocalIds.push(localId);
      }
    }

    // Also keep backend UUIDs in the done array for direct lookup
    // This allows unmapped backend completions to still be tracked
    const allBackendIds = backendLessonUuids;

    // Merge with existing local completions
    setDone((currentDone) => {
      const combined = new Set<string>([
        ...currentDone, // Preserve local completions
        ...backendLocalIds, // Add mapped backend completions
        ...allBackendIds, // Add backend UUIDs directly
      ]);
      return Array.from(combined);
    });
  }, [loading, progress, setDone]);
}
