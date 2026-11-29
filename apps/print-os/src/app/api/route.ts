import { NextResponse } from 'next/server';

const HealthHandler = async () => {
  return NextResponse.json({ message: 'Welcome to PrintOS AI API' }, { status: 200 });
};

export { HealthHandler as GET };
