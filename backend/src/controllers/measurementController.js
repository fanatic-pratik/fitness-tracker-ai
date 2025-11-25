import MeasurementLog from "../models/measurementModel.js";

export const addMeasurement = async (req, res) => {
  try {
    const log = await MeasurementLog.create({
      user: req.user._id,
      ...req.body,
    });

    res.status(201).json({
      message: "Measurements logged successfully",
      data: log,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMeasurements = async (req, res) => {
  try {
    const logs = await MeasurementLog.find({
      user: req.user._id,
    }).sort({ date: -1 });

    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
