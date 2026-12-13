import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Task from './Task';
import {
  getMockTasks,
  workplaceMockData,
} from '../assets/data/workplaceMockData';
import { workspaces } from './Workspaces';

const TasksPage = () => {
  const [tasks, setTasks] = useState(getMockTasks);
  const navigate = useNavigate();
  const workspace = workspaces.find(
    ({ name }) => name === workplaceMockData.workspace.name
  );

  const handleTaskCreate = ({ status = 'todo' } = {}) => {
    navigate('/workspace/tasks/new', {
      state: { status, returnTo: '/workspace/tasks' },
    });
  };

  const handleTaskMove = (taskId, { status }) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        (task.id ?? task._id) === taskId ? { ...task, status } : task
      )
    );
  };

  const handleTaskDelete = (taskId) => {
    setTasks((currentTasks) =>
      currentTasks.filter((task) => (task.id ?? task._id) !== taskId)
    );
  };

  return (
    <>
      <Task
        tasks={tasks}
        workspace={workspace}
        pageTitle="My Tasks"
        onTaskCreate={handleTaskCreate}
        onTaskMove={handleTaskMove}
        onTaskDelete={handleTaskDelete}
      />
      <Outlet />
    </>
  );
};

export default TasksPage;
