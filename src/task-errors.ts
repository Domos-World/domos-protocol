// Sanitized, user-facing explanations for task error codes (shared by the UI; never raw provider text).
export const taskErrorCopy: Record<string, string> = {
  TIMEOUT: "The task exceeded the execution time limit and was stopped.",
  CANCELLED: "The task was cancelled.",
  PROVIDER_ERROR: "The AI provider reported an error. No result was saved.",
  RATE_LIMITED: "The AI provider was busy. The task was retried and still could not run.",
  INVALID_OUTPUT: "The provider returned an empty, oversized or malformed result, so it was discarded.",
  AUTH_ERROR: "The server's AI provider credentials were rejected. The operator has to fix the configuration.",
  INSUFFICIENT_CREDITS: "The server's AI provider account is out of credits.",
  NETWORK_ERROR: "The AI provider could not be reached.",
  MODEL_MISMATCH: "The provider answered with a different model than approved, so the result was discarded.",
  OUTCOME_UNKNOWN: "The worker stopped while the request was in progress. It was not repeated, to avoid paying twice.",
  LEASE_EXPIRED: "The task was interrupted repeatedly (for example by worker restarts) and gave up.",
  STALE_EXECUTION: "The task was interrupted (for example by a server restart) and was marked as failed.",
  EXECUTION_DISABLED: "Task execution was switched off before this task started.",
  AI_UNAVAILABLE: "AI execution was not configured when this task was about to start.",
  AI_SUSPENDED: "AI execution was paused by the operator before this task started. Nothing was charged.",
  MODEL_NOT_APPROVED: "The approved AI model changed before this task started. Nothing was charged.",
  PRICING_CHANGED: "Model pricing changed before this task started, so it was not sent. Nothing was charged.",
  AI_NOT_AUTHORIZED: "Real AI access for this account was withdrawn before the task started. Nothing was charged.",
  REAL_AI_NOT_AUTHORIZED: "Real AI is available to approved preview accounts only.",
  NO_RESERVATION: "The task had no budget reservation and was not sent. Nothing was charged.",
  // Employee's own model (BYOK)
  KEY_REJECTED: "The employee's AI provider rejected its API key. Update the key in the employee's profile.",
  KEY_NO_CREDITS: "The employee's AI provider account has no credits or reached its key limit.",
  BYOK_NOT_CONFIGURED: "The employee's language model was removed before the task started. Nothing was sent.",
  BYOK_CONFIG_CHANGED: "The employee's provider changed before the task started. Nothing was sent; assign it again.",
  INPUT_TOO_LARGE: "The brief was too long to send to the model. Shorten it and assign it again.",
  API_KEY_UNREADABLE: "The employee's saved API key can no longer be read. Enter it again in the employee's profile.",
};

export const describeTaskError = (code: string | null | undefined) => (code && taskErrorCopy[code]) || "The task did not complete.";
