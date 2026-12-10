'use client';
import { useEffect, useId, useState, type ReactNode } from 'react';

type Props<T> = {
  label: string; value: string; options: T[]; name?: string; placeholder?: string; disabled?: boolean;
  error?: string; hint?: ReactNode; emptyText: string; prefix?: ReactNode;
  optionKey: (option: T) => string; optionLabel: (option: T) => string; optionPrefix?: (option: T) => ReactNode;
  onInput: (text: string) => void; onSelect: (option: T) => void; onClose?: () => void;
};

export function AddressCombobox<T>({ label, value, options, name, placeholder, disabled, error, hint, emptyText, prefix, optionKey, optionLabel, optionPrefix, onInput, onSelect, onClose }: Props<T>) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-option-${index}`;
  useEffect(() => {
    if (open) document.getElementById(`${id}-option-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active, id]);
  const choose = (option: T) => { onSelect(option); setOpen(false); };
  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) { setOpen(true); return; }
      if (options.length) setActive((active + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length);
    } else if (event.key === 'Enter' && open) {
      event.preventDefault();
      if (options[active]) choose(options[active]);
    } else if (event.key === 'Escape') setOpen(false);
  };
  const expanded = open && !disabled;
  return <div className="text-xs flex flex-col gap-1">
    <label htmlFor={id}>{label}</label>
    <div className="address-combobox">
      {prefix && <span className="address-combobox-prefix">{prefix}</span>}
      <input id={id} name={name} type="text" role="combobox" autoComplete="off" spellCheck={false} aria-autocomplete="list" aria-expanded={expanded} aria-controls={listId} aria-activedescendant={expanded && options.length ? optionId(active) : undefined} aria-invalid={Boolean(error)} disabled={disabled} placeholder={placeholder} value={value}
        onChange={event => { onInput(event.target.value); setActive(0); setOpen(true); }} onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onKeyDown={onKeyDown} onBlur={() => { setOpen(false); onClose?.(); }}
        className={`rounded-lg border border-line bg-surface p-3 w-full ${prefix ? 'has-prefix' : ''}`}/>
      {expanded && <ul id={listId} role="listbox" aria-label={label} className="address-combobox-list" onMouseDown={event => event.preventDefault()}>
        {options.length ? options.map((option, index) => <li key={optionKey(option)} id={optionId(index)} role="option" aria-selected={index === active} className={index === active ? 'is-active' : ''} onMouseEnter={() => setActive(index)} onClick={() => choose(option)}>{optionPrefix?.(option)}<span>{optionLabel(option)}</span></li>) : <li className="address-combobox-empty" role="presentation">{emptyText}</li>}
      </ul>}
    </div>
    {error ? <span role="alert" className="text-danger">{error}</span> : hint && <span className="hint">{hint}</span>}
  </div>;
}
