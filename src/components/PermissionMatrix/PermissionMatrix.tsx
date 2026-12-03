import { useEffect, useRef, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';
import '../Table/Table.css';
import './PermissionMatrix.css';

export interface PermissionRole {
  id: string;
  name: string;
  /** Has every permission and can't be changed (e.g. "Super admin"). */
  locked?: boolean;
}

export interface Permission {
  id: string;
  label: string;
  /** Small line under the name (e.g. the permission's code, `users.create`). */
  description?: ReactNode;
}

export interface PermissionGroup {
  id: string;
  /** Resource or screen (e.g. "Usuários"). */
  label: string;
  permissions: Permission[];
}

/** Permission ids of each role: `{ admin: ['users.view', 'users.create'] }`. */
export type PermissionValue = Record<string, string[]>;

export interface PermissionMatrixProps {
  roles: PermissionRole[];
  groups: PermissionGroup[];
  value: PermissionValue;
  /** The new value, plus what changed (to save only the difference). */
  onChange?: (value: PermissionValue, change: { role: string; permissions: string[]; granted: boolean }) => void;
  readOnly?: boolean;
  /** Accessible name of the table. Default: "Permissões por papel". */
  label?: string;
  className?: string;
}

function Check({ checked, indeterminate, disabled, label, onChange }: { checked: boolean; indeterminate?: boolean; disabled?: boolean; label: string; onChange: (checked: boolean) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!indeterminate;
  }, [indeterminate]);
  return (
    <label className={cx('kl-table-select', disabled && 'is-disabled')}>
      <input ref={ref} type="checkbox" className="kl-table-select-in" checked={checked} disabled={disabled} aria-label={label} onChange={(e) => onChange(e.target.checked)} />
      <span className="kl-table-select-visual" aria-hidden="true" />
    </label>
  );
}

/**
 * Permissions × roles: one checkbox per cell, the group's row checks all its permissions for a
 * role, and a locked role (e.g. super admin) shows everything checked and fixed.
 */
export function PermissionMatrix({ roles, groups, value, onChange, readOnly, label, className }: PermissionMatrixProps) {
  const t = useMessages().permissionMatrix;
  const has = (role: PermissionRole, id: string) => !!role.locked || (value[role.id] ?? []).includes(id);
  const change = (role: PermissionRole, ids: string[], granted: boolean) => {
    const current = new Set(value[role.id] ?? []);
    ids.forEach((id) => (granted ? current.add(id) : current.delete(id)));
    onChange?.({ ...value, [role.id]: [...current] }, { role: role.id, permissions: ids, granted });
  };

  return (
    <div className={cx('kl-perm', className)} role="region" aria-label={label ?? t.label} tabIndex={0}>
      <table className="kl-perm-table">
        <thead>
          <tr>
            <th scope="col" className="kl-perm-name">
              {t.permission}
            </th>
            {roles.map((r) => (
              <th key={r.id} scope="col" className="kl-perm-role">
                <span>{r.name}</span>
                {r.locked && (
                  <span className="kl-perm-lock" title={interpolate(t.locked, { role: r.name })}>
                    <Icon icon="lock" />
                    <span className="kl-sr">{interpolate(t.locked, { role: r.name })}</span>
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((g) => {
          const ids = g.permissions.map((p) => p.id);
          return (
            <tbody key={g.id}>
              <tr className="kl-perm-group">
                <th scope="rowgroup" className="kl-perm-name">
                  {g.label}
                </th>
                {roles.map((r) => {
                  const count = ids.filter((id) => has(r, id)).length;
                  return (
                    <td key={r.id} className="kl-perm-cell">
                      <Check
                        checked={count === ids.length && ids.length > 0}
                        indeterminate={count > 0 && count < ids.length}
                        disabled={readOnly || r.locked}
                        label={interpolate(t.all, { group: g.label, role: r.name })}
                        onChange={(on) => change(r, ids, on)}
                      />
                    </td>
                  );
                })}
              </tr>
              {g.permissions.map((p) => (
                <tr key={p.id}>
                  <th scope="row" className="kl-perm-name kl-perm-permission">
                    <span>{p.label}</span>
                    {p.description && <small>{p.description}</small>}
                  </th>
                  {roles.map((r) => (
                    <td key={r.id} className="kl-perm-cell">
                      <Check checked={has(r, p.id)} disabled={readOnly || r.locked} label={interpolate(t.cell, { permission: p.label, role: r.name })} onChange={(on) => change(r, [p.id], on)} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          );
        })}
      </table>
    </div>
  );
}
