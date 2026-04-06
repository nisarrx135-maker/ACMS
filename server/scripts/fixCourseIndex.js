import dotenv from 'dotenv';
import connectDB from '../config/database.js';
import { ensureCourseIndexes } from '../utils/courseIndexMaintenance.js';

dotenv.config();

connectDB();

const fixCourseIndex = async () => {
  try {
    console.log('Fixing course index...');

    const result = await ensureCourseIndexes({ cleanupInvalidCourses: true, logger: console });

    if (result.droppedIndexes.length === 0) {
      console.log('No legacy course indexes were found');
    }

    console.log('✅ Course index fixed successfully!');
    console.log('\nNow you can add courses without the duplicate key error.');
    process.exit(0);
  } catch (error) {
    console.error('Error fixing course index:', error);
    process.exit(1);
  }
};

fixCourseIndex();
