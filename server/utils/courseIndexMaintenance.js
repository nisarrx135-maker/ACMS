import Course from '../models/Course.js';

const isLegacyCourseCodeIndex = (index) => Object.keys(index.key || {}).includes('courseCode');

const isOutdatedCodeIndex = (index) => {
  const keyFields = Object.keys(index.key || {});
  return keyFields.length === 1 && keyFields[0] === 'code' && index.unique && !index.sparse;
};

const INVALID_CODE_FILTER = {
  $or: [
    { code: null },
    { code: '' },
    { code: { $exists: false } }
  ]
};

export const ensureCourseIndexes = async ({ cleanupInvalidCourses = false, logger = console } = {}) => {
  await Course.createCollection().catch((error) => {
    if (error.codeName !== 'NamespaceExists') {
      throw error;
    }
  });

  const existingIndexes = await Course.collection.indexes();
  const indexesToDrop = existingIndexes
    .filter((index) => index.name !== '_id_' && (isLegacyCourseCodeIndex(index) || isOutdatedCodeIndex(index)))
    .map((index) => index.name);

  for (const indexName of indexesToDrop) {
    await Course.collection.dropIndex(indexName).catch((error) => {
      if (error.codeName !== 'IndexNotFound') {
        throw error;
      }
    });
    logger.log(`Dropped legacy course index: ${indexName}`);
  }

  let deletedCourses = 0;
  if (cleanupInvalidCourses) {
    const deleteResult = await Course.deleteMany(INVALID_CODE_FILTER);
    deletedCourses = deleteResult.deletedCount;

    if (deletedCourses > 0) {
      logger.log(`Removed ${deletedCourses} course records with empty codes`);
    }
  }

  await Course.syncIndexes();

  return {
    droppedIndexes: indexesToDrop,
    deletedCourses
  };
};