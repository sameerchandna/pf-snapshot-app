import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import GlassPill from './glass/GlassPill';
import GlassSheet from './glass/GlassSheet';
import ListRow from './ListRow';

type Item = { id: string; name: string };

type Props = {
  /** Selected id ('' / null when nothing is selected). */
  value: string | null;
  items: Item[];
  /** Pill label when nothing is selected, e.g. "Select asset". */
  placeholder: string;
  /** Sheet title, e.g. "Select asset". */
  title: string;
  /** Label for an id that is no longer in `items`. */
  unknownLabel?: string;
  emptyText?: string;
  onChange: (id: string) => void;
  /** Adds a "+ Create new" row to the sheet; with no items the pill itself calls this. */
  onCreate?: () => void;
  createLabel?: string;
};

/** Dropdown: a glass pill that opens a sheet of choices (assets, loans, ...). */
export default function PickerField({
  value,
  items,
  placeholder,
  title,
  unknownLabel = 'Unknown',
  emptyText,
  onChange,
  onCreate,
  createLabel = '+ Create new',
}: Props) {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const selected = items.find(i => i.id === value);

  return (
    <View style={{ minHeight: theme.size.hitTarget, justifyContent: 'center' }}>
      <GlassPill
        label={value ? (selected?.name ?? unknownLabel) : placeholder}
        trailingIcon="chevron-down"
        onPress={() => (items.length === 0 && onCreate ? onCreate() : setOpen(true))}
        accessibilityLabel={title}
      />
      <GlassSheet visible={open} onClose={() => setOpen(false)} title={title}>
        <ScrollView keyboardShouldPersistTaps="handled">
          {items.map((item, i) => (
            <ListRow
              key={item.id}
              title={item.name}
              divider={i < items.length - 1 || !!onCreate}
              onPress={() => {
                onChange(item.id);
                setOpen(false);
              }}
            />
          ))}
          {items.length === 0 && emptyText ? (
            <Text style={[theme.typography.body, { color: theme.colors.text.muted }]}>{emptyText}</Text>
          ) : null}
          {onCreate ? (
            <ListRow
              title={createLabel}
              divider={false}
              onPress={() => {
                setOpen(false);
                onCreate();
              }}
            />
          ) : null}
        </ScrollView>
      </GlassSheet>
    </View>
  );
}
