import { useCallback, useEffect } from "react";
import { useModuleStore, useOrgStore } from "@/store";
import {
  getAllModules,
  getAvailableModules,
  getLockedModules,
  getModule,
  getModulesByCategory,
  type PlanTier,
  type ModuleDefinition,
} from "@/features/tools/moduleRegistry";
import "@/features/tools/modules"; // ensure modules are registered

export function useModules() {
  const {
    availableModules,
    lockedModules,
    userPlan,
    setAvailableModules,
    setLockedModules,
    setUserPlan,
    isModuleAvailable,
  } = useModuleStore();
  const getPlan = useOrgStore((s) => s.getPlan);

  useEffect(() => {
    const plan = getPlan() as PlanTier;
    setUserPlan(plan);
    setAvailableModules(getAvailableModules(plan));
    setLockedModules(getLockedModules(plan));
  }, [getPlan, setAvailableModules, setLockedModules, setUserPlan]);

  const refresh = useCallback(() => {
    const plan = getPlan() as PlanTier;
    setUserPlan(plan);
    setAvailableModules(getAvailableModules(plan));
    setLockedModules(getLockedModules(plan));
  }, [getPlan, setAvailableModules, setLockedModules, setUserPlan]);

  const getByCategory = useCallback(() => {
    return getModulesByCategory(userPlan);
  }, [userPlan]);

  const getModuleBySlug = useCallback(
    (slug: string): ModuleDefinition | undefined => {
      return getModule(slug);
    },
    [],
  );

  return {
    availableModules,
    lockedModules,
    allModules: getAllModules(),
    userPlan,
    isModuleAvailable,
    getModuleBySlug,
    getByCategory,
    refresh,
  };
}

export function useModule(slug: string) {
  const { availableModules } = useModuleStore();
  const mod = availableModules.find((m) => m.slug === slug) ?? getModule(slug);
  const isAvailable = availableModules.some((m) => m.slug === slug);

  return {
    module: mod ?? null,
    isAvailable,
    navigation: mod?.navigation ?? [],
    widgets: mod?.widgets ?? [],
  };
}
