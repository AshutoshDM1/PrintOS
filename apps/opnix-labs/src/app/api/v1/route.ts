import { NextResponse } from 'next/server';

const HealthHandler = async () => {
  return NextResponse.json({ message: 'Welcome to OpnixLabs AI API v1' }, { status: 200 });
};

export { HealthHandler as GET };
