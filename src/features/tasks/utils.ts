import { Status } from '@skybrush/app-theme-mui';

import type { TaskData, TaskKey, TaskState, TaskStatus } from './types';

/**
 * Returns a string that uniquely identifies a task based on its type and the
 * optional UAV ID and task ID that the task is associated to.
 */
export const getTaskKey = (data: TaskData): TaskKey =>
  // Branded type: the cast only attaches the brand to an ordinary string.
  [
    data.type,
    'uavId' in data ? data.uavId : '_',
    'taskId' in data ? data.taskId : '_',
  ].join(':') as TaskKey;

/**
 * Returns whether the given task is currently in progress
 * (running or suspended).
 */
export const isTaskInProgress = (task?: TaskState): boolean =>
  task?.status === 'running' || task?.status === 'suspended';

const semanticsForTaskStatuses: Record<TaskStatus, Status> = {
  running: Status.NEXT,
  suspended: Status.WARNING,
  success: Status.SUCCESS,
  error: Status.ERROR,
};

/**
 * Returns the semantics of the given task status, for status lights and
 * similar indicators.
 */
export const taskStatusToSemantics = (status: TaskStatus): Status =>
  semanticsForTaskStatuses[status];
