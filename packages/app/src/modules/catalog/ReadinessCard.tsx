import { useEntity } from '@backstage/plugin-catalog-react';
import { RiCheckboxCircleFill, RiCloseCircleLine } from '@remixicon/react';
import { getChecks } from '../../lib/scorecard';
import { Panel } from '../../components/ui';

export const ReadinessCard = () => {
  const { entity } = useEntity();
  const checks = getChecks(entity);
  const passed = checks.filter(c => c.passed).length;
  return (
    <Panel flush title="Production readiness" action={<small className="px-num">{passed} of {checks.length}</small>}>
      {checks.map(c => (
        <div key={c.id} className="px-check">
          <span className={`px-ink-${c.passed ? 'green' : 'red'}`}>
            {c.passed ? <RiCheckboxCircleFill size={18} aria-label="Passed" /> : <RiCloseCircleLine size={18} aria-label="Missing" />}
          </span>
          <span><b>{c.label}</b>{!c.passed && <small>{c.hint}</small>}</span>
        </div>
      ))}
    </Panel>
  );
};
