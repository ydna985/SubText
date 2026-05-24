import { NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { phoneToEmail } from '@/lib/phone';
import { signupSchema } from '@/lib/schemas';

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const parsed = signupSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid signup details' },
      { status: 400 }
    );
  }

  const { name, phone, password } = parsed.data;
  const supabase = createAdminSupabaseClient();
  const email = phoneToEmail(phone);

  const { data: listUsersResult, error: lookupError } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000
  });

  if (lookupError) {
    return NextResponse.json({ error: lookupError.message }, { status: 500 });
  }

  const existingUser = listUsersResult.users.find((user) => user.email === email);

  if (existingUser) {
    const { error: updateError } = await supabase.auth.admin.updateUserById(existingUser.id, {
      password,
      user_metadata: { name, phone },
      email_confirm: true
    });

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, mode: 'updated' });
  }

  const { error: createError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name, phone }
  });

  if (createError) {
    return NextResponse.json({ error: createError.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, mode: 'created' });
}