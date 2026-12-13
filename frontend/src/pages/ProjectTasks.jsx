import { Fragment } from 'react';
import { Navigate, Outlet, useParams } from 'react-router-dom';
import {
  getMockTasks,
  getMockProjects,
  workplaceMockData,
} from '../assets/data/workplaceMockData';
import Task from './Task';
import { workspaces } from './Workspaces';

function ProjectTasks() {
  const { workspaceId, projectId } = useParams();
  const workspace = workspaces.find((item) => item.id === workspaceId);
  const project = getMockProjects().find((item) => item._id === projectId);

  if (!workspace) {
    return <Navigate to="/workspace/workspaces" replace />;
  }

  if (!project || project.workspace !== workplaceMockData.workspace._id) {
    return <Navigate to={`/workspace/${workspaceId}`} replace />;
  }

  const projectTasks = getMockTasks().filter(
    (task) => task.project === project._id
  );

  return (
    <Fragment>
      <Task workspace={workspace} project={project} tasks={projectTasks} />
      <Outlet />
    </Fragment>
  );
}

export default ProjectTasks;
