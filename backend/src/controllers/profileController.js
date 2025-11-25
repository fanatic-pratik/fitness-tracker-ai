import UserProfile from "../models/UserProfile.js";

export const createOrUpdateProfile = async (req, res) => {
  try {
    const userId = req.user._id;

    const profileData = req.body;

    let profile = await UserProfile.findOne({ user: userId });

    if (profile) {
      // Update profile
      profile = await UserProfile.findOneAndUpdate(
        { user: userId },
        profileData,
        { new: true }
      );
      return res.json({ message: "Profile updated", profile });
    }

    // Create new profile
    const newProfile = await UserProfile.create({
      user: userId,
      ...profileData,
    });

    res.status(201).json({ message: "Profile created", newProfile });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const getProfile = async (req, res) => {
  try {
    const profile = await UserProfile.findOne({ user: req.user._id });

    if (!profile)
      return res.status(404).json({ message: "Profile not found" });

    res.json(profile);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
