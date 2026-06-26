import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { signToken } from '@/lib/auth';
import bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, college, major, avatar } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Name, email, and password are required' },
        { status: 400 }
      );
    }

    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email is already registered' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        college: college || null,
        major: major || null,
        avatar: avatar || 'avatar1',
        role: 'STUDENT', // Default to student
      },
    });

    // Create default subjects for a newly registered student so their dashboard is not empty
    await db.subject.createMany({
      data: [
        { name: 'Introduction to Programming', code: 'CS-101', targetPercentage: 75, userId: user.id },
        { name: 'Calculus I', code: 'MATH-101', targetPercentage: 75, userId: user.id },
        { name: 'Physics I', code: 'PHYS-101', targetPercentage: 75, userId: user.id },
      ],
    });

    const payload = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };

    const token = signToken(payload);

    const response = NextResponse.json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        college: user.college,
        major: user.major,
        avatar: user.avatar,
      },
    }, { status: 201 });

    response.cookies.set({
      name: 'auth_token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
