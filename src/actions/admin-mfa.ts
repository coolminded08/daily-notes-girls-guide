"use server";

import {
  computeDevTotpAction,
  enrollTotpAction,
  listTotpFactorsAction,
  resetDevTotpFactorAction,
  verifyTotpCodeAction,
  type MfaFactorSummary,
} from "@/actions/staff-mfa";

export type { MfaFactorSummary };

export async function listAdminTotpFactorsAction() {
  return listTotpFactorsAction();
}

export async function enrollAdminTotpAction() {
  return enrollTotpAction();
}

export async function verifyAdminTotpCodeAction(factorId: string, code: string) {
  return verifyTotpCodeAction(factorId, code);
}

export async function computeAdminDevTotpAction(secret: string) {
  return computeDevTotpAction(secret);
}

export async function resetAdminDevTotpFactorAction(factorId: string) {
  return resetDevTotpFactorAction(factorId);
}
