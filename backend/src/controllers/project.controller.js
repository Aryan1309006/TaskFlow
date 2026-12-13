const ApiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");
const {
  createProject: createProjectService,
  listWorkspaceProjects: listWorkspaceProjectsService,
  projectDetail: projectDetailService,
  updateProject: updateProjectService,
  deleteProject: deleteProjectService,
  allProjectMember: allProjectMemberService,
  addProjectMember: addProjectMemberService,
  removeMember: removeMemberService,
  leaveProject: leaveProjectService,
} = require("../services/project.service");

const createProject = asyncHandler(async (req, res) => {
  const project = await createProjectService(
    req.params.workspaceId,
    req.user._id,
    req.body
  );
  res.status(201).json(new ApiResponse(201, project, "Project created"));
});

const listWorkspaceProjects = asyncHandler(async (req, res) => {
  const projects = await listWorkspaceProjectsService(
    req.params.workspaceId,
    req.user._id
  );
  res.status(200).json(new ApiResponse(200, projects, "Projects listed"));
});

const projectDetail = asyncHandler(async (req, res) => {
  const project = await projectDetailService(
    req.params.projectId,
    req.user._id
  );
  res.status(200).json(new ApiResponse(200, project, "Project retrieved"));
});

const updateProject = asyncHandler(async (req, res) => {
  const project = await updateProjectService(
    req.params.projectId,
    req.user._id,
    req.body
  );
  res.status(200).json(new ApiResponse(200, project, "Project updated"));
});

const deleteProject = asyncHandler(async (req, res) => {
  const project = await deleteProjectService(
    req.params.projectId,
    req.user._id
  );
  res.status(200).json(new ApiResponse(200, project, "Project archived"));
});

const allProjectMember = asyncHandler(async (req, res) => {
  const members = await allProjectMemberService(
    req.params.projectId,
    req.user._id
  );
  res.status(200).json(new ApiResponse(200, members, "Project members listed"));
});

const addProjectMember = asyncHandler(async (req, res) => {
  const member = await addProjectMemberService(
    req.params.projectId,
    req.user._id,
    req.body
  );
  res.status(201).json(new ApiResponse(201, member, "Project member added"));
});

const removeMember = asyncHandler(async (req, res) => {
  const member = await removeMemberService(
    req.params.projectId,
    req.user._id,
    req.params.userId
  );
  res.status(200).json(new ApiResponse(200, member, "Project member removed"));
});

const leaveProject = asyncHandler(async (req, res) => {
  const member = await leaveProjectService(req.params.projectId, req.user._id);
  res.status(200).json(new ApiResponse(200, member, "Left project"));
});

module.exports = {
  createProject,
  listWorkspaceProjects,
  projectDetail,
  updateProject,
  deleteProject,
  allProjectMember,
  addProjectMember,
  removeMember,
  leaveProject,
};
