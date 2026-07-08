import mongoose from "mongoose";
import Contact from "../models/Contact.js";

export const createContact = async (req, res) => {
  try {
    const {
      type,
      name,
      email,
      phone,
      enquiryFor,
      selectedItem,
      preferredMode,
      preferredTime,
      message,
      source,
    } = req.body;

    if (!type || !name || !phone) {
      return res.status(400).json({
        success: false,
        message: "Type, name and phone are required",
      });
    }

    if (!["contact", "enquiry"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type must be either 'contact' or 'enquiry'",
      });
    }

    const contact = await Contact.create({
      type,
      name,
      email,
      phone,
      enquiryFor,
      selectedItem,
      preferredMode,
      preferredTime,
      message,
      source,
    });

    return res.status(201).json({
      success: true,
      message: "Submitted successfully",
      data: contact,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong while submitting",
    });
  }
};

export const getAllContacts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const { search, status, type } = req.query;

    const filter = {};

    if (status) filter.status = status;
    if (type) filter.type = type;

    if (search) {
      const searchRegex = new RegExp(search, "i");
      filter.$or = [
        { name: searchRegex },
        { phone: searchRegex },
        { email: searchRegex },
        { selectedItem: searchRegex },
      ];
    }

    const totalRecords = await Contact.countDocuments(filter);
    const totalPages = Math.ceil(totalRecords / limit);

    const contacts = await Contact.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return res.status(200).json({
      success: true,
      message: "Contacts fetched successfully",
      data: contacts,
      pagination: {
        totalRecords,
        currentPage: page,
        totalPages,
        limit,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong while fetching contacts",
    });
  }
};

export const getSingleContact = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    const contact = await Contact.findById(id).lean();

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact fetched successfully",
      data: contact,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong while fetching contact",
    });
  }
};

export const updateContact = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    const { status, notes, assignedTo, isRead } = req.body;
    const updates = {};

    if (status !== undefined) updates.status = status;
    if (notes !== undefined) updates.notes = notes;
    if (assignedTo !== undefined) updates.assignedTo = assignedTo;
    if (isRead !== undefined) updates.isRead = isRead;

    const contact = await Contact.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact updated successfully",
      data: contact,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong while updating contact",
    });
  }
};

export const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    const contact = await Contact.findByIdAndDelete(id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact deleted successfully",
      data: contact,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong while deleting contact",
    });
  }
};
