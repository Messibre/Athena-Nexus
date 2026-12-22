import Week from "../models/Week.js";
import User from "../models/User.js";
import Submission from "../models/Submission.js";
import Feedback from "../models/Feedback.js";
import { isValidPassword, isValidUrl } from "../utils/validators.js";

export const createWeek = async (req, res) => {
  try {
    const {
      week_number,
      title,
      description,
      startDate,
      deadlineDate,
      resources,
    } = req.body;

    if (!week_number) {
      return res.status(400).json({ message: "Week number is required" });
    }

    // Validate title and description are strings if provided
    if (title !== undefined && typeof title !== "string") {
      return res.status(400).json({ message: "Title must be a string" });
    }
    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({ message: "Description must be a string" });
    }

    // Parse and validate dates
    let parsedStartDate = startDate ? new Date(startDate) : null;
    let parsedDeadlineDate = deadlineDate ? new Date(deadlineDate) : null;

    if (startDate && isNaN(parsedStartDate.getTime())) {
      return res.status(400).json({ message: "Invalid startDate" });
    }
    if (deadlineDate && isNaN(parsedDeadlineDate.getTime())) {
      return res.status(400).json({ message: "Invalid deadlineDate" });
    }
    if (
      parsedStartDate &&
      parsedDeadlineDate &&
      parsedDeadlineDate <= parsedStartDate
    ) {
      return res.status(400).json({
        message: "deadlineDate must be after startDate",
      });
    }

    const existingWeek = await Week.findOne({ week_number });
    if (existingWeek) {
      return res.status(400).json({ message: "Week number already exists" });
    }

    const week = new Week({
      week_number,
      title: title || "",
      description: description || "",
      startDate: parsedStartDate,
      deadlineDate: parsedDeadlineDate,
      resources: resources || [],
      isActive: false,
    });

    await week.save();
    res.status(201).json(week);
  } catch (error) {
    console.error("Create week error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateWeek = async (req, res) => {
  try {
    const week = await Week.findById(req.params.id);
    if (!week) {
      return res.status(404).json({ message: "Week not found" });
    }

    const { title, description, startDate, deadlineDate, resources, isActive } =
      req.body;
    let parsedStartDate = null;
    let parsedDeadlineDate = null;

    if (startDate !== undefined) {
      parsedStartDate = startDate ? new Date(startDate) : null;
      if (startDate && isNaN(parsedStartDate.getTime())) {
        return res.status(400).json({ message: "Invalid startDate" });
      }
    }
    if (deadlineDate !== undefined) {
      parsedDeadlineDate = deadlineDate ? new Date(deadlineDate) : null;
      if (deadlineDate && isNaN(parsedDeadlineDate.getTime())) {
        return res.status(400).json({ message: "Invalid deadlineDate" });
      }
    }
    if (
      parsedStartDate &&
      parsedDeadlineDate &&
      parsedDeadlineDate <= parsedStartDate
    ) {
      return res.status(400).json({
        message: "deadlineDate must be after startDate",
      });
    }

    if (title !== undefined) week.title = title;
    if (description !== undefined) week.description = description;
    if (startDate !== undefined)
      week.startDate = startDate ? parsedStartDate : null;
    if (deadlineDate !== undefined)
      week.deadlineDate = deadlineDate ? parsedDeadlineDate : null;
    if (resources !== undefined) week.resources = resources;
    if (isActive !== undefined) week.isActive = isActive;

    await week.save();
    res.json(week);
  } catch (error) {
    console.error("Update week error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteWeek = async (req, res) => {
  try {
    const week = await Week.findById(req.params.id);
    if (!week) {
      return res.status(404).json({ message: "Week not found" });
    }

    const submissions = await Submission.find({ week_id: week._id });
    if (submissions.length > 0) {
      return res.status(400).json({
        message: "Cannot delete week with existing submissions",
      });
    }

    await Week.findByIdAndDelete(req.params.id);
    res.json({ message: "Week deleted successfully" });
  } catch (error) {
    console.error("Delete week error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const createUser = async (req, res) => {
  try {
    const { username, password, email, displayName, members, contactEmail } =
      req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Username and password are required" });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({
        message:
          "Password must be at least 8 characters and contain both letters and numbers",
      });
    }

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: "Username already exists" });
    }

    const user = new User({
      username,
      password_hash: password,
      email: email || "",
      role: "member",
      displayName: displayName || username,
      members: members || [],
      contactEmail: contactEmail || email || "",
    });

    await user.save();
    res.status(201).json({
      id: user._id,
      username: user.username,
      displayName: user.displayName,
      message: "Group created successfully",
    });
  } catch (error) {
    console.error("Create user error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "member" })
      .select("-password_hash -refreshTokens")
      .sort({ created_at: -1 });
    res.json(users);
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isAdmin = req.user.role === "admin";
    const isSelf = req.user._id.toString() === req.params.id;

    if (!isAdmin && !isSelf) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this user" });
    }

    const {
      displayName,
      email,
      members,
      contactEmail,
      profileImageUrl,
      coverImageUrl,
      headline,
      bio,
      location,
      socialLinks,
    } = req.body;

    const optionalUrls = [
      ["profileImageUrl", profileImageUrl],
      ["coverImageUrl", coverImageUrl],
    ];

    for (const [fieldName, value] of optionalUrls) {
      if (value && !isValidUrl(value)) {
        return res.status(400).json({ message: `Invalid ${fieldName}` });
      }
    }

    if (socialLinks !== undefined && socialLinks !== null) {
      if (typeof socialLinks !== "object") {
        return res.status(400).json({ message: "Invalid social links" });
      }
      for (const [key, value] of Object.entries(socialLinks)) {
        if (value && !isValidUrl(value)) {
          return res
            .status(400)
            .json({ message: `Invalid social link: ${key}` });
        }
      }
      user.socialLinks = {
        website: socialLinks.website || "",
        github: socialLinks.github || "",
        linkedin: socialLinks.linkedin || "",
        x: socialLinks.x || "",
        instagram: socialLinks.instagram || "",
      };
    } else if (socialLinks === null) {
      user.socialLinks = {
        website: "",
        github: "",
        linkedin: "",
        x: "",
        instagram: "",
      };
    }
    if (displayName !== undefined) user.displayName = displayName;
    if (email !== undefined) user.email = email;
    if (members !== undefined) user.members = members;
    if (contactEmail !== undefined) user.contactEmail = contactEmail;
    if (profileImageUrl !== undefined) user.profileImageUrl = profileImageUrl;
    if (coverImageUrl !== undefined) user.coverImageUrl = coverImageUrl;
    if (headline !== undefined) user.headline = headline;
    if (bio !== undefined) user.bio = bio;
    if (location !== undefined) user.location = location;
    if (socialLinks !== undefined) {
      user.socialLinks = {
        website: socialLinks.website || "",
        github: socialLinks.github || "",
        linkedin: socialLinks.linkedin || "",
        x: socialLinks.x || "",
        instagram: socialLinks.instagram || "",
      };
    }

    await user.save();
    res.json({
      id: user._id,
      username: user.username,
      displayName: user.displayName,
      members: user.members,
      email: user.email,
      contactEmail: user.contactEmail,
      profileImageUrl: user.profileImageUrl || "",
      coverImageUrl: user.coverImageUrl || "",
      headline: user.headline || "",
      bio: user.bio || "",
      location: user.location || "",
      socialLinks: user.socialLinks || {},
    });
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const resetUserPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!newPassword || !isValidPassword(newPassword)) {
      return res.status(400).json({
        message: "Valid password is required (8+ chars, letters + numbers)",
      });
    }

    user.password_hash = newPassword;
    // A new password also ends every login that is still open.
    user.refreshTokens = [];
    await user.save();

    res.json({ message: "Password reset successfully" });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const submissions = await Submission.find({ user_id: user._id });
    if (submissions.length > 0) {
      return res.status(400).json({
        message: "Cannot delete user with existing submissions",
      });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getSubmissions = async (req, res) => {
  try {
    const { weekId, status } = req.query;
    const query = {};
    if (weekId) query.week_id = weekId;
    if (status) query.status = status;

    const submissions = await Submission.find(query)
      .populate("user_id", "username displayName")
      .populate("week_id", "week_number title")
      .sort({ created_at: -1 });

    res.json(submissions);
  } catch (error) {
    console.error("Get submissions error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateSubmissionStatus = async (req, res) => {
  try {
    const { status, reviewerNotes } = req.body;
    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    if (!["approved", "rejected", "pending"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    submission.status = status;
    if (reviewerNotes !== undefined) {
      submission.reviewerNotes = reviewerNotes;
    }

    await submission.save();
    res.json(submission);
  } catch (error) {
    console.error("Update submission status error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const exportSubmissions = async (req, res) => {
  try {
    const { weekId } = req.query;
    const query = weekId ? { week_id: weekId } : {};

    const submissions = await Submission.find(query)
      .populate("user_id", "username displayName")
      .populate("week_id", "week_number title")
      .sort({ created_at: -1 });

    const csvHeader =
      "Week,Group Name,GitHub Repo,Live Demo,Status,Description,Submitted At\n";
    const csvRows = submissions
      .map((sub) => {
        const week = sub.week_id?.week_number || "N/A";
        const groupName =
          sub.user_id?.displayName || sub.user_id?.username || "N/A";
        const repo = sub.github_repo_url || "";
        const demo = sub.github_live_demo_url || "";
        const status = sub.status || "";
        const desc = (sub.description || "").replace(/,/g, ";");
        const date = new Date(sub.created_at).toISOString();
        return `${week},"${groupName}","${repo}","${demo}",${status},"${desc}",${date}`;
      })
      .join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=submissions.csv",
    );
    res.send(csvHeader + csvRows);
  } catch (error) {
    console.error("Export submissions error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: "member" });
    const totalWeeks = await Week.countDocuments();
    const totalSubmissions = await Submission.countDocuments();
    const approvedSubmissions = await Submission.countDocuments({
      status: "approved",
    });
    const pendingSubmissions = await Submission.countDocuments({
      status: "pending",
    });
    const totalFeedback = await Feedback.countDocuments();

    res.json({
      totalUsers,
      totalWeeks,
      totalSubmissions,
      approvedSubmissions,
      pendingSubmissions,
      totalFeedback,
    });
  } catch (error) {
    console.error("Get stats error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
