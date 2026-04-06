import ComplianceRule from '../models/ComplianceRule.js';

// @desc    Create compliance rule
// @route   POST /api/compliance/rules
// @access  Private/Admin
export const createRule = async (req, res) => {
  try {
    const { name, description, category, threshold, type, severity, department, course, isActive } = req.body;

    const rule = await ComplianceRule.create({
      name,
      description,
      category,
      threshold,
      type,
      severity,
      department,
      course,
      isActive,
      createdBy: req.user._id
    });

    res.status(201).json(rule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all compliance rules
// @route   GET /api/compliance/rules
// @access  Private
export const getRules = async (req, res) => {
  try {
    const { category, isActive } = req.query;
    let query = {};

    if (category) query.category = category;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const rules = await ComplianceRule.find(query)
      .populate('createdBy', 'name email')
      .populate('department', 'name code')
      .populate('course', 'name code')
      .sort({ createdAt: -1 });

    res.json(rules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update compliance rule
// @route   PUT /api/compliance/rules/:id
// @access  Private/Admin
export const updateRule = async (req, res) => {
  try {
    const rule = await ComplianceRule.findById(req.params.id);

    if (!rule) {
      return res.status(404).json({ message: 'Rule not found' });
    }

    const updatedRule = await ComplianceRule.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email')
      .populate('department', 'name code')
      .populate('course', 'name code');

    res.json(updatedRule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete compliance rule
// @route   DELETE /api/compliance/rules/:id
// @access  Private/Admin
export const deleteRule = async (req, res) => {
  try {
    const rule = await ComplianceRule.findById(req.params.id);

    if (!rule) {
      return res.status(404).json({ message: 'Rule not found' });
    }

    await rule.deleteOne();
    res.json({ message: 'Rule removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
