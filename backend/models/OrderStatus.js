const mongoose = require('mongoose');

const OrderStatusSchema = new mongoose.Schema({
    collect_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true
    },
    order_amount: {
        type: Number,
        required: true
    },
    transaction_amount: {
        type: Number,
        required: true
    },
    payment_mode: {
        type: String,
        required: true
    },
    payment_details: {
        type: String,
        required: true
    },
    bank_reference: {
        type: String,
        required: true
    },
    payment_message: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'success', 'failed', 'cancelled'],
        default: 'pending'
    },
    error_message: {
        type: String,
        default: 'NA'
    },
    payment_time: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Create indexes for better performance
OrderStatusSchema.index({ collect_id: 1 });
OrderStatusSchema.index({ status: 1 });
OrderStatusSchema.index({ payment_time: -1 });

module.exports = mongoose.model('OrderStatus', OrderStatusSchema);
