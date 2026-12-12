
import { supabase } from './supabase';

export interface TeacherApplicationData {
  fullName: string;
  institution: string;
  qualification?: string;
}

export async function submitTeacherApplication({
  fullName,
  institution,
  qualification,
}: TeacherApplicationData) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;

  if (!user) {
    throw new Error('Please log in before applying.');
  }

  const { data, error } = await supabase
    .from('teacher_applications')
    .insert({
      user_id: user.id,
      full_name: fullName,
      institution,
      qualification: qualification || null,
      status: 'pending',
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function getMyTeacherApplication() {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;

  if (!user) {
    throw new Error('Please log in first.');
  }

  const { data, error } = await supabase
    .from('teacher_applications')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) throw error;

  return data;
}
