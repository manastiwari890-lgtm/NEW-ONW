import { Draggable } from '@hello-pangea/dnd';
import { CalendarDays, MessageSquare } from 'lucide-react';
import { format, isPast } from 'date-fns';

const PRIORITY_STYLES = {
  low: 'bg-sage-500/15 text-sage-500',
  medium: 'bg-amber-500/15 text-amber-500',
  high: 'bg-coral-500/15 text-coral-500',
};

export default function TaskCard({ task, index, onClick, commentCount }) {
  const overdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'done';

  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={onClick}
          className={`bg-white rounded-lg p-3.5 shadow-card hover:shadow-card-hover transition-shadow cursor-pointer border border-ink-900/5 ${
            snapshot.isDragging ? 'rotate-1 shadow-card-hover' : ''
          }`}
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <span className={`text-[10px] font-mono font-medium uppercase tracking-wide px-1.5 py-0.5 rounded ${PRIORITY_STYLES[task.priority]}`}>
              {task.priority}
            </span>
          </div>
          <p className="text-sm font-medium text-ink-900 leading-snug mb-3">{task.title}</p>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-ink-700/50">
              {task.dueDate && (
                <div className={`flex items-center gap-1 text-xs ${overdue ? 'text-coral-500 font-medium' : ''}`}>
                  <CalendarDays className="w-3.5 h-3.5" />
                  {format(new Date(task.dueDate), 'MMM d')}
                </div>
              )}
              {commentCount > 0 && (
                <div className="flex items-center gap-1 text-xs">
                  <MessageSquare className="w-3.5 h-3.5" />
                  {commentCount}
                </div>
              )}
            </div>
            {task.assignee && (
              <div
                title={task.assignee.name}
                className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold text-white shrink-0"
                style={{ backgroundColor: task.assignee.avatarColor }}
              >
                {task.assignee.name[0]?.toUpperCase()}
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}
