import { useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  arrayMove,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { MathRenderer } from '@/components/math/MathRenderer';

/**
 * Ordering question — drag the steps into the correct sequence.
 * content.items: [{ id, label }]; response: ordered array of ids.
 */
export function DndOrdering({ question, value, onChange }) {
  const items = question.content?.items ?? [];
  const order = Array.isArray(value) && value.length ? value : items.map((i) => i.id);

  // Seed an initial order so submitting without dragging still has a response.
  useEffect(() => {
    if (!value) onChange(items.map((i) => i.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));

  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    onChange(arrayMove(order, order.indexOf(active.id), order.indexOf(over.id)));
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={order} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {order.map((id, i) => (
            <Step key={id} id={id} index={i} label={byId[id]?.label} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

function Step({ id, index, label }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform ? { ...transform, rotate: isDragging ? 2 : 0 } : transform),
        transition,
      }}
      className={`flex items-center gap-3 rounded-lg border bg-bg-elevated p-4 ${
        isDragging ? 'scale-105 border-accent shadow-lg' : 'border-border'
      }`}
      {...attributes}
      {...listeners}
    >
      <GripVertical size={18} className="cursor-grab text-text-tertiary" />
      <span className="font-mono text-xs text-text-tertiary">{index + 1}</span>
      <MathRenderer>{label}</MathRenderer>
    </div>
  );
}
