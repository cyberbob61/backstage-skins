import { useEffect, useState } from 'react';
import { appThemeApiRef, useApi } from '@backstage/frontend-plugin-api';
import { RiPaletteLine } from '@remixicon/react';

/** An icon with a native select on top, so it works in every skin and on phones. */
export const SkinPicker = () => {
  const api = useApi(appThemeApiRef);
  const [id, setId] = useState(api.getActiveThemeId() ?? '');
  useEffect(() => {
    const subscription = api.activeThemeId$().subscribe(value => setId(value ?? ''));
    return () => subscription.unsubscribe();
  }, [api]);
  return (
    <label className="sk-picker" title="Change skin">
      <RiPaletteLine size={17} aria-hidden />
      <select aria-label="Skin" value={id} onChange={e => api.setActiveThemeId(e.target.value || undefined)}>
        <option value="">Same as system</option>
        {api.getInstalledThemes().map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
      </select>
    </label>
  );
};
