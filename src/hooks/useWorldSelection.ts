import { useState, useCallback } from "react";
import { DistrictId, NavRoute } from "@/types/zeus";

export function useWorldSelection() {
  const [activeRoute, setActiveRoute] = useState<NavRoute>("WORLD");
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictId | null>(null);
  const [hoveredDistrict, setHoveredDistrict] = useState<DistrictId | null>(null);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);

  const resetView = useCallback(() => {
    setSelectedDistrict(null);
    setActiveRoute("WORLD");
  }, []);

  return {
    activeRoute,
    setActiveRoute,
    selectedDistrict,
    setSelectedDistrict,
    hoveredDistrict,
    setHoveredDistrict,
    autoRotate,
    setAutoRotate,
    resetView,
  };
}
