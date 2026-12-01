/**
 * Phase 5: Backend Lesson ID Mapping
 * 
 * Maps local lesson IDs (e.g., "python/introduction-to-python/0") 
 * to backend lesson UUIDs for content fetching and completion tracking.
 * 
 * This allows the existing LessonPage to:
 * 1. Fetch content from backend when available
 * 2. Use correct backend UUIDs for lesson completion
 * 3. Fall back to local content for unmapped lessons
 */

/**
 * Explicit mapping from local lesson IDs to backend lesson UUIDs.
 * Only includes lessons that exist in both systems.
 * 
 * Format: localLessonId → backendLessonUUID
 */
export const lessonIdMapping: Record<string, string> = {
  // Python - Introduction to Python - Chapter 1
  // Mapping "The basics" (lesson 0) to "Getting Started with Python"
  'python/introduction-to-python/0': '0c36ceb3-8ceb-40c0-955b-83c0497ddc75',
  
  // Python - Variables and Data Types - Chapter 2
  // Mapping "The basics" (lesson 0) to "Understanding Variables"
  'python/variables-and-data-types/0': '82b8f276-e19e-4086-8f49-f203a68d353e',
};

/**
 * Get backend lesson UUID from local lesson ID.
 * Returns undefined if no mapping exists.
 */
export function getBackendLessonId(localLessonId: string): string | undefined {
  return lessonIdMapping[localLessonId];
}

/**
 * Check if a local lesson has backend integration.
 */
export function hasBackendLesson(localLessonId: string): boolean {
  return localLessonId in lessonIdMapping;
}

/**
 * Get all mapped local lesson IDs.
 */
export function getMappedLessonIds(): string[] {
  return Object.keys(lessonIdMapping);
}
