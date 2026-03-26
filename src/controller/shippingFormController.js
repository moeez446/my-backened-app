import ShippingForm from "../model/shippingFormModel.js";

// ── GET ALL SHIPPING FORMS — Admin ────────────────────────────
// GET /api/shipping-forms/admin/all
export const getAllShippingFormsAdmin = async (req, res) => {
    try {
        const forms = await ShippingForm.find()
            .populate("user", "firstName lastName email")
            .sort({ createdAt: -1 });

        res.status(200).json({ total: forms.length, forms });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ── DELETE SINGLE SHIPPING FORM — Admin ───────────────────────
// DELETE /api/shipping-forms/admin/:id
export const deleteShippingFormAdmin = async (req, res) => {
    try {
        const form = await ShippingForm.findById(req.params.id);

        if (!form)
            return res.status(404).json({ message: "Form not found" });

        await form.deleteOne();

        res.status(200).json({ message: "Shipping form deleted successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ── DELETE MULTIPLE SHIPPING FORMS — Admin ────────────────────
// DELETE /api/shipping-forms/admin/delete-many
// Body: { "formIds": ["id1", "id2"] }
export const deleteShippingFormsAdmin = async (req, res) => {
    try {
        const { formIds } = req.body;

        if (!formIds || !Array.isArray(formIds) || formIds.length === 0)
            return res.status(400).json({ message: "Please provide an array of form IDs" });

        const forms = await ShippingForm.find({ _id: { $in: formIds } });

        if (forms.length === 0)
            return res.status(404).json({ message: "No matching forms found" });

        const result = await ShippingForm.deleteMany({ _id: { $in: formIds } });

        res.status(200).json({ message: `${result.deletedCount} form(s) deleted successfully` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
};