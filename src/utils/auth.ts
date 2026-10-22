import { AuthUser } from '../types';
import { SAMPLE_PROFILE } from './sampleData';

const AUTH_STORAGE_KEY = 'unipilot_active_user_v1';
const REGISTERED_USERS_KEY = 'unipilot_registered_users_v1';

export const DEMO_USER: AuthUser = {
  id: 'user-demo-alex',
  email: 'alex.mercer@pacific.edu',
  fullName: SAMPLE_PROFILE.fullName,
  university: SAMPLE_PROFILE.university,
  major: SAMPLE_PROFILE.major,
  academicYear: SAMPLE_PROFILE.academicYear,
  targetDailyHours: SAMPLE_PROFILE.targetDailyHours,
  isDemo: true,
};

export function getActiveUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed reading user session', e);
  }
  return null;
}

export function setActiveUser(user: AuthUser | null): void {
  try {
    if (user) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch (e) {
    console.error('Failed setting user session', e);
  }
}

export function getRegisteredUsers(): Array<AuthUser & { passwordHash?: string }> {
  try {
    const raw = localStorage.getItem(REGISTERED_USERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed reading registered users', e);
  }
  return [DEMO_USER];
}

export function registerStudent(data: {
  fullName: string;
  email: string;
  password: string;
  university: string;
  major: string;
  academicYear: string;
  targetDailyHours: number;
}): { success: boolean; user?: AuthUser; error?: string } {
  const users = getRegisteredUsers();
  const existing = users.find((u) => u.email.toLowerCase() === data.email.toLowerCase());

  if (existing) {
    return { success: false, error: 'An account with this university email already exists.' };
  }

  const newUser: AuthUser & { passwordHash?: string } = {
    id: `user-${Date.now()}`,
    email: data.email.trim(),
    fullName: data.fullName.trim(),
    university: data.university.trim() || 'University Campus',
    major: data.major.trim() || 'Computer Science',
    academicYear: data.academicYear || 'Year 1',
    targetDailyHours: data.targetDailyHours || 3.5,
    isDemo: false,
    passwordHash: data.password, // In-browser mock security for offline student portfolio
  };

  users.push(newUser);
  try {
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users));
  } catch (e) {
    console.error('Failed saving user registration', e);
  }

  setActiveUser(newUser);
  return { success: true, user: newUser };
}

export function loginStudent(
  email: string,
  password: string
): { success: boolean; user?: AuthUser; error?: string } {
  const cleanEmail = email.trim().toLowerCase();

  // Instant demo bypass
  if (cleanEmail === 'alex.mercer@pacific.edu' || cleanEmail === 'demo@unipilot.ai') {
    setActiveUser(DEMO_USER);
    return { success: true, user: DEMO_USER };
  }

  const users = getRegisteredUsers();
  const found = users.find((u) => u.email.toLowerCase() === cleanEmail);

  if (!found) {
    return { success: false, error: 'No account found with this university email.' };
  }

  if (found.passwordHash && found.passwordHash !== password) {
    return { success: false, error: 'Incorrect password. Please verify your credentials.' };
  }

  setActiveUser(found);
  return { success: true, user: found };
}

export function logoutStudent(): void {
  setActiveUser(null);
}
