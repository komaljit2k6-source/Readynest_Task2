import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

// Get timetable
export async function GET(req: NextRequest) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const events = await db.timetableEvent.findMany({
      where: { userId: authUser.userId },
      include: {
        subject: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
      orderBy: [
        { dayOfWeek: 'asc' },
        { startTime: 'asc' },
      ],
    });

    return NextResponse.json({ events });
  } catch (error: any) {
    console.error('Fetch timetable error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Add timetable event
export async function POST(req: NextRequest) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { dayOfWeek, startTime, endTime, subjectId, customSubject, room, teacher, color } = await req.json();

    if (!dayOfWeek || !startTime || !endTime || (!subjectId && !customSubject)) {
      return NextResponse.json(
        { error: 'Day, start time, end time, and subject (or custom name) are required' },
        { status: 400 }
      );
    }

    const event = await db.timetableEvent.create({
      data: {
        dayOfWeek: parseInt(dayOfWeek),
        startTime,
        endTime,
        subjectId: subjectId ? parseInt(subjectId) : null,
        customSubject: customSubject || null,
        room: room || null,
        teacher: teacher || null,
        color: color || 'blue',
        userId: authUser.userId,
      },
      include: {
        subject: true,
      },
    });

    return NextResponse.json({ message: 'Event added to timetable', event }, { status: 201 });
  } catch (error: any) {
    console.error('Create timetable event error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Delete timetable event
export async function DELETE(req: NextRequest) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const idStr = searchParams.get('id');

    if (!idStr) {
      return NextResponse.json({ error: 'Event ID is required' }, { status: 400 });
    }

    const id = parseInt(idStr);

    const event = await db.timetableEvent.findFirst({
      where: { id, userId: authUser.userId },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found or unauthorized' }, { status: 404 });
    }

    await db.timetableEvent.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Event deleted from timetable' });
  } catch (error: any) {
    console.error('Delete timetable event error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
