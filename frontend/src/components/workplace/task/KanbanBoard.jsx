import { useState } from 'react';
import { Plus, Trash2, GripVertical } from 'lucide-react';

const EMPTY_TASKS = [];

function KanbanBoard({ data = EMPTY_TASKS }) {
  const [boardState, setBoardState] = useState(() => ({
    data,
    tasks: data,
  }));
  const [newTask, setNewTask] = useState('');

  if (boardState.data !== data) {
    setBoardState({ data, tasks: data });
  }

  const tasks = boardState.tasks;

  const updateTasks = (update) => {
    setBoardState((currentState) => ({
      data,
      tasks: update(currentState.data === data ? currentState.tasks : data),
    }));
  };

  const columns = [
    { id: 'todo', title: 'To Do' },
    { id: 'in-progress', title: 'In Progress' },
    { id: 'done', title: 'Done' },
  ];

  // Add Task
  const addTask = () => {
    if (!newTask.trim()) return;

    updateTasks((currentTasks) => [
      ...currentTasks,
      {
        id: Date.now(),
        title: newTask,
        status: 'todo',
      },
    ]);

    setNewTask('');
  };

  // Delete Task
  const deleteTask = (id) => {
    updateTasks((currentTasks) =>
      currentTasks.filter((task) => String(task.id ?? task._id) !== String(id))
    );
  };

  // Start Dragging
  const handleDragStart = (e, id) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(id));
    e.dataTransfer.setData('taskId', String(id));
  };

  // Allow Drop
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  // Drop Task
  const handleDrop = (e, status) => {
    e.preventDefault();

    const id =
      e.dataTransfer.getData('taskId') || e.dataTransfer.getData('text/plain');
    if (!id) return;

    updateTasks((currentTasks) =>
      currentTasks.map((task) =>
        String(task.id ?? task._id) === id ? { ...task, status } : task
      )
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold mb-6">My Kanban Board</h1>

      {/* Add Task */}
      <div className="flex gap-2 mb-8">
        <input
          type="text"
          placeholder="Enter new task..."
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTask()}
          className="border rounded-lg p-3 flex-1 outline-none"
        />

        <button
          onClick={addTask}
          className="bg-blue-600 text-white px-5 rounded-lg flex items-center gap-2"
        >
          <Plus size={18} />
          Add Task
        </button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {columns.map((column) => (
          <div
            key={column.id}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.id)}
            className="bg-gray-200 rounded-xl p-4 min-h-96"
          >
            <h2 className="font-bold text-lg mb-4">{column.title}</h2>

            {tasks
              .filter((task) => task.status === column.id)
              .map((task) => (
                <div
                  key={task.id ?? task._id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task.id ?? task._id)}
                  className="bg-white p-4 rounded-lg shadow-sm mb-3 cursor-grab active:cursor-grabbing hover:shadow-md transition"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <GripVertical size={18} className="text-gray-400" />
                      <p className="font-medium">{task.title}</p>
                    </div>

                    <button
                      onClick={() => deleteTask(task.id ?? task._id)}
                      className="text-red-500"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default KanbanBoard;
