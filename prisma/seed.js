const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing database...');
  await prisma.attendanceRecord.deleteMany();
  await prisma.timetableEvent.deleteMany();
  await prisma.task.deleteMany();
  await prisma.note.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.notice.deleteMany();
  await prisma.user.deleteMany();

  console.log('Seeding users...');
  const hashedPassword = await bcrypt.hash('password123', 10);

  // Student Account
  const student = await prisma.user.create({
    data: {
      email: 'student@college.edu',
      password: hashedPassword,
      name: 'Alex Mercer',
      college: 'State University of Technology',
      major: 'Computer Science & Engineering',
      avatar: 'avatar2',
      role: 'STUDENT',
    },
  });

  // Admin Account
  const admin = await prisma.user.create({
    data: {
      email: 'admin@college.edu',
      password: hashedPassword,
      name: 'Dr. Sarah Jenkins',
      college: 'State University of Technology',
      avatar: 'avatar5',
      role: 'ADMIN',
    },
  });

  console.log('Seeding subjects for student...');
  const cs = await prisma.subject.create({
    data: {
      name: 'Computer Networks & Security',
      code: 'CS-302',
      targetPercentage: 80,
      userId: student.id,
    },
  });

  const math = await prisma.subject.create({
    data: {
      name: 'Linear Algebra & Probability',
      code: 'MATH-301',
      targetPercentage: 75,
      userId: student.id,
    },
  });

  const physics = await prisma.subject.create({
    data: {
      name: 'Quantum Physics & Optics',
      code: 'PHYS-202',
      targetPercentage: 75,
      userId: student.id,
    },
  });

  const english = await prisma.subject.create({
    data: {
      name: 'Technical Writing & Seminars',
      code: 'ENG-101',
      targetPercentage: 75,
      userId: student.id,
    },
  });

  console.log('Seeding attendance records...');
  // CS-302: 11 present, 1 absent (91.6%)
  for (let i = 0; i < 11; i++) {
    await prisma.attendanceRecord.create({
      data: {
        date: new Date(Date.now() - i * 24 * 60 * 60 * 1000 - 4 * 60 * 60 * 1000),
        status: 'PRESENT',
        subjectId: cs.id,
      },
    });
  }
  await prisma.attendanceRecord.create({
    data: {
      date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
      status: 'ABSENT',
      subjectId: cs.id,
    },
  });

  // MATH-301: 8 present, 2 absent (80%)
  for (let i = 0; i < 8; i++) {
    await prisma.attendanceRecord.create({
      data: {
        date: new Date(Date.now() - i * 3 * 24 * 60 * 60 * 1000),
        status: 'PRESENT',
        subjectId: math.id,
      },
    });
  }
  for (let i = 0; i < 2; i++) {
    await prisma.attendanceRecord.create({
      data: {
        date: new Date(Date.now() - (i * 3 + 1) * 24 * 60 * 60 * 1000),
        status: 'ABSENT',
        subjectId: math.id,
      },
    });
  }

  // PHYS-202: 5 present, 3 absent (62.5% - below target!)
  for (let i = 0; i < 5; i++) {
    await prisma.attendanceRecord.create({
      data: {
        date: new Date(Date.now() - i * 4 * 24 * 60 * 60 * 1000),
        status: 'PRESENT',
        subjectId: physics.id,
      },
    });
  }
  for (let i = 0; i < 3; i++) {
    await prisma.attendanceRecord.create({
      data: {
        date: new Date(Date.now() - (i * 4 + 2) * 24 * 60 * 60 * 1000),
        status: 'ABSENT',
        subjectId: physics.id,
      },
    });
  }

  // ENG-101: 6 present, 0 absent (100%)
  for (let i = 0; i < 6; i++) {
    await prisma.attendanceRecord.create({
      data: {
        date: new Date(Date.now() - i * 5 * 24 * 60 * 60 * 1000),
        status: 'PRESENT',
        subjectId: english.id,
      },
    });
  }

  console.log('Seeding timetable events...');
  // Monday
  await prisma.timetableEvent.create({
    data: {
      dayOfWeek: 1,
      startTime: '09:00',
      endTime: '10:30',
      subjectId: cs.id,
      room: 'Room 402',
      teacher: 'Dr. Sarah Jenkins',
      color: 'emerald',
      userId: student.id,
    },
  });
  await prisma.timetableEvent.create({
    data: {
      dayOfWeek: 1,
      startTime: '11:00',
      endTime: '12:30',
      subjectId: math.id,
      room: 'Room 102',
      teacher: 'Prof. John Smith',
      color: 'blue',
      userId: student.id,
    },
  });

  // Tuesday
  await prisma.timetableEvent.create({
    data: {
      dayOfWeek: 2,
      startTime: '10:00',
      endTime: '11:30',
      subjectId: physics.id,
      room: 'Lab 3',
      teacher: 'Dr. Alan Evans',
      color: 'indigo',
      userId: student.id,
    },
  });
  await prisma.timetableEvent.create({
    data: {
      dayOfWeek: 2,
      startTime: '13:00',
      endTime: '14:30',
      subjectId: english.id,
      room: 'Room 201',
      teacher: 'Ms. Clara Taylor',
      color: 'purple',
      userId: student.id,
    },
  });

  // Wednesday
  await prisma.timetableEvent.create({
    data: {
      dayOfWeek: 3,
      startTime: '09:00',
      endTime: '10:30',
      subjectId: cs.id,
      room: 'Room 402',
      teacher: 'Dr. Sarah Jenkins',
      color: 'emerald',
      userId: student.id,
    },
  });
  await prisma.timetableEvent.create({
    data: {
      dayOfWeek: 3,
      startTime: '14:00',
      endTime: '15:30',
      subjectId: math.id,
      room: 'Room 102',
      teacher: 'Prof. John Smith',
      color: 'blue',
      userId: student.id,
    },
  });

  // Thursday
  await prisma.timetableEvent.create({
    data: {
      dayOfWeek: 4,
      startTime: '10:00',
      endTime: '11:30',
      subjectId: physics.id,
      room: 'Room 305',
      teacher: 'Dr. Alan Evans',
      color: 'indigo',
      userId: student.id,
    },
  });
  await prisma.timetableEvent.create({
    data: {
      dayOfWeek: 4,
      startTime: '13:00',
      endTime: '14:30',
      subjectId: english.id,
      room: 'Room 201',
      teacher: 'Ms. Clara Taylor',
      color: 'purple',
      userId: student.id,
    },
  });

  // Friday
  await prisma.timetableEvent.create({
    data: {
      dayOfWeek: 5,
      startTime: '11:00',
      endTime: '12:30',
      subjectId: cs.id,
      room: 'Lab 5',
      teacher: 'Dr. Sarah Jenkins',
      color: 'emerald',
      userId: student.id,
    },
  });

  console.log('Seeding tasks...');
  await prisma.task.create({
    data: {
      title: 'Algorithms Homework 3 (Spanning Trees)',
      description: 'Solve the problem set on Kruskal and Prim algorithms. Submit handwritten solutions or PDF to the LMS.',
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      priority: 'MEDIUM',
      subjectId: cs.id,
      userId: student.id,
    },
  });

  await prisma.task.create({
    data: {
      title: 'Optics Laboratory Report',
      description: 'Prepare the report for Newton rings experiment. Draw diagrams and tabulate calculations.',
      dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
      priority: 'HIGH',
      subjectId: physics.id,
      userId: student.id,
    },
  });

  await prisma.task.create({
    data: {
      title: 'Linear Algebra Practice Set 4',
      description: 'Exercises on vector spaces and basis sets.',
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
      priority: 'LOW',
      subjectId: math.id,
      userId: student.id,
    },
  });

  await prisma.task.create({
    data: {
      title: 'Technical Writing Seminar Pitch',
      description: 'Prepare a 5-minute presentation slides on any latest emerging technology topic.',
      dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // yesterday
      completed: true,
      priority: 'MEDIUM',
      subjectId: english.id,
      userId: student.id,
    },
  });

  console.log('Seeding notes...');
  await prisma.note.create({
    data: {
      title: 'Lecture 1: Introduction to Big O notation',
      content: `### Big O Notation Notes
We covered the time complexity analysis:
- **O(1)** - Constant Time (e.g. Array indexing)
- **O(log n)** - Logarithmic Time (e.g. Binary Search)
- **O(n)** - Linear Time (e.g. Single loop search)
- **O(n log n)** - Quadratic Linear (e.g. Merge Sort, Quick Sort average)
- **O(n^2)** - Quadratic Time (e.g. Bubble Sort, Insertion Sort nested loops)

*Todo:* Complete problems on space complexity tomorrow.`,
      category: 'Lecture',
      userId: student.id,
    },
  });

  await prisma.note.create({
    data: {
      title: 'Physics Midterm Exam Prep Checklist',
      content: `### Physics Midterm Checklist
Exam is scheduled for next Friday. Topics to study:
1. **Wave Mechanics**: Wave equation, superposition principle.
2. **Newton Rings Experiment**: Formula for dark ring radius $r_n^2 = n\\lambda R$.
3. **Quantum Tunneling**: Schrodinger 1D equation, wavefunctions.

*Reference Material:* Halliday & Resnick Chapter 32-35.`,
      category: 'Exam',
      userId: student.id,
    },
  });

  console.log('Seeding notices...');
  await prisma.notice.create({
    data: {
      title: 'Mid-Semester Examinations Schedule Released',
      content: 'The mid-semester examinations for all 3rd-year engineering streams will commence on July 15th, 2026. The detailed schedule and seating arrangements are posted on the college examination board. Attendance is mandatory; no re-exams will be scheduled without prior medical documentation approved by the Dean.',
      category: 'ACADEMIC',
      postedBy: admin.name,
      date: new Date(),
    },
  });

  await prisma.notice.create({
    data: {
      title: 'Annual Tech Fest "Inizio 2026" Registrations Open',
      content: 'Gear up for the grandest event of the semester! Inizio 2026 registrations are now open for hackathons, robo-soccer, coding marathons, and technical paper presentations. Cash prizes worth $5000 are up for grabs. Sign up at techfest.college.edu before July 10th.',
      category: 'EVENT',
      postedBy: admin.name,
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.notice.create({
    data: {
      title: 'URGENT: Library Server Maintenance & Downtime',
      content: 'The digital catalog and student portal for the Central Library will be offline for a scheduled security patch upgrade this Sunday, June 28th, from 08:00 AM to 04:00 PM. Book checkouts and renewals will not be processed during this window. Online journal access will also be temporarily unavailable.',
      category: 'URGENT',
      postedBy: admin.name,
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
  });

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
