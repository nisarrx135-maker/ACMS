# Fix for Course Duplicate Key Error

If you're seeing the error "A course with this courseCode already exists" when trying to add a new course, follow these steps:

## Problem
MongoDB can retain an old unique index on `code` or `courseCode` from previous schema versions. That stale index treats missing values as duplicates and blocks new course creation.

## Solution

### Step 1: Stop the server
If the server is running, stop it (Ctrl+C in the terminal).

### Step 2: Run the fix script
In the server directory, run:

```bash
npm run fix-course
```

Or use Node directly:
```bash
node scripts/fixCourseIndex.js
```

This script will:
- ✅ Drop legacy `code` and `courseCode` indexes
- ✅ Remove any courses with empty/null codes
- ✅ Rebuild indexes properly with sparse=true

### Step 3: Start the server
Once the fix completes, start your server again:

```bash
npm start
# or for development:
npm run dev
```

### Step 4: Try adding a course
Now you should be able to add courses without the duplicate key error!

---

## If the error persists:

1. **Check existing courses:** Use MongoDB Compass or the CLI to check what courses exist:
   ```
   db.courses.find({})
   ```

2. **Use a unique course code:** Make sure you're using a course code that doesn't already exist in the database.

3. **Manual index rebuild:** If the script doesn't work, you can manually drop the legacy indexes in MongoDB:
   ```
   db.courses.dropIndex("code_1")
   db.courses.dropIndex("courseCode_1")
   ```

---

## Prevention
The Course model now has `sparse: true` on the unique index, which allows multiple null values but prevents duplicate non-null codes. This prevents the E11000 error going forward.
