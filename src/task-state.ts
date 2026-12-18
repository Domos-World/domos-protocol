export const taskStatuses = ["CREATED", "QUEUED", "RUNNING", "COMPLETED", "FAILED", "CANCELLED"] as const;
export type TaskStatus = (typeof taskStatuses)[number];

export const taskTransitions: Record<TaskStatus, readonly TaskStatus[]> = {
  CREATED: ["QUEUED", "CANCELLED"],
  QUEUED: ["RUNNING", "CANCELLED"],
  RUNNING: ["COMPLETED", "FAILED", "CANCELLED", "QUEUED"], // RUNNING -> QUEUED only when no charge can have happened (lease expiry before dispatch, rate limit)
  COMPLETED: [],
  FAILED: [],
  CANCELLED: [],
};

export const ACTIVE_TASK_STATUSES = ["QUEUED", "RUNNING"] as const satisfies readonly TaskStatus[];

export function canTransition(from: TaskStatus, to: TaskStatus): boolean {
  return taskTransitions[from].includes(to);
}

export class InvalidTransitionError extends Error {
  constructor(public from: TaskStatus, public to: TaskStatus) {
    super(`Invalid task transition ${from} -> ${to}`);
  }
}

export function assertTransition(from: TaskStatus, to: TaskStatus): void {
  if (!canTransition(from, to)) throw new InvalidTransitionError(from, to);
}
