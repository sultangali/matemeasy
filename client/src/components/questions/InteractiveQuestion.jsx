import { DndOrdering } from './DndOrdering';
import { Matching } from './Matching';
import { GraphSelect } from './GraphSelect';

/** Dispatches the rich interactive editors (Phase 6). */
export function InteractiveQuestion({ question, value, onChange }) {
  switch (question.type) {
    case 'dnd':
      return <DndOrdering question={question} value={value} onChange={onChange} />;
    case 'match':
      return <Matching question={question} value={value} onChange={onChange} />;
    case 'graph':
      return <GraphSelect question={question} value={value} onChange={onChange} />;
    default:
      return (
        <p className="rounded border border-border bg-bg-secondary p-4 text-sm text-text-tertiary">
          Неизвестный тип: {question.type}
        </p>
      );
  }
}
