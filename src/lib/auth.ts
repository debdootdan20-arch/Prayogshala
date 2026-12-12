
import type { AuthProfile } from '../types/index';
import { supabase } from './supabase';

export interface SignUpData {
  fullName: string;
  email: string;
  password: string;
  role: 'student' | 'teacher';
  institution?: string;
  subjects?: string;
  qualification?: string;
}

export async function signUp({
  fullName,
  email,
  password,
  role,
  institution,
  subjects,
  qualification,
}: SignUpData) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        role,
        institution: institution || '',
        subjects: subjects || '',
        qualification: qualification || '',
      },
    },
  });

  if (error) throw error;

  return data;
}

export async function signIn(
  email: string,
  password: string
) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;

  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;
}

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();

  if (error) throw error;

  return data.user;
}

export async function getUserProfile(
  userId: string
): Promise<AuthProfile> {
  const { data, error } = await supabase
    .from('profiles')
    .select(
      'id, full_name, role, created_at, institution, subjects, qualification'
    )
    .eq('id', userId)
    .single();

  if (error) throw error;

  return data as AuthProfile;
}

export async function testSupabaseConnection() {
  const { data, error } = await supabase.auth.getSession();

  if (error) throw error;

  return data.session;
}
