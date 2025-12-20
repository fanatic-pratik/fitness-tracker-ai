import API from "./axios";

export const getMeasurements = () => API.get("/measurements/all");

export const addMeasurement = (data) => API.post("/measurements/add", data);
