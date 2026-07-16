import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { ArrowLeft, Plus, Users, Wifi, WifiOff } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Navbar from '../components/Navbar.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskModal from '../components/TaskModal.jsx';
import AddTaskModal from '../components/AddTaskModal.jsx';
import MembersPanel from '../components/MembersPanel.jsx';

const COLUMNS = [
  { id: 'todo', label: 'To Do', accent: 'bg-slate-500' },
  { id: 'in_progress', label: 'In Progress', accent: 'bg-amber-500' },
  { id: 'done', label: 'Done', accent: 'bg-sage-500' },
];

export default function ProjectBoard() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const socketCtx = useSocket();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTask, setActiveTask] = useState(null);
  const [addingStatus, setAddingStatus] = useState(null);
  const [membersOpen, setMembersOpen] = useState(false);

  useEffect(() => {
    Promise.all([api.get(`/projects/${projectId}`), api.get(`/projects/${projectId}/tasks`)]).then(
      ([projectRes, tasksRes]) => {
        setProject(projectRes.data.project);
        setTasks(tasksRes.data.tasks);
        setLoading(false);
      }
    );
  }, [projectId]);

  // Real-time subscriptions
  useEffect(() => {
    if (!socketCtx?.socket) return;
    socketCtx.joinProject(projectId);

    const onTaskCreated = (task) => setTasks((prev) => [...prev, task]);
    const onTaskUpdated = (task) =>
      setTasks((prev) => prev.map((t) => (t._id === task._id ? task : t)));
    const onTaskDeleted = ({ taskId }) => setTasks((prev) => prev.filter((t) => t._id !== taskId));
    const onTasksReordered = (reordered) => setTasks(reordered);
    const onProjectUpdated = (updated) => setProject(updated);

    socketCtx.socket.on('task:created', onTaskCreated);
    socketCtx.socket.on('task:updated', onTaskUpdated);
    socketCtx.socket.on('task:deleted', onTaskDeleted);
    socketCtx.socket.on('tasks:reordered', onTasksReordered);
    socketCtx.socket.on('project:updated', onProjectUpdated);

    return () => {
      socketCtx.leaveProject(projectId);
      socketCtx.socket.off('task:created', onTaskCreated);
      socketCtx.socket.off('task:updated', onTaskUpdated);
      socketCtx.socket.off('task:deleted', onTaskDeleted);
      socketCtx.socket.off('tasks:reordered', onTasksReordered);
      socketCtx.socket.off('project:updated', onProjectUpdated);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socketCtx?.socket, projectId]);

  const columns = useMemo(() => {
    const map = { todo: [], in_progress: [], done: [] };
    tasks
      .slice()
      .sort((a, b) => a.order - b.order)
      .forEach((t) => map[t.status]?.push(t));
    return map;
  }, [tasks]);

  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    // Optimistic local reorder
    const sourceList = Array.from(columns[source.droppableId]);
    const [moved] = sourceList.splice(source.index, 1);
    const destList = source.droppableId === destination.droppableId ? sourceList : Array.from(columns[destination.droppableId]);
    moved.status = destination.droppableId;
    destList.splice(destination.index, 0, moved);

    const newMap = { ...columns, [source.droppableId]: sourceList, [destination.droppableId]: destList };
    const flat = COLUMNS.flatMap((c) => newMap[c.id].map((t, i) => ({ ...t, order: i })));
    setTasks(flat);

    const updates = flat
      .filter((t) => t.status === destination.droppableId || t.status === source.droppableId)
      .map((t) => ({ id: t._id, status: t.status, order: t.order }));

    await api.put('/tasks/reorder', { projectId, updates });
  };

  if (loading || !project) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-slate-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="bg-ink-900 px-6 pb-5 pt-3">
        <Link to="/" className="inline-flex items-center gap-1.5 text-white/50 hover:text-white text-xs mb-3 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> All projects
        </Link>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center font-display font-semibold text-white shrink-0"
              style={{ backgroundColor: project.color }}
            >
              {project.name[0]?.toUpperCase()}
            </div>
            <div>
              <h1 className="text-white font-display font-semibold text-lg leading-tight">{project.name}</h1>
              <p className="text-white/40 text-xs mt-0.5">{project.description || 'No description'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-[11px] text-white/40">
              {socketCtx?.connected ? <Wifi className="w-3.5 h-3.5 text-sage-500" /> : <WifiOff className="w-3.5 h-3.5" />}
              {socketCtx?.connected ? 'Live' : 'Offline'}
            </div>
            <button
              onClick={() => setMembersOpen(true)}
              className="flex items-center gap-1.5 text-white/80 hover:text-white text-xs bg-white/10 hover:bg-white/15 rounded-lg px-3 py-1.5 transition-colors"
            >
              <Users className="w-3.5 h-3.5" /> {project.members.length}
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1 px-6 py-6 overflow-x-auto">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-5 min-w-max">
            {COLUMNS.map((col) => (
              <div key={col.id} className="w-80 shrink-0">
                <div className="flex items-center gap-2 mb-3 px-1">
                  <span className={`w-2 h-2 rounded-full ${col.accent}`} />
                  <h2 className="text-sm font-semibold text-ink-900">{col.label}</h2>
                  <span className="text-xs font-mono text-ink-700/40">{columns[col.id].length}</span>
                </div>

                <Droppable droppableId={col.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`space-y-2.5 min-h-[120px] rounded-xl p-2 transition-colors ${
                        snapshot.isDraggingOver ? 'bg-ink-900/5' : ''
                      }`}
                    >
                      {columns[col.id].map((task, index) => (
                        <TaskCard
                          key={task._id}
                          task={task}
                          index={index}
                          onClick={() => setActiveTask(task)}
                        />
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>

                <button
                  onClick={() => setAddingStatus(col.id)}
                  className="w-full flex items-center gap-1.5 text-xs text-ink-700/50 hover:text-ink-900 hover:bg-white rounded-lg px-3 py-2 mt-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add task
                </button>
              </div>
            ))}
          </div>
        </DragDropContext>
      </main>

      {activeTask && (
        <TaskModal
          task={activeTask}
          members={project.members}
          onClose={() => setActiveTask(null)}
          onUpdated={(t) => {
            setTasks((prev) => prev.map((x) => (x._id === t._id ? t : x)));
            setActiveTask(t);
          }}
          onDeleted={(id) => {
            setTasks((prev) => prev.filter((t) => t._id !== id));
            setActiveTask(null);
          }}
        />
      )}

      {addingStatus && (
        <AddTaskModal
          projectId={projectId}
          status={addingStatus}
          members={project.members}
          onClose={() => setAddingStatus(null)}
          onCreated={(t) => setTasks((prev) => [...prev, t])}
        />
      )}

      {membersOpen && (
        <MembersPanel
          project={project}
          currentUserId={user.id}
          onClose={() => setMembersOpen(false)}
          onUpdated={(p) => setProject(p)}
        />
      )}
    </div>
  );
}
