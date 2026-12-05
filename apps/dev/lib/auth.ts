import { supabase } from "./supabase-client";

export interface TestUser {
  phone?: string;
  email?: string;
  password?: string;
  otp?: string;
}

export const TEST_CREDENTIALS = {
  driver: {
    phone: "+2348012345678",
    otp: "123456",
  },
  rider: {
    phone: "+2348012345679",
    otp: "123456",
  },
  admin: {
    email: "admin@demo.openride",
    password: "demo-password-change-me",
  },
};

export async function signInAsDriver() {
  const { data, error } = await supabase.auth.signInWithOtp({
    phone: TEST_CREDENTIALS.driver.phone,
  });

  if (error) {
    throw new Error(`Failed to sign in as driver: ${error.message}`);
  }

  return data;
}

export async function signInAsRider() {
  const { data, error } = await supabase.auth.signInWithOtp({
    phone: TEST_CREDENTIALS.rider.phone,
  });

  if (error) {
    throw new Error(`Failed to sign in as rider: ${error.message}`);
  }

  return data;
}

export async function signInAsAdmin() {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: TEST_CREDENTIALS.admin.email,
    password: TEST_CREDENTIALS.admin.password,
  });

  if (error) {
    throw new Error(`Failed to sign in as admin: ${error.message}`);
  }

  return data;
}

export async function verifyOTP(phone: string, otp: string) {
  const { data, error } = await supabase.auth.verifyOtp({
    phone,
    token: otp,
    type: "sms",
  });

  if (error) {
    throw new Error(`Failed to verify OTP: ${error.message}`);
  }

  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(`Failed to sign out: ${error.message}`);
  }
}

export async function getCurrentSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new Error(`Failed to get session: ${error.message}`);
  }
  return data.session;
}

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    throw new Error(`Failed to get user: ${error.message}`);
  }
  return data.user;
}

export function getUserRole(user: any): string {
  if (!user || !user.user_metadata) return "unknown";
  return user.user_metadata.role || "unknown";
}
