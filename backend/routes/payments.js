const express = require('express');
const Order = require('../models/Order');
const OrderStatus = require('../models/OrderStatus');
const paymentGateway = require('../utils/paymentGateway');
const { validatePaymentCreation } = require('../middleware/validation');
const auth = require('../middleware/auth');

const router = express.Router();

// Create payment
router.post('/create-payment', auth, validatePaymentCreation, async (req, res) => {
    try {
        const { student_info, order_amount, gateway_name } = req.body;
        const { school_id, _id: trustee_id } = req.user;

        // Generate custom order ID
        const custom_order_id = `ORDER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Create order in database
        const order = new Order({
            school_id: school_id || req.body.school_id,
            trustee_id,
            student_info,
            gateway_name,
            custom_order_id
        });

        await order.save();

        // Create initial order status
        const orderStatus = new OrderStatus({
            collect_id: order._id,
            order_amount,
            transaction_amount: order_amount,
            payment_mode: 'pending',
            payment_details: 'Payment initiated',
            bank_reference: 'NA',
            payment_message: 'Payment initiated',
            status: 'pending',
            error_message: 'NA'
        });

        await orderStatus.save();

        // Create payment with gateway
        const paymentData = {
            student_info,
            order_amount,
            gateway_name,
            custom_order_id
        };

        const paymentResult = await paymentGateway.createCollectRequest(paymentData);

        if (!paymentResult.success) {
            // Update order status to failed
            await OrderStatus.findByIdAndUpdate(orderStatus._id, {
                status: 'failed',
                error_message: paymentResult.error
            });

            return res.status(400).json({
                success: false,
                message: 'Payment creation failed',
                error: paymentResult.error
            });
        }

        res.json({
            success: true,
            message: 'Payment created successfully',
            data: {
                order_id: order._id,
                custom_order_id: order.custom_order_id,
                payment_url: paymentResult.payment_url,
                order_amount,
                status: 'pending'
            }
        });

    } catch (error) {
        console.error('Create payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during payment creation'
        });
    }
});

// Webhook endpoint
router.post('/webhook', async (req, res) => {
    try {
        const { order_info } = req.body;

        if (!order_info) {
            return res.status(400).json({
                success: false,
                message: 'Invalid webhook payload'
            });
        }

        const {
            order_id,
            order_amount,
            transaction_amount,
            gateway,
            bank_reference,
            status,
            payment_mode,
            payemnt_details,
            Payment_message,
            payment_time,
            error_message
        } = order_info;

        // Find order by custom_order_id
        const order = await Order.findOne({ custom_order_id: order_id });
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Update order status
        await OrderStatus.findOneAndUpdate(
            { collect_id: order._id },
            {
                order_amount,
                transaction_amount,
                payment_mode,
                payment_details: payemnt_details || 'N/A',
                bank_reference,
                payment_message: Payment_message || 'N/A',
                status: status.toLowerCase(),
                error_message: error_message || 'NA',
                payment_time: new Date(payment_time)
            },
            { upsert: true, new: true }
        );

        // Log webhook
        const WebhookLog = require('../models/WebhookLog');
        await WebhookLog.create({
            order_id,
            order_amount,
            transaction_amount,
            gateway,
            bank_reference,
            status,
            payment_mode,
            payment_details: payemnt_details || 'N/A',
            payment_message: Payment_message || 'N/A',
            payment_time: new Date(payment_time),
            error_message: error_message || 'NA',
            webhook_payload: req.body
        });

        res.json({
            success: true,
            message: 'Webhook processed successfully'
        });

    } catch (error) {
        console.error('Webhook error:', error);
        res.status(500).json({
            success: false,
            message: 'Webhook processing failed'
        });
    }
});

module.exports = router;
