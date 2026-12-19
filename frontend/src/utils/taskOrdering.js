const getTaskId = (task) => String(task.id ?? task._id);

export const moveTaskToPosition = (tasks, taskId, status, position) => {
  const movedTask = tasks.find((task) => getTaskId(task) === String(taskId));
  if (!movedTask) return tasks;

  const remainingTasks = tasks.filter(
    (task) => getTaskId(task) !== String(taskId)
  );
  const destinationTasks = remainingTasks.filter(
    (task) => task.status === status
  );
  const targetPosition = Number.isInteger(position)
    ? Math.max(0, Math.min(position, destinationTasks.length))
    : destinationTasks.length;

  destinationTasks.splice(targetPosition, 0, { ...movedTask, status });

  const sourceTasks =
    movedTask.status === status
      ? []
      : remainingTasks.filter((task) => task.status === movedTask.status);
  const unaffectedTasks = remainingTasks.filter(
    (task) =>
      task.status !== status &&
      (movedTask.status === status || task.status !== movedTask.status)
  );

  return [
    ...unaffectedTasks,
    ...sourceTasks.map((task, index) => ({ ...task, position: index })),
    ...destinationTasks.map((task, index) => ({ ...task, position: index })),
  ];
};
