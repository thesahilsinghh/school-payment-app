const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    school_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'School',
        required: true
    },
    trustee_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trustee',
        required: true
    },
    student_info: {
        name: {
            type: String,
            required: true
        },
        id: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true
        }
    },
    gateway_name: {
        type: String,
        required: true
    },
    custom_order_id: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

// Create indexes for better performance
OrderSchema.index({ school_id: 1 });
OrderSchema.index({ custom_order_id: 1 }, { unique: true });
OrderSchema.index({ trustee_id: 1 });

module.exports = mongoose.model('Order', OrderSchema);
