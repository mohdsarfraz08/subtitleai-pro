/**
 * @file src/sidepanel/components/LanguageSelector.tsx
 * @description Searchable dropdown for selecting the target translation language.
 */

import React, { useState } from 'react';
import { LANGUAGES } from '../../shared/languages';

interface Props {
  value: string;
  onChange: (code: string) => void;
}

export default function LanguageSelector({ value, onChange }: Props) {
  const [search, setSearch] = useState('');

  const filtered = search.trim()
    ? LANGUAGES.filter(
        (l) =>
          l.name.toLowerCase().includes(search.toLowerCase()) ||
          l.nativeName.toLowerCase().includes(search.toLowerCase()) ||
          l.code.toLowerCase().includes(search.toLowerCase()),
      )
    : LANGUAGES;

  const selected = LANGUAGES.find((l) => l.code === value);

  return (
    <div className="language-selector">
      <input
        type="text"
        className="search-input"
        placeholder="Search languages..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <select
        className="select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        size={1}
      >
        {filtered.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.name} ({lang.nativeName})
          </option>
        ))}
      </select>
      {selected && (
        <p className="selected-label">
          Selected: <strong>{selected.name}</strong>
        </p>
      )}
    </div>
  );
}

