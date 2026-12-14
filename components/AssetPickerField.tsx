import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useTheme } from '../ui/theme/useTheme';
import GlassPill from './glass/GlassPill';
import GlassSheet from './glass/GlassSheet';
import ListRow from './ListRow';

type Props = {
  /** Selected asset id ('' when nothing is selected). */
  value: string;
  assets: { id: string; name: string }[];
  onChange: (assetId: string) => void;
  /** Called for "+ Create new asset" and when there are no assets to choose from. */
  onCreate: () => void;
  title?: string;
};

/** Asset selector: a glass dropdown pill that opens a sheet of the user's assets. */
export default function AssetPickerField({ value, assets, onChange, onCreate, title = 'Select asset' }: Props) {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const selected = assets.find(a => a.id === value);

  return (
    <View style={{ minHeight: theme.size.hitTarget, justifyContent: 'center' }}>
      <GlassPill
        label={value ? (selected?.name ?? 'Unknown asset') : 'Select asset'}
        trailingIcon="chevron-down"
        onPress={() => (assets.length === 0 ? onCreate() : setOpen(true))}
        accessibilityLabel="Select asset"
      />
      <GlassSheet visible={open} onClose={() => setOpen(false)} title={title}>
        <ScrollView keyboardShouldPersistTaps="handled">
          {assets.map(a => (
            <ListRow
              key={a.id}
              title={a.name}
              onPress={() => {
                onChange(a.id);
                setOpen(false);
              }}
            />
          ))}
          <ListRow
            title="+ Create new asset"
            divider={false}
            onPress={() => {
              setOpen(false);
              onCreate();
            }}
          />
        </ScrollView>
      </GlassSheet>
    </View>
  );
}
