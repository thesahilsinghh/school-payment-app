const mongoose = require('mongoose');

const WebhookLogSchema = new mongoose.Schema({
    order_id: {
        type: String,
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
    gateway: {
        type: String,
        required: true
    },
    bank_reference: {
        type: String,
        required: true
    },
    status: {
        type: String,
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
    payment_message: {
        type: String,
        required: true
    },
    payment_time: {
        type: Date,
        required: true
    },
    error_message: {
        type: String,
        default: 'NA'
    },
    webhook_payload: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    }
}, {
    timestamps: true
});

// Create indexes for better performance
WebhookLogSchema.index({ order_id: 1 });
WebhookLogSchema.index({ status: 1 });
WebhookLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('WebhookLog', WebhookLogSchema);
