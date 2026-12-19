const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Exam = require('./models/Exam');

dotenv.config();

const seed = async () => {
  try {
    await connectDB();

    let adminUser = await User.findOne({ email: 'admin@onlineexam.com' });
    if (!adminUser) {
      adminUser = await User.create({
        name: 'Admin Instructor',
        email: 'admin@onlineexam.com',
        password: 'Admin@123',
        isAdmin: true,
      });
      console.log('Created admin: admin@onlineexam.com / Admin@123');
    } else {
      console.log('Admin account already exists');
    }

    const studentExists = await User.findOne({ email: 'student@onlineexam.com' });
    if (!studentExists) {
      await User.create({
        name: 'Demo Student',
        email: 'student@onlineexam.com',
        password: 'Student@123',
        isAdmin: false,
      });
      console.log('Created student: student@onlineexam.com / Student@123');
    } else {
      console.log('Student account already exists');
    }

    const existingExams = await Exam.countDocuments();
    if (existingExams === 0) {
      await Exam.insertMany([
        {
          title: 'Data Structures & Algorithms',
          description: 'Core time complexity, trees, graphs, and stack/queue fundamentals.',
          duration: 10,
          createdBy: adminUser._id,
          questions: [
            {
              questionText: 'What is the worst-case time complexity of binary search on a sorted array?',
              options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
              correctOption: 1,
            },
            {
              questionText: 'Which data structure follows the FIFO principle?',
              options: ['Stack', 'Queue', 'Heap', 'Binary Search Tree'],
              correctOption: 1,
            },
            {
              questionText: 'Which traversal of a Binary Search Tree yields elements in sorted order?',
              options: ['Preorder', 'Postorder', 'Inorder', 'Level-order'],
              correctOption: 2,
            },
            {
              questionText: 'What data structure is typically used to implement Breadth-First Search (BFS)?',
              options: ['Stack', 'Queue', 'Priority Queue', 'Hash Table'],
              correctOption: 1,
            },
            {
              questionText: 'What is the average lookup time in a well-sized hash table?',
              options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
              correctOption: 0,
            },
          ],
        },
        {
          title: 'Operating Systems Fundamentals',
          description: 'Processes, threads, scheduling, deadlocks, and virtual memory concepts.',
          duration: 10,
          createdBy: adminUser._id,
          questions: [
            {
              questionText: 'Which CPU scheduling algorithm can lead to starvation of long processes?',
              options: ['Round Robin', 'First-Come First-Served', 'Shortest Job First', 'FIFO'],
              correctOption: 2,
            },
            {
              questionText: 'Which of the following is NOT a necessary condition for deadlock?',
              options: ['Mutual Exclusion', 'Hold and Wait', 'Preemption', 'Circular Wait'],
              correctOption: 2,
            },
            {
              questionText: 'Thrashing occurs when a system spends most of its time doing what?',
              options: ['Running user code', 'Paging/swapping', 'Handling interrupts', 'Compiling'],
              correctOption: 1,
            },
            {
              questionText: 'Which data structure stores page-to-frame mappings in paging?',
              options: ['Page Table', 'Process Table', 'File Allocation Table', 'Interrupt Vector'],
              correctOption: 0,
            },
            {
              questionText: 'Threads within the same process share which of the following?',
              options: ['Stack', 'Registers', 'Address space (heap/code)', 'Program Counter'],
              correctOption: 2,
            },
          ],
        },
        {
          title: 'Database Management Systems',
          description: 'Normalization, ACID properties, indexing, and SQL fundamentals.',
          duration: 10,
          createdBy: adminUser._id,
          questions: [
            {
              questionText: 'Which ACID property ensures a transaction either completes fully or not at all?',
              options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
              correctOption: 0,
            },
            {
              questionText: 'Which normal form eliminates partial dependencies on a composite primary key?',
              options: ['1NF', '2NF', '3NF', 'BCNF'],
              correctOption: 1,
            },
            {
              questionText: 'Which SQL clause filters grouped aggregate rows?',
              options: ['WHERE', 'GROUP BY', 'HAVING', 'ORDER BY'],
              correctOption: 2,
            },
            {
              questionText: 'What index structure is most widely used by relational databases?',
              options: ['Linked List', 'B+ Tree', 'Stack', 'Queue'],
              correctOption: 1,
            },
            {
              questionText: 'Which key uniquely identifies a row and cannot contain NULL values?',
              options: ['Foreign Key', 'Primary Key', 'Nullable Key', 'Composite Alias'],
              correctOption: 1,
            },
          ],
        },
      ]);
      console.log('Seeded 3 sample exams');
    } else {
      console.log(`Skipping exams seed (${existingExams} already exist)`);
    }

    await mongoose.connection.close();
    console.log('Seed completed cleanly.');
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seed();
