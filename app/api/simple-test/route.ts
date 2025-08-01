import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Create a new Supabase client for this test
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function GET() {
  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json(
      { 
        success: false, 
        message: 'Missing Supabase configuration',
        env: {
          hasUrl: !!supabaseUrl,
          hasKey: !!supabaseAnonKey,
          urlStart: supabaseUrl?.substring(0, 20) + '...',
          keyStart: supabaseAnonKey?.substring(0, 10) + '...'
        }
      },
      { status: 500 }
    );
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  try {
    // Test a simple query
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .limit(1);

    if (error) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Database query failed',
          error: error.message,
          details: error
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Successfully connected to the database',
      data: data || []
    });
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        message: 'Unexpected error',
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}
