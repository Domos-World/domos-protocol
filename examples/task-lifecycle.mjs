// Illustrative consumer of the extracted contract; no task is submitted.
import { canTransition } from '../dist/task-state.js';
console.log({ queueToRun: canTransition('QUEUED','RUNNING'), terminalToRun: canTransition('COMPLETED','RUNNING') });
