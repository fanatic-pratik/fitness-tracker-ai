import API from "./axios";

export const addWorkout = (data) =>
  API.post("/workout/add", data);

export const getWorkouts = () =>
  API.get("/workout");

export const updateWorkout = (id, data) =>
  API.put(`/workout/${id}`,data);

export const deleteWorkout = (id) =>
  API.delete(`/workout/${id}`);
