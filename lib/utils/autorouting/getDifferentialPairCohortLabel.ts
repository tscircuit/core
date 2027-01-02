import type { PcbGroupId } from "./SimpleRouteJson"
export const getDifferentialPairCohortLabel = (cohort?: PcbGroupId): string =>
  cohort === undefined
    ? "the global routing cohort"
    : `routing PCB group "${cohort}"`
