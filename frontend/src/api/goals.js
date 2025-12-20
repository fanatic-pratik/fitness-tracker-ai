import API from "./axios";

export const getGoals = () => API.get("/goal");

export const generateGoals = () => API.post("/goal/generate");
