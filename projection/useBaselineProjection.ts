import { useMemo } from 'react';
import { useSnapshot } from '../context/SnapshotContext';
import { buildProjectionInputsFromState } from './buildProjectionInputs';
import {
  computeProjectionSeries,
  computeProjectionSummary,
  type ProjectionSeriesPoint,
  type ProjectionSummary,
} from '../engines/projectionEngine';
import { interpretProjection, type InterpretationResult } from '../insights/interpretProjection';
import { selectExpenses } from '../engines/selectors';

export type BaselineProjection = {
  series: ProjectionSeriesPoint[];
  summary: ProjectionSummary;
  interpretation: InterpretationResult;
};

/**
 * Read-only baseline projection for glanceable surfaces (Today).
 * Composes the existing pipeline — buildProjectionInputsFromState →
 * computeProjectionSeries/Summary → interpretProjection — exactly as the
 * Forecast screen does for its baseline, and persists nothing.
 */
export function useBaselineProjection(): BaselineProjection {
  const { state, profilesState } = useSnapshot();

  return useMemo(() => {
    const inputs = buildProjectionInputsFromState(state);
    const series = computeProjectionSeries(inputs);
    const summary = computeProjectionSummary(inputs);
    const goals = profilesState?.profiles[profilesState.activeProfileId]?.goalState?.goals ?? [];
    const interpretation = interpretProjection(
      series,
      summary,
      selectExpenses(state),
      state.projection.currentAge,
      state.projection.endAge,
      goals,
      undefined,
      state.projection.retirementAge,
    );
    return { series, summary, interpretation };
  }, [state, profilesState]);
}
