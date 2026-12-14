export type Row = { 
  label: string; 
  valueText: string; 
  showDividerAfter?: boolean;
  scenarioValueText?: string; // Scenario value (brand blue if different, muted if same)
  deltaValueText?: string; // Delta value (muted, signed)
  valuesDiffer?: boolean; // Whether baseline and scenario values differ
};
