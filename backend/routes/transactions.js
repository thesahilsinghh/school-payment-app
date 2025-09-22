const express = require('express');
const Order = require('../models/Order');
const OrderStatus = require('../models/OrderStatus');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all transactions with aggregation pipeline
router.get('/', auth, async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            sort = 'payment_time',
            order = 'desc',
            status,
            school_id,
            gateway,
            start_date,
            end_date
        } = req.query;

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        // Build match conditions
        const matchConditions = {};

        if (status) {
            matchConditions['orderStatus.status'] = status;
        }

        if (school_id) {
            matchConditions['order.school_id'] = school_id;
        }

        if (gateway) {
            matchConditions['order.gateway_name'] = new RegExp(gateway, 'i');
        }

        if (start_date || end_date) {
            matchConditions['orderStatus.payment_time'] = {};
            if (start_date) {
                matchConditions['orderStatus.payment_time'].$gte = new Date(start_date);
            }
            if (end_date) {
                matchConditions['orderStatus.payment_time'].$lte = new Date(end_date);
            }
        }

        // Build sort object
        const sortOrder = order === 'desc' ? -1 : 1;
        const sortObj = {};
        sortObj[`orderStatus.${sort}`] = sortOrder;

        const pipeline = [
            {
                $lookup: {
                    from: 'orderstatuses',
                    localField: '_id',
                    foreignField: 'collect_id',
                    as: 'orderStatus'
                }
            },
            {
                $unwind: {
                    path: '$orderStatus',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $match: matchConditions
            },
            {
                $sort: sortObj
            },
            {
                $facet: {
                    data: [
                        { $skip: skip },
                        { $limit: limitNum },
                        {
                            $project: {
                                collect_id: '$_id',
                                school_id: '$school_id',
                                gateway: '$gateway_name',
                                order_amount: '$orderStatus.order_amount',
                                transaction_amount: '$orderStatus.transaction_amount',
                                status: '$orderStatus.status',
                                custom_order_id: '$custom_order_id',
                                payment_time: '$orderStatus.payment_time',
                                payment_mode: '$orderStatus.payment_mode',
                                bank_reference: '$orderStatus.bank_reference',
                                student_info: '$student_info'
                            }
                        }
                    ],
                    totalCount: [
                        { $count: 'count' }
                    ]
                }
            }
        ];

        const result = await Order.aggregate(pipeline);
        const transactions = result[0].data;
        const totalCount = result[0].totalCount[0]?.count || 0;

        res.json({
            success: true,
            data: {
                transactions,
                pagination: {
                    current_page: pageNum,
                    total_pages: Math.ceil(totalCount / limitNum),
                    total_count: totalCount,
                    limit: limitNum
                }
            }
        });

    } catch (error) {
        console.error('Get transactions error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching transactions'
        });
    }
});

// Get transactions by school
router.get('/school/:schoolId', auth, async (req, res) => {
    try {
        const { schoolId } = req.params;
        const {
            page = 1,
            limit = 10,
            sort = 'payment_time',
            order = 'desc',
            status
        } = req.query;

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        const matchConditions = {
            'order.school_id': schoolId
        };

        if (status) {
            matchConditions['orderStatus.status'] = status;
        }

        const sortOrder = order === 'desc' ? -1 : 1;
        const sortObj = {};
        sortObj[`orderStatus.${sort}`] = sortOrder;

        const pipeline = [
            {
                $lookup: {
                    from: 'orderstatuses',
                    localField: '_id',
                    foreignField: 'collect_id',
                    as: 'orderStatus'
                }
            },
            {
                $unwind: {
                    path: '$orderStatus',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $match: matchConditions
            },
            {
                $sort: sortObj
            },
            {
                $facet: {
                    data: [
                        { $skip: skip },
                        { $limit: limitNum },
                        {
                            $project: {
                                collect_id: '$_id',
                                school_id: '$school_id',
                                gateway: '$gateway_name',
                                order_amount: '$orderStatus.order_amount',
                                transaction_amount: '$orderStatus.transaction_amount',
                                status: '$orderStatus.status',
                                custom_order_id: '$custom_order_id',
                                payment_time: '$orderStatus.payment_time',
                                payment_mode: '$orderStatus.payment_mode',
                                bank_reference: '$orderStatus.bank_reference',
                                student_info: '$student_info'
                            }
                        }
                    ],
                    totalCount: [
                        { $count: 'count' }
                    ]
                }
            }
        ];

        const result = await Order.aggregate(pipeline);
        const transactions = result[0].data;
        const totalCount = result[0].totalCount[0]?.count || 0;

        res.json({
            success: true,
            data: {
                transactions,
                pagination: {
                    current_page: pageNum,
                    total_pages: Math.ceil(totalCount / limitNum),
                    total_count: totalCount,
                    limit: limitNum
                }
            }
        });

    } catch (error) {
        console.error('Get school transactions error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching school transactions'
        });
    }
});

// Check transaction status
router.get('/transaction-status/:customOrderId', auth, async (req, res) => {
    try {
        const { customOrderId } = req.params;

        const order = await Order.findOne({ custom_order_id: customOrderId });
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Transaction not found'
            });
        }

        const orderStatus = await OrderStatus.findOne({ collect_id: order._id });
        if (!orderStatus) {
            return res.status(404).json({
                success: false,
                message: 'Transaction status not found'
            });
        }

        res.json({
            success: true,
            data: {
                collect_id: order._id,
                school_id: order.school_id,
                gateway: order.gateway_name,
                order_amount: orderStatus.order_amount,
                transaction_amount: orderStatus.transaction_amount,
                status: orderStatus.status,
                custom_order_id: order.custom_order_id,
                payment_time: orderStatus.payment_time,
                payment_mode: orderStatus.payment_mode,
                bank_reference: orderStatus.bank_reference,
                student_info: order.student_info
            }
        });

    } catch (error) {
        console.error('Check transaction status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while checking transaction status'
        });
    }
});

module.exports = router;
