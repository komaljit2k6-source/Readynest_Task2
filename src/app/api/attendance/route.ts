import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

// Get attendance and subjects summary
export async function GET(req: NextRequest) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get subjects for this student
    const subjects = await db.subject.findMany({
      where: { userId: authUser.userId },
      include: {
        attendanceRecords: {
          orderBy: { date: 'desc' },
        },
      },
      orderBy: { name: 'asc' },
    });

    // Compute stats for each subject
    const subjectsSummary = subjects.map((subject) => {
      const records = subject.attendanceRecords;
      const total = records.filter(r => r.status !== 'CANCELLED').length;
      const attended = records.filter(r => r.status === 'PRESENT' || r.status === 'LATE').length;
      const absent = records.filter(r => r.status === 'ABSENT').length;
      const cancelled = records.filter(r => r.status === 'CANCELLED').length;
      
      const percentage = total > 0 ? (attended / total) * 100 : 100;

      return {
        id: subject.id,
        name: subject.name,
        code: subject.code,
        targetPercentage: subject.targetPercentage,
        totalClasses: total,
        attendedClasses: attended,
        absentClasses: absent,
        cancelledClasses: cancelled,
        percentage: parseFloat(percentage.toFixed(1)),
        records: records.slice(0, 10), // Limit history to last 10 in GET request
      };
    });

    return NextResponse.json({ subjects: subjectsSummary });
  } catch (error: any) {
    console.error('Fetch attendance summary error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Add subject or log attendance record
export async function POST(req: NextRequest) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    
    // Check if adding an attendance record
    if (body.status && body.subjectId) {
      const { status, subjectId, date } = body;

      // Verify subject belongs to user
      const subject = await db.subject.findFirst({
        where: { id: parseInt(subjectId), userId: authUser.userId },
      });

      if (!subject) {
        return NextResponse.json({ error: 'Subject not found or unauthorized' }, { status: 404 });
      }

      const record = await db.attendanceRecord.create({
        data: {
          date: date ? new Date(date) : new Date(),
          status,
          subjectId: parseInt(subjectId),
        },
      });

      return NextResponse.json({ message: 'Attendance logged successfully', record }, { status: 201 });
    } 
    
    // Otherwise, creating a new subject
    const { name, code, targetPercentage } = body;
    if (!name) {
      return NextResponse.json({ error: 'Subject name is required' }, { status: 400 });
    }

    const subject = await db.subject.create({
      data: {
        name,
        code: code || null,
        targetPercentage: targetPercentage ? parseFloat(targetPercentage) : 75.0,
        userId: authUser.userId,
      },
    });

    return NextResponse.json({ message: 'Subject created successfully', subject }, { status: 201 });
  } catch (error: any) {
    console.error('Create subject/attendance error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Update subject details
export async function PUT(req: NextRequest) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, name, code, targetPercentage } = await req.json();

    if (!id) {
      return NextResponse.json({ error: 'Subject ID is required' }, { status: 400 });
    }

    const subject = await db.subject.findFirst({
      where: { id: parseInt(id), userId: authUser.userId },
    });

    if (!subject) {
      return NextResponse.json({ error: 'Subject not found or unauthorized' }, { status: 404 });
    }

    const updateData: any = {};
    if (name) updateData.name = name;
    if (code !== undefined) updateData.code = code;
    if (targetPercentage !== undefined) updateData.targetPercentage = parseFloat(targetPercentage);

    const updatedSubject = await db.subject.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    return NextResponse.json({ message: 'Subject updated successfully', subject: updatedSubject });
  } catch (error: any) {
    console.error('Update subject error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Delete subject or attendance record
export async function DELETE(req: NextRequest) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const subjectIdStr = searchParams.get('subjectId');
    const recordIdStr = searchParams.get('recordId');

    if (recordIdStr) {
      // Delete a specific attendance log
      const recordId = parseInt(recordIdStr);
      const record = await db.attendanceRecord.findFirst({
        where: {
          id: recordId,
          subject: { userId: authUser.userId },
        },
      });

      if (!record) {
        return NextResponse.json({ error: 'Attendance record not found or unauthorized' }, { status: 404 });
      }

      await db.attendanceRecord.delete({
        where: { id: recordId },
      });

      return NextResponse.json({ message: 'Attendance record deleted' });
    }

    if (subjectIdStr) {
      // Delete subject and cascade delete records
      const subjectId = parseInt(subjectIdStr);
      const subject = await db.subject.findFirst({
        where: { id: subjectId, userId: authUser.userId },
      });

      if (!subject) {
        return NextResponse.json({ error: 'Subject not found or unauthorized' }, { status: 404 });
      }

      await db.subject.delete({
        where: { id: subjectId },
      });

      return NextResponse.json({ message: 'Subject and attendance history deleted' });
    }

    return NextResponse.json({ error: 'Subject ID or Record ID is required' }, { status: 400 });
  } catch (error: any) {
    console.error('Delete subject/attendance error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
