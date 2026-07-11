import React, { createContext, useState, useContext } from 'react';

const PlanContext = createContext(null);

export const PlanProvider = ({ children }) => {
  const [currentPlan, setCurrentPlan] = useState(null);

  return (
    <PlanContext.Provider value={{ currentPlan, setCurrentPlan }}>
      {children}
    </PlanContext.Provider>
  );
};

export const usePlanContext = () => useContext(PlanContext);
